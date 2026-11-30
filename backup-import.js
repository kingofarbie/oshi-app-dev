
/* =====================================================
   💾 安全なバックアップ取り込み準備
   backup-import.js

   第4版：
   ・推し一覧をID単位で比較
   ・推し詳細をoshiId単位で比較
   ・推し記録を記録ID単位で比較
   ・家計・推し活費を項目別に比較
   ・家族予定を4項目に分けて比較
   ・家族メンバーと予定の参照関係を確認
   ・その他の未対応項目は保留
   ・localStorageをキー単位で比較
   ・メディアをID単位で比較

   ※読み取り専用
   ※保存・追加・上書き・削除は行わない
===================================================== */

(function(){

"use strict";


/* =====================================================
   共通処理
===================================================== */

function hasOwn(object, key){
    return Object.prototype.hasOwnProperty.call(object, key);
}

function isObject(value){
    return value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);
}

function isSame(a, b){
    return JSON.stringify(a) === JSON.stringify(b);
}


/* =====================================================
   ID付き配列の比較
===================================================== */


function compareIdArray(backupItems, currentItems){

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: []
    };

    /* バックアップ側の配列確認 */

    if(!Array.isArray(backupItems)){
        result.invalid.push({
            reason: "バックアップ側が配列ではありません"
        });
        return result;
    }

    /* PC側の配列確認 */

    if(currentItems === undefined || currentItems === null){
        currentItems = [];
    }

    if(!Array.isArray(currentItems)){
        result.invalid.push({
            reason: "PC側のデータが配列ではありません"
        });
        return result;
    }

    /* PC側のIDを確認 */

    const currentMap = new Map();

    for(const item of currentItems){

        if(
            !item ||
            typeof item !== "object" ||
            Array.isArray(item) ||
            item.id === undefined ||
            item.id === null ||
            String(item.id).trim() === ""
        ){
            result.invalid.push({
                reason: "PC側にIDのない、または不正なデータがあります",
                item: item
            });
            continue;
        }

        const id = String(item.id);

        if(currentMap.has(id)){
            result.invalid.push({
                reason: "PC側に重複したIDがあります",
                id: id,
                item: item
            });
            continue;
        }

        currentMap.set(id, item);

    }

    /*
       PC側に不正データがある場合は中止できるよう、
       バックアップとの比較を進めない
    */

    if(result.invalid.length > 0){
        return result;
    }

    /* バックアップ側のIDを確認・比較 */

    const backupIds = new Set();

    for(const item of backupItems){

        if(
            !item ||
            typeof item !== "object" ||
            Array.isArray(item) ||
            item.id === undefined ||
            item.id === null ||
            String(item.id).trim() === ""
        ){
            result.invalid.push({
                reason: "バックアップ側にIDのない、または不正なデータがあります",
                item: item
            });
            continue;
        }

        const id = String(item.id);

        if(backupIds.has(id)){
            result.invalid.push({
                reason: "バックアップ側に重複したIDがあります",
                id: id,
                item: item
            });
            continue;
        }

        backupIds.add(id);

        if(!currentMap.has(id)){
            result.add.push(item);
            continue;
        }

        const current = currentMap.get(id);

        if(isSame(item, current)){
            result.same.push(item);
        }else{
            result.conflict.push({
                id: id,
                backup: item,
                current: current
            });
        }

    }

    return result;

}



/* =====================================================
   オブジェクトキー単位の比較
===================================================== */

function compareObjectKeys(backupObject, currentObject){

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: []
    };

    if(!isObject(backupObject)){

        result.invalid.push({
            reason: "バックアップ側がオブジェクトではありません"
        });

        return result;

    }

    if(!isObject(currentObject)){
        currentObject = {};
    }

    Object.entries(backupObject).forEach(([key, value]) => {

        if(!hasOwn(currentObject, key)){

            result.add.push({
                key: key,
                value: value
            });

        }else if(isSame(value, currentObject[key])){

            result.same.push({
                key: key,
                value: value
            });

        }else{

            result.conflict.push({
                key: key,
                backup: value,
                current: currentObject[key]
            });

        }

    });

    return result;

}


/* =====================================================
   推し記録の形式を解析
   外側の配列 → oshiId → 記録配列
===================================================== */

function flattenRecords(records){

    const result = [];
    const invalid = [];

    if(
        !Array.isArray(records) &&
        (!records || typeof records !== "object")
    ){
        return {
            records: result,
            invalid: [{
                reason: "推し記録の形式が不正です",
                value: records
            }]
        };
    }

    const groups = Array.isArray(records)
        ? records
        : [records];

    groups.forEach((group, groupIndex) => {

        if(
            !group ||
            typeof group !== "object" ||
            Array.isArray(group)
        ){
            invalid.push({
                reason: "推し記録のグループ形式が不正です",
                index: groupIndex,
                value: group
            });
            return;
        }

        Object.entries(group).forEach(([oshiId, items]) => {

            if(!Array.isArray(items)){
                invalid.push({
                    reason: "推し記録の一覧が配列ではありません",
                    oshiId: oshiId,
                    value: items
                });
                return;
            }

            items.forEach((record, recordIndex) => {

                if(
                    !record ||
                    typeof record !== "object" ||
                    Array.isArray(record)
                ){
                    invalid.push({
                        reason: "推し記録の内容が不正です",
                        oshiId: oshiId,
                        index: recordIndex,
                        value: record
                    });
                    return;
                }

                result.push({
                    ...record,
                    oshiId: record.oshiId || oshiId
                });

            });

        });

    });

    return {
        records: result,
        invalid: invalid
    };

}


/* =====================================================
   推し記録のID比較
===================================================== */

function compareOshiRecords(backupRecords, currentRecords){

    const backupResult = flattenRecords(backupRecords);
    const currentResult = flattenRecords(currentRecords);

    const backup = backupResult.records;
    const current = currentResult.records;

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: backupResult.invalid,
        currentInvalid: currentResult.invalid
    };

    const currentMap = new Map();

    current.forEach(record => {

        if(!record.id){
            result.currentInvalid.push({
                reason: "PC側の推し記録にIDがありません",
                record: record
            });
            return;
        }

        if(currentMap.has(record.id)){
            result.currentInvalid.push({
                reason: "PC側に同じIDの推し記録があります",
                id: record.id
            });
            return;
        }

        currentMap.set(record.id, record);

    });

    const backupIds = new Set();

    backup.forEach(record => {

        if(!record.id){
            result.invalid.push({
                reason: "スマホ側の推し記録にIDがありません",
                record: record
            });
            return;
        }

        if(backupIds.has(record.id)){
            result.invalid.push({
                reason: "スマホ側に同じIDの推し記録があります",
                id: record.id
            });
            return;
        }

        backupIds.add(record.id);

        const existing = currentMap.get(record.id);

        if(!existing){

            result.add.push(record);
            return;

        }

        if(isSame(record, existing)){

            result.same.push({
                id: record.id,
                backup: record,
                current: existing
            });

        }else{

            result.conflict.push({
                id: record.id,
                backup: record,
                current: existing
            });

        }

    });

    return result;

}


/* =====================================================
   💰 家計・推し活費の完全比較
   -----------------------------------------------------
   ・収入 / 支出 / 推し活費
   ・家計カテゴリー / 推し活カテゴリー
   ・月別設定 / 繰越 / 調整額
   ・推し表示スロット
   ・未知の保存項目も比較
   ・既存データは変更しない
   ・競合データは上書きしない
===================================================== */

function compareMoneyData(backupMoney, currentMoney){

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: [],
        sections: {}
    };

    if(!isObject(backupMoney)){
        result.invalid.push({
            section: "money",
            reason: "バックアップ側のお金データが不正です"
        });
        return result;
    }

    if(currentMoney === undefined){
        currentMoney = {};
    }

    if(!isObject(currentMoney)){
        result.invalid.push({
            section: "money",
            reason: "PC側のお金データが不正です"
        });
        return result;
    }

    const arrayKeys = [
        "records",
        "categories",
        "oshiCategories"
    ];

    const objectKeys = [
        "monthlySettings",
        "carryovers",
        "adjustments"
    ];

    const scalarKeys = [
        "categorySetupVersion"
    ];

    const wholeArrayKeys = [
        "oshiDisplaySlots"
    ];

    const knownKeys = [
        ...arrayKeys,
        ...objectKeys,
        ...scalarKeys,
        ...wholeArrayKeys
    ];

    function createResult(){
        return {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        };
    }

    function addSection(section, comparison){

        result.sections[section] = comparison;

        comparison.add.forEach(item => {
            result.add.push({
                section,
                item
            });
        });

        comparison.same.forEach(item => {
            result.same.push({
                section,
                item
            });
        });

        comparison.conflict.forEach(item => {
            result.conflict.push({
                section,
                item
            });
        });

        comparison.invalid.forEach(item => {
            result.invalid.push({
                section,
                item
            });
        });
    }

    /* ---------------------------------
       ID単位で比較する配列
    --------------------------------- */

    arrayKeys.forEach(key => {

        if(!hasOwn(backupMoney, key)) return;

        const comparison = createResult();

        if(!Array.isArray(backupMoney[key])){

            comparison.invalid.push({
                reason: "バックアップ側が配列ではありません"
            });

        }else if(
            hasOwn(currentMoney, key) &&
            !Array.isArray(currentMoney[key])
        ){

            comparison.invalid.push({
                reason: "PC側が配列ではありません"
            });

        }else{

            Object.assign(
                comparison,
                compareIdArray(
                    backupMoney[key],
                    currentMoney[key] || []
                )
            );

        }

        addSection(key, comparison);
    });

    /* ---------------------------------
       キー単位で比較するオブジェクト
    --------------------------------- */

    objectKeys.forEach(key => {

        if(!hasOwn(backupMoney, key)) return;

        const comparison = createResult();

        if(!isObject(backupMoney[key])){

            comparison.invalid.push({
                reason: "バックアップ側がオブジェクトではありません"
            });

        }else if(
            hasOwn(currentMoney, key) &&
            !isObject(currentMoney[key])
        ){

            comparison.invalid.push({
                reason: "PC側がオブジェクトではありません"
            });

        }else{

            Object.assign(
                comparison,
                compareObjectKeys(
                    backupMoney[key],
                    currentMoney[key] || {}
                )
            );

        }

        addSection(key, comparison);
    });

    /* ---------------------------------
       単独の設定値
    --------------------------------- */

    scalarKeys.forEach(key => {

        if(!hasOwn(backupMoney, key)) return;

        const comparison = createResult();
        const value = backupMoney[key];

        if(!hasOwn(currentMoney, key)){

            comparison.add.push({
                key,
                value
            });

        }else if(isSame(value, currentMoney[key])){

            comparison.same.push({
                key,
                value
            });

        }else{

            comparison.conflict.push({
                key,
                backup: value,
                current: currentMoney[key]
            });

        }

        addSection(key, comparison);
    });

    /* ---------------------------------
       配列全体で比較する設定
    --------------------------------- */

    wholeArrayKeys.forEach(key => {

        if(!hasOwn(backupMoney, key)) return;

        const comparison = createResult();
        const value = backupMoney[key];

        if(!Array.isArray(value)){

            comparison.invalid.push({
                reason: "バックアップ側が配列ではありません"
            });

        }else if(!hasOwn(currentMoney, key)){

            comparison.add.push({
                key,
                value
            });

        }else if(!Array.isArray(currentMoney[key])){

            comparison.invalid.push({
                reason: "PC側が配列ではありません"
            });

        }else if(isSame(value, currentMoney[key])){

            comparison.same.push({
                key,
                value
            });

        }else{

            comparison.conflict.push({
                key,
                backup: value,
                current: currentMoney[key],
                reason: "既存データ保護のため保留"
            });

        }

        addSection(key, comparison);
    });

    /* ---------------------------------
       未知の項目も型に応じて比較
    --------------------------------- */

    Object.entries(backupMoney).forEach(([key, value]) => {

        if(knownKeys.includes(key)) return;

        let comparison;

        if(Array.isArray(value)){

            comparison = createResult();

            if(
                hasOwn(currentMoney, key) &&
                !Array.isArray(currentMoney[key])
            ){

                comparison.invalid.push({
                    reason: "PC側の保存形式が配列ではありません"
                });

            }else{

                Object.assign(
                    comparison,
                    compareIdArray(
                        value,
                        currentMoney[key] || []
                    )
                );

            }

        }else if(isObject(value)){

            comparison = createResult();

            if(
                hasOwn(currentMoney, key) &&
                !isObject(currentMoney[key])
            ){

                comparison.invalid.push({
                    reason: "PC側の保存形式がオブジェクトではありません"
                });

            }else{

                Object.assign(
                    comparison,
                    compareObjectKeys(
                        value,
                        currentMoney[key] || {}
                    )
                );

            }

        }else{

            comparison = createResult();

            if(!hasOwn(currentMoney, key)){

                comparison.add.push({
                    key,
                    value
                });

            }else if(isSame(value, currentMoney[key])){

                comparison.same.push({
                    key,
                    value
                });

            }else{

                comparison.conflict.push({
                    key,
                    backup: value,
                    current: currentMoney[key]
                });

            }
        }

        addSection(key, comparison);
    });

    return result;
}


/* =====================================================
   家族予定の比較
   members / events / rules / exceptions
===================================================== */

function compareFamilySchedule(backupFamily, currentFamily){

    const result = {
        members: {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        },
        events: {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        },
        rules: {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        },
        exceptions: {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        },
        invalid: []
    };

    if(!isObject(backupFamily)){

        result.invalid.push({
            reason: "バックアップ側の家族予定データがオブジェクトではありません"
        });

        return result;

    }

    if(currentFamily === undefined || currentFamily === null){
        currentFamily = {};
    }

    if(!isObject(currentFamily)){

        result.invalid.push({
            reason: "PC側の家族予定データがオブジェクトではありません"
        });

        return result;

    }


    const keys = [
        "members",
        "events",
        "rules",
        "exceptions"
    ];

    const backupLists = {};
    const currentLists = {};
    const validBackupLists = {};
    const invalidCurrentKeys = new Set();


    /* -------------------------------------------------
       配列形式の確認
    ------------------------------------------------- */

    keys.forEach(key => {

        if(!hasOwn(backupFamily, key)){

            backupLists[key] = [];

        }else if(!Array.isArray(backupFamily[key])){

            result.invalid.push({
                section: key,
                reason: "バックアップ側の保存形式が配列ではありません"
            });

            backupLists[key] = [];

        }else{

            backupLists[key] = backupFamily[key];

        }


        if(!hasOwn(currentFamily, key)){

            currentLists[key] = [];

        }else if(!Array.isArray(currentFamily[key])){

            invalidCurrentKeys.add(key);
            currentLists[key] = [];

        }else{

            currentLists[key] = currentFamily[key];

        }

    });


    /* -------------------------------------------------
       バックアップ側レコードの基本形式を確認
    ------------------------------------------------- */

    keys.forEach(key => {

        validBackupLists[key] = [];

        backupLists[key].forEach((item, index) => {

            if(
                !isObject(item) ||
                item.id == null ||
                String(item.id) === ""
            ){

                result.invalid.push({
                    section: key,
                    index: index,
                    value: item,
                    reason: "IDがない、またはレコード形式が不正です"
                });

                return;

            }


            if(
                (key === "events" || key === "rules") &&
                (
                    item.memberId == null ||
                    String(item.memberId) === ""
                )
            ){

                result.invalid.push({
                    section: key,
                    index: index,
                    value: item,
                    reason: "memberIdがありません"
                });

                return;

            }


            if(
                key === "exceptions" &&
                (
                    item.memberId == null ||
                    String(item.memberId) === "" ||
                    item.ruleId == null ||
                    String(item.ruleId) === ""
                )
            ){

                result.invalid.push({
                    section: key,
                    index: index,
                    value: item,
                    reason: "exceptionのmemberIdまたはruleIdがありません"
                });

                return;

            }

            validBackupLists[key].push(item);

        });

    });


    /* -------------------------------------------------
       各項目をID単位で比較
    ------------------------------------------------- */

    keys.forEach(key => {

        if(invalidCurrentKeys.has(key)){

            result[key] = {
                add: [],
                same: [],
                conflict: [],
                invalid: [{
                    reason: "PC側の保存形式が不正なため比較・追加を停止しました"
                }]
            };

            return;

        }

        result[key] = compareIdArray(
            validBackupLists[key],
            currentLists[key]
        );

    });


    /* -------------------------------------------------
       利用可能なメンバーIDを作成
       PC側に存在するメンバーと、
       今回安全に追加できるメンバーだけを対象にする
    ------------------------------------------------- */

    const memberIds = new Set();

    currentLists.members.forEach(item => {

        if(item && item.id != null){
            memberIds.add(String(item.id));
        }

    });

    if(!invalidCurrentKeys.has("members")){

        result.members.add.forEach(item => {

            if(item && item.id != null){
                memberIds.add(String(item.id));
            }

        });

    }


    /* -------------------------------------------------
       利用可能なルールIDを作成
       ID競合しているルールは利用可能にしない
    ------------------------------------------------- */

    const conflictedRuleIds = new Set();

    result.rules.conflict.forEach(item => {

        if(item && item.id != null){
            conflictedRuleIds.add(String(item.id));
        }

    });

    const ruleIds = new Set();

    currentLists.rules.forEach(item => {

        if(
            item &&
            item.id != null &&
            !conflictedRuleIds.has(String(item.id))
        ){

            ruleIds.add(String(item.id));

        }

    });

    if(!invalidCurrentKeys.has("rules")){

        result.rules.add.forEach(item => {

            if(item && item.id != null){
                ruleIds.add(String(item.id));
            }

        });

    }


    /* -------------------------------------------------
       個別予定・繰り返しルールの参照確認
    ------------------------------------------------- */

    ["events", "rules"].forEach(key => {

        result[key].add =
            result[key].add.filter(item => {

                if(memberIds.has(String(item.memberId))){
                    return true;
                }

                result.invalid.push({
                    section: key,
                    id: item.id,
                    reason: "参照先の家族メンバーが見つからないため追加対象外です"
                });

                return false;

            });

    });


    /* -------------------------------------------------
       繰り返し予定の例外の参照確認
       memberId と ruleId の両方が必要
    ------------------------------------------------- */

    result.exceptions.add =
        result.exceptions.add.filter(item => {

            const hasMember =
                memberIds.has(String(item.memberId));

            const hasRule =
                ruleIds.has(String(item.ruleId));

            if(hasMember && hasRule){
                return true;
            }

            result.invalid.push({
                section: "exceptions",
                id: item.id,
                reason: !hasMember
                    ? "参照先の家族メンバーが見つからないため追加対象外です"
                    : "参照先の繰り返し予定ルールが見つからないため追加対象外です"
            });

            return false;

        });


    return result;

}


/* =====================================================
   メインDBの個別比較
   既存データを変更しない読み取り専用
===================================================== */

function compareMainDataBase(backupData){

    const currentRaw =
        localStorage.getItem("oshi_app_data");

    if(currentRaw === null){

        return {
            status: "current-data-missing",
            oshiList: null,
            oshiDetails: null,
            oshiRecords: null,
            familySchedule: null,
            items: {},
            held: [],
            invalid: []
        };
    }

    let currentData;

    try {
        currentData = JSON.parse(currentRaw);
    } catch(error) {
        throw new Error(
            "現在のPCメインデータを解析できません。"
        );
    }

    if(!isObject(currentData)){
        throw new Error(
            "現在のPCメインデータの形式が正しくありません。"
        );
    }

    if(!isObject(backupData.mainData)){
        throw new Error(
            "スマホ側メインデータの形式が正しくありません。"
        );
    }

    const backupMain = backupData.mainData;

    const result = {
        status: "read-only-comparison",
        oshiList: null,
        oshiDetails: null,
        oshiRecords: null,
        familySchedule: null,
        items: {},
        held: [],
        invalid: []
    };

    /* 共通の比較結果 */
    function createComparison(){
        return {
            add: [],
            same: [],
            conflict: [],
            invalid: [],
            sections: {}
        };
    }

    /* キー単位比較 */
    function compareMap(backup, current, label){

        const comparison = createComparison();

        if(!isObject(backup)){
            comparison.invalid.push({
                reason: label + "のバックアップ形式が不正です"
            });
            return comparison;
        }

        if(current !== undefined && !isObject(current)){
            comparison.invalid.push({
                reason: label + "のPC側保存形式が不正です"
            });
            return comparison;
        }

        current = current || {};

        Object.entries(backup).forEach(([key, value]) => {

            if(!hasOwn(current, key)){
                comparison.add.push({
                    key,
                    value
                });
            }else if(isSame(value, current[key])){
                comparison.same.push({
                    key,
                    value
                });
            }else{
                comparison.conflict.push({
                    key,
                    backup: value,
                    current: current[key]
                });
            }
        });

        return comparison;
    }

    /* --------------------------------
       推し一覧
    -------------------------------- */

    if(hasOwn(backupMain, "oshiList")){
        result.oshiList = compareIdArray(
            backupMain.oshiList,
            currentData.oshiList
        );
    }

    /* --------------------------------
       推し詳細
    -------------------------------- */

    if(hasOwn(backupMain, "oshiDetails")){
        result.oshiDetails = compareObjectKeys(
            backupMain.oshiDetails,
            currentData.oshiDetails
        );
    }

    /* --------------------------------
       推し記録
    -------------------------------- */

    if(hasOwn(backupMain, "oshiRecords")){
        result.oshiRecords = compareOshiRecords(
            backupMain.oshiRecords,
            currentData.oshiRecords
        );
    }

    /* --------------------------------
       ID付き配列
    -------------------------------- */


    
const arrayKeys = [
    "events",
    "categories",
    "plannerNotes",
    "plannerStickerPlacements",
    "anniversaryDays",

    /* 予定共有履歴 */
    "eventShareHistory",
    "eventShareImportHistory"
];


    arrayKeys.forEach(key => {

        if(!hasOwn(backupMain, key)) return;

        result.items[key] = compareIdArray(
            backupMain[key],
            currentData[key]
        );
    });

    /* --------------------------------
       日付キーの思い出
    -------------------------------- */

    if(hasOwn(backupMain, "dayMemories")){
        result.items.dayMemories = compareMap(
            backupMain.dayMemories,
            currentData.dayMemories,
            "思い出"
        );
    }

    /* --------------------------------
       設定
    -------------------------------- */

    if(hasOwn(backupMain, "settings")){
        result.items.settings = compareMap(
            backupMain.settings,
            currentData.settings,
            "設定"
        );
    }

    /* --------------------------------
       お気に入り
    -------------------------------- */

    if(hasOwn(backupMain, "favorites")){
        result.items.favorites = compareMap(
            backupMain.favorites,
            currentData.favorites,
            "お気に入り"
        );
    }

    /* =================================
       スポーツカレンダー
       ================================= */

    if(hasOwn(backupMain, "sportsCalendar")){

        const backup = backupMain.sportsCalendar;
        const current = currentData.sportsCalendar;

        const comparison = createComparison();

        if(!isObject(backup)){

            comparison.invalid.push({
                reason: "スポーツカレンダーのバックアップ形式が不正です"
            });

        }else if(
            current !== undefined &&
            !isObject(current)
        ){

            comparison.invalid.push({
                reason: "PC側スポーツカレンダーの形式が不正です"
            });

        }else{

            const currentSports = current || {};

            Object.entries(backup).forEach(([key, value]) => {

                /* 試合データ */
                if(key === "games"){

                    const gameComparison = createComparison();

                    if(!isObject(value)){

                        gameComparison.invalid.push({
                            reason: "試合データの形式が不正です"
                        });

                    }else if(
                        hasOwn(currentSports, "games") &&
                        !isObject(currentSports.games)
                    ){

                        gameComparison.invalid.push({
                            reason: "PC側試合データの形式が不正です"
                        });

                    }else{

                        const currentGames =
                            currentSports.games || {};

                        const backupFavorites =
                            backup.favoriteSports;

                        const currentFavorites =
                            currentSports.favoriteSports;

                        /*
                         * gamesの配列番号が別のスポーツを
                         * 指す危険があるため、お気に入りの
                         * 並びが違う場合は試合を保留する
                         */
                        const favoritesMatch = isSame(
                            backupFavorites,
                            currentFavorites
                        );

                        if(
                            !favoritesMatch &&
                            hasOwn(currentSports, "favoriteSports")
                        ){

                            gameComparison.conflict.push({
                                key: "games",
                                backup: value,
                                current: currentGames,
                                reason:
                                    "お気に入りスポーツの並びが異なるため、試合の対応関係を安全に確認できません"
                            });

                        }else{

                            Object.entries(value).forEach(
                                ([sportIndex, dateRecords]) => {

                                    const currentDates =
                                        currentGames[sportIndex];

                                    const dateComparison = compareMap(
                                        dateRecords,
                                        currentDates,
                                        "スポーツ試合 " + sportIndex
                                    );

                                    gameComparison.sections[
                                        sportIndex
                                    ] = dateComparison;

                                    dateComparison.add.forEach(item => {
                                        gameComparison.add.push({
                                            path: [
                                                "games",
                                                sportIndex,
                                                item.key
                                            ],
                                            value: item.value
                                        });
                                    });

                                    dateComparison.same.forEach(item => {
                                        gameComparison.same.push({
                                            path: [
                                                "games",
                                                sportIndex,
                                                item.key
                                            ],
                                            value: item.value
                                        });
                                    });

                                    dateComparison.conflict.forEach(item => {
                                        gameComparison.conflict.push({
                                            path: [
                                                "games",
                                                sportIndex,
                                                item.key
                                            ],
                                            backup: item.backup,
                                            current: item.current
                                        });
                                    });

                                    dateComparison.invalid.forEach(item => {
                                        gameComparison.invalid.push(item);
                                    });
                                }
                            );
                        }
                    }

                    comparison.sections.games = gameComparison;

                    comparison.add.push(
                        ...gameComparison.add
                    );
                    comparison.same.push(
                        ...gameComparison.same
                    );
                    comparison.conflict.push(
                        ...gameComparison.conflict
                    );
                    comparison.invalid.push(
                        ...gameComparison.invalid
                    );

                    return;
                }

                /* お気に入りスポーツ */
                if(key === "favoriteSports"){

                    const favoriteComparison = createComparison();

                    if(!Array.isArray(value)){

                        favoriteComparison.invalid.push({
                            reason: "お気に入りスポーツの形式が配列ではありません"
                        });

                    }else if(
                        hasOwn(currentSports, key) &&
                        !Array.isArray(currentSports[key])
                    ){

                        favoriteComparison.invalid.push({
                            reason: "PC側のお気に入りスポーツの形式が不正です"
                        });

                    }else if(!hasOwn(currentSports, key)){

                        favoriteComparison.add.push({
                            key,
                            value
                        });

                    }else if(isSame(value, currentSports[key])){

                        favoriteComparison.same.push({
                            key,
                            value
                        });

                    }else{

                        favoriteComparison.conflict.push({
                            key,
                            backup: value,
                            current: currentSports[key],
                            reason: "既存のお気に入りスポーツを保護するため保留"
                        });

                    }

                    comparison.sections[key] = favoriteComparison;

                    comparison.add.push(
                        ...favoriteComparison.add
                    );
                    comparison.same.push(
                        ...favoriteComparison.same
                    );
                    comparison.conflict.push(
                        ...favoriteComparison.conflict
                    );
                    comparison.invalid.push(
                        ...favoriteComparison.invalid
                    );

                    return;
                }

                /* その他のスポーツ保存項目 */
                const otherComparison = compareMap(
                    { [key]: value },
                    currentSports,
                    "スポーツカレンダー"
                );

                comparison.sections[key] = otherComparison;

                comparison.add.push(...otherComparison.add);
                comparison.same.push(...otherComparison.same);
                comparison.conflict.push(...otherComparison.conflict);
                comparison.invalid.push(...otherComparison.invalid);
            });
        }

        result.items.sportsCalendar = comparison;
    }

    /* =================================
       健康カレンダー
       ================================= */

    if(hasOwn(backupMain, "healthCalendar")){

        const backup = backupMain.healthCalendar;
        const current = currentData.healthCalendar;

        const comparison = createComparison();

        if(!isObject(backup)){

            comparison.invalid.push({
                reason: "健康カレンダーのバックアップ形式が不正です"
            });

        }else if(
            current !== undefined &&
            !isObject(current)
        ){

            comparison.invalid.push({
                reason: "PC側健康カレンダーの形式が不正です"
            });

        }else{

            const currentHealth = current || {};

            Object.entries(backup).forEach(([key, value]) => {

                if(key === "records"){

                    const recordsComparison = compareMap(
                        value,
                        currentHealth.records,
                        "健康記録"
                    );

                    comparison.sections.records =
                        recordsComparison;

                    comparison.add.push(
                        ...recordsComparison.add.map(item => ({
                            path: ["records", item.key],
                            value: item.value
                        }))
                    );

                    comparison.same.push(
                        ...recordsComparison.same.map(item => ({
                            path: ["records", item.key],
                            value: item.value
                        }))
                    );

                    comparison.conflict.push(
                        ...recordsComparison.conflict.map(item => ({
                            path: ["records", item.key],
                            backup: item.backup,
                            current: item.current
                        }))
                    );

                    comparison.invalid.push(
                        ...recordsComparison.invalid
                    );

                }else{

                    const otherComparison = compareMap(
                        { [key]: value },
                        currentHealth,
                        "健康カレンダー"
                    );

                    comparison.sections[key] =
                        otherComparison;

                    comparison.add.push(
                        ...otherComparison.add
                    );

                    comparison.same.push(
                        ...otherComparison.same
                    );

                    comparison.conflict.push(
                        ...otherComparison.conflict
                    );

                    comparison.invalid.push(
                        ...otherComparison.invalid
                    );
                }
            });
        }

        result.items.healthCalendar = comparison;
    }

    /* --------------------------------
       家計・推し活費
    -------------------------------- */

    if(hasOwn(backupMain, "money")){
        result.items.money = compareMoneyData(
            backupMain.money,
            currentData.money
        );
    }

    /* --------------------------------
       家族予定
    -------------------------------- */

    if(hasOwn(backupMain, "familySchedule")){
        result.familySchedule = compareFamilySchedule(
            backupMain.familySchedule,
            currentData.familySchedule
        );
    }

    /* --------------------------------
       未知のメインDB項目
       存在を見落とさず保留
    -------------------------------- */

    const knownKeys = [
        "oshiList",
        "oshiDetails",
        "oshiRecords",
        ...arrayKeys,
        "dayMemories",
        "settings",
        "favorites",
        "sportsCalendar",
        "healthCalendar",
        "familySchedule",
        "money"
    ];

    Object.entries(backupMain).forEach(([key, value]) => {

        if(knownKeys.includes(key)) return;

        result.held.push({
            key,
            value,
            reason: "比較方法と安全な追加方法の確認が必要なため保留"
        });
    });

    return result;
}




/* =================================
   追加3項目の安全な比較
================================= */

function compareMainData(backupData){

    const result = compareMainDataBase(backupData);

    const keys = [
        "memorialDays",
        "favoriteEvents",
        "favoritePhotos"
    ];

    function createComparison(){

        return {
            add: [],
            same: [],
            conflict: [],
            invalid: [],
            sections: {}
        };

    }


function compareAdditive(backup, current, path, comparison){

    /* -----------------------------------------------
       配列
    ----------------------------------------------- */

    if(Array.isArray(backup)){

        if(
            current !== undefined &&
            !Array.isArray(current)
        ){

            comparison.invalid.push({
                path,
                reason: "PC側の保存形式が配列ではありません"
            });

            return;
        }

        /*
         * 配列そのものがPC側に存在しない場合は、
         * 配列全体をsetで追加する。
         *
         * これにより、復元先に配列がない場合も
         * applyAdditiveComparisonで正常に追加できる。
         */

        if(current === undefined){

            comparison.add.push({
                path,
                operation: "set",
                value: backup
            });

            return;
        }

        const currentArray = current;

        const backupHasIds =
            backup.length > 0 &&
            backup.every(item =>
                item &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                typeof item.id === "string" &&
                item.id.length > 0
            );

        const currentHasIds =
            currentArray.length === 0 ||
            currentArray.every(item =>
                item &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                typeof item.id === "string" &&
                item.id.length > 0
            );

        /* -------------------------------------------
           ID付き配列
        ------------------------------------------- */

        if(backupHasIds && currentHasIds){

            const backupIds = new Set();
            const currentById = new Map();

            currentArray.forEach(item => {

                if(currentById.has(item.id)){

                    comparison.invalid.push({
                        path,
                        id: item.id,
                        reason: "PC側に重複IDがあります"
                    });

                }else{

                    currentById.set(item.id, item);

                }

            });

            backup.forEach(item => {

                if(backupIds.has(item.id)){

                    comparison.invalid.push({
                        path,
                        id: item.id,
                        reason: "バックアップ内に重複IDがあります"
                    });

                    return;
                }

                backupIds.add(item.id);

                if(!currentById.has(item.id)){

                    comparison.add.push({
                        path,
                        operation: "append",
                        value: item
                    });

                }else if(
                    isSame(
                        item,
                        currentById.get(item.id)
                    )
                ){

                    comparison.same.push({
                        path,
                        id: item.id,
                        value: item
                    });

                }else{

                    comparison.conflict.push({
                        path,
                        id: item.id,
                        backup: item,
                        current: currentById.get(item.id)
                    });

                }

            });

            return;
        }

        /* -------------------------------------------
           IDなし配列
           内容の重複を防いで追加する
        ------------------------------------------- */

        const backupSeen = [];

        backup.forEach(item => {

            /*
             * バックアップ内の同一項目も重複追加しない
             */

            if(
                backupSeen.some(previous =>
                    isSame(previous, item)
                )
            ){

                return;

            }

            backupSeen.push(item);

            const exists = currentArray.some(
                currentItem =>
                    isSame(item, currentItem)
            );

            if(exists){

                comparison.same.push({
                    path,
                    value: item
                });

            }else{

                comparison.add.push({
                    path,
                    operation: "append",
                    value: item
                });

            }

        });

        return;
    }

    /* -----------------------------------------------
       オブジェクト
    ----------------------------------------------- */

    if(
        backup !== null &&
        typeof backup === "object"
    ){

        if(
            current !== undefined &&
            (
                current === null ||
                typeof current !== "object" ||
                Array.isArray(current)
            )
        ){

            comparison.invalid.push({
                path,
                reason: "PC側の保存形式が一致しません"
            });

            return;
        }

        const currentObject =
            current === undefined ? {} : current;

        Object.entries(backup).forEach(([key, value]) => {

            const nextPath = path.concat(key);

            if(!hasOwn(currentObject, key)){

                comparison.add.push({
                    path: nextPath,
                    operation: "set",
                    value
                });

                return;
            }

            compareAdditive(
                value,
                currentObject[key],
                nextPath,
                comparison
            );

        });

        return;
    }

    /* -----------------------------------------------
       文字列・数値・真偽値・null
    ----------------------------------------------- */

    if(current === undefined){

        comparison.add.push({
            path,
            operation: "set",
            value: backup
        });

    }else if(isSame(backup, current)){

        comparison.same.push({
            path,
            value: backup
        });

    }else{

        comparison.conflict.push({
            path,
            backup,
            current
        });

    }

}




    keys.forEach(key => {

        if(
            !backupData.mainData ||
            !hasOwn(backupData.mainData, key)
        ){
            return;
        }

        /* 未知項目としての保留から除外 */
        result.held = result.held.filter(item =>
            item.key !== key
        );

        const comparison = createComparison();

        const backupValue =
            backupData.mainData[key];

        const currentRaw =
            localStorage.getItem("oshi_app_data");

        let currentData = {};

        try{

            currentData = currentRaw
                ? JSON.parse(currentRaw)
                : {};

        }catch(error){

            throw new Error(
                "追加項目の比較中にPCデータを解析できません。"
            );

        }

        compareAdditive(
            backupValue,
            currentData[key],
            [key],
            comparison
        );

        result.items[key] = comparison;

    });

    return result;

}





/* =====================================================
   localStorage比較
===================================================== */




function compareLocalStorage(backupStorage){

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: []
    };

    const childrenKey = "oshi_app_children";

    /* =====================
       子どもデータ専用比較
    ===================== */

    const backupChildrenItem =
        backupStorage?.[childrenKey];

    if(
        backupChildrenItem &&
        typeof backupChildrenItem === "object" &&
        !Array.isArray(backupChildrenItem) &&
        backupChildrenItem.exists !== false
    ){

        const currentChildrenRaw =
            localStorage.getItem(childrenKey);

        let currentChildren = [];

        let currentChildrenValid = true;

        if(currentChildrenRaw !== null){

            try{

                currentChildren =
                    JSON.parse(currentChildrenRaw);

            }catch(error){

                currentChildrenValid = false;

            }

            if(!Array.isArray(currentChildren)){
                currentChildrenValid = false;
            }

        }

        const backupChildren =
            backupChildrenItem.value;

        if(!Array.isArray(backupChildren)){

            result.invalid.push({
                key: childrenKey,
                reason: "ZIP側の子どもデータが配列ではありません"
            });

        }else if(!currentChildrenValid){

            result.invalid.push({
                key: childrenKey,
                reason: "PC側の子どもデータを正常に読み込めません"
            });

        }else{

            const currentMap = new Map();
            const backupMap = new Map();

            let invalidChildren = false;

            /* PC側のID確認 */

            for(const child of currentChildren){

                if(
                    !child ||
                    typeof child !== "object" ||
                    Array.isArray(child) ||
                    child.id === undefined ||
                    child.id === null ||
                    String(child.id) === "" ||
                    currentMap.has(String(child.id))
                ){

                    invalidChildren = true;
                    break;

                }

                currentMap.set(
                    String(child.id),
                    child
                );

            }

            /* ZIP側のID確認 */

            if(!invalidChildren){

                for(const child of backupChildren){

                    if(
                        !child ||
                        typeof child !== "object" ||
                        Array.isArray(child) ||
                        child.id === undefined ||
                        child.id === null ||
                        String(child.id) === "" ||
                        backupMap.has(String(child.id))
                    ){

                        invalidChildren = true;
                        break;

                    }

                    backupMap.set(
                        String(child.id),
                        child
                    );

                }

            }

            if(invalidChildren){

                result.invalid.push({
                    key: childrenKey,
                    reason: "子どもデータにIDの欠落または重複があります"
                });

            }else{

                const mergedChildren =
                    currentChildren.slice();

                const addedChildren = [];

                for(const backupChild of backupChildren){

                    const id = String(backupChild.id);

                    if(!currentMap.has(id)){

                        mergedChildren.push(
                            JSON.parse(
                                JSON.stringify(backupChild)
                            )
                        );

                        addedChildren.push(id);

                    }else if(
                        !isSame(
                            backupChild,
                            currentMap.get(id)
                        )
                    ){

                        result.conflict.push({
                            key: childrenKey,
                            childId: id,
                            backup: backupChild,
                            current: currentMap.get(id)
                        });

                    }

                }

                if(addedChildren.length){

                    result.add.push({
                        key: childrenKey,
                        value: mergedChildren,
                        mergeMode: "children",
                        addedIds: addedChildren
                    });

                }else if(
                    !result.conflict.some(
                        item => item.key === childrenKey
                    )
                ){

                    result.same.push(childrenKey);

                }

            }

        }

    }

    /* =====================
       その他の個別保存データ
    ===================== */

    Object.entries(backupStorage || {})
        .forEach(([key, item]) => {

            if(
                !item ||
                typeof item !== "object" ||
                Array.isArray(item)
            ){

                result.invalid.push({
                    key: key,
                    reason: "バックアップ項目の形式が不正です"
                });

                return;

            }

            if(item.exists === false){
                return;
            }

            /* rawValueの形式確認 */

            if(
                Object.prototype.hasOwnProperty.call(
                    item,
                    "rawValue"
                ) &&
                typeof item.rawValue !== "string"
            ){

                result.invalid.push({
                    key: key,
                    reason: "元の保存データの形式が不正です"
                });

                return;

            }

            /* メインDBは専用比較 */

            if(key === "oshi_app_data"){

                result.invalid.push({
                    key: key,
                    reason: "メインDBは専用比較を使用"
                });

                return;

            }

            /* 子どもデータは専用比較済み */

            if(key === childrenKey){
                return;
            }

            const currentRaw =
                localStorage.getItem(key);

            /* PC側に存在しない場合だけ追加 */

            if(currentRaw === null){

                result.add.push({

                    key: key,

                    value: item.value,

                    rawValue: item.rawValue

                });

                return;

            }

            let currentValue;

            try{

                currentValue = JSON.parse(currentRaw);

            }catch(error){

                currentValue = currentRaw;

            }

            /* 同じ内容なら取込済 */

            if(
                isSame(
                    item.value,
                    currentValue
                )
            ){

                result.same.push(key);

            }else{

                /* 既存データとの違いは上書きせず保留 */

                result.conflict.push({

                    key: key,

                    backup: item.value,

                    current: currentValue

                });

            }

        });

    return result;

}





/* =====================================================
   メディア比較
===================================================== */

async function compareMedia(backupMedia){

    const result = {
        add: [],
        sameId: [],
        conflict: [],
        invalid: []
    };

    if(!Array.isArray(backupMedia)){

        result.invalid.push({
            reason: "メディア一覧が配列ではありません"
        });

        return result;

    }

    if(typeof getAllMediaFiles !== "function"){

        throw new Error(
            "既存メディア取得機能が見つかりません。"
        );

    }

    const currentMedia = await getAllMediaFiles();

    const currentMap = new Map();

    currentMedia.forEach(item => {

        if(item && item.id != null){

            currentMap.set(
                String(item.id),
                item
            );

        }

    });

    const backupIds = new Set();

    for(const item of backupMedia){

        if(
            !item ||
            item.id == null ||
            !(item.file instanceof Blob)
        ){

            result.invalid.push(item);
            continue;

        }

        const id = String(item.id);

        if(backupIds.has(id)){

            result.invalid.push(item);
            continue;

        }

        backupIds.add(id);

        if(!currentMap.has(id)){

            result.add.push(item);
            continue;

        }

        /* 同じIDは内容を未検証のため保留 */

        result.sameId.push({
            id: id,
            backup: item,
            current: currentMap.get(id)
        });

    }

    return result;

}


/* =====================================================
   取り込み予定の作成
===================================================== */

async function createImportPreview(backupData){

    if(
        !backupData ||
        backupData.format !== "oshi-app-restore-data"
    ){

        throw new Error(
            "取り込み用データの形式が正しくありません。"
        );

    }

    const mainData = compareMainData(backupData);

    const localStorageResult =
        compareLocalStorage(backupData.localStorage);

    const media =
        await compareMedia(backupData.media);

    const count = {};


    function addCounts(prefix, comparison){

        if(!comparison) return;

        count[prefix + "Add"] =
            comparison.add.length;

        count[prefix + "Same"] =
            comparison.same.length;

        count[prefix + "Conflict"] =
            comparison.conflict.length;

        count[prefix + "Invalid"] =
            comparison.invalid.length;

    }


    addCounts("oshiList", mainData.oshiList);
    addCounts("oshiDetails", mainData.oshiDetails);
    addCounts("oshiRecords", mainData.oshiRecords);


    /* 家族予定4項目の件数 */

    if(mainData.familySchedule){

        [
            "members",
            "events",
            "rules",
            "exceptions"
        ].forEach(key => {

            addCounts(
                "familySchedule" + key,
                mainData.familySchedule[key]
            );

        });

        count.familyScheduleInvalid =
            mainData.familySchedule.invalid.length;

    }else{

        count.familyScheduleInvalid = 0;

    }


    /* その他のメインDB項目 */

    Object.entries(mainData.items || {}).forEach(
        ([key, comparison]) => {

            addCounts(key, comparison);

        }
    );


    count.mainDataHeld =
        mainData.held.length;

    count.mainDataInvalid =
        mainData.invalid.length;


    /* localStorage */

    count.localStorageAdd =
        localStorageResult.add.length;

    count.localStorageSame =
        localStorageResult.same.length;

    count.localStorageConflict =
        localStorageResult.conflict.length;

    count.localStorageInvalid =
        localStorageResult.invalid.length;


    /* メディア */

    count.mediaAdd =
        media.add.length;

    count.mediaSameIdHeld =
        media.sameId.length;

    count.mediaInvalid =
        media.invalid.length;


    return {
        createdAt: new Date().toISOString(),
        mode: "READ_ONLY",
        mainData,
        localStorage: localStorageResult,
        media,
        summary: count
    };

}


/* =====================================================
   公開
===================================================== */

window.BackupImport = {

    createImportPreview:
        createImportPreview

};

})();
