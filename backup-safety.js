
/* =========================================================
   推し活手帳
   復元前・保護用バックアップ
   既存データの読み取り専用
========================================================= */

(function(){
"use strict";


/* =========================================================
   localStorage 全件取得
   値は加工せず rawValue のまま保持
========================================================= */

function readAllLocalStorage(){

    const result = [];

    for(let i = 0; i < localStorage.length; i++){

        const key = localStorage.key(i);

        if(key === null) continue;

        const rawValue = localStorage.getItem(key);

        result.push({

            key:key,

            rawValue:rawValue,

            size:new Blob([rawValue || ""]).size

        });

    }

    return result;

}


/* =========================================================
   メインデータ確認
========================================================= */

function inspectMainData(){

    const raw =
        localStorage.getItem("oshi_app_data");

    if(raw === null){

        throw new Error(
            "メインデータが見つかりません。"
        );

    }

    let data;

    try{

        data = JSON.parse(raw);

    }catch(error){

        throw new Error(
            "メインデータをJSONとして読み取れません。"
        );

    }

    if(
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ){

        throw new Error(
            "メインデータの形式が正しくありません。"
        );

    }

    return data;

}


/* =========================================================
   IndexedDB メディア全件取得
========================================================= */

async function readAllMedia(){

    if(typeof window.getAllMediaFiles !== "function"){

        throw new Error(
            "getAllMediaFiles() が見つかりません。"
        );

    }

    const records =
        await window.getAllMediaFiles();

    if(!Array.isArray(records)){

        throw new Error(
            "メディア一覧を取得できませんでした。"
        );

    }

    const ids = new Set();

    let totalSize = 0;

    const types = {};

    for(const record of records){

        if(
            !record ||
            record.id === undefined ||
            record.id === null
        ){

            throw new Error(
                "IDが確認できないメディアがあります。"
            );

        }

        const id = String(record.id);

        if(ids.has(id)){

            throw new Error(
                "メディアIDが重複しています: " + id
            );

        }

        ids.add(id);

        if(!(record.file instanceof Blob)){

            throw new Error(
                "実ファイルが確認できないメディアがあります: " + id
            );

        }

        totalSize += record.file.size;

        const mimeType =
            record.file.type || "unknown";

        types[mimeType] =
            (types[mimeType] || 0) + 1;

    }

    return {

        records:records,

        count:records.length,

        totalSize:totalSize,

        types:types

    };

}


/* =========================================================
   現在のデータを読み取り専用で検査
========================================================= */

async function inspectCurrentData(){

    const localItems =
        readAllLocalStorage();

    const mainData =
        inspectMainData();

    const media =
        await readAllMedia();

    const report = {

        checkedAt:new Date().toISOString(),

        localStorage:{

            count:localItems.length,

            totalSize:localItems.reduce(
                (sum,item) => sum + item.size,
                0
            ),

            keys:localItems.map(
                item => item.key
            )

        },

        mainData:{

            exists:true,

            valid:true,

            count:Object.keys(mainData).length,

            keys:Object.keys(mainData)

        },

        media:{

            count:media.count,

            totalSize:media.totalSize,

            types:media.types

        },

        valid:true

    };

    return {

        report:report,

        snapshot:{

            localStorage:localItems,

            mainData:mainData,

            media:media.records

        }

    };

}


/* =========================================================
   保護用バックアップデータを作成
========================================================= */

function createSafetyBackupData(snapshot){

    const localStorageData =
        Object.create(null);

    for(const item of snapshot.localStorage){

        Object.defineProperty(
            localStorageData,
            item.key,
            {
                value:{
                    id:item.key,
                    name:item.key,
                    exists:true,
                    value:item.rawValue
                },
                enumerable:true,
                configurable:true,
                writable:true
            }
        );

    }

    return {

        format:"oshi-app-backup-data",

        createdAt:new Date().toISOString(),

        mainData:snapshot.mainData,

        localStorage:localStorageData,

        media:snapshot.media,

        summary:{

            kind:"pre-restore-safety",

            description:"復元前の全データ保護用バックアップ",

            localStorageCount:
                snapshot.localStorage.length,

            mainDataCount:
                Object.keys(snapshot.mainData).length,

            mediaCount:
                snapshot.media.length,

            mediaSize:
                snapshot.media.reduce(
                    (sum,item) => sum + item.file.size,
                    0
                )

        }

    };

}


/* =========================================================
   配列の内容を順不同で照合
========================================================= */

function sameStringItems(actual, expected){

    if(
        !Array.isArray(actual) ||
        !Array.isArray(expected)
    ){

        return false;

    }

    if(actual.length !== expected.length){

        return false;

    }

    const actualSet =
        new Set(actual.map(String));

    const expectedSet =
        new Set(expected.map(String));

    if(actualSet.size !== actual.length){

        return false;

    }

    if(expectedSet.size !== expected.length){

        return false;

    }

    for(const value of expectedSet){

        if(!actualSet.has(value)){

            return false;

        }

    }

    return true;

}




/* =====================================================
   🔐 バックアップ実データ完全照合
===================================================== */

/* JSONデータをキー順に統一 */
function stableJSON(value, stack = new Set()){

    if(
        value === null ||
        typeof value === "string" ||
        typeof value === "boolean"
    ){
        return JSON.stringify(value);
    }

    if(typeof value === "number"){

        if(!Number.isFinite(value)){
            throw new Error("不正な数値が含まれています。");
        }

        return JSON.stringify(value);
    }

    if(typeof value !== "object"){
        throw new Error("JSON化できないデータが含まれています。");
    }

    if(stack.has(value)){
        throw new Error("循環参照が含まれています。");
    }

    stack.add(value);

    let result;

    if(Array.isArray(value)){

        result = "[" +
            value.map(item => stableJSON(item, stack)).join(",") +
            "]";

    }else{

        const keys = Object.keys(value).sort();

        result = "{" +
            keys.map(key =>
                JSON.stringify(key) + ":" +
                stableJSON(value[key], stack)
            ).join(",") +
            "}";

    }

    stack.delete(value);

    return result;

}


/* SHA-256 */
async function calculateSHA256(blob){

    if(
        !window.crypto ||
        !window.crypto.subtle
    ){
        throw new Error(
            "SHA-256検証を利用できません。安全のため処理を中止します。"
        );
    }

    if(!(blob instanceof Blob)){
        throw new Error("検証対象のファイルが不正です。");
    }

    const buffer = await blob.arrayBuffer();

    const digest = await window.crypto.subtle.digest(
        "SHA-256",
        buffer
    );

    return Array.from(new Uint8Array(digest))
        .map(value => value.toString(16).padStart(2,"0"))
        .join("");

}


/* オブジェクトのキーを照合 */
function verifyObjectKeys(expected, actual, message){

    if(
        !expected ||
        !actual ||
        typeof expected !== "object" ||
        typeof actual !== "object" ||
        Array.isArray(expected) ||
        Array.isArray(actual)
    ){
        throw new Error(message);
    }

    const a = Object.keys(expected).sort();
    const b = Object.keys(actual).sort();

    if(
        a.length !== b.length ||
        a.some((key,index) => key !== b[index])
    ){
        throw new Error(message);
    }

}


/* =====================================================
   保存前データとZIP内データの完全照合
===================================================== */

async function verifyBackupContent(snapshot, backupData){

    if(!snapshot || !backupData){
        throw new Error("完全照合に必要なデータがありません。");
    }


    /* ① メインデータ */

    const expectedMain = await calculateSHA256(
        new Blob([
            stableJSON(snapshot.mainData)
        ])
    );

    const actualMain = await calculateSHA256(
        new Blob([
            stableJSON(backupData.mainData)
        ])
    );

    if(expectedMain !== actualMain){
        throw new Error(
            "メインデータの実内容が一致しません。"
        );
    }


    /* ② localStorage */

    const expectedLocal = Object.create(null);

    for(const item of snapshot.localStorage){

        if(
            !item ||
            typeof item.key !== "string" ||
            typeof item.rawValue !== "string"
        ){
            throw new Error(
                "保存前のlocalStorageデータが不正です。"
            );
        }

        if(
            Object.prototype.hasOwnProperty.call(
                expectedLocal,
                item.key
            )
        ){
            throw new Error(
                "保存前のlocalStorageキーが重複しています。"
            );
        }

        expectedLocal[item.key] = {
            id:item.key,
            name:item.key,
            exists:true,
            value:item.rawValue
        };

    }




    verifyObjectKeys(
        expectedLocal,
        backupData.localStorage,
        "localStorageのキーが一致しません。"
    );

    const expectedLocalHash = await calculateSHA256(
        new Blob([
            stableJSON(expectedLocal)
        ])
    );

    const actualLocalHash = await calculateSHA256(
        new Blob([
            stableJSON(backupData.localStorage)
        ])
    );

    if(expectedLocalHash !== actualLocalHash){
        throw new Error(
            "localStorageの実データが一致しません。"
        );
    }


    /* ③ メディア */

    if(
        !Array.isArray(snapshot.media) ||
        !Array.isArray(backupData.media) ||
        snapshot.media.length !== backupData.media.length
    ){
        throw new Error(
            "メディアの件数が一致しません。"
        );
    }

    const expectedMedia = new Map();
    const actualMedia = new Map();

    for(const item of snapshot.media){

        if(
            !item ||
            item.id === undefined ||
            item.id === null ||
            !item.file
        ){
            throw new Error(
                "保存前のメディア情報が不正です。"
            );
        }

        const id = String(item.id);

        if(expectedMedia.has(id)){
            throw new Error(
                "保存前のメディアIDが重複しています: " + id
            );
        }

        expectedMedia.set(id,item);

    }

    for(const item of backupData.media){

        if(
            !item ||
            item.id === undefined ||
            item.id === null ||
            !item.file
        ){
            throw new Error(
                "ZIP内のメディア情報が不正です。"
            );
        }

        const id = String(item.id);

        if(actualMedia.has(id)){
            throw new Error(
                "ZIP内のメディアIDが重複しています: " + id
            );
        }

        actualMedia.set(id,item);

    }

    if(expectedMedia.size !== actualMedia.size){
        throw new Error("メディアIDの数が一致しません。");
    }

    for(const [id, original] of expectedMedia){

        const restored = actualMedia.get(id);

        if(!restored){
            throw new Error(
                "メディアがZIP内にありません: " + id
            );
        }


        /* メディアの保存情報を照合 */

for(const key of Object.keys(original)){

if(
    key === "file" ||
    key === "type" ||
    key === "backupPath"
){
    continue;
}


            if(
                !Object.prototype.hasOwnProperty.call(
                    restored,
                    key
                )
            ){
                throw new Error(
                    "メディアの保存情報が不足しています: " +
                    id + " / " + key
                );
            }

            if(
                stableJSON(original[key]) !==
                stableJSON(restored[key])
            ){
                throw new Error(
                    "メディアの保存情報が一致しません: " +
                    id + " / " + key
                );
            }

        }


/* メディア本体の情報を照合 */

// MIMEタイプは保存形式によって格納場所が異なる場合がある
const originalType =
    original.type ||
    original.file.type ||
    "";

const restoredType =
    restored.type ||
    restored.file.type ||
    "";


console.log("メディアtype照合:", {
    id,
    originalType: original.type,
    originalFileType: original.file.type,
    restoredType: restored.type,
    restoredFileType: restored.file.type
});


// 両方にタイプ情報がある場合だけ比較する
if(
    originalType &&
    restoredType &&
    originalType !== restoredType
){
    throw new Error(
        "メディア情報が一致しません: " +
        id + " / type"
    );
}

// ファイルサイズは必ず照合する
if(
    original.file.size !== restored.file.size
){
    throw new Error(
        "メディア情報が一致しません: " +
        id + " / size"
    );
}

        /* メディア本体の実データを照合 */

        const originalHash = await calculateSHA256(
            original.file
        );

        const restoredHash = await calculateSHA256(
            restored.file
        );

        if(originalHash !== restoredHash){
            throw new Error(
                "メディアの実ファイルが一致しません: " + id
            );
        }

    }

    return true;

}




/* =========================================================
   保護用ZIP作成・再検査
   この関数はファイル保存を行わない
========================================================= */


async function createSafetyBackupFile(){

    if(
        !window.BackupManager ||
        typeof window.BackupManager.createZipBlob !== "function"
    ){
        throw new Error(
            "ZIP作成機能が見つかりません。"
        );
    }

    if(
        typeof window.BackupManager.inspectBackupFile !== "function"
    ){
        throw new Error(
            "ZIP検査機能が見つかりません。"
        );
    }


    /* 最新状態を取得 */

    const inspected =
        await inspectCurrentData();

    const snapshot =
        inspected.snapshot;


    if(
        !snapshot ||
        !snapshot.mainData ||
        !Array.isArray(snapshot.localStorage) ||
        !Array.isArray(snapshot.media)
    ){
        throw new Error(
            "バックアップ対象データを取得できませんでした。"
        );
    }


    /* ZIP作成用データ */

    const backupData =
        createSafetyBackupData(snapshot);


    /* ZIP作成 */

    const zipBlob =
        await window.BackupManager.createZipBlob(
            backupData
        );

    if(
        !(zipBlob instanceof Blob) ||
        zipBlob.size <= 0
    ){
        throw new Error(
            "保護用ZIPを作成できませんでした。"
        );
    }


    /* ファイル名 */

    const now = new Date();

    const date =
        now.getFullYear() +
        String(now.getMonth() + 1).padStart(2,"0") +
        String(now.getDate()).padStart(2,"0") +
        "_" +
        String(now.getHours()).padStart(2,"0") +
        String(now.getMinutes()).padStart(2,"0") +
        String(now.getSeconds()).padStart(2,"0");

    const fileName =
        "推し活手帳_復元前保護バックアップ_" +
        date +
        ".zip";


    /* ZIPをFile化 */

    const file = new File(
        [zipBlob],
        fileName,
        {
            type:"application/zip"
        }
    );


    /* ZIPを読み直して検査 */

    const checked =
        await window.BackupManager.inspectBackupFile(
            file
        );

    if(
        !checked ||
        !checked.report ||
        checked.report.valid !== true ||
        !checked.backupData
    ){
        throw new Error(
            "保護用ZIPの検査に失敗しました。"
        );
    }


    const report =
        checked.report;


    /* メインデータ項目名 */

    const expectedMainKeys =
        Object.keys(snapshot.mainData);

    if(
        !sameStringItems(
            report.mainDataItems,
            expectedMainKeys
        )
    ){
        throw new Error(
            "メインデータの項目が一致しません。"
        );
    }


    /* localStorage全キー */

    const expectedLocalKeys =
        snapshot.localStorage.map(
            item => item.key
        );

    if(
        !sameStringItems(
            report.localStorageItems,
            expectedLocalKeys
        )
    ){
        throw new Error(
            "localStorageのキーが一致しません。"
        );
    }


    /* メディア件数 */

    if(
        report.mediaCount !== snapshot.media.length
    ){
        throw new Error(
            "メディアの件数が一致しません。"
        );
    }


    /* メディア合計サイズ */

    const expectedMediaSize =
        snapshot.media.reduce(
            (sum,item) => sum + item.file.size,
            0
        );

    if(
        report.mediaSize !== expectedMediaSize
    ){
        throw new Error(
            "メディアの合計サイズが一致しません。"
        );
    }


    /* ZIP内エントリー数 */

    const expectedEntryCount =
        snapshot.media.length + 1;

    if(
        report.zipEntryCount !== expectedEntryCount
    ){
        throw new Error(
            "ZIP内のファイル数が一致しません。"
        );
    }


    /* CRC検査数 */

    if(
        report.checkedCRCCount !== expectedEntryCount
    ){
        throw new Error(
            "ZIP内ファイルのCRC検査数が一致しません。"
        );
    }


    /* =================================================
       実データの完全照合
    ================================================= */

    if(
        typeof verifyBackupContent !== "function"
    ){
        throw new Error(
            "実データ照合機能が見つかりません。"
        );
    }

    await verifyBackupContent(
        snapshot,
        checked.backupData
    );


    /* 検査済みデータを返す */

    return {

        file:file,

        report:report,

        snapshotReport:inspected.report,

        snapshot:snapshot

    };

}


/* =========================================================
   公開
========================================================= */


window.BackupSafety = {

    inspectCurrentData,

    createSafetyBackupFile,

    verifyBackupContent

};


})();
