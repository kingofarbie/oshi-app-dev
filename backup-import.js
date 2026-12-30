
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


/* =====================================================
   ID付き配列の比較
   ・空文字 / 0 / false / null のIDを値として扱う
   ・IDがないデータも捨てずに比較する
   ・同一データはsame
   ・同一IDで内容が違う場合はconflict
   ・バックアップ側のデータは変更しない
===================================================== */

function compareIdArray(backupItems, currentItems){

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: []
    };

    if(!Array.isArray(backupItems)){
        result.invalid.push({
            reason: "バックアップ側が配列ではありません"
        });
        return result;
    }

    if(currentItems === undefined || currentItems === null){
        currentItems = [];
    }

    if(!Array.isArray(currentItems)){
        result.invalid.push({
            reason: "PC側のデータが配列ではありません"
        });
        return result;
    }

    const usedCurrent = new Set();

    function hasId(item){
        return (
            item !== null &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            hasOwn(item, "id")
        );
    }

    function sameId(a, b){

        if(!hasId(a) || !hasId(b)){
            return false;
        }

        return isSame(a.id, b.id);
    }

    /* -----------------------------------------------
       バックアップの各データを比較
    ----------------------------------------------- */

    for(const backupItem of backupItems){

        /* まず完全一致する未使用データを探す */

        let sameIndex = -1;

        for(let i = 0; i < currentItems.length; i++){

            if(usedCurrent.has(i)) continue;

            if(isSame(backupItem, currentItems[i])){
                sameIndex = i;
                break;
            }
        }

        if(sameIndex !== -1){

            usedCurrent.add(sameIndex);

            result.same.push({
                value: backupItem
            });

            continue;
        }

        /* IDがある場合は同じIDの競合を確認 */

        if(hasId(backupItem)){

            let conflictIndex = -1;

            for(let i = 0; i < currentItems.length; i++){

                if(usedCurrent.has(i)) continue;

                if(sameId(backupItem, currentItems[i])){
                    conflictIndex = i;
                    break;
                }
            }

            if(conflictIndex !== -1){

                usedCurrent.add(conflictIndex);

                result.conflict.push({
                    id: backupItem.id,
                    backup: backupItem,
                    current: currentItems[conflictIndex]
                });

                continue;
            }
        }

        /*
         * 完全一致も同一IDもなければ追加候補。
         * IDが空でも、ID自体がなくても除外しない。
         */

        result.add.push(backupItem);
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

    /* PC側にデータが存在しない場合だけ空として扱う */

    if(currentObject === undefined){

        currentObject = {};

    }else if(!isObject(currentObject)){

        result.invalid.push({
            reason: "PC側の既存データがオブジェクトではありません"
        });

        return result;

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

                const flattened = {
                    ...record
                };

                if(
                    !Object.prototype.hasOwnProperty.call(
                        record,
                        "oshiId"
                    ) ||
                    record.oshiId === undefined ||
                    record.oshiId === null
                ){
                    flattened.oshiId = oshiId;
                }

                result.push(flattened);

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

    function hasRecordId(record){

        return (
            record &&
            Object.prototype.hasOwnProperty.call(record, "id") &&
            record.id !== undefined &&
            record.id !== null
        );

    }

    function normalizeId(id){
        return String(id);
    }


    const currentMap = new Map();

    current.forEach(record => {

        if(!hasRecordId(record)){

            result.currentInvalid.push({
                reason: "PC側の推し記録にIDがありません",
                record: record
            });

            return;

        }

        const id = normalizeId(record.id);

        if(currentMap.has(id)){

            result.currentInvalid.push({
                reason: "PC側に同じIDの推し記録があります",
                id: record.id
            });

            return;

        }

        currentMap.set(id, record);

    });


    const backupIds = new Set();

    backup.forEach(record => {

        if(!hasRecordId(record)){

            result.invalid.push({
                reason: "スマホ側の推し記録にIDがありません",
                record: record
            });

            return;

        }

        const id = normalizeId(record.id);

        if(backupIds.has(id)){

            result.invalid.push({
                reason: "スマホ側に同じIDの推し記録があります",
                id: record.id
            });

            return;

        }

        backupIds.add(id);

        const existing = currentMap.get(id);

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
        invalid: [],
        referenceWarnings: [],
        unknown: []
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

    const knownKeys = [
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
    ------------------------------------------------- */

    const ruleIds = new Set();

    currentLists.rules.forEach(item => {

        if(item && item.id != null){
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

    console.log("家族予定・ルール参照調査", {
        backupRules: backupLists.rules.map(item => ({
            id: item.id,
            memberId: item.memberId
        })),

        currentRules: currentLists.rules.map(item => ({
            id: item.id,
            memberId: item.memberId
        })),

        rulesAdd: result.rules.add.map(item => ({
            id: item.id,
            memberId: item.memberId
        })),

        rulesConflict: result.rules.conflict.map(item => ({
            id: item.id,
            memberId: item.memberId
        })),

        exceptionsAdd: result.exceptions.add.map(item => ({
            id: item.id,
            memberId: item.memberId,
            ruleId: item.ruleId
        }))
    });

    /* -------------------------------------------------
       繰り返し予定の例外の参照確認

       ・メンバーがない場合は不正データ
       ・ルールがない場合は警告として記録
       ・例外予定自体は追加候補に残す
       ・ruleIdは変更しない
    ------------------------------------------------- */

    result.exceptions.add =
        result.exceptions.add.filter(item => {

            const hasMember =
                memberIds.has(String(item.memberId));

            const hasRule =
                ruleIds.has(String(item.ruleId));

            if(!hasRule){

                console.log("家族予定・参照できないルール", {
                    exceptionId: item.id,
                    memberId: item.memberId,
                    ruleId: item.ruleId,
                    availableRuleIds: Array.from(ruleIds),
                    backupRuleIds: backupLists.rules.map(rule => rule.id),
                    currentRuleIds: currentLists.rules.map(rule => rule.id),
                    addedRuleIds: result.rules.add.map(rule => rule.id),
                    conflictedRuleIds: result.rules.conflict.map(rule => rule.id)
                });

            }

            if(!hasMember){

                result.invalid.push({
                    section: "exceptions",
                    id: item.id,
                    reason: "参照先の家族メンバーが見つからないため追加対象外です"
                });

                return false;

            }

            if(!hasRule){

                result.referenceWarnings.push({
                    section: "exceptions",
                    id: item.id,
                    ruleId: item.ruleId,
                    reason: "参照先の繰り返し予定ルールが見つかりません。例外予定のデータは保持します"
                });

            }

            return true;

        });

    /* -------------------------------------------------
       未知の家族予定項目
       追加・同一・競合に分類
    ------------------------------------------------- */

    Object.entries(backupFamily).forEach(([key, value]) => {

        if(knownKeys.includes(key)) return;

        if(!hasOwn(currentFamily, key)){

            result.unknown.push({
                key,
                backup: value,
                current: undefined,
                status: "add"
            });

        }else if(isSame(value, currentFamily[key])){

            result.unknown.push({
                key,
                backup: value,
                current: currentFamily[key],
                status: "same"
            });

        }else{

            result.unknown.push({
                key,
                backup: value,
                current: currentFamily[key],
                status: "conflict"
            });

        }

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

    let currentData = {};

    /*
       PC側にメインデータがない場合は
       空のオブジェクトとして比較する。

       初回取り込みでも各項目の比較を続行し、
       バックアップ側のデータを追加候補にする。
    */

    if(currentRaw !== null){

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

    }

    if(!isObject(backupData) ||
       !isObject(backupData.mainData)){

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
        invalid: [],
        unknown: []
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
    "plannerPhotos",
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
   ・planはサーバー側の会員資格を正とする
   ・バックアップからplanを復元しない
   ・それ以外の設定は通常どおり比較
-------------------------------- */

if(hasOwn(backupMain, "settings")){

    const backupSettings = {
        ...backupMain.settings
    };

    /* 会員プラン情報は比較対象から除外 */
    delete backupSettings.plan;

    result.items.settings = compareMap(
        backupSettings,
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
       空のgames・スポーツ別階層も保持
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

                /* =================================
                   試合データ
                ================================= */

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
                         * 配列番号とスポーツの対応関係を確認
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

                            const sportEntries =
                                Object.entries(value);

                            /*
                             * games自体が空の場合
                             */
                            if(sportEntries.length === 0){

                                if(
                                    !hasOwn(currentSports, "games")
                                ){

                                    gameComparison.add.push({
                                        path: ["games"],
                                        value: {}
                                    });

                                }else if(
                                    isSame(
                                        value,
                                        currentGames
                                    )
                                ){

                                    gameComparison.same.push({
                                        path: ["games"],
                                        value: {}
                                    });

                                }else{

                                    gameComparison.conflict.push({
                                        path: ["games"],
                                        backup: value,
                                        current: currentGames
                                    });

                                }

                            }

                            sportEntries.forEach(
                                ([sportIndex, dateRecords]) => {

                                    /*
                                     * スポーツ別データの形式確認
                                     */
                                    if(!isObject(dateRecords)){

                                        gameComparison.invalid.push({
                                            path: [
                                                "games",
                                                sportIndex
                                            ],
                                            reason:
                                                "スポーツ別試合データの形式がオブジェクトではありません"
                                        });

                                        return;

                                    }

                                    const currentDates =
                                        currentGames[sportIndex];

                                    /*
                                     * 空のスポーツ別データ
                                     */
                                    if(
                                        Object.keys(dateRecords).length === 0
                                    ){

                                        if(
                                            currentDates === undefined
                                        ){

                                            gameComparison.add.push({
                                                path: [
                                                    "games",
                                                    sportIndex
                                                ],
                                                value: {}
                                            });

                                        }else if(
                                            !isObject(currentDates)
                                        ){

                                            gameComparison.invalid.push({
                                                path: [
                                                    "games",
                                                    sportIndex
                                                ],
                                                reason:
                                                    "PC側スポーツ別試合データの形式が不正です"
                                            });

                                        }else if(
                                            isSame(
                                                dateRecords,
                                                currentDates
                                            )
                                        ){

                                            gameComparison.same.push({
                                                path: [
                                                    "games",
                                                    sportIndex
                                                ],
                                                value: {}
                                            });

                                        }else{

                                            gameComparison.conflict.push({
                                                path: [
                                                    "games",
                                                    sportIndex
                                                ],
                                                backup: dateRecords,
                                                current: currentDates
                                            });

                                        }

                                        return;

                                    }

                                    /*
                                     * 日付単位の比較
                                     */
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

                /* =================================
                   お気に入りスポーツ
                ================================= */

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
                            reason:
                                "既存のお気に入りスポーツを保護するため保留"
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

                /* =================================
                   その他のスポーツ保存項目
                ================================= */

                const otherComparison = compareMap(
                    { [key]: value },
                    currentSports,
                    "スポーツカレンダー"
                );

                comparison.sections[key] = otherComparison;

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

            });

        }

        result.items.sportsCalendar = comparison;
    }

    /* =====================================================
       健康カレンダー比較
       ・空のルートも保存対象
       ・空のrecordsも保存対象
       ・日付単位で比較
       ・既存データは上書きしない
    ===================================================== */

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

            const backupEntries =
                Object.entries(backup);

            /* --------------------------------
               健康カレンダー自体が空
            -------------------------------- */

            if(
                backupEntries.length === 0 &&
                current === undefined
            ){

                comparison.add.push({
                    path: [],
                    value: {}
                });

            }

            backupEntries.forEach(([key, value]) => {

                /* --------------------------------
                   健康記録
                -------------------------------- */

                if(key === "records"){

                    const recordsComparison =
                        createComparison();

                    if(!isObject(value)){

                        recordsComparison.invalid.push({
                            reason: "バックアップ側の健康記録がオブジェクトではありません"
                        });

                    }else if(
                        hasOwn(currentHealth, "records") &&
                        !isObject(currentHealth.records)
                    ){

                        recordsComparison.invalid.push({
                            reason: "PC側の健康記録がオブジェクトではありません"
                        });

                    }else{

                        const currentRecords =
                            currentHealth.records || {};

                        /* 空のrecords */

                        if(
                            Object.keys(value).length === 0
                        ){

                            if(
                                !hasOwn(currentHealth, "records")
                            ){

                                recordsComparison.add.push({
                                    key: "records",
                                    value: {}
                                });

                            }else if(
                                isSame(value, currentRecords)
                            ){

                                recordsComparison.same.push({
                                    key: "records",
                                    value: {}
                                });

                            }else{

                                recordsComparison.conflict.push({
                                    key: "records",
                                    backup: value,
                                    current: currentRecords
                                });

                            }

                        }else{

                            /* 日付単位で比較 */

                            const dateComparison = compareMap(
                                value,
                                currentRecords,
                                "健康記録"
                            );

                            recordsComparison.add.push(
                                ...dateComparison.add
                            );

                            recordsComparison.same.push(
                                ...dateComparison.same
                            );

                            recordsComparison.conflict.push(
                                ...dateComparison.conflict
                            );

                            recordsComparison.invalid.push(
                                ...dateComparison.invalid
                            );

                        }

                    }

                    comparison.sections.records =
                        recordsComparison;

                    /* --------------------------------
                       追加候補を取り込み計画用に変換
                    -------------------------------- */

                    recordsComparison.add.forEach(item => {

                        if(
                            item.key === "records" &&
                            isObject(item.value) &&
                            Object.keys(item.value).length === 0
                        ){

                            comparison.add.push({
                                path: ["records"],
                                value: {}
                            });

                            return;
                        }

                        comparison.add.push({
                            path: [
                                "records",
                                item.key
                            ],
                            value: item.value
                        });

                    });

                    comparison.same.push(
                        ...recordsComparison.same
                    );

                    comparison.conflict.push(
                        ...recordsComparison.conflict
                    );

                    comparison.invalid.push(
                        ...recordsComparison.invalid
                    );

                    return;
                }

                /* --------------------------------
                   records以外の保存項目
                   空配列・空オブジェクトも比較
                -------------------------------- */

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

            });

        }

        result.items.healthCalendar =
            comparison;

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
       追加・同一・競合に分類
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

        if(!hasOwn(currentData, key)){

            result.unknown.push({
                key,
                backup: value,
                current: undefined,
                status: "add"
            });

        }else if(isSame(value, currentData[key])){

            result.unknown.push({
                key,
                backup: value,
                current: currentData[key],
                status: "same"
            });

        }else{

            result.unknown.push({
                key,
                backup: value,
                current: currentData[key],
                status: "conflict"
            });

        }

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
         * 配列自体が存在しない場合
         * 空配列も含めて追加する
         */

        if(current === undefined){

            comparison.add.push({
                path,
                operation: "set",
                value: cloneJSON(backup)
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
                        value: cloneJSON(item)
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
                    value: cloneJSON(item)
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

        /*
         * オブジェクト自体が存在しない場合
         */

        if(current === undefined){

            /*
             * 空オブジェクトも追加候補にする。
             * これが以前不足していた処理。
             */

            if(Object.keys(backup).length === 0){

                comparison.add.push({
                    path,
                    operation: "set",
                    value: {}
                });

                return;
            }
        }

        const currentObject =
            current === undefined ? {} : current;

        const backupKeys = Object.keys(backup);

        /*
         * 既存オブジェクトとバックアップの両方が空なら同じ
         */

        if(
            backupKeys.length === 0 &&
            Object.keys(currentObject).length === 0
        ){

            comparison.same.push({
                path,
                value: {}
            });

            return;
        }

        backupKeys.forEach(key => {

            const value = backup[key];
            const nextPath = path.concat(key);

            if(!hasOwn(currentObject, key)){

                comparison.add.push({
                    path: nextPath,
                    operation: "set",
                    value: cloneJSON(value)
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

    console.log("【確認】compareLocalStorage 実行");

    const result = {
        add: [],
        same: [],
        conflict: [],
        invalid: []
    };

    const childrenKey = "oshi_app_children";

    /* =================================================
       共通処理
    ================================================= */

    function clone(value){
        return JSON.parse(JSON.stringify(value));
    }

    function hasOwn(object, key){
        return Object.prototype.hasOwnProperty.call(
            object,
            key
        );
    }

    function addConflict(childId, path, backup, current){

        result.conflict.push({
            key: childrenKey,
            childId: childId,
            path: path,
            backup: backup,
            current: current
        });

    }

    /* =================================================
       ID付き配列を追加専用で比較
       同じID・同じ内容はスキップ
       同じID・異なる内容は競合
       空文字IDも有効
    ================================================= */


    function mergeRecordArray(
        currentArray,
        backupArray,
        childId,
        path
    ){

        if(!Array.isArray(currentArray)){

            addConflict(
                childId,
                path,
                backupArray,
                currentArray
            );

            return {
                value: clone(currentArray),
                changed: false
            };

        }

        if(!Array.isArray(backupArray)){

            addConflict(
                childId,
                path,
                backupArray,
                currentArray
            );

            return {
                value: clone(currentArray),
                changed: false
            };

        }

        const currentMap = new Map();
        const resultArray = clone(currentArray);

        let changed = false;

        for(const record of currentArray){

            if(
                !record ||
                typeof record !== "object" ||
                Array.isArray(record) ||
                !hasOwn(record, "id") ||
                record.id === undefined ||
                record.id === null
            ){

                addConflict(
                    childId,
                    path,
                    backupArray,
                    currentArray
                );

                return {
                    value: clone(currentArray),
                    changed: false
                };

            }

            const id = String(record.id);

            if(currentMap.has(id)){

                addConflict(
                    childId,
                    path + ".id:" + id,
                    record,
                    currentMap.get(id)
                );

                return {
                    value: clone(currentArray),
                    changed: false
                };

            }

            currentMap.set(id, record);

        }

        const backupMap = new Map();

        for(const record of backupArray){

            if(
                !record ||
                typeof record !== "object" ||
                Array.isArray(record) ||
                !hasOwn(record, "id") ||
                record.id === undefined ||
                record.id === null
            ){

                addConflict(
                    childId,
                    path,
                    record,
                    null
                );

                continue;

            }

            const id = String(record.id);

            if(backupMap.has(id)){

                addConflict(
                    childId,
                    path + ".id:" + id,
                    record,
                    backupMap.get(id)
                );

                continue;

            }

            backupMap.set(id, record);

            if(!currentMap.has(id)){

                resultArray.push(clone(record));
                changed = true;

            }else if(
                !isSame(
                    record,
                    currentMap.get(id)
                )
            ){

                addConflict(
                    childId,
                    path + ".id:" + id,
                    record,
                    currentMap.get(id)
                );

            }

        }

        return {
            value: resultArray,
            changed: changed
        };

    }




    /* =================================================
       日々の記録
       child.records[日付] = 記録配列
    ================================================= */


    function mergeDailyRecords(
        currentRecords,
        backupRecords,
        childId
    ){

        if(
            !currentRecords ||
            typeof currentRecords !== "object" ||
            Array.isArray(currentRecords)
        ){

            addConflict(
                childId,
                "records",
                backupRecords,
                currentRecords
            );

            return {
                value: clone(currentRecords),
                changed: false
            };

        }

        if(
            !backupRecords ||
            typeof backupRecords !== "object" ||
            Array.isArray(backupRecords)
        ){

            addConflict(
                childId,
                "records",
                backupRecords,
                currentRecords
            );

            return {
                value: clone(currentRecords),
                changed: false
            };

        }

        const merged = clone(currentRecords);
        let changed = false;

        for(const date of Object.keys(backupRecords)){

            if(!hasOwn(currentRecords, date)){

                merged[date] = clone(
                    backupRecords[date]
                );

                changed = true;
                continue;

            }

            const currentDay = currentRecords[date];
            const backupDay = backupRecords[date];

            if(
                !Array.isArray(currentDay) ||
                !Array.isArray(backupDay)
            ){

                if(!isSame(currentDay, backupDay)){

                    addConflict(
                        childId,
                        "records." + date,
                        backupDay,
                        currentDay
                    );

                }

                continue;

            }

            const dayResult = mergeRecordArray(
                currentDay,
                backupDay,
                childId,
                "records." + date
            );

            if(dayResult.changed){

                merged[date] = dayResult.value;
                changed = true;

            }

        }

        return {
            value: merged,
            changed: changed
        };

    }



    /* =================================================
       成長記録
       growth内の確認済み配列をID単位で比較
    ================================================= */

    const growthArrayKeys = [
        "heightWeight",
        "vaccination",
        "medical",
        "milestone"
    ];

    function mergeGrowth(
        currentGrowth,
        backupGrowth,
        childId
    ){


        if(
            !currentGrowth ||
            typeof currentGrowth !== "object" ||
            Array.isArray(currentGrowth)
        ){

            addConflict(
                childId,
                "growth",
                backupGrowth,
                currentGrowth
            );

            return {
                value: clone(currentGrowth),
                changed: false
            };

        }

        if(
            !backupGrowth ||
            typeof backupGrowth !== "object" ||
            Array.isArray(backupGrowth)
        ){

            addConflict(
                childId,
                "growth",
                backupGrowth,
                currentGrowth
            );

            return {
                value: clone(currentGrowth),
                changed: false
            };

        }





        const merged = clone(currentGrowth);
        let changed = false;

        for(const key of Object.keys(backupGrowth)){

            const backupValue = backupGrowth[key];

            if(!hasOwn(currentGrowth, key)){

                merged[key] = clone(backupValue);
                changed = true;
                continue;

            }

            const currentValue = currentGrowth[key];

            /* 確認済みの記録配列 */

            if(growthArrayKeys.includes(key)){

                const arrayResult = mergeRecordArray(
                    currentValue,
                    backupValue,
                    childId,
                    "growth." + key
                );

                if(arrayResult.changed){

                    merged[key] = arrayResult.value;
                    changed = true;

                }

                continue;

            }

            /* 接種済み情報：ワクチンID単位 */

            if(key === "vaccinationCompleted"){

                if(
                    !currentValue ||
                    typeof currentValue !== "object" ||
                    Array.isArray(currentValue) ||
                    !backupValue ||
                    typeof backupValue !== "object" ||
                    Array.isArray(backupValue)
                ){

                    if(!isSame(currentValue, backupValue)){

                        addConflict(
                            childId,
                            "growth.vaccinationCompleted",
                            backupValue,
                            currentValue
                        );

                    }

                    continue;

                }

                const completed = clone(currentValue);

                for(const vaccineId of Object.keys(backupValue)){

                    if(!hasOwn(currentValue, vaccineId)){

                        completed[vaccineId] =
                            clone(backupValue[vaccineId]);

                        changed = true;

                    }else if(
                        !isSame(
                            currentValue[vaccineId],
                            backupValue[vaccineId]
                        )
                    ){

                        addConflict(
                            childId,
                            "growth.vaccinationCompleted." +
                                vaccineId,
                            backupValue[vaccineId],
                            currentValue[vaccineId]
                        );

                    }

                }

                merged[key] = completed;
                continue;

            }

            /* 未確認のgrowth項目は上書きしない */

            if(!isSame(currentValue, backupValue)){

                addConflict(
                    childId,
                    "growth." + key,
                    backupValue,
                    currentValue
                );

            }

        }

        return {
            value: merged,
            changed: changed
        };

    }

    /* =================================================
       同じ子どもIDの中を追加専用で比較
    ================================================= */

    function mergeChild(
        currentChild,
        backupChild,
        childId
    ){

        const merged = clone(currentChild);
        let changed = false;

        for(const key of Object.keys(backupChild)){

            const backupValue = backupChild[key];

            /* PC側にない項目は追加 */

            if(!hasOwn(currentChild, key)){

                merged[key] = clone(backupValue);
                changed = true;
                continue;

            }

            const currentValue = currentChild[key];

            /* 日々の記録 */

            if(key === "records"){

                const recordsResult = mergeDailyRecords(
                    currentValue,
                    backupValue,
                    childId
                );

                if(recordsResult.changed){

                    merged.records = recordsResult.value;
                    changed = true;

                }

                continue;

            }

            /* 成長記録 */

            if(key === "growth"){

                const growthResult = mergeGrowth(
                    currentValue,
                    backupValue,
                    childId
                );

                if(growthResult.changed){

                    merged.growth = growthResult.value;
                    changed = true;

                }

                continue;

            }

            /* その他の既存項目は変更しない */

            if(!isSame(currentValue, backupValue)){

                addConflict(
                    childId,
                    key,
                    backupValue,
                    currentValue
                );

            }

        }

        return {
            value: merged,
            changed: changed
        };

    }

    /* =================================================
       子どもデータ専用比較
    ================================================= */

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

        /* =================================================
           PC側の既存データを確認

           IDは空白でない文字列のみ許可。
           不正データや重複IDがあれば
           子どもデータ全体を保留する。
        ================================================= */

        let currentChildrenInvalid = false;

        for(
            let i = 0;
            i < currentChildren.length;
            i++
        ){

            const child = currentChildren[i];

            if(
                !child ||
                typeof child !== "object" ||
                Array.isArray(child) ||
                !hasOwn(child, "id") ||
                typeof child.id !== "string" ||
                child.id.trim() === ""
            ){

                result.invalid.push({
                    key: childrenKey,
                    index: i,
                    reason:
                        "PC側の子どもデータに有効な文字列IDがありません"
                });

                currentChildrenInvalid = true;
                continue;

            }

            const id = child.id;

            if(currentMap.has(id)){

                result.invalid.push({
                    key: childrenKey,
                    id: id,
                    index: i,
                    reason:
                        "PC側の子どもIDが重複しています"
                });

                currentChildrenInvalid = true;
                continue;

            }

            currentMap.set(id, child);

        }


        /* =================================================
           PC側が正常な場合だけZIP側を確認

           ZIP側は不正な子どもだけを保留し、
           それ以外の正常な子どもは処理を続ける。
        ================================================= */

        if(!currentChildrenInvalid){

            const backupIdCounts = new Map();

            /* ---------------------------------------------
               ZIP側のID出現回数を先に確認

               重複IDは片方だけを採用せず、
               同じIDの候補をすべて保留する。
            --------------------------------------------- */

            for(
                let i = 0;
                i < backupChildren.length;
                i++
            ){

                const child = backupChildren[i];

                if(
                    !child ||
                    typeof child !== "object" ||
                    Array.isArray(child) ||
                    !hasOwn(child, "id") ||
                    typeof child.id !== "string" ||
                    child.id.trim() === ""
                ){

                    result.invalid.push({
                        key: childrenKey,
                        index: i,
                        reason:
                            "ZIP側の子どもデータに有効な文字列IDがありません"
                    });

                    continue;

                }

                const id = child.id;

                backupIdCounts.set(
                    id,
                    (backupIdCounts.get(id) || 0) + 1
                );

            }


            /* ---------------------------------------------
               有効かつ重複していない子どもだけ登録
            --------------------------------------------- */

            for(
                let i = 0;
                i < backupChildren.length;
                i++
            ){

                const child = backupChildren[i];

                if(
                    !child ||
                    typeof child !== "object" ||
                    Array.isArray(child) ||
                    !hasOwn(child, "id") ||
                    typeof child.id !== "string" ||
                    child.id.trim() === ""
                ){

                    continue;

                }

                const id = child.id;

                if(backupIdCounts.get(id) > 1){

                    result.invalid.push({
                        key: childrenKey,
                        id: id,
                        index: i,
                        reason:
                            "ZIP側の子どもIDが重複しているため保留しました"
                    });

                    continue;

                }

                backupMap.set(id, child);

            }

        }


        /* =================================================
           追加候補を作成

           PC側が正常な場合だけ実行する。
           ZIP側の不正な子どもは除外済み。
        ================================================= */

        if(currentChildrenInvalid){

            /*
               PC側の既存データを守るため、
               子どもデータ全体を保留する。
            */

        }else{

            const mergedChildren =
                clone(currentChildren);

            const touchedIds = [];
            const newChildIds = [];

            let childrenChanged =
                currentChildrenRaw === null &&
                backupChildren.length === 0;

            for(const [id, backupChild] of backupMap){

                /* -----------------------------------------
                   PC側に存在しない子どもを追加
                ----------------------------------------- */

                if(!currentMap.has(id)){

                    mergedChildren.push(
                        clone(backupChild)
                    );

                    touchedIds.push(id);
                    newChildIds.push(id);

                    childrenChanged = true;

                    continue;

                }


                /* -----------------------------------------
                   既存の子どもをID単位で統合
                ----------------------------------------- */

                const currentChild =
                    currentMap.get(id);

                const childResult = mergeChild(
                    currentChild,
                    backupChild,
                    id
                );

                if(childResult.changed){

                    const index = mergedChildren.findIndex(
                        child =>
                            child &&
                            typeof child === "object" &&
                            child.id === id
                    );

                    if(index === -1){

                        result.invalid.push({
                            key: childrenKey,
                            id: id,
                            reason:
                                "追加対象の子どもをPC側データから確認できません"
                        });

                        continue;

                    }

                    mergedChildren[index] =
                        childResult.value;

                    touchedIds.push(id);

                    childrenChanged = true;

                }

            }


            /* =================================================
               比較結果を登録
            ================================================= */

            if(childrenChanged){

                result.add.push({

                    key: childrenKey,

                    value: mergedChildren,

                    mergeMode: "children",

                    addedIds: touchedIds,

                    newChildIds: newChildIds,

                    containerAdded:
                        currentChildrenRaw === null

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

    /* =================================================
       その他の個別保存データ
    ================================================= */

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
                hasOwn(item, "rawValue") &&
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


            /* PC側が空の入れ物で、バックアップ側にデータがある場合 */

const currentIsEmptyArray =
    Array.isArray(currentValue) &&
    currentValue.length === 0;

const currentIsEmptyObject =
    currentValue !== null &&
    typeof currentValue === "object" &&
    !Array.isArray(currentValue) &&
    Object.keys(currentValue).length === 0;

const backupHasArrayData =
    Array.isArray(item.value) &&
    item.value.length > 0;

const backupHasObjectData =
    item.value !== null &&
    typeof item.value === "object" &&
    !Array.isArray(item.value) &&
    Object.keys(item.value).length > 0;

if(
    (currentIsEmptyArray && backupHasArrayData) ||
    (currentIsEmptyObject && backupHasObjectData)
){

    result.add.push({

        key: key,

        value: item.value,
        rawValue: item.rawValue,

        currentRawValue: currentRaw,
        replaceEmpty: true

    });

    return;

}



            /* 同じ内容なら取込済 */

if(isSame(item.value, currentValue)){

    result.same.push(key);

}else{

    result.conflict.push({

        key: key,

        backup: item.value,
        current: currentValue,

        backupRawValue: item.rawValue,
        currentRawValue: localStorage.getItem(key)

    });

}
        });



console.log("【localStorage比較結果】", {
    add: result.add.map(item => ({
        key: item.key,
        value: item.value
    })),
    conflict: result.conflict.map(item => ({
        key: item.key,
        backup: item.backup,
        current: item.current
    })),
    invalid: result.invalid
});





    return result;

}




/* =================================================
   メディア比較用 SHA-256 計算
================================================= */

async function calculateSHA256(blob){

    if(!(blob instanceof Blob)){
        throw new Error(
            "SHA-256計算対象がファイルではありません。"
        );
    }

    if(
        !globalThis.crypto ||
        !globalThis.crypto.subtle
    ){
        throw new Error(
            "このブラウザではSHA-256計算機能を利用できません。HTTPS環境で開いてください。"
        );
    }

    const buffer = await blob.arrayBuffer();

    const hashBuffer =
        await globalThis.crypto.subtle.digest(
            "SHA-256",
            buffer
        );

    return Array.from(
        new Uint8Array(hashBuffer)
    ).map(byte =>
        byte.toString(16).padStart(2, "0")
    ).join("");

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

    if(typeof calculateSHA256 !== "function"){

        throw new Error(
            "メディア比較用のSHA-256計算機能が見つかりません。"
        );

    }


    const currentMedia = await getAllMediaFiles();

    if(!Array.isArray(currentMedia)){

        throw new Error(
            "既存メディア一覧を取得できません。"
        );

    }


    const currentMap = new Map();

    for(const item of currentMedia){

        if(
            !item ||
            item.id == null ||
            !(item.file instanceof Blob)
        ){
            continue;
        }

        const id = String(item.id);

        if(currentMap.has(id)){

            throw new Error(
                "既存メディアIDが重複しています: " + id
            );

        }

        currentMap.set(id,item);

    }


    const backupIds = new Set();


    for(const item of backupMedia){

        if(
            !item ||
            item.id == null ||
            !(item.file instanceof Blob)
        ){

            result.invalid.push({
                item: item,
                reason: "メディアIDまたは実ファイルが不正です"
            });

            continue;

        }


        const id = String(item.id);

        if(backupIds.has(id)){

            result.invalid.push({
                item: item,
                reason: "バックアップ内のメディアIDが重複しています"
            });

            continue;

        }

        backupIds.add(id);


        if(!currentMap.has(id)){

            result.add.push(item);

            continue;

        }


        const current = currentMap.get(id);


        /* メディア本体を比較 */

        const backupHash = await calculateSHA256(
            item.file
        );

        const currentHash = await calculateSHA256(
            current.file
        );


        /* 保存情報を比較 */

        const backupMetadata = {};

        const currentMetadata = {};


        for(const key of Object.keys(item)){

            if(key === "file") continue;

            backupMetadata[key] = item[key];

        }

        for(const key of Object.keys(current)){

            if(key === "file") continue;

            currentMetadata[key] = current[key];

        }


        const sameMetadata =
            JSON.stringify(backupMetadata) ===
            JSON.stringify(currentMetadata);


        const sameContent =
            backupHash === currentHash &&
            sameMetadata;


        if(sameContent){

            result.sameId.push({
                id: id,
                backup: item,
                current: current
            });

        }else{

            result.conflict.push({
                id: id,
                backup: item,
                current: current,
                reason: "同じメディアIDに異なる内容または保存情報があります"
            });

        }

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

count.mediaConflict =
    media.conflict.length;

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
