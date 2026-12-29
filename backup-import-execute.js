
/* =========================================================
   推し活手帳
   安全なバックアップ取り込み実行
   既存データは上書き・削除しない
   失敗時は今回追加したデータだけを巻き戻す
========================================================= */

(function(){
"use strict";

const DB_NAME = "oshi_app_media";
const DB_VERSION = 1;
const STORE_NAME = "media";
const MAIN_KEY = "oshi_app_data";

/* 今回の取り込み処理を識別する一時項目 */
const IMPORT_TOKEN_FIELD = "__backupImportToken";


/* =========================================================
   JSON比較
========================================================= */

function toJSON(value){
    return JSON.stringify(value);
}

function readCurrentMainData(){

    const raw =
        localStorage.getItem(MAIN_KEY);

    /* メインデータが存在しない場合 */

    if(raw === null){
        return {};
    }

    let data;

    try{

        data = JSON.parse(raw);

    }catch(error){

        throw new Error(
            "PC側のメインデータを解析できません。"
        );

    }

    if(
        !data ||
        typeof data !== "object" ||
        Array.isArray(data)
    ){

        throw new Error(
            "PC側のメインデータ形式が不正です。"
        );

    }

    return data;

}


/* =========================================================
   取り込み前のPCデータが変化していないか確認
========================================================= */

function assertMainDataUnchanged(baseline){

    const current = readCurrentMainData();

    if(toJSON(current) !== baseline){
        throw new Error(
            "検査後にPCのメインデータが変更されています。安全のため取り込みを中止しました。"
        );
    }

    return current;
}


/* =====================================================
   既存のお金データが保持されているか検査
===================================================== */


function assertExistingMoneyDataPreserved(
    current,
    candidate,
    path,
    choices,
    pathParts
){

    const label = path || "money";

    const conflictChoices =
        choices &&
        typeof choices === "object"
            ? choices
            : {};

    const currentPath = Array.isArray(pathParts)
        ? pathParts
        : [label];

    function isBackupChoice(parts, identity){

        const key = JSON.stringify([
            parts,
            identity
        ]);

        return conflictChoices[key] === "backup";
    }

    /* 配列 */

    if(Array.isArray(current)){

        if(!Array.isArray(candidate)){
            throw new Error(
                label + "：既存の配列が失われています"
            );
        }

        if(candidate.length < current.length){
            throw new Error(
                label + "：既存データが減少しています"
            );
        }

        for(let i = 0; i < current.length; i++){

            const item = current[i];

            /* ID付き競合はIDで確認 */

            if(
                item &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                Object.prototype.hasOwnProperty.call(item, "id") &&
                isBackupChoice(currentPath, item.id)
            ){

                const exists = candidate.some(candidateItem =>
                    candidateItem &&
                    typeof candidateItem === "object" &&
                    !Array.isArray(candidateItem) &&
                    String(candidateItem.id) === String(item.id)
                );

                if(!exists){
                    throw new Error(
                        label +
                        "：選択した競合IDが失われています：" +
                        String(item.id)
                    );
                }

                continue;
            }

            assertExistingMoneyDataPreserved(
                item,
                candidate[i],
                label + "[" + i + "]",
                conflictChoices,
                currentPath
            );

        }

        return;
    }

    /* オブジェクト */

    if(
        current !== null &&
        typeof current === "object"
    ){

        if(
            candidate === null ||
            typeof candidate !== "object" ||
            Array.isArray(candidate)
        ){

            throw new Error(
                label + "：既存のオブジェクト形式が変更されています"
            );

        }

        for(const key of Object.keys(current)){

            if(!Object.prototype.hasOwnProperty.call(candidate, key)){

                throw new Error(
                    label + "." + key +
                    "：既存の項目が失われています"
                );

            }

            assertExistingMoneyDataPreserved(
                current[key],
                candidate[key],
                label + "." + key,
                conflictChoices,
                currentPath.concat(key)
            );

        }

        return;
    }

    /* 文字列・数値・真偽値・null */

    if(isBackupChoice(currentPath, null)){
        return;
    }

    if(!Object.is(current, candidate)){

        throw new Error(
            label + "：既存の値が変更されています"
        );

    }

}



/* =========================================================
   IndexedDBを開く
   DBやストアの新規作成・変更はしない
========================================================= */

function openMediaDB(){

    return new Promise((resolve,reject)=>{

        const request = indexedDB.open(DB_NAME,DB_VERSION);

        request.onupgradeneeded = function(){

            request.transaction.abort();

            reject(new Error(
                "メディアDBの構成が想定と異なります。"
            ));

        };

        request.onsuccess = function(){

            const db = request.result;

            if(!db.objectStoreNames.contains(STORE_NAME)){
                db.close();
                reject(new Error(
                    "メディア保存領域が見つかりません。"
                ));
                return;
            }

            resolve(db);

        };

        request.onerror = function(){
            reject(request.error || new Error(
                "メディアDBを開けませんでした。"
            ));
        };

        request.onblocked = function(){
            reject(new Error(
                "メディアDBが別の処理で使用中です。"
            ));
        };

    });

}


/* =========================================================
   メディアを追加専用で取り込む
   add() で追加する
   既存IDは絶対に上書きしない
   今回追加したデータには一時識別印を付ける
========================================================= */

async function addMediaWithoutOverwrite(records){

    if(!Array.isArray(records)){
        throw new Error("取り込みメディア一覧が正しくありません。");
    }

    for(const item of records){

        if(
            !item ||
            item.id === undefined ||
            item.id === null ||
            !(item.file instanceof Blob)
        ){
            throw new Error(
                "取り込み対象に不正なメディアがあります。"
            );
        }

        /* 予約済み項目が元データにあれば中止 */

        if(
            Object.prototype.hasOwnProperty.call(
                item,
                IMPORT_TOKEN_FIELD
            )
        ){
            throw new Error(
                "取り込みメディアに予約済みの内部項目が含まれています。安全のため中止しました。"
            );
        }

    }


    const importToken =
        "backup-import-" +
        Date.now() + "-" +
        Math.random().toString(36).slice(2);


    const db = await openMediaDB();

    return new Promise((resolve,reject)=>{

        let transaction;

        try{
            transaction = db.transaction(STORE_NAME,"readwrite");
        }catch(error){
            db.close();
            reject(error);
            return;
        }

        const store = transaction.objectStore(STORE_NAME);

        let index = 0;
        let added = 0;
        let skipped = 0;
        const addedIds = [];
        let finished = false;


        function fail(error){

            if(finished) return;

            finished = true;

            try{
                transaction.abort();
            }catch(ignore){}

            db.close();

            reject(error instanceof Error ? error : new Error(
                "メディアの追加に失敗しました。"
            ));

        }


        function next(){

            if(finished) return;

            if(index >= records.length){
                return;
            }

            const item = records[index++];


            let getRequest;

            try{
                getRequest = store.get(item.id);
            }catch(error){
                fail(error);
                return;
            }


            getRequest.onsuccess = function(){

                if(getRequest.result){

                    /* 既存IDは変更せず、そのままスキップ */

                    skipped++;
                    next();
                    return;

                }


                let addRequest;

                try{

                    /*
                       元のデータを複製し、
                       今回の取り込み処理だけを識別する印を付ける。

                       add() を使うため、
                       既存IDのデータは上書きされない。
                    */

                    const markedItem = {
                        ...item,
                        [IMPORT_TOKEN_FIELD]:importToken
                    };

                    addRequest = store.add(markedItem);

                }catch(error){

                    fail(error);
                    return;

                }


                addRequest.onsuccess = function(){

                    added++;
                    addedIds.push(item.id);
                    next();

                };


                addRequest.onerror = function(event){

                    if(
                        addRequest.error &&
                        addRequest.error.name === "ConstraintError"
                    ){

                        /* 重複IDはスキップ */

                        event.preventDefault();
                        event.stopPropagation();

                        skipped++;
                        next();
                        return;

                    }

                    fail(addRequest.error || new Error(
                        "メディア追加エラー"
                    ));

                };

            };


            getRequest.onerror = function(){
                fail(getRequest.error || new Error(
                    "既存メディアの確認に失敗しました。"
                ));
            };

        }


        transaction.oncomplete = function(){

            if(finished) return;

            finished = true;
            db.close();

            resolve({
                added:added,
                skipped:skipped,
                addedIds:addedIds,
                importToken:importToken
            });

        };


        transaction.onerror = function(){

            if(finished) return;

            fail(transaction.error || new Error(
                "メディア保存処理に失敗しました。"
            ));

        };


        transaction.onabort = function(){

            if(finished) return;

            finished = true;
            db.close();

            reject(transaction.error || new Error(
                "メディア保存処理が中止されました。"
            ));

        };


        next();

    });

}




/* =========================================================
   今回追加したメディアだけを取り消す
   IDと一時識別印の両方が一致した場合だけ削除
========================================================= */

async function rollbackAddedMedia(addedIds, importToken){

    if(!Array.isArray(addedIds) || addedIds.length === 0){
        return {
            success:true,
            removed:0,
            skipped:0
        };
    }

    if(!importToken){
        throw new Error("巻き戻し識別情報がありません。");
    }


    const db = await openMediaDB();

    return new Promise((resolve,reject)=>{

        let transaction;

        try{
            transaction = db.transaction(STORE_NAME,"readwrite");
        }catch(error){
            db.close();
            reject(error);
            return;
        }

        const store = transaction.objectStore(STORE_NAME);

        let index = 0;
        let removed = 0;
        let skipped = 0;
        let finished = false;


        function fail(error){

            if(finished) return;

            finished = true;

            try{
                transaction.abort();
            }catch(ignore){}

            db.close();

            reject(error instanceof Error ? error : new Error(
                "追加メディアの巻き戻しに失敗しました。"
            ));

        }


        function next(){

            if(finished) return;

            if(index >= addedIds.length){
                return;
            }

            const id = addedIds[index++];


            let getRequest;

            try{
                getRequest = store.get(id);
            }catch(error){
                fail(error);
                return;
            }


            getRequest.onsuccess = function(){

                const current = getRequest.result;


                /* 既に存在しない場合は何もしない */

                if(!current){
                    skipped++;
                    next();
                    return;
                }


                /*
                   IDだけでは削除しない。
                   今回の取り込み処理の識別印も一致した場合だけ削除。
                */

                if(
                    current[IMPORT_TOKEN_FIELD] !== importToken
                ){
                    skipped++;
                    next();
                    return;
                }


                const deleteRequest = store.delete(id);

                deleteRequest.onsuccess = function(){
                    removed++;
                    next();
                };

                deleteRequest.onerror = function(){
                    fail(deleteRequest.error);
                };

            };


            getRequest.onerror = function(){
                fail(getRequest.error);
            };

        }


        transaction.oncomplete = function(){

            if(finished) return;

            finished = true;
            db.close();

            resolve({
                success:true,
                removed:removed,
                skipped:skipped
            });

        };


        transaction.onerror = function(){
            fail(transaction.error);
        };


        transaction.onabort = function(){

            if(finished) return;

            finished = true;
            db.close();

            reject(transaction.error || new Error(
                "追加メディアの巻き戻しが中止されました。"
            ));

        };


        next();

    });

}


/* =========================================================
   成功時に一時識別印を取り除く
   IDと識別印が一致するデータだけを更新
========================================================= */

async function finalizeAddedMedia(addedIds, importToken){

    if(!Array.isArray(addedIds) || addedIds.length === 0){
        return {
            success:true,
            finalized:0
        };
    }

    if(!importToken){
        throw new Error("一時識別印の確認情報がありません。");
    }


    const db = await openMediaDB();

    return new Promise((resolve,reject)=>{

        let transaction;

        try{
            transaction = db.transaction(STORE_NAME,"readwrite");
        }catch(error){
            db.close();
            reject(error);
            return;
        }

        const store = transaction.objectStore(STORE_NAME);

        let index = 0;
        let finalized = 0;
        let finished = false;


        function fail(error){

            if(finished) return;

            finished = true;

            try{
                transaction.abort();
            }catch(ignore){}

            db.close();

            reject(error instanceof Error ? error : new Error(
                "一時識別印の解除に失敗しました。"
            ));

        }


        function next(){

            if(finished) return;

            if(index >= addedIds.length){
                return;
            }

            const id = addedIds[index++];


            let getRequest;

            try{
                getRequest = store.get(id);
            }catch(error){
                fail(error);
                return;
            }


            getRequest.onsuccess = function(){

                const current = getRequest.result;


                if(
                    !current ||
                    current[IMPORT_TOKEN_FIELD] !== importToken
                ){
                    fail(new Error(
                        "追加メディアの識別確認に失敗しました。"
                    ));
                    return;
                }


                /*
                   今回の識別印だけを取り除く。
                   それ以外のメディア内容は保持する。

                   put() は今回追加したデータの識別印解除に限って使用。
                   既存データの取り込み・上書きには使用しない。
                */

                delete current[IMPORT_TOKEN_FIELD];


                let putRequest;

                try{
                    putRequest = store.put(current);
                }catch(error){
                    fail(error);
                    return;
                }


                putRequest.onsuccess = function(){
                    finalized++;
                    next();
                };

                putRequest.onerror = function(){
                    fail(putRequest.error);
                };

            };


            getRequest.onerror = function(){
                fail(getRequest.error);
            };

        }


        transaction.oncomplete = function(){

            if(finished) return;

            finished = true;
            db.close();

            resolve({
                success:true,
                finalized:finalized
            });

        };


        transaction.onerror = function(){
            fail(transaction.error);
        };


        transaction.onabort = function(){

            if(finished) return;

            finished = true;
            db.close();

            reject(transaction.error || new Error(
                "一時識別印の解除が中止されました。"
            ));

        };


        next();

    });

}


/* =========================================================
   メインデータを取り込み前の状態へ戻す
   取り込み後に別の変更があれば上書きしない

   baselineRaw：
   取り込み前のlocalStorageの生文字列

   candidateJSON：
   今回保存しようとした取り込み候補
========================================================= */

function rollbackMainData(
    baselineRaw,
    candidateJSON
){

    const currentRaw =
        localStorage.getItem(MAIN_KEY);

    /* すでに取り込み前の状態なら復元不要 */

    if(currentRaw === baselineRaw){

        return {
            success: true,
            message: "すでに取り込み前の状態です。"
        };

    }

    /* 今回の取り込み結果と一致しなければ触らない */

    if(currentRaw !== candidateJSON){

        return {
            success: false,
            message:
                "別の変更が確認されたため、メインデータには触れていません。"
        };

    }

    /* 取り込み前にキーが存在しなかった場合 */

    if(baselineRaw === null){

        localStorage.removeItem(MAIN_KEY);

        if(
            localStorage.getItem(MAIN_KEY) !== null
        ){

            throw new Error(
                "メインデータの削除確認に失敗しました。"
            );

        }

        return {
            success: true,
            message: "今回追加したメインデータを取り消しました。"
        };

    }

    /* 取り込み前の内容に戻す */

    localStorage.setItem(
        MAIN_KEY,
        baselineRaw
    );

    /* 復元後の確認 */

    if(
        localStorage.getItem(MAIN_KEY) !== baselineRaw
    ){

        throw new Error(
            "メインデータの復元確認に失敗しました。"
        );

    }

    return {
        success: true,
        message: "取り込み前のメインデータに復元しました。"
    };

}


/* =========================================================
   メディアIDの保存後確認
========================================================= */

async function verifyMediaIds(expectedRecords){

    if(!Array.isArray(expectedRecords)){
        throw new Error(
            "保存後検査の対象メディア一覧が不正です。"
        );
    }

    if(
        !globalThis.crypto ||
        !globalThis.crypto.subtle
    ){
        throw new Error(
            "メディアの保存後検査に必要なSHA-256機能がありません。"
        );
    }

    function calculateHash(blob){

        if(!(blob instanceof Blob)){
            throw new Error(
                "保存後検査対象の実ファイルが不正です。"
            );
        }

        return blob.arrayBuffer().then(buffer =>
            globalThis.crypto.subtle.digest(
                "SHA-256",
                buffer
            )
        ).then(hashBuffer =>
            Array.from(new Uint8Array(hashBuffer))
                .map(byte =>
                    byte.toString(16).padStart(2,"0")
                )
                .join("")
        );

    }

    function normalizeMetadata(item){

        const result = {};

        for(const key of Object.keys(item).sort()){

            if(
                key === "file" ||
                key === "backupPath" ||
                key === IMPORT_TOKEN_FIELD
            ){
                continue;
            }

            result[key] = item[key];

        }

        function sortObject(value){

            if(Array.isArray(value)){
                return value.map(sortObject);
            }

            if(
                value &&
                typeof value === "object" &&
                !(value instanceof Blob)
            ){

                const sorted = {};

                for(const key of Object.keys(value).sort()){
                    sorted[key] = sortObject(value[key]);
                }

                return sorted;

            }

            return value;

        }

        return JSON.stringify(sortObject(result));

    }

    const db = await openMediaDB();

    const savedRecords = await new Promise((resolve,reject)=>{

        let transaction;

        try{
            transaction = db.transaction(STORE_NAME,"readonly");
        }catch(error){
            db.close();
            reject(error);
            return;
        }

        const store = transaction.objectStore(STORE_NAME);
        const results = [];
        let failed = false;

        for(const item of expectedRecords){

            if(
                !item ||
                item.id === undefined ||
                item.id === null
            ){
                failed = true;
                break;
            }

            const request = store.get(item.id);

            request.onsuccess = function(){
                results.push({
                    expected:item,
                    actual:request.result || null
                });
            };

            request.onerror = function(){
                failed = true;

                try{
                    transaction.abort();
                }catch(ignore){}
            };

        }

        transaction.oncomplete = function(){

            db.close();

            if(failed){
                reject(new Error(
                    "メディア保存後の読み取りに失敗しました。"
                ));
                return;
            }

            resolve(results);

        };

        transaction.onerror = function(){

            db.close();

            reject(transaction.error || new Error(
                "メディア保存後の検査に失敗しました。"
            ));

        };

        transaction.onabort = function(){

            db.close();

            reject(transaction.error || new Error(
                "メディア保存後の検査が中止されました。"
            ));

        };

    });

    let checked = 0;

    for(const pair of savedRecords){

        const expected = pair.expected;
        const actual = pair.actual;

        if(!actual){
            throw new Error(
                "取り込み後に確認できないメディアがあります: " +
                String(expected.id)
            );
        }

        if(!(actual.file instanceof Blob)){
            throw new Error(
                "保存後の実ファイルが確認できません: " +
                String(expected.id)
            );
        }

        const expectedHash =
            await calculateHash(expected.file);

        const actualHash =
            await calculateHash(actual.file);

        if(expectedHash !== actualHash){
            throw new Error(
                "保存後の写真・動画の内容が一致しません: " +
                String(expected.id)
            );
        }

        if(
            normalizeMetadata(expected) !==
            normalizeMetadata(actual)
        ){
            throw new Error(
                "保存後のメディア保存情報が一致しません: " +
                String(expected.id)
            );
        }

        checked++;

    }

    return {
        checked:checked,
        verified:true
    };

}




/* =========================================================
   保護バックアップを保存して、保存後に再検査
========================================================= */


async function saveAndVerifySafetyBackup(){

    if(
        !window.BackupSafety ||
        typeof BackupSafety.createSafetyBackupFile !== "function" ||
        typeof BackupSafety.verifyBackupContent !== "function"
    ){
        throw new Error(
            "保護バックアップの検査機能がありません。"
        );
    }

    if(
        !window.BackupManager ||
        typeof BackupManager.inspectBackupFile !== "function"
    ){
        throw new Error(
            "ZIP再検査機能がありません。"
        );
    }

    if(typeof window.showSaveFilePicker !== "function"){
        throw new Error(
            "安全な保存先を選択できません。対応ブラウザで開き直してください。"
        );
    }

    /* =====================
       元データから保護ZIPを作成
    ===================== */

    const safetyResult =
        await BackupSafety.createSafetyBackupFile();

    if(
        !safetyResult ||
        !safetyResult.file ||
        !safetyResult.report ||
        safetyResult.report.valid !== true ||
        !safetyResult.snapshot
    ){
        throw new Error(
            "保護バックアップの作成に失敗しました。"
        );
    }

    /* =====================
       保存先を選択
    ===================== */

    const handle = await window.showSaveFilePicker({

        suggestedName:
            "推し活手帳_復元前保護バックアップ.zip",

        types: [{
            description: "ZIPバックアップ",
            accept: {
                "application/zip": [".zip"]
            }
        }]

    });

    /* =====================
       ZIPを保存
    ===================== */

    let writable = null;

    try{

        writable = await handle.createWritable();

        await writable.write(safetyResult.file);

        await writable.close();

        writable = null;

    }catch(error){

        if(writable){

            try{
                await writable.abort();
            }catch(abortError){
                console.error(abortError);
            }

        }

        throw error;

    }

    /* =====================
       保存先から読み戻す
    ===================== */

    const savedFile = await handle.getFile();

    if(savedFile.size !== safetyResult.file.size){
        throw new Error(
            "保存前後のZIP容量が一致しません。"
        );
    }

    const savedInspection =
        await BackupManager.inspectBackupFile(savedFile);

    if(
        !savedInspection ||
        !savedInspection.report ||
        savedInspection.report.valid !== true ||
        !savedInspection.backupData
    ){
        throw new Error(
            "保存先から読み戻したZIPの検査に失敗しました。"
        );
    }

    const originalReport = safetyResult.report;
    const savedReport = savedInspection.report;

    /* =====================
       検査項目の一致確認
    ===================== */

    function sameItems(a, b){

        if(
            !Array.isArray(a) ||
            !Array.isArray(b) ||
            a.length !== b.length
        ){
            return false;
        }

        const left = [...a].sort();
        const right = [...b].sort();

        return left.every(
            (value, index) => value === right[index]
        );

    }

    if(!sameItems(
        originalReport.mainDataItems,
        savedReport.mainDataItems
    )){
        throw new Error(
            "保存後のメインデータ項目が一致しません。"
        );
    }

    if(!sameItems(
        originalReport.localStorageItems,
        savedReport.localStorageItems
    )){
        throw new Error(
            "保存後のlocalStorage項目が一致しません。"
        );
    }

    if(
        originalReport.mediaCount !== savedReport.mediaCount ||
        originalReport.mediaSize !== savedReport.mediaSize ||
        originalReport.zipEntryCount !== savedReport.zipEntryCount ||
        originalReport.checkedCRCCount !== savedReport.checkedCRCCount
    ){
        throw new Error(
            "保存前後のZIP検査結果が一致しません。"
        );
    }

    /* =====================
       元データと読み戻しデータの完全照合
    ===================== */

    const contentVerified =
        await BackupSafety.verifyBackupContent(
            safetyResult.snapshot,
            savedInspection.backupData
        );

    if(contentVerified !== true){
        throw new Error(
            "保存先から読み戻したデータが元データと一致しません。"
        );
    }

    /* =====================
       全検査成功
    ===================== */

    return {

        fileName: savedFile.name,

        fileSize: savedFile.size,

        report: savedReport,

        verified: true

    };

}



/* =========================================================
   実行
========================================================= */





async function executeImport(preview){

    if(!preview){
        throw new Error(
            "スマホZIPの検査結果がありません。先にZIPを選択してください。"
        );
    }

    if(
        !window.BackupImportPlan ||
        typeof window.BackupImportPlan.createImportPlan !== "function"
    ){
        throw new Error(
            "取り込み計画機能が見つかりません。"
        );
    }

    if(
        !window.BackupManager ||
        typeof window.BackupManager.getSources !== "function"
    ){
        throw new Error(
            "バックアップ項目の登録情報が見つかりません。"
        );
    }

    /* 現在のデータを取得 */

    const baselineData = readCurrentMainData();
    const baseline = toJSON(baselineData);
    const baselineRaw = localStorage.getItem(MAIN_KEY);


    const CHILDREN_KEY = "oshi_app_children";
    const CHILDREN_SELECTED_KEY =
        "oshi_app_children_selected";

    const baselineChildrenRaw =
        localStorage.getItem(CHILDREN_KEY);

    const baselineSelectedRaw =
        localStorage.getItem(CHILDREN_SELECTED_KEY);

/* 取り込み計画を作成 */

const conflictChoices =
    preview.conflictChoices &&
    typeof preview.conflictChoices === "object"
        ? preview.conflictChoices
        : {};

const plan =
    await BackupImportPlan.createImportPlan(
        preview,
        conflictChoices
    );


    console.log(
    "【写真復元・実行直前診断】",
    {
        selectedMedia:
            preview.selectedMedia,

        mediaAdd:
            plan.mediaAdd,

        mediaAddCount:
            plan.mediaAdd?.length,

        plannerPhotos:
            plan.mainDataCandidate?.plannerPhotos,

        plannerPhotosCount:
            plan.mainDataCandidate?.plannerPhotos?.length
    }
);







    if(
        !plan ||
        plan.mode !== "READ_ONLY_PLAN" ||
        !plan.mainDataCandidate ||
        !Array.isArray(plan.mediaAdd)
    ){
        throw new Error(
            "取り込み計画の形式が正しくありません。"
        );
    }



/* =================================================
   1日手帳の写真配置・実ファイル診断
================================================= */

console.log(
    "【写真復元診断】取り込み計画",
    {
        plannerPhotos:
            plan.mainDataCandidate.plannerPhotos,

        plannerPhotosCount:
            Array.isArray(
                plan.mainDataCandidate.plannerPhotos
            )
                ? plan.mainDataCandidate.plannerPhotos.length
                : "配列ではありません",

        plannerPhotoIds:
            Array.isArray(
                plan.mainDataCandidate.plannerPhotos
            )
                ? plan.mainDataCandidate.plannerPhotos.map(
                    item => item?.id
                )
                : [],

        mediaAddCount:
            plan.mediaAdd.length,

        mediaAddIds:
            plan.mediaAdd.map(
                item => item?.id
            )
    }
);






if(plan.errors && plan.errors.length){
    throw new Error(
        "取り込み計画にエラーがあるため中止しました。\n\n" +
        plan.errors.join("\n")
    );
}


    /* =================================================
       localStorageの許可項目を登録情報から取得
    ================================================= */

    const registeredLocalStorageKeys = new Set(
        window.BackupManager.getSources()
            .filter(source =>
                source.storage === "localStorage" &&
                source.id !== "main" &&
                typeof source.key === "string"
            )
            .map(source => source.key)
    );

    const localStorageAdd =
        Array.isArray(plan.localStorageAdd)
            ? plan.localStorageAdd
            : [];

    const childrenAddItem =
        localStorageAdd.find(
            item => item && item.key === CHILDREN_KEY
        );

    const selectedAddItem =
        localStorageAdd.find(
            item => item && item.key === CHILDREN_SELECTED_KEY
        );

    const genericLocalStorageItems =
        localStorageAdd.filter(
            item =>
                item &&
                item.key !== CHILDREN_KEY &&
                item.key !== CHILDREN_SELECTED_KEY
        );

    /* 未登録キー・重複キーを拒否 */

    const checkedKeys = new Set();

    for(const item of localStorageAdd){

        if(
            !item ||
            typeof item.key !== "string" ||
            !registeredLocalStorageKeys.has(item.key)
        ){
            throw new Error(
                "未登録のlocalStorage項目があるため中止しました。"
            );
        }

        if(checkedKeys.has(item.key)){
            throw new Error(
                "同じlocalStorage項目が重複しています: " +
                item.key
            );
        }

        checkedKeys.add(item.key);

    }


    /* =================================================
       子どもデータの追加候補を検証
    ================================================= */

    let childrenCandidateRaw = null;
    let childrenCandidate = null;

    if(childrenAddItem){

        if(
            childrenAddItem.mergeMode !== "children" ||
            !Array.isArray(childrenAddItem.value) ||
            !Array.isArray(childrenAddItem.addedIds) ||
            !Array.isArray(childrenAddItem.newChildIds) ||
            typeof childrenAddItem.containerAdded !== "boolean"
        ){
            throw new Error(
                "子どもの追加候補の形式が正しくありません。"
            );
        }

        if(
            localStorage.getItem(CHILDREN_KEY) !==
            baselineChildrenRaw
        ){
            throw new Error(
                "子どもデータが計画作成中に変更されたため中止しました。"
            );
        }

        let currentChildren = [];

        if(baselineChildrenRaw !== null){

            try{
                currentChildren =
                    JSON.parse(baselineChildrenRaw);
            }catch(error){
                throw new Error(
                    "PC側の子どもデータを読み取れません。"
                );
            }

            if(!Array.isArray(currentChildren)){
                throw new Error(
                    "PC側の子どもデータが配列ではありません。"
                );
            }

        }

        const candidateChildren =
            childrenAddItem.value;

        const currentMap = new Map();
        const candidateMap = new Map();

        function getChildId(child){

            if(
                !child ||
                typeof child !== "object" ||
                Array.isArray(child) ||
                !Object.prototype.hasOwnProperty.call(
                    child,
                    "id"
                ) ||
                child.id === undefined ||
                child.id === null
            ){
                throw new Error(
                    "子どもデータにIDがありません。"
                );
            }

            return String(child.id);

        }

        /* PC側のIDを確認 */

        for(const child of currentChildren){

            const id = getChildId(child);

            if(currentMap.has(id)){
                throw new Error(
                    "PC側の子どもIDが重複しています: " + id
                );
            }

            currentMap.set(id, child);

        }

        /* 取り込み候補のIDを確認 */

        for(const child of candidateChildren){

            const id = getChildId(child);

            if(candidateMap.has(id)){
                throw new Error(
                    "取り込み候補の子どもIDが重複しています: " + id
                );
            }

            candidateMap.set(id, child);

        }

        /*
           既存データの追加専用検査

           ・既存の値は変更しない
           ・既存の配列項目は変更しない
           ・配列末尾への追加だけ許可
           ・オブジェクトへの新規キー追加だけ許可
           ・既存キーの削除は禁止
        */

        function assertChildAddition(
            original,
            candidate,
            path
        ){

            if(Array.isArray(original)){

                if(!Array.isArray(candidate)){
                    throw new Error(
                        path + "：既存の配列形式が変更されています。"
                    );
                }

                if(candidate.length < original.length){
                    throw new Error(
                        path + "：既存の配列項目が失われています。"
                    );
                }

                for(let i = 0; i < original.length; i++){

                    if(
                        toJSON(original[i]) !==
                        toJSON(candidate[i])
                    ){
                        throw new Error(
                            path + "[" + i +
                            "]：既存の配列項目が変更されています。"
                        );
                    }

                }

                return;
            }

            if(
                original !== null &&
                typeof original === "object"
            ){

                if(
                    candidate === null ||
                    typeof candidate !== "object" ||
                    Array.isArray(candidate)
                ){
                    throw new Error(
                        path + "：既存のオブジェクト形式が変更されています。"
                    );
                }

                for(const key of Object.keys(original)){

                    if(
                        !Object.prototype.hasOwnProperty.call(
                            candidate,
                            key
                        )
                    ){
                        throw new Error(
                            path + "." + key +
                            "：既存データが失われています。"
                        );
                    }

                    assertChildAddition(
                        original[key],
                        candidate[key],
                        path + "." + key
                    );

                }

                return;
            }

            if(
                toJSON(original) !==
                toJSON(candidate)
            ){
                throw new Error(
                    path + "：既存の値が変更されています。"
                );
            }

        }

        /* 既存の子どもが全員残っているか確認 */

        const actualAddedIds = [];
        const actualNewChildIds = [];

        for(const [id, currentChild] of currentMap){

            if(!candidateMap.has(id)){
                throw new Error(
                    "既存の子どもが取り込み候補から失われています: " +
                    id
                );
            }

            const candidateChild =
                candidateMap.get(id);

            assertChildAddition(
                currentChild,
                candidateChild,
                "children[" + id + "]"
            );

            if(
                toJSON(currentChild) !==
                toJSON(candidateChild)
            ){
                actualAddedIds.push(id);
            }

        }

        /* 新しい子どもを確認 */

        for(const [id] of candidateMap){

            if(!currentMap.has(id)){

                actualAddedIds.push(id);
                actualNewChildIds.push(id);

            }

        }

        /* 追加IDの整合性 */

        const expectedAddedIds =
            childrenAddItem.addedIds.map(String);

        const expectedNewChildIds =
            childrenAddItem.newChildIds.map(String);

        function sortedIds(ids){

            return ids.slice().sort();

        }

        if(
            toJSON(sortedIds(actualAddedIds)) !==
            toJSON(sortedIds(expectedAddedIds))
        ){
            throw new Error(
                "子どもの追加IDと取り込み候補が一致しません。"
            );
        }

        if(
            toJSON(sortedIds(actualNewChildIds)) !==
            toJSON(sortedIds(expectedNewChildIds))
        ){
            throw new Error(
                "新しい子どものIDと取り込み候補が一致しません。"
            );
        }

        /* 空の保存容器の追加を確認 */

        if(childrenAddItem.containerAdded){

            if(
                baselineChildrenRaw !== null ||
                currentChildren.length !== 0 ||
                candidateChildren.length !== 0 ||
                actualAddedIds.length !== 0
            ){
                throw new Error(
                    "空の子どもデータ保存容器の追加条件が一致しません。"
                );
            }

        }else if(actualAddedIds.length === 0){

            throw new Error(
                "子どもの追加対象がありません。"
            );

        }

        childrenCandidate =
            candidateChildren;

        childrenCandidateRaw =
            JSON.stringify(candidateChildren);

        if(typeof childrenCandidateRaw !== "string"){
            throw new Error(
                "子どもデータを保存形式に変換できません。"
            );
        }

    }





    /* =================================================
       選択中の子どもの追加候補を検証
    ================================================= */

    let selectedCandidateRaw = null;

    if(selectedAddItem){

        if(
            typeof selectedAddItem.value !== "string"
        ){
            throw new Error(
                "選択中の子どもIDが正しくありません。"
            );
        }

        if(
            localStorage.getItem(CHILDREN_SELECTED_KEY) !==
            baselineSelectedRaw
        ){
            throw new Error(
                "選択中の子どもが計画作成中に変更されたため中止しました。"
            );
        }

        const availableChildren =
            childrenCandidate ||
            (
                baselineChildrenRaw === null
                    ? []
                    : JSON.parse(baselineChildrenRaw)
            );

        if(
            !Array.isArray(availableChildren) ||
            !availableChildren.some(
                child =>
                    child &&
                    Object.prototype.hasOwnProperty.call(
                        child,
                        "id"
                    ) &&
                    child.id !== undefined &&
                    child.id !== null &&
                    String(child.id) ===
                    selectedAddItem.value
            )
        ){
            throw new Error(
                "選択中の子どもIDに対応する子どもデータがありません。"
            );
        }

        selectedCandidateRaw =
            selectedAddItem.value;

    }



    /* =================================================
       その他のlocalStorage追加候補を検証
    ================================================= */

    const genericWrites = [];

    for(const item of genericLocalStorageItems){

        if(
            !Object.prototype.hasOwnProperty.call(
                item,
                "value"
            )
        ){
            throw new Error(
                "追加するデータがありません: " + item.key
            );
        }

        /* 新規追加専用。既存キーには触れない */

        if(localStorage.getItem(item.key) !== null){
            throw new Error(
                "追加予定の保存先に既存データがあるため中止しました: " +
                item.key
            );
        }

        let rawValue;

        if(
            Object.prototype.hasOwnProperty.call(
                item,
                "rawValue"
            )
        ){

            if(typeof item.rawValue !== "string"){
                throw new Error(
                    "元の保存文字列が不正です: " + item.key
                );
            }

            rawValue = item.rawValue;

            /* rawValueと解析済みvalueの整合性を確認 */

            let parsedRawValue;

            try{
                parsedRawValue = JSON.parse(rawValue);
            }catch(error){
                parsedRawValue = rawValue;
            }

            if(
                toJSON(parsedRawValue) !==
                toJSON(item.value)
            ){
                throw new Error(
                    "元の保存文字列とデータ内容が一致しません: " +
                    item.key
                );
            }

        }else{

            /* 旧形式ZIPとの互換処理 */

            rawValue =
                typeof item.value === "string"
                    ? item.value
                    : JSON.stringify(item.value);

        }

        if(typeof rawValue !== "string"){
            throw new Error(
                "保存形式に変換できません: " + item.key
            );
        }

        genericWrites.push({
            key: item.key,
            rawValue: rawValue
        });

    }


    /* =================================================
   localStorage置き換え候補の検証
================================================= */

const replacementWrites = [];

const localStorageReplace =
    Array.isArray(plan.localStorageReplace)
        ? plan.localStorageReplace
        : [];

const replacementKeys = new Set();

for(const item of localStorageReplace){

    if(
        !item ||
        typeof item.key !== "string" ||
        !registeredLocalStorageKeys.has(item.key)
    ){
        throw new Error(
            "未登録の置き換え項目があるため中止しました。"
        );
    }

    /* 子どもデータは専用処理のため置き換え禁止 */

    if(item.key === CHILDREN_KEY){
        throw new Error(
            "子どもデータを通常の置き換え処理に含めることはできません。"
        );
    }

    /* 重複・追加候補との重複を拒否 */

    if(
        replacementKeys.has(item.key) ||
        checkedKeys.has(item.key)
    ){
        throw new Error(
            "localStorage項目が重複しています: " +
            item.key
        );
    }

    replacementKeys.add(item.key);

    /* 置き換え元と保存先の形式を確認 */

    if(
        typeof item.rawValue !== "string" ||
        typeof item.expectedCurrentRawValue !== "string"
    ){
        throw new Error(
            "置き換えデータの保存形式が不正です: " +
            item.key
        );
    }

    /* 比較時点からPC側が変わっていないか確認 */

    if(
        localStorage.getItem(item.key) !==
        item.expectedCurrentRawValue
    ){
        throw new Error(
            "PC側のデータが比較後に変更されています: " +
            item.key
        );
    }

    /* バックアップ側の保存文字列を検証 */

    let parsedReplacement;

    try{
        parsedReplacement = JSON.parse(item.rawValue);
    }catch(error){
        parsedReplacement = item.rawValue;
    }

    replacementWrites.push({

        key: item.key,

        rawValue: item.rawValue,

        originalRawValue:
            item.expectedCurrentRawValue

    });

}


    /* =================================================
       既存データの保護検査
       既存内容の変更は禁止
       配列末尾・オブジェクトへの新規追加は許可
    ================================================= */


function assertExistingDataPreserved(
    original,
    candidate,
    path,
    choices,
    pathParts
){

    const conflictChoices =
        choices &&
        typeof choices === "object"
            ? choices
            : {};

    const currentPath = Array.isArray(pathParts)
        ? pathParts
        : [path];

    function isBackupChoice(parts, identity){

        const key = JSON.stringify([
            parts,
            identity
        ]);

        return conflictChoices[key] === "backup";
    }

    /* 配列 */

    if(Array.isArray(original)){

        if(!Array.isArray(candidate)){
            throw new Error(
                path + "：既存の配列形式が変更されています。"
            );
        }

        if(candidate.length < original.length){
            throw new Error(
                path + "：既存の配列項目が失われています。"
            );
        }

        for(let i = 0; i < original.length; i++){

            const item = original[i];

            /* ID付き競合はIDで確認 */

            if(
                item &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                Object.prototype.hasOwnProperty.call(item, "id") &&
                isBackupChoice(currentPath, item.id)
            ){

                const exists = candidate.some(candidateItem =>
                    candidateItem &&
                    typeof candidateItem === "object" &&
                    !Array.isArray(candidateItem) &&
                    String(candidateItem.id) === String(item.id)
                );

                if(!exists){
                    throw new Error(
                        path + "：選択した競合IDが失われています：" +
                        String(item.id)
                    );
                }

                continue;
            }

            assertExistingDataPreserved(
                item,
                candidate[i],
                path + "[" + i + "]",
                conflictChoices,
                currentPath
            );

        }

        return;
    }

    /* オブジェクト */

    if(
        original !== null &&
        typeof original === "object"
    ){

        if(
            candidate === null ||
            typeof candidate !== "object" ||
            Array.isArray(candidate)
        ){
            throw new Error(
                path + "：既存のオブジェクト形式が変更されています。"
            );
        }

        for(const key of Object.keys(original)){

            if(
                !Object.prototype.hasOwnProperty.call(
                    candidate,
                    key
                )
            ){
                throw new Error(
                    path + "." + key +
                    "：既存データが失われています。"
                );
            }

            assertExistingDataPreserved(
                original[key],
                candidate[key],
                path + "." + key,
                conflictChoices,
                currentPath.concat(key)
            );

        }

        return;
    }

    /* プリミティブ値の競合 */

    if(isBackupChoice(currentPath, null)){
        return;
    }

    if(
        toJSON(original) !==
        toJSON(candidate)
    ){
        throw new Error(
            path + "：既存の値が変更されています。"
        );
    }

}



    
    /* =================================================
       お金データの既存内容を保護
    ================================================= */

    if(
        Object.prototype.hasOwnProperty.call(
            baselineData,
            "money"
        )
    ){

        if(
            !Object.prototype.hasOwnProperty.call(
                plan.mainDataCandidate,
                "money"
            )
        ){
            throw new Error(
                "取り込み計画で既存のお金データが失われています。"
            );
        }


        assertExistingMoneyDataPreserved(
    baselineData.money,
    plan.mainDataCandidate.money,
    "money",
    plan.conflictChoices || {},
    ["money"]
);



        

    }

    /* 家族予定の既存内容を保護 */

    if(
        Object.prototype.hasOwnProperty.call(
            baselineData,
            "familySchedule"
        )
    ){

        if(
            !Object.prototype.hasOwnProperty.call(
                plan.mainDataCandidate,
                "familySchedule"
            )
        ){
            throw new Error(
                "取り込み計画で既存の家族予定データが失われています。"
            );
        }



        assertExistingMoneyDataPreserved(
    baselineData.familySchedule,
    plan.mainDataCandidate.familySchedule,
    "familySchedule",
    plan.conflictChoices || {},
    ["familySchedule"]
);

    }

    /* スポーツカレンダーの既存内容を保護 */

    if(
        Object.prototype.hasOwnProperty.call(
            baselineData,
            "sportsCalendar"
        )
    ){

        if(
            !Object.prototype.hasOwnProperty.call(
                plan.mainDataCandidate,
                "sportsCalendar"
            )
        ){
            throw new Error(
                "取り込み計画で既存のスポーツカレンダーが失われています。"
            );
        }

        assertExistingMoneyDataPreserved(
    baselineData.sportsCalendar,
    plan.mainDataCandidate.sportsCalendar,
    "sportsCalendar",
    plan.conflictChoices || {},
    ["sportsCalendar"]
);


    }

    /* 健康カレンダーの既存内容を保護 */

    if(
        Object.prototype.hasOwnProperty.call(
            baselineData,
            "healthCalendar"
        )
    ){

        if(
            !Object.prototype.hasOwnProperty.call(
                plan.mainDataCandidate,
                "healthCalendar"
            )
        ){
            throw new Error(
                "取り込み計画で既存の健康カレンダーが失われています。"
            );
        }



        assertExistingMoneyDataPreserved(
    baselineData.healthCalendar,
    plan.mainDataCandidate.healthCalendar,
    "healthCalendar",
    plan.conflictChoices || {},
    ["healthCalendar"]
);

    }

    /* 記念日・お気に入りデータの既存内容を保護 */


/* =================================================
   既存データ全項目の内容を保護
   既存内容は原則変更禁止
   選択された競合だけバックアップ側への変更を許可
   新規追加は許可
================================================= */

for(const key of Object.keys(baselineData)){

    if(
        !Object.prototype.hasOwnProperty.call(
            plan.mainDataCandidate,
            key
        )
    ){
        throw new Error(
            "PC既存データが取り込み候補から欠落しています: " +
            key
        );
    }

    assertExistingDataPreserved(
        baselineData[key],
        plan.mainDataCandidate[key],
        key,
        plan.conflictChoices || {},
        [key]
    );

}


    /* 既存トップレベルデータをすべて保護 */

    for(const key of Object.keys(baselineData)){

        if(
            !Object.prototype.hasOwnProperty.call(
                plan.mainDataCandidate,
                key
            )
        ){
            throw new Error(
                "PC既存データが取り込み候補から欠落しています: " +
                key
            );
        }

    }







    

    /* =================================================
       保護バックアップを保存・再検査
    ================================================= */

    const safetyResult =
        await saveAndVerifySafetyBackup();

    if(
        !safetyResult ||
        safetyResult.verified !== true
    ){
        throw new Error(
            "保護バックアップの保存後検査が完了していないため、取り込みを中止しました。"
        );
    }

    /* 保護バックアップ作成中の変更を確認 */

    assertMainDataUnchanged(baseline);

    if(
        localStorage.getItem(CHILDREN_KEY) !==
        baselineChildrenRaw ||
        localStorage.getItem(CHILDREN_SELECTED_KEY) !==
        baselineSelectedRaw
    ){
        throw new Error(
            "保護バックアップ作成中に子どもデータが変更されたため中止しました。"
        );
    }

    for(const item of genericWrites){

        if(localStorage.getItem(item.key) !== null){
            throw new Error(
                "保護バックアップ作成中に追加先が変更されたため中止しました: " +
                item.key
            );
        }

    }



    /* =================================================
   localStorage置き換え先の再確認
================================================= */

for(const item of replacementWrites){

    if(
        localStorage.getItem(item.key) !==
        item.originalRawValue
    ){
        throw new Error(
            "保護バックアップ作成中に置き換え対象が変更されたため中止しました: " +
            item.key
        );
    }

}


    /* =================================================
       ここから実際の変更処理
    ================================================= */

    let mediaResult = null;
    let candidateJSON = null;
    let mainDataWriteAttempted = false;

    let childrenWriteAttempted = false;
    let selectedWriteAttempted = false;

    const writtenGenericItems = [];

    const writtenReplacementItems = [];

    try{

        /* 写真・動画を既存IDに上書きせず追加 */

        mediaResult =
            await addMediaWithoutOverwrite(plan.mediaAdd);

        assertMainDataUnchanged(baseline);

        /* 子どもデータを新規追加 */

        if(childrenCandidateRaw !== null){

            if(
                localStorage.getItem(CHILDREN_KEY) !==
                baselineChildrenRaw
            ){
                throw new Error(
                    "子どもデータが変更されたため追加を中止しました。"
                );
            }

            childrenWriteAttempted = true;

            localStorage.setItem(
                CHILDREN_KEY,
                childrenCandidateRaw
            );

            const savedChildren =
                localStorage.getItem(CHILDREN_KEY);

            if(savedChildren !== childrenCandidateRaw){
                throw new Error(
                    "子どもデータの保存後確認が一致しません。"
                );
            }

            if(
                toJSON(JSON.parse(savedChildren)) !==
                toJSON(childrenCandidate)
            ){
                throw new Error(
                    "子どもデータの内容確認が一致しません。"
                );
            }

        }

        /* 選択中の子どもを追加 */

        if(selectedCandidateRaw !== null){

            if(
                localStorage.getItem(CHILDREN_SELECTED_KEY) !==
                baselineSelectedRaw
            ){
                throw new Error(
                    "選択中の子どもが変更されたため追加を中止しました。"
                );
            }

            selectedWriteAttempted = true;

            localStorage.setItem(
                CHILDREN_SELECTED_KEY,
                selectedCandidateRaw
            );

            if(
                localStorage.getItem(CHILDREN_SELECTED_KEY) !==
                selectedCandidateRaw
            ){
                throw new Error(
                    "選択中の子どもの保存後確認が一致しません。"
                );
            }

        }

        /* その他の独立保存データを新規追加 */

        for(const item of genericWrites){

            if(localStorage.getItem(item.key) !== null){
                throw new Error(
                    "保存先に既存データがあるため追加を中止しました: " +
                    item.key
                );
            }

            localStorage.setItem(
                item.key,
                item.rawValue
            );

            writtenGenericItems.push(item);

            if(
                localStorage.getItem(item.key) !==
                item.rawValue
            ){
                throw new Error(
                    "保存後確認が一致しません: " + item.key
                );
            }

        }




        /* =================================================
   localStorage競合項目の置き換え
================================================= */

for(const item of replacementWrites){

    /* 書き換え直前にPC側の元データを再確認 */

    if(
        localStorage.getItem(item.key) !==
        item.originalRawValue
    ){
        throw new Error(
            "置き換え直前にPC側のデータが変更されました: " +
            item.key
        );
    }

    /* 置き換え履歴を先に記録 */

    writtenReplacementItems.push(item);

    /* スマホ側のバックアップデータに置き換え */

    localStorage.setItem(
        item.key,
        item.rawValue
    );

    /* 保存結果を確認 */

    if(
        localStorage.getItem(item.key) !==
        item.rawValue
    ){
        throw new Error(
            "localStorageの置き換えを確認できません: " +
            item.key
        );
    }

}

        /* メインデータを保存 */

        candidateJSON =
            JSON.stringify(plan.mainDataCandidate);

        if(typeof candidateJSON !== "string"){
            throw new Error(
                "取り込み候補をJSONに変換できませんでした。"
            );
        }

        mainDataWriteAttempted = true;

        assertMainDataUnchanged(baseline);

        localStorage.setItem(
            MAIN_KEY,
            candidateJSON
        );

        /* メインデータの保存後検査 */

        const savedMainData = readCurrentMainData();

        if(
            toJSON(savedMainData) !==
            toJSON(plan.mainDataCandidate)
        ){
            throw new Error(
                "メインデータの保存後確認が一致しません。"
            );
        }

        /* 写真・動画の保存後検査 */

        const mediaVerification =
            await verifyMediaIds(plan.mediaAdd);

        /* メディアの一時識別印を取り除く */

        const finalizeResult =
            await finalizeAddedMedia(
                mediaResult.addedIds,
                mediaResult.importToken
            );

        return {

            success:true,

            safetyBackup:safetyResult,

            mainData:{
                addedCandidates:
                    plan.summary.mainDataAddCandidates,
                verified:true
            },



localStorage:{
    added:writtenGenericItems.length,

    keys:writtenGenericItems.map(
        item=>item.key
    ),

    replaced:writtenReplacementItems.length,

    replacedKeys:writtenReplacementItems.map(
        item=>item.key
    ),

    verified:true
},




            children:{
                added:
                    childrenAddItem
                        ? childrenAddItem.addedIds.length
                        : 0,

                selectedAdded:
                    selectedWriteAttempted,

                verified:true
            },

            media:{
                requested:plan.mediaAdd.length,
                added:mediaResult.added,
                skippedExisting:mediaResult.skipped,
                verified:mediaVerification.checked,
                finalized:finalizeResult.finalized
            },

            held:plan.held,

            message:
                "取り込み処理と保存後確認が完了しました。"

        };

    }catch(error){

        const rollbackResults = [];

        /* メインデータの巻き戻し */

        if(mainDataWriteAttempted){

            try{

                const mainRollback =
                    rollbackMainData(
                        baselineRaw,
                        candidateJSON
                    );

                rollbackResults.push(
                    "メインデータ：" +
                    mainRollback.message
                );

                if(!mainRollback.success){
                    rollbackResults.push(
                        "メインデータの自動復元は完了していません。"
                    );
                }

            }catch(rollbackError){

                rollbackResults.push(
                    "メインデータの復元失敗：" +
                    rollbackError.message
                );

            }

        }

        /* 選択中の子どもの巻き戻し */

        if(selectedWriteAttempted){

            try{

                const currentSelected =
                    localStorage.getItem(CHILDREN_SELECTED_KEY);

                if(currentSelected === selectedCandidateRaw){

                    if(baselineSelectedRaw === null){
                        localStorage.removeItem(
                            CHILDREN_SELECTED_KEY
                        );
                    }else{
                        localStorage.setItem(
                            CHILDREN_SELECTED_KEY,
                            baselineSelectedRaw
                        );
                    }

                    rollbackResults.push(
                        "選択中の子ども：追加を取り消しました。"
                    );

                }else{

                    rollbackResults.push(
                        "選択中の子ども：別の変更が確認されたため触れていません。"
                    );

                }

            }catch(rollbackError){

                rollbackResults.push(
                    "選択中の子どもの復元失敗：" +
                    rollbackError.message
                );

            }

        }

        /* 子どもデータの巻き戻し */

        if(childrenWriteAttempted){

            try{

                const currentChildren =
                    localStorage.getItem(CHILDREN_KEY);

                if(currentChildren === childrenCandidateRaw){

                    if(baselineChildrenRaw === null){
                        localStorage.removeItem(CHILDREN_KEY);
                    }else{
                        localStorage.setItem(
                            CHILDREN_KEY,
                            baselineChildrenRaw
                        );
                    }

                    rollbackResults.push(
                        "子どもデータ：今回の追加を取り消しました。"
                    );

                }else{

                    rollbackResults.push(
                        "子どもデータ：別の変更が確認されたため触れていません。"
                    );

                }

            }catch(rollbackError){

                rollbackResults.push(
                    "子どもデータの復元失敗：" +
                    rollbackError.message
                );

            }

        }


        /* =================================================
   localStorage置き換え分を巻き戻す
================================================= */

for(
    let i = writtenReplacementItems.length - 1;
    i >= 0;
    i--
){

    const item = writtenReplacementItems[i];

    try{

        /* 今回のバックアップ内容が残っている場合だけ戻す */

        if(
            localStorage.getItem(item.key) ===
            item.rawValue
        ){

            localStorage.setItem(
                item.key,
                item.originalRawValue
            );

            /* 元のPCデータに戻ったか確認 */

            if(
                localStorage.getItem(item.key) !==
                item.originalRawValue
            ){
                throw new Error(
                    "元のデータとの一致を確認できません。"
                );
            }

            rollbackResults.push(
                item.key +
                "：PC側の元データに復元しました。"
            );

        }else{

            rollbackResults.push(
                item.key +
                "：別の変更が確認されたため触れていません。"
            );

        }

    }catch(rollbackError){

        rollbackResults.push(
            item.key +
            "：復元失敗：" +
            rollbackError.message
        );

    }

}

        /* その他のlocalStorage追加分を巻き戻す */

        for(
            let i = writtenGenericItems.length - 1;
            i >= 0;
            i--
        ){

            const item = writtenGenericItems[i];

            try{

                if(
                    localStorage.getItem(item.key) ===
                    item.rawValue
                ){

                    localStorage.removeItem(item.key);

                    rollbackResults.push(
                        item.key + "：今回の追加を取り消しました。"
                    );

                }else{

                    rollbackResults.push(
                        item.key +
                        "：別の変更が確認されたため触れていません。"
                    );

                }

            }catch(rollbackError){

                rollbackResults.push(
                    item.key +
                    "：復元失敗：" +
                    rollbackError.message
                );

            }

        }

        /* 今回追加した写真・動画だけを巻き戻す */

        if(
            mediaResult &&
            Array.isArray(mediaResult.addedIds)
        ){

            try{

                const mediaRollback =
                    await rollbackAddedMedia(
                        mediaResult.addedIds,
                        mediaResult.importToken
                    );

                rollbackResults.push(
                    "写真・動画：" +
                    mediaRollback.removed +
                    "件を取り消しました。" +
                    (
                        mediaRollback.skipped
                            ? "（安全確認のため対象外：" +
                              mediaRollback.skipped +
                              "件）"
                            : ""
                    )
                );

            }catch(rollbackError){

                rollbackResults.push(
                    "写真・動画の巻き戻し失敗：" +
                    rollbackError.message
                );

            }

        }

        const detail = rollbackResults.length
            ? "\n\n【巻き戻し結果】\n" +
              rollbackResults.join("\n")
            : "\n\n【巻き戻し結果】\n変更処理前のため、取り消すデータはありません。";

        throw new Error(
            "取り込み処理を完了できませんでした。\n" +
            "原因：" +
            error.message +
            detail +
            "\n\n保護バックアップ：" +
            (
                safetyResult.fileName ||
                "保存済み"
            )
        );

    }

}





/* =========================================================
   公開
========================================================= */

window.BackupImportExecute = {
    executeImport
};

})();
