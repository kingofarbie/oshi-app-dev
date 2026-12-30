/* =====================================================
   💾 安全な取り込み計画作成
   backup-import-plan.js

   ・PC側の既存データを保持
   ・バックアップ側にしかない項目だけ追加候補にする
   ・同じIDのデータは上書きしない
   ・競合項目は変更しない
   ・家計・推し活費の追加取り込みに対応
   ・家族予定4項目の追加取り込みに対応
   ・比較段階の不正データをエラーとして引き継ぐ
   ・実際の保存処理は行わない
===================================================== */

(function(){

"use strict";


/* =====================================================
   共通処理
===================================================== */

function isObject(value){
    return value !== null &&
        typeof value === "object" &&
        !Array.isArray(value);
}

function cloneJSON(value){
    return JSON.parse(JSON.stringify(value));
}

function hasOwn(object, key){
    return Object.prototype.hasOwnProperty.call(object, key);
}

function getComparisonItems(comparison){
    return comparison && Array.isArray(comparison.add)
        ? comparison.add
        : [];
}


/* =====================================================
   比較結果の不正データをエラーへ反映
===================================================== */

function collectInvalidErrors(preview, errors){

    function addInvalid(label, comparison){

        if(
            !comparison ||
            !Array.isArray(comparison.invalid)
        ){
            return;
        }

        comparison.invalid.forEach(item => {

            let detail = "";

            if(item && typeof item.reason === "string"){
                detail = "：" + item.reason;
            }else if(item && item.id != null){
                detail = "：ID " + item.id;
            }

            errors.push(
                label +
                "：不正なデータがあります" +
                detail
            );

        });

    }


    const main = preview.mainData || {};


    /* -----------------------------------------------
       メインDB全体の不正データ
    ----------------------------------------------- */

    if(Array.isArray(main.invalid)){

        main.invalid.forEach(item => {

            const label =
                item && item.key
                    ? String(item.key)
                    : "メインDB";

            const reason =
                item && item.reason
                    ? "：" + item.reason
                    : "";

            errors.push(
                label + "：不正なデータがあります" + reason
            );

        });

    }


    /* -----------------------------------------------
       推し一覧・推し詳細
    ----------------------------------------------- */

    addInvalid("oshiList", main.oshiList);
    addInvalid("oshiDetails", main.oshiDetails);


    /* -----------------------------------------------
       推し記録
    ----------------------------------------------- */

    addInvalid("oshiRecords", main.oshiRecords);

    if(
        main.oshiRecords &&
        Array.isArray(main.oshiRecords.currentInvalid)
    ){

        main.oshiRecords.currentInvalid.forEach(item => {

            const reason =
                item && item.reason
                    ? "：" + item.reason
                    : "";

            errors.push(
                "oshiRecords：PC側のデータに問題があります" +
                reason
            );

        });

    }


    /* -----------------------------------------------
       メインDB内の各項目
    ----------------------------------------------- */

    const items = main.items || {};

    Object.entries(items).forEach(([key, comparison]) => {

        addInvalid(key, comparison);

    });


    /* -----------------------------------------------
       家計・推し活費
    ----------------------------------------------- */

    const money = items.money;

    if(money){

        addInvalid("money", money);

        const sections = money.sections || {};

        Object.entries(sections).forEach(
            ([key, comparison]) => {

                addInvalid(
                    "money." + key,
                    comparison
                );

            }
        );

    }


    /* -----------------------------------------------
       家族予定
    ----------------------------------------------- */

    const family = main.familySchedule;

    if(family){

        addInvalid("familySchedule", family);

        [
            "members",
            "events",
            "rules",
            "exceptions"
        ].forEach(key => {

            addInvalid(
                "familySchedule." + key,
                family[key]
            );

        });

    }


    /* -----------------------------------------------
       localStorage
    ----------------------------------------------- */

    addInvalid(
        "localStorage",
        preview.localStorage
    );


    /* -----------------------------------------------
       メディア
    ----------------------------------------------- */

    addInvalid(
        "media",
        preview.media
    );

}


/* =====================================================
   ID付き配列へ未登録データだけを追加
===================================================== */



function addArrayItems(
    target,
    comparison,
    label,
    errors,
    choices,
    conflictPath
){

    if(!Array.isArray(target)){
        errors.push(
            label + "：PC側の形式が配列ではありません"
        );
        return;
    }

    function hasId(item){
        return (
            item !== null &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            Object.prototype.hasOwnProperty.call(
                item,
                "id"
            )
        );
    }

    function sameValue(a, b){
        try{
            return (
                JSON.stringify(a) ===
                JSON.stringify(b)
            );
        }catch(error){
            return false;
        }
    }

    const existingIds = new Set();

    /* =========================================
       PC側の既存IDを確認
    ========================================= */

    for(const item of target){

        if(!hasId(item)) continue;

        const id = item.id;

        if(
            id === "" ||
            id === null
        ){
            continue;
        }

        const key = JSON.stringify(id);

        if(existingIds.has(key)){
            errors.push(
                label +
                "：PC側に重複IDがあります：" +
                String(id)
            );
            return;
        }

        existingIds.add(key);
    }

    /* =========================================
       追加候補を確認
    ========================================= */

    for(const item of getComparisonItems(comparison)){

        if(
            target.some(existing =>
                sameValue(existing, item)
            )
        ){
            continue;
        }

        if(!hasId(item)){
            target.push(cloneJSON(item));
            continue;
        }

        const id = item.id;

        if(
            id === "" ||
            id === null
        ){
            target.push(cloneJSON(item));
            continue;
        }

        const key = JSON.stringify(id);

        if(existingIds.has(key)){
            errors.push(
                label +
                "：追加候補のIDが既存データと重複：" +
                String(id)
            );
            continue;
        }

        existingIds.add(key);
        target.push(cloneJSON(item));
    }

    /* =========================================
       IDが同じで内容が異なる競合
    ========================================= */

    const conflicts =
        comparison &&
        Array.isArray(comparison.conflict)
            ? comparison.conflict
            : [];

    for(const conflict of conflicts){

        if(
            !conflict ||
            conflict.id === undefined ||
            conflict.id === null ||
            !hasId(conflict.backup) ||
            !hasId(conflict.current)
        ){
            errors.push(
                label + "：競合データの形式が不正です"
            );
            continue;
        }

        const id = conflict.id;

        if(
            String(conflict.backup.id) !== String(id) ||
            String(conflict.current.id) !== String(id)
        ){
            errors.push(
                label + "：競合データのIDが一致しません"
            );
            continue;
        }

        const path = Array.isArray(conflictPath)
            ? conflictPath.map(String)
            : [String(label)];

        const choice = getConflictChoice(
            choices,
            path,
            id
        );

        if(choice === "pc"){
            continue;
        }

        if(choice !== "backup"){
            errors.push(
                label +
                "：ID " + String(id) +
                " の採用先が選択されていません"
            );
            continue;
        }

        const index = target.findIndex(item =>
            hasId(item) &&
            String(item.id) === String(id)
        );

        if(index < 0){
            errors.push(
                label +
                "：競合するIDがPC側に見つかりません：" +
                String(id)
            );
            continue;
        }

        if(!sameValue(target[index], conflict.current)){
            errors.push(
                label +
                "：比較後にPC側のデータが変更されています：" +
                String(id)
            );
            continue;
        }

        target[index] = cloneJSON(conflict.backup);
    }
}







function getConflictChoice(choices, path, identity){

    if(!choices || typeof choices !== "object"){
        return null;
    }

    const key = JSON.stringify([
        path,
        identity
    ]);

    return choices[key] || null;
}


/* =========================================
   階層パスの競合を反映
========================================= */

function applyPathConflict(
    target,
    conflict,
    choices,
    errors
){

    if(
        !conflict ||
        !Array.isArray(conflict.path) ||
        conflict.path.length === 0
    ){
        errors.push("階層データ：競合パスが不正です");
        return;
    }

    const path = conflict.path.map(String);

    if(path.some(key =>
        key.length === 0 ||
        key === "__proto__" ||
        key === "prototype" ||
        key === "constructor"
    )){
        errors.push("階層データ：安全でない競合パスです");
        return;
    }

    const identity =
        Object.prototype.hasOwnProperty.call(
            conflict,
            "id"
        )
            ? conflict.id
            : null;

    const choice = getConflictChoice(
        choices,
        path,
        identity
    );

    if(choice === "pc"){
        return;
    }

    if(choice !== "backup"){
        errors.push(
            "階層データ：採用先が選択されていません：" +
            path.join(".")
        );
        return;
    }

    let parent = target;

    for(let i = 0; i < path.length - 1; i++){

        const key = path[i];

        if(
            !parent ||
            typeof parent !== "object" ||
            !Object.prototype.hasOwnProperty.call(
                parent,
                key
            )
        ){
            errors.push(
                "階層データ：競合対象が見つかりません：" +
                path.join(".")
            );
            return;
        }

        parent = parent[key];
    }

    const finalKey = path[path.length - 1];

    if(
        !parent ||
        typeof parent !== "object" ||
        !Object.prototype.hasOwnProperty.call(
            parent,
            finalKey
        )
    ){
        errors.push(
            "階層データ：競合対象が見つかりません：" +
            path.join(".")
        );
        return;
    }

    if(
        JSON.stringify(parent[finalKey]) !==
        JSON.stringify(conflict.current)
    ){
        errors.push(
            "階層データ：比較後にPC側の値が変更されています：" +
            path.join(".")
        );
        return;
    }

    parent[finalKey] = cloneJSON(conflict.backup);
}

/* =========================================
   配列の競合を選択結果に従って反映
========================================= */

function applyArrayConflicts(
    target,
    comparison,
    path,
    choices,
    errors
){

    if(!Array.isArray(target)){
        errors.push(path + "：競合反映先が配列ではありません");
        return;
    }

    const conflicts =
        comparison &&
        Array.isArray(comparison.conflict)
            ? comparison.conflict
            : [];

    for(const conflict of conflicts){

        if(
            !conflict ||
            !Object.prototype.hasOwnProperty.call(
                conflict,
                "id"
            )
        ){
            errors.push(path + "：競合情報のIDが不正です");
            continue;
        }

        const choice = getConflictChoice(
            choices,
            path,
            conflict.id
        );

        if(choice === "pc"){
            continue;
        }

        if(choice !== "backup"){
            errors.push(
                path + "：競合の採用先が選択されていません：" +
                String(conflict.id)
            );
            continue;
        }

        const index = target.findIndex(item =>
            item !== null &&
            typeof item === "object" &&
            !Array.isArray(item) &&
            Object.prototype.hasOwnProperty.call(item, "id") &&
            JSON.stringify(item.id) ===
                JSON.stringify(conflict.id)
        );

        if(index < 0){
            errors.push(
                path + "：競合対象がPC側に見つかりません：" +
                String(conflict.id)
            );
            continue;
        }

        if(
            JSON.stringify(target[index]) !==
            JSON.stringify(conflict.current)
        ){
            errors.push(
                path + "：比較後にPC側のデータが変更されています：" +
                String(conflict.id)
            );
            continue;
        }

        target[index] = cloneJSON(conflict.backup);
    }
}


/* =========================================
   オブジェクトの競合を選択結果に従って反映
========================================= */

function applyObjectConflicts(
    target,
    comparison,
    path,
    choices,
    errors
){

    if(!isObject(target)){
        errors.push(path + "：競合反映先がオブジェクトではありません");
        return;
    }

    const conflicts =
        comparison &&
        Array.isArray(comparison.conflict)
            ? comparison.conflict
            : [];

    for(const conflict of conflicts){

        if(
            !conflict ||
            typeof conflict.key !== "string" ||
            conflict.key.length === 0 ||
            conflict.key === "__proto__" ||
            conflict.key === "prototype" ||
            conflict.key === "constructor"
        ){
            errors.push(path + "：競合情報のキーが不正です");
            continue;
        }

        const choice = getConflictChoice(
            choices,
            path,
            conflict.key
        );

        if(choice === "pc"){
            continue;
        }

        if(choice !== "backup"){
            errors.push(
                path + "：競合の採用先が選択されていません：" +
                conflict.key
            );
            continue;
        }

        if(!hasOwn(target, conflict.key)){
            errors.push(
                path + "：競合対象のキーがPC側にありません：" +
                conflict.key
            );
            continue;
        }

        if(
            JSON.stringify(target[conflict.key]) !==
            JSON.stringify(conflict.current)
        ){
            errors.push(
                path + "：比較後にPC側のデータが変更されています：" +
                conflict.key
            );
            continue;
        }

        target[conflict.key] = cloneJSON(conflict.backup);
    }
}



/* =====================================================
   オブジェクトの未登録キーだけを追加
===================================================== */


function addObjectItems(
    target,
    comparison,
    label,
    errors,
    choices,
    conflictPath
){

    if(!isObject(target)){
        errors.push(
            label + "：PC側の形式がオブジェクトではありません"
        );
        return;
    }

    function sameValue(a, b){
        try{
            return JSON.stringify(a) === JSON.stringify(b);
        }catch(error){
            return false;
        }
    }

    function isSafeKey(key){
        return (
            typeof key === "string" &&
            key.length > 0 &&
            key !== "__proto__" &&
            key !== "prototype" &&
            key !== "constructor"
        );
    }

    /* =========================================
       新規キーの追加
    ========================================= */

    for(const item of getComparisonItems(comparison)){

        if(
            !item ||
            typeof item.key !== "string" ||
            !Object.prototype.hasOwnProperty.call(item, "value")
        ){
            errors.push(
                label + "：追加候補のキーまたは内容が不正です"
            );
            continue;
        }

        if(!isSafeKey(item.key)){
            errors.push(
                label + "：追加候補のキーが安全ではありません：" +
                item.key
            );
            continue;
        }

        if(hasOwn(target, item.key)){

            if(sameValue(target[item.key], item.value)){
                continue;
            }

            errors.push(
                label + "：追加候補のキーが既存と重複：" +
                item.key
            );
            continue;
        }

        target[item.key] = cloneJSON(item.value);
    }

    /* =========================================
       同じキーの競合
    ========================================= */

    const conflicts =
        comparison &&
        Array.isArray(comparison.conflict)
            ? comparison.conflict
            : [];

    for(const conflict of conflicts){

        if(
            !conflict ||
            typeof conflict.key !== "string" ||
            !isSafeKey(conflict.key) ||
            !Object.prototype.hasOwnProperty.call(conflict, "backup") ||
            !Object.prototype.hasOwnProperty.call(conflict, "current")
        ){
            errors.push(
                label + "：競合データの形式が不正です"
            );
            continue;
        }

        const path = Array.isArray(conflictPath)
            ? conflictPath.map(String).concat(conflict.key)
            : [String(label), conflict.key];

        const choice = getConflictChoice(
            choices,
            path,
            null
        );

        if(choice === "pc"){
            continue;
        }

        if(choice !== "backup"){
            errors.push(
                label + "：" +
                conflict.key +
                " の採用先が選択されていません"
            );
            continue;
        }

        if(!hasOwn(target, conflict.key)){
            errors.push(
                label + "：競合するキーがPC側に見つかりません：" +
                conflict.key
            );
            continue;
        }

        if(!sameValue(target[conflict.key], conflict.current)){
            errors.push(
                label +
                "：比較後にPC側のデータが変更されています：" +
                conflict.key
            );
            continue;
        }

        target[conflict.key] = cloneJSON(conflict.backup);
    }
}


/* =====================================================
   💰 お金データの取り込み候補作成
   -----------------------------------------------------
   ・既存データは変更しない
   ・新規レコードだけ追加
   ・カテゴリーもID単位で追加
   ・月別設定、繰越、調整額はキー単位
   ・未知の保存項目も型に応じて追加
   ・競合項目は保留
===================================================== */


function buildMoneyCandidate(
    currentMoney,
    comparison,
    errors,
    choices
){

    if(
        currentMoney !== undefined &&
        !isObject(currentMoney)
    ){
        errors.push(
            "money：PC側の保存形式が不正なため、既存データを保持して保留しました"
        );
        return currentMoney;
    }

    const candidate = isObject(currentMoney)
        ? cloneJSON(currentMoney)
        : {};

    if(!isObject(comparison)){
        errors.push("お金データの比較結果が不正です");
        return candidate;
    }

    const sections = comparison.sections || {};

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

    function sameValue(a, b){
        try{
            return JSON.stringify(a) === JSON.stringify(b);
        }catch(error){
            return false;
        }
    }

    function applyWholeValueConflicts(key, section){

        const conflicts =
            section && Array.isArray(section.conflict)
                ? section.conflict
                : [];

        conflicts.forEach(conflict => {

            if(
                !conflict ||
                conflict.key !== key ||
                !hasOwn(conflict, "backup") ||
                !hasOwn(conflict, "current")
            ){
                errors.push(
                    "money." + key + "：競合データの形式が不正です"
                );
                return;
            }

            const choice = getConflictChoice(
                choices,
                ["money", key],
                null
            );

            if(choice === "pc"){
                return;
            }

            if(choice !== "backup"){
                errors.push(
                    "money." + key + "：採用先が選択されていません"
                );
                return;
            }

            if(
                !hasOwn(candidate, key) ||
                !sameValue(candidate[key], conflict.current)
            ){
                errors.push(
                    "money." + key +
                    "：比較後にPC側のデータが変更されています"
                );
                return;
            }

            candidate[key] = cloneJSON(conflict.backup);
        });
    }

    /* =========================================
       既知の配列
    ========================================= */

    arrayKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        if(!Array.isArray(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(
                    key + "：PC側の保存形式が不正です"
                );
                return;
            }
            candidate[key] = [];
        }

        addArrayItems(
            candidate[key],
            section,
            "money." + key,
            errors,
            choices,
            ["money", key]
        );
    });

    /* =========================================
       既知のオブジェクト
    ========================================= */

    objectKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        if(!isObject(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(
                    key + "：PC側の保存形式が不正です"
                );
                return;
            }
            candidate[key] = {};
        }

        addObjectItems(
            candidate[key],
            section,
            "money." + key,
            errors,
            choices,
            ["money", key]
        );
    });

    /* =========================================
       単独の設定値
    ========================================= */

    scalarKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        const items = getComparisonItems(section);

        items.forEach(item => {

            if(
                !item ||
                item.key !== key ||
                !hasOwn(item, "value")
            ){
                errors.push(
                    key + "：追加候補の形式が不正です"
                );
                return;
            }

            if(hasOwn(candidate, key)){

                if(sameValue(candidate[key], item.value)){
                    return;
                }

                errors.push(
                    key + "：既存設定と競合しています"
                );
                return;
            }

            candidate[key] = cloneJSON(item.value);
        });

        applyWholeValueConflicts(key, section);
    });

    /* =========================================
       配列全体で扱う設定
    ========================================= */

    wholeArrayKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        const items = getComparisonItems(section);

        items.forEach(item => {

            if(
                !item ||
                item.key !== key ||
                !hasOwn(item, "value") ||
                !Array.isArray(item.value)
            ){
                errors.push(
                    key + "：バックアップ側の形式が不正です"
                );
                return;
            }

            if(hasOwn(candidate, key)){

                if(sameValue(candidate[key], item.value)){
                    return;
                }

                errors.push(
                    key + "：既存データと競合しています"
                );
                return;
            }

            candidate[key] = cloneJSON(item.value);
        });

        applyWholeValueConflicts(key, section);
    });

    /* =========================================
       未知の項目も候補に反映
    ========================================= */

    Object.keys(sections).forEach(key => {

        if(
            arrayKeys.includes(key) ||
            objectKeys.includes(key) ||
            scalarKeys.includes(key) ||
            wholeArrayKeys.includes(key)
        ){
            return;
        }

        const section = sections[key];

        if(!section) return;

        const items = getComparisonItems(section);

        const conflicts =
            Array.isArray(section.conflict)
                ? section.conflict
                : [];

        if(
            items.length === 0 &&
            conflicts.length === 0
        ){
            return;
        }

        /* 配列形式の追加候補 */
        const isArrayItems =
            items.length > 0 &&
            items.every(item =>
                item &&
                typeof item === "object" &&
                !hasOwn(item, "key")
            );

        if(
            isArrayItems ||
            (
                items.length === 0 &&
                Array.isArray(candidate[key])
            )
        ){

            if(!Array.isArray(candidate[key])){
                if(hasOwn(candidate, key)){
                    errors.push(
                        key + "：PC側の保存形式が不正です"
                    );
                    return;
                }
                candidate[key] = [];
            }

            addArrayItems(
                candidate[key],
                section,
                "money." + key,
                errors,
                choices,
                ["money", key]
            );

            return;
        }

        /* キーと値を持つ追加候補 */
        const isKeyValueItems = items.every(item =>
            item &&
            typeof item === "object" &&
            hasOwn(item, "key") &&
            hasOwn(item, "value")
        );

        if(
            items.length > 0 &&
            !isKeyValueItems
        ){
            errors.push(
                key + "：未知の項目の追加形式を確認できません"
            );
            return;
        }

        /* 項目自身の値なら単独設定として扱う */
        if(
            items.length > 0 &&
            items.every(item => item.key === key)
        ){

            items.forEach(item => {

                if(hasOwn(candidate, key)){

                    if(sameValue(candidate[key], item.value)){
                        return;
                    }

                    errors.push(
                        key + "：既存データと競合しています"
                    );
                    return;
                }

                candidate[key] = cloneJSON(item.value);
            });

            applyWholeValueConflicts(key, section);
            return;
        }

        /* それ以外はオブジェクトのキー単位 */
        if(!isObject(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(
                    key + "：PC側の保存形式が不正です"
                );
                return;
            }
            candidate[key] = {};
        }

        addObjectItems(
            candidate[key],
            section,
            "money." + key,
            errors,
            choices,
            ["money", key]
        );
    });

    return candidate;
}


/* =====================================================
   👨‍👩‍👧‍👦 家族予定の追加候補作成
===================================================== */


function buildFamilyScheduleCandidate(
    currentFamily,
    comparison,
    errors,
    choices
){

    if(!comparison){
        return currentFamily;
    }

    const keys = [
        "members",
        "events",
        "rules",
        "exceptions"
    ];

    const unknownItems =
        Array.isArray(comparison.unknown)
            ? comparison.unknown
            : [];

    const unknownAdditions = unknownItems.filter(
        item => item && item.status === "add"
    );

    const unknownConflicts = unknownItems.filter(
        item => item && item.status === "conflict"
    );

    const hasAdditions =
        keys.some(key => {
            const section = comparison[key];

            return (
                getComparisonItems(section).length > 0 ||
                (
                    section &&
                    Array.isArray(section.conflict) &&
                    section.conflict.length > 0
                )
            );
        }) ||
        unknownAdditions.length > 0 ||
        unknownConflicts.length > 0;

    if(!hasAdditions){
        return currentFamily;
    }

    let candidate =
        currentFamily === undefined || currentFamily === null
            ? {}
            : cloneJSON(currentFamily);

    if(!isObject(candidate)){
        errors.push(
            "familySchedule：PC側の保存形式がオブジェクトではありません"
        );
        return currentFamily;
    }

    /* -----------------------------------------------
       家族予定4項目
    ----------------------------------------------- */

    keys.forEach(key => {

        const section = comparison[key];

        if(!section) return;

        const additions = getComparisonItems(section);

        const conflicts =
            Array.isArray(section.conflict)
                ? section.conflict
                : [];

        if(
            additions.length === 0 &&
            conflicts.length === 0
        ){
            return;
        }

        if(!hasOwn(candidate, key)){
            candidate[key] = [];
        }

        if(!Array.isArray(candidate[key])){
            errors.push(
                "familySchedule." + key +
                "：PC側の保存形式が配列ではありません"
            );
            return;
        }

        addArrayItems(
            candidate[key],
            section,
            "familySchedule." + key,
            errors,
            choices,
            ["familySchedule", key]
        );

    });

    /* -----------------------------------------------
       未知の家族予定項目の追加
    ----------------------------------------------- */

    unknownAdditions.forEach(item => {

        const key = item.key;

        if(
            typeof key !== "string" ||
            key.length === 0 ||
            key === "__proto__" ||
            key === "prototype" ||
            key === "constructor" ||
            !hasOwn(item, "backup")
        ){
            errors.push(
                "familySchedule：未知の項目の追加形式が不正です"
            );
            return;
        }

        if(!hasOwn(candidate, key)){

            candidate[key] = cloneJSON(item.backup);
            return;
        }

        let same = false;

        try{
            same =
                JSON.stringify(candidate[key]) ===
                JSON.stringify(item.backup);
        }catch(error){
            same = false;
        }

        if(!same){
            errors.push(
                "familySchedule." + key +
                "：既存データと競合しています"
            );
        }

    });

    /* -----------------------------------------------
       未知の家族予定項目の競合
    ----------------------------------------------- */

    unknownConflicts.forEach(item => {

        const key = item.key;

        if(
            typeof key !== "string" ||
            key.length === 0 ||
            key === "__proto__" ||
            key === "prototype" ||
            key === "constructor" ||
            !hasOwn(item, "backup") ||
            !hasOwn(item, "current")
        ){
            errors.push(
                "familySchedule：未知の項目の競合形式が不正です"
            );
            return;
        }

        const choice = getConflictChoice(
            choices,
            ["familySchedule", key],
            null
        );

        if(choice === "pc"){
            return;
        }

        if(choice !== "backup"){
            errors.push(
                "familySchedule." + key +
                "：採用先が選択されていません"
            );
            return;
        }

        if(
            !hasOwn(candidate, key) ||
            JSON.stringify(candidate[key]) !==
                JSON.stringify(item.current)
        ){
            errors.push(
                "familySchedule." + key +
                "：比較後にPC側のデータが変更されています"
            );
            return;
        }

        candidate[key] = cloneJSON(item.backup);

    });

    return candidate;
}





/* =====================================================
   メインDBの追加候補を組み立てる
===================================================== */




function buildMainDataCandidate(currentData, comparison){

    const candidate = cloneJSON(
        isObject(currentData) ? currentData : {}
    );

    const errors = [];
    const items = comparison?.items || {};
    const choices = comparison?.conflictChoices || {};

    function sameValue(a, b){
        try{
            return JSON.stringify(a) === JSON.stringify(b);
        }catch(error){
            return false;
        }
    }

    function isSafeKey(key){
        return (
            typeof key === "string" &&
            key.length > 0 &&
            key !== "__proto__" &&
            key !== "prototype" &&
            key !== "constructor"
        );
    }

    function prepareArray(key, label){

        if(!hasOwn(candidate, key)){
            candidate[key] = [];
            return true;
        }

        if(!Array.isArray(candidate[key])){
            errors.push(
                label + "：PC側の形式が配列ではないため保留"
            );
            return false;
        }

        return true;
    }

    function prepareObject(key, label){

        if(!hasOwn(candidate, key)){
            candidate[key] = {};
            return true;
        }

        if(!isObject(candidate[key])){
            errors.push(
                label + "：PC側の形式が不正なため保留"
            );
            return false;
        }

        return true;
    }

    /* -----------------------------------------------
       推し一覧
    ----------------------------------------------- */

    if(comparison?.oshiList){

        if(prepareArray("oshiList", "oshiList")){

            addArrayItems(
                candidate.oshiList,
                comparison.oshiList,
                "oshiList",
                errors,
                choices,
                ["oshiList"]
            );
        }
    }

    /* -----------------------------------------------
       推し詳細
    ----------------------------------------------- */

    if(comparison?.oshiDetails){

        if(prepareObject("oshiDetails", "oshiDetails")){

            addObjectItems(
                candidate.oshiDetails,
                comparison.oshiDetails,
                "oshiDetails",
                errors,
                choices,
                ["oshiDetails"]
            );
        }
    }

    /* -----------------------------------------------
       推し記録
    ----------------------------------------------- */

    if(comparison?.oshiRecords){

        if(prepareObject("oshiRecords", "oshiRecords")){

            const recordIds = new Set();

            Object.values(candidate.oshiRecords).forEach(records => {

                if(!Array.isArray(records)) return;

                records.forEach(record => {

                    if(record && record.id != null){
                        recordIds.add(String(record.id));
                    }
                });
            });

            getComparisonItems(
                comparison.oshiRecords
            ).forEach(record => {

                if(
                    !record ||
                    record.id == null ||
                    !record.oshiId
                ){
                    errors.push(
                        "oshiRecords：追加候補の情報が不足しています"
                    );
                    return;
                }

                const id = String(record.id);
                const oshiId = String(record.oshiId);

                if(recordIds.has(id)){
                    errors.push(
                        "oshiRecords：ID重複のため追加できません：" + id
                    );
                    return;
                }

                if(
                    hasOwn(candidate.oshiRecords, oshiId) &&
                    !Array.isArray(candidate.oshiRecords[oshiId])
                ){
                    errors.push(
                        "oshiRecords：" + oshiId +
                        " の保存形式が不正です"
                    );
                    return;
                }

                if(!hasOwn(candidate.oshiRecords, oshiId)){
                    candidate.oshiRecords[oshiId] = [];
                }

                candidate.oshiRecords[oshiId].push(
                    cloneJSON(record)
                );

                recordIds.add(id);
            });

            /* 同じIDの競合を選択に従って処理 */

            (comparison.oshiRecords.conflict || []).forEach(conflict => {

                if(
                    !conflict ||
                    conflict.id == null ||
                    !conflict.backup ||
                    !conflict.current
                ){
                    errors.push(
                        "oshiRecords：競合データの形式が不正です"
                    );
                    return;
                }

                const choice = getConflictChoice(
                    choices,
                    ["oshiRecords"],
                    conflict.id
                );

                if(choice === "pc"){
                    return;
                }

                if(choice !== "backup"){
                    errors.push(
                        "oshiRecords：" + conflict.id +
                        " の採用先が選択されていません"
                    );
                    return;
                }

                const backupRecord = conflict.backup;
                const currentRecord = conflict.current;

                if(
                    backupRecord.id == null ||
                    String(backupRecord.id) !== String(conflict.id) ||
                    !backupRecord.oshiId ||
                    currentRecord.id == null ||
                    String(currentRecord.id) !== String(conflict.id)
                ){
                    errors.push(
                        "oshiRecords：" + conflict.id +
                        " の競合情報が一致しません"
                    );
                    return;
                }

                let found = null;

                Object.entries(candidate.oshiRecords).some(
                    ([key, records]) => {

                        if(!Array.isArray(records)) return false;

                        const index = records.findIndex(record =>
                            record &&
                            record.id != null &&
                            String(record.id) === String(conflict.id)
                        );

                        if(index < 0) return false;

                        found = {
                            key,
                            records,
                            index
                        };

                        return true;
                    }
                );

                if(!found){
                    errors.push(
                        "oshiRecords：" + conflict.id +
                        " の既存データが見つかりません"
                    );
                    return;
                }

                if(!sameValue(
                    found.records[found.index],
                    currentRecord
                )){
                    errors.push(
                        "oshiRecords：" + conflict.id +
                        " は比較後にPC側のデータが変更されています"
                    );
                    return;
                }

                const newOshiId = String(backupRecord.oshiId);

                if(
                    hasOwn(candidate.oshiRecords, newOshiId) &&
                    !Array.isArray(candidate.oshiRecords[newOshiId])
                ){
                    errors.push(
                        "oshiRecords：" + newOshiId +
                        " の保存形式が不正です"
                    );
                    return;
                }

                if(found.key === newOshiId){

                    found.records[found.index] =
                        cloneJSON(backupRecord);

                }else{

                    found.records.splice(found.index, 1);

                    if(!hasOwn(candidate.oshiRecords, newOshiId)){
                        candidate.oshiRecords[newOshiId] = [];
                    }

                    candidate.oshiRecords[newOshiId].push(
                        cloneJSON(backupRecord)
                    );
                }
            });
        }
    }

    /* -----------------------------------------------
       ID付き配列
    ----------------------------------------------- */

[
    "events",
    "categories",
    "plannerNotes",
    "plannerStickerPlacements",
    "plannerPhotos",
    "anniversaryDays",
    "eventShareHistory",
    "eventShareImportHistory"
].forEach(key => {

        const item = items[key];

        if(!item) return;
        if(!prepareArray(key, key)) return;

        addArrayItems(
            candidate[key],
            item,
            key,
            errors,
            choices,
            [key]
        );
    });

    /* -----------------------------------------------
       日付キーの思い出
    ----------------------------------------------- */

    if(items.dayMemories){

        if(prepareObject("dayMemories", "dayMemories")){

            addObjectItems(
                candidate.dayMemories,
                items.dayMemories,
                "dayMemories",
                errors,
                choices,
                ["dayMemories"]
            );
        }
    }

    /* -----------------------------------------------
       設定
    ----------------------------------------------- */

    if(items.settings){

        if(prepareObject("settings", "settings")){

            addObjectItems(
                candidate.settings,
                items.settings,
                "settings",
                errors,
                choices,
                ["settings"]
            );
        }
    }

    /* -----------------------------------------------
       お気に入り
    ----------------------------------------------- */

    if(items.favorites){

        if(prepareObject("favorites", "favorites")){

            addObjectItems(
                candidate.favorites,
                items.favorites,
                "favorites",
                errors,
                choices,
                ["favorites"]
            );
        }
    }

    /* ===============================================
       階層データ追加共通処理
    =============================================== */

    function applyNestedAdd(target, path, value, label){

        if(
            !isObject(target) ||
            !Array.isArray(path) ||
            path.length === 0 ||
            path.some(part =>
                typeof part !== "string" ||
                !isSafeKey(part)
            )
        ){
            errors.push(
                label + "：追加先の階層情報が不正です"
            );
            return false;
        }

        let parent = target;

        for(let i = 0; i < path.length - 1; i++){

            const key = path[i];

            if(!hasOwn(parent, key)){
                parent[key] = {};
            }

            if(!isObject(parent[key])){
                errors.push(
                    label + "：" +
                    path.slice(0, i + 1).join(".") +
                    " の保存形式が不正です"
                );
                return false;
            }

            parent = parent[key];
        }

        const finalKey = path[path.length - 1];

        if(hasOwn(parent, finalKey)){

            if(sameValue(parent[finalKey], value)){
                return true;
            }

            errors.push(
                label +
                "：既存データがあるため保留：" +
                path.join(".")
            );
            return false;
        }

        parent[finalKey] = cloneJSON(value);

        return true;
    }

    /* ===============================================
       階層データ競合共通処理
    =============================================== */

    function applyNestedConflicts(target, conflicts, label){

        if(conflicts === undefined) return;

        if(!Array.isArray(conflicts)){
            errors.push(
                label + "：競合候補の形式が不正です"
            );
            return;
        }

        conflicts.forEach(conflict => {

            if(
                !conflict ||
                !Array.isArray(conflict.path) ||
                !hasOwn(conflict, "backup") ||
                !hasOwn(conflict, "current")
            ){
                errors.push(
                    label + "：競合データの形式が不正です"
                );
                return;
            }

            const originalPath =
                conflict.path.map(String);

            let path = originalPath.slice();

            if(path[0] === label){
                path = path.slice(1);
            }

            if(path.some(part => !isSafeKey(part))){
                errors.push(
                    label + "：競合パスが不正です"
                );
                return;
            }

            const identity =
                hasOwn(conflict, "id")
                    ? conflict.id
                    : null;

            const choice = getConflictChoice(
                choices,
                originalPath,
                identity
            );

            if(choice === "pc"){
                return;
            }

            if(choice !== "backup"){
                errors.push(
                    label + "：" +
                    path.join(".") +
                    " の採用先が選択されていません"
                );
                return;
            }

            if(identity !== null){

                let targetArray = target;

                for(const key of path){

                    if(
                        !targetArray ||
                        typeof targetArray !== "object" ||
                        !hasOwn(targetArray, key)
                    ){
                        errors.push(
                            label + "：競合配列が見つかりません"
                        );
                        return;
                    }

                    targetArray = targetArray[key];
                }

                if(!Array.isArray(targetArray)){
                    errors.push(
                        label + "：競合対象が配列ではありません"
                    );
                    return;
                }

                const index = targetArray.findIndex(value =>
                    value &&
                    typeof value === "object" &&
                    !Array.isArray(value) &&
                    hasOwn(value, "id") &&
                    String(value.id) === String(identity)
                );

                if(index < 0){
                    errors.push(
                        label + "：競合するIDが見つかりません"
                    );
                    return;
                }

                if(!sameValue(
                    targetArray[index],
                    conflict.current
                )){
                    errors.push(
                        label + "：比較後にPC側のデータが変更されています"
                    );
                    return;
                }

                targetArray[index] =
                    cloneJSON(conflict.backup);

                return;
            }

            if(path.length === 0){

                if(!sameValue(target, conflict.current)){
                    errors.push(
                        label + "：比較後にPC側のデータが変更されています"
                    );
                    return;
                }

                Object.keys(target).forEach(key => {
                    delete target[key];
                });

                if(!isObject(conflict.backup)){
                    errors.push(
                        label + "：バックアップ側の形式が不正です"
                    );
                    return;
                }

                Object.assign(
                    target,
                    cloneJSON(conflict.backup)
                );

                return;
            }

            let parent = target;

            for(let i = 0; i < path.length - 1; i++){

                const key = path[i];

                if(
                    !parent ||
                    typeof parent !== "object" ||
                    !hasOwn(parent, key)
                ){
                    errors.push(
                        label + "：競合対象が見つかりません"
                    );
                    return;
                }

                parent = parent[key];
            }

            const finalKey = path[path.length - 1];

            if(
                !parent ||
                typeof parent !== "object" ||
                !hasOwn(parent, finalKey)
            ){
                errors.push(
                    label + "：競合対象が見つかりません"
                );
                return;
            }

            if(!sameValue(
                parent[finalKey],
                conflict.current
            )){
                errors.push(
                    label + "：比較後にPC側のデータが変更されています"
                );
                return;
            }

            parent[finalKey] = cloneJSON(conflict.backup);
        });
    }

    /* -----------------------------------------------
       スポーツカレンダー
    ----------------------------------------------- */

    if(items.sportsCalendar){

        const item = items.sportsCalendar;

        if(!Array.isArray(item.add)){

            errors.push(
                "sportsCalendar：追加候補の形式が不正です"
            );

        }else{

            const wasMissing =
                !hasOwn(candidate, "sportsCalendar");

            let sports = null;

            if(wasMissing){
                sports = {};
            }else if(isObject(candidate.sportsCalendar)){
                sports = cloneJSON(candidate.sportsCalendar);
            }else{
                errors.push(
                    "sportsCalendar：PC側の形式が不正です"
                );
            }

            if(sports){

                item.add.forEach(entry => {

                    if(
                        !entry ||
                        typeof entry !== "object" ||
                        Array.isArray(entry)
                    ){
                        errors.push(
                            "sportsCalendar：追加候補が不正です"
                        );
                        return;
                    }

                    if(Array.isArray(entry.path)){

                        if(
                            ![1, 2, 3].includes(entry.path.length) ||
                            entry.path[0] !== "games" ||
                            !hasOwn(entry, "value")
                        ){
                            errors.push(
                                "sportsCalendar：試合データの階層が不正です"
                            );
                            return;
                        }

                        applyNestedAdd(
                            sports,
                            entry.path,
                            entry.value,
                            "sportsCalendar"
                        );

                        return;
                    }

                    if(
                        !isSafeKey(entry.key) ||
                        !hasOwn(entry, "value")
                    ){
                        errors.push(
                            "sportsCalendar：追加項目の形式が不正です"
                        );
                        return;
                    }

                    if(hasOwn(sports, entry.key)){

                        if(sameValue(sports[entry.key], entry.value)){
                            return;
                        }

                        errors.push(
                            "sportsCalendar：" +
                            entry.key +
                            " は既存データがあるため保留"
                        );
                        return;
                    }

                    sports[entry.key] = cloneJSON(entry.value);
                });

                applyNestedConflicts(
                    sports,
                    item.conflict,
                    "sportsCalendar"
                );

                candidate.sportsCalendar = sports;
            }
        }
    }

    /* -----------------------------------------------
       健康カレンダー
    ----------------------------------------------- */

    if(items.healthCalendar){

        const item = items.healthCalendar;

        if(!Array.isArray(item.add)){

            errors.push(
                "healthCalendar：追加候補の形式が不正です"
            );

        }else{

            const wasMissing =
                !hasOwn(candidate, "healthCalendar");

            let health = null;

            if(wasMissing){
                health = {};
            }else if(isObject(candidate.healthCalendar)){
                health = cloneJSON(candidate.healthCalendar);
            }else{
                errors.push(
                    "healthCalendar：PC側の形式が不正です"
                );
            }

            if(health){

                item.add.forEach(entry => {

                    if(
                        !entry ||
                        typeof entry !== "object" ||
                        Array.isArray(entry)
                    ){
                        errors.push(
                            "healthCalendar：追加候補が不正です"
                        );
                        return;
                    }

                    if(Array.isArray(entry.path)){

                        if(entry.path.length === 0){

                            if(
                                !isObject(entry.value) ||
                                Array.isArray(entry.value) ||
                                Object.keys(entry.value).length !== 0
                            ){
                                errors.push(
                                    "healthCalendar：空のルート追加候補が不正です"
                                );
                                return;
                            }

                            if(
                                !wasMissing ||
                                Object.keys(health).length > 0
                            ){
                                errors.push(
                                    "healthCalendar：既存データがあるためルート追加を保留"
                                );
                            }

                            return;
                        }

                        if(
                            ![1, 2].includes(entry.path.length) ||
                            entry.path[0] !== "records" ||
                            !hasOwn(entry, "value")
                        ){
                            errors.push(
                                "healthCalendar：記録の階層情報が不正です"
                            );
                            return;
                        }

                        applyNestedAdd(
                            health,
                            entry.path,
                            entry.value,
                            "healthCalendar"
                        );

                        return;
                    }

                    if(
                        !isSafeKey(entry.key) ||
                        !hasOwn(entry, "value")
                    ){
                        errors.push(
                            "healthCalendar：追加項目の形式が不正です"
                        );
                        return;
                    }

                    if(hasOwn(health, entry.key)){

                        if(sameValue(health[entry.key], entry.value)){
                            return;
                        }

                        errors.push(
                            "healthCalendar：" +
                            entry.key +
                            " は既存データがあるため保留"
                        );
                        return;
                    }

                    health[entry.key] = cloneJSON(entry.value);
                });

                applyNestedConflicts(
                    health,
                    item.conflict,
                    "healthCalendar"
                );

                candidate.healthCalendar = health;
            }
        }
    }

    /* -----------------------------------------------
       家計・推し活費
    ----------------------------------------------- */

    if(items.money){

        candidate.money = buildMoneyCandidate(
            candidate.money,
            items.money,
            errors,
            choices
        );
    }

    /* -----------------------------------------------
       家族予定
    ----------------------------------------------- */

    if(comparison?.familySchedule){

        candidate.familySchedule =
            buildFamilyScheduleCandidate(
                candidate.familySchedule,
                comparison.familySchedule,
                errors,
                choices
            );
    }

    /* ===============================================
       記念日・お気に入り予定・お気に入り写真
    =============================================== */

    function applyAdditiveComparison(
        currentValue,
        item,
        label,
        conflictChoices
    ){

        let result =
            currentValue === undefined
                ? undefined
                : cloneJSON(currentValue);

        if(!item){
            return result;
        }

        if(!Array.isArray(item.add)){
            errors.push(
                label + "：追加候補の形式が不正です"
            );
            return result;
        }

        item.add.forEach(entry => {

            if(
                !entry ||
                !Array.isArray(entry.path) ||
                !["set", "append"].includes(entry.operation) ||
                !hasOwn(entry, "value")
            ){
                errors.push(
                    label + "：追加候補の形式が不正です"
                );
                return;
            }

            let path = entry.path.slice();

            if(path.length > 0 && path[0] === label){
                path = path.slice(1);
            }

            if(path.some(part => !isSafeKey(String(part)))){
                errors.push(
                    label + "：追加先の階層名が不正です"
                );
                return;
            }

            if(path.length === 0){

                if(entry.operation === "set"){

                    if(result === undefined){
                        result = cloneJSON(entry.value);
                        return;
                    }

                    if(sameValue(result, entry.value)){
                        return;
                    }

                    errors.push(
                        label + "：既存データと競合しています"
                    );
                    return;
                }

                if(entry.operation === "append"){

                    if(!Array.isArray(result)){
                        errors.push(
                            label + "：追加先が配列ではありません"
                        );
                        return;
                    }

                    if(!result.some(value =>
                        sameValue(value, entry.value)
                    )){
                        result.push(cloneJSON(entry.value));
                    }

                    return;
                }
            }

            if(result === undefined){

                if(entry.operation !== "set"){
                    errors.push(
                        label + "：" +
                        path.join(".") +
                        " の追加先がありません"
                    );
                    return;
                }

                result = {};
            }

            if(!isObject(result)){
                errors.push(
                    label + "：既存の保存形式が不正です"
                );
                return;
            }

            let parent = result;
            let failed = false;

            for(let i = 0; i < path.length - 1; i++){

                const key = String(path[i]);

                if(!hasOwn(parent, key)){

                    if(entry.operation === "append"){
                        errors.push(
                            label + "：" +
                            path.join(".") +
                            " の追加先がありません"
                        );
                        failed = true;
                        break;
                    }

                    parent[key] = {};
                }

                if(!isObject(parent[key])){
                    errors.push(
                        label + "：" +
                        path.slice(0, i + 1).join(".") +
                        " の保存形式が不正です"
                    );
                    failed = true;
                    break;
                }

                parent = parent[key];
            }

            if(failed) return;

            const finalKey = String(
                path[path.length - 1]
            );

            if(entry.operation === "set"){

                if(hasOwn(parent, finalKey)){

                    if(sameValue(parent[finalKey], entry.value)){
                        return;
                    }

                    errors.push(
                        label + "：" +
                        path.join(".") +
                        " は既存データと競合しています"
                    );
                    return;
                }

                parent[finalKey] = cloneJSON(entry.value);
                return;
            }

            if(entry.operation === "append"){

                if(
                    !hasOwn(parent, finalKey) ||
                    !Array.isArray(parent[finalKey])
                ){
                    errors.push(
                        label + "：" +
                        path.join(".") +
                        " の追加先が配列ではありません"
                    );
                    return;
                }

                const targetArray = parent[finalKey];

                if(!targetArray.some(value =>
                    sameValue(value, entry.value)
                )){
                    targetArray.push(cloneJSON(entry.value));
                }
            }
        });

        /* 競合候補 */

        if(!Array.isArray(item.conflict)){
            errors.push(
                label + "：競合候補の形式が不正です"
            );
            return result;
        }

        item.conflict.forEach(conflict => {

            if(
                !conflict ||
                !Array.isArray(conflict.path) ||
                !hasOwn(conflict, "backup") ||
                !hasOwn(conflict, "current")
            ){
                errors.push(
                    label + "：競合データの形式が不正です"
                );
                return;
            }

            let path = conflict.path.map(String);

            if(path[0] === label){
                path = path.slice(1);
            }

            if(path.some(part => !isSafeKey(part))){
                errors.push(
                    label + "：競合パスが不正です"
                );
                return;
            }

            const identity = hasOwn(conflict, "id")
                ? conflict.id
                : null;

            const choice = getConflictChoice(
                conflictChoices,
                conflict.path.map(String),
                identity
            );

            if(choice === "pc"){
                return;
            }

            if(choice !== "backup"){
                errors.push(
                    label + "：" +
                    path.join(".") +
                    " の採用先が選択されていません"
                );
                return;
            }

            if(result === undefined){
                errors.push(
                    label + "：競合対象が見つかりません"
                );
                return;
            }

            if(identity !== null){

                let target = result;

                for(const key of path){

                    if(
                        !target ||
                        typeof target !== "object" ||
                        !hasOwn(target, key)
                    ){
                        errors.push(
                            label + "：競合配列が見つかりません"
                        );
                        return;
                    }

                    target = target[key];
                }

                if(!Array.isArray(target)){
                    errors.push(
                        label + "：競合対象が配列ではありません"
                    );
                    return;
                }

                const index = target.findIndex(value =>
                    value &&
                    typeof value === "object" &&
                    !Array.isArray(value) &&
                    hasOwn(value, "id") &&
                    String(value.id) === String(identity)
                );

                if(index < 0){
                    errors.push(
                        label + "：競合するIDが見つかりません"
                    );
                    return;
                }

                if(!sameValue(target[index], conflict.current)){
                    errors.push(
                        label + "：比較後にPC側のデータが変更されています"
                    );
                    return;
                }

                target[index] = cloneJSON(conflict.backup);
                return;
            }

            if(path.length === 0){

                if(!sameValue(result, conflict.current)){
                    errors.push(
                        label + "：比較後にPC側のデータが変更されています"
                    );
                    return;
                }

                result = cloneJSON(conflict.backup);
                return;
            }

            let parent = result;

            for(let i = 0; i < path.length - 1; i++){

                const key = path[i];

                if(
                    !parent ||
                    typeof parent !== "object" ||
                    !hasOwn(parent, key)
                ){
                    errors.push(
                        label + "：競合対象が見つかりません"
                    );
                    return;
                }

                parent = parent[key];
            }

            const finalKey = path[path.length - 1];

            if(
                !parent ||
                typeof parent !== "object" ||
                !hasOwn(parent, finalKey)
            ){
                errors.push(
                    label + "：競合対象が見つかりません"
                );
                return;
            }

            if(!sameValue(parent[finalKey], conflict.current)){
                errors.push(
                    label + "：比較後にPC側のデータが変更されています"
                );
                return;
            }

            parent[finalKey] = cloneJSON(conflict.backup);
        });

        return result;
    }

    [
        "memorialDays",
        "favoriteEvents",
        "favoritePhotos"
    ].forEach(key => {

        const item = items[key];

        if(!item) return;

        const currentValue = hasOwn(candidate, key)
            ? candidate[key]
            : undefined;

        const mergedValue = applyAdditiveComparison(
            currentValue,
            item,
            key,
            choices
        );

        if(mergedValue !== undefined){
            candidate[key] = mergedValue;
        }
    });

    return {
        candidate,
        errors
    };
}




/* =====================================================
   取り込み計画を作成
===================================================== */


async function createImportPlan(source, choices){

    let preview;

    /* -----------------------------------------------
       比較結果を受け取る
    ----------------------------------------------- */

    if(
        source &&
        source.mode === "READ_ONLY" &&
        source.mainData &&
        source.localStorage &&
        source.media
    ){

        preview = source;

    }else if(
        source &&
        source.format === "oshi-app-restore-data"
    ){

        preview =
            await window.BackupImport.createImportPreview(source);

    }else{

        throw new Error(
            "比較結果またはバックアップデータが指定されていません。"
        );

    }

    /* -----------------------------------------------
       比較結果の基本形式確認
    ----------------------------------------------- */

    if(
        !preview ||
        !isObject(preview.mainData) ||
        !isObject(preview.localStorage) ||
        !isObject(preview.media)
    ){

        throw new Error(
            "バックアップの比較結果が正しくありません。"
        );

    }

    /* -----------------------------------------------
       PC側の現在データを取得

       メインデータが存在しない場合は
       空のオブジェクトから取り込み計画を作る。

       既存データがある場合は変更しない。
    ----------------------------------------------- */

    const currentRaw =
        localStorage.getItem("oshi_app_data");

    let currentData = {};

    if(currentRaw !== null){

        try{

            currentData = JSON.parse(currentRaw);

        }catch(error){

            throw new Error(
                "PC側のメインデータを解析できません"
            );

        }

        if(!isObject(currentData)){

            throw new Error(
                "PC側のメインデータ形式が不正です"
            );

        }

    }

    /* -----------------------------------------------
       追加先の入れ物を準備

       既存プロパティは絶対に変更しない。
       存在しない項目だけ初期化する。
       追加候補がある項目だけ準備する。
    ----------------------------------------------- */

    const mainComparison = preview.mainData;

    function prepareArray(key, comparison){

        if(
            !comparison ||
            getComparisonItems(comparison).length === 0
        ){
            return;
        }

        if(!hasOwn(currentData, key)){

            currentData[key] = [];

        }

    }

    function prepareObject(key, comparison){

        if(
            !comparison ||
            getComparisonItems(comparison).length === 0
        ){
            return;
        }

        if(!hasOwn(currentData, key)){

            currentData[key] = {};

        }

    }

    /* 推し一覧 */

    prepareArray(
        "oshiList",
        mainComparison.oshiList
    );

    /* 推し詳細 */

    prepareObject(
        "oshiDetails",
        mainComparison.oshiDetails
    );

    /* 推し記録 */

    prepareObject(
        "oshiRecords",
        mainComparison.oshiRecords
    );

    /* ID付き配列 */

[
    "events",
    "categories",
    "plannerNotes",
    "plannerStickerPlacements",
    "plannerPhotos",
    "anniversaryDays",
    "eventShareHistory",
    "eventShareImportHistory"
].forEach(key => {
    prepareArray(key, mainComparison.items && mainComparison.items[key]);
});
    

    /* オブジェクト形式の項目 */

    [
        "dayMemories",
        "settings",
        "favorites"
    ].forEach(key => {

        prepareObject(
            key,
            mainComparison.items &&
            mainComparison.items[key]
        );

    });

    /* -----------------------------------------------
       追加候補を組み立てる
    ----------------------------------------------- */

const comparisonWithChoices = {
    ...mainComparison,
    conflictChoices: choices || {}
};

const built = buildMainDataCandidate(
    currentData,
    comparisonWithChoices
);



console.log("【写真配置・候補生成直後】", {
    comparisonPhotos:
        comparisonWithChoices.items?.plannerPhotos,

    comparisonAddCount:
        comparisonWithChoices.items?.plannerPhotos?.add?.length,

    currentPhotos:
        currentData.plannerPhotos,

    candidatePhotos:
        built.candidate?.plannerPhotos,

    candidatePhotoCount:
        built.candidate?.plannerPhotos?.length,

    errors:
        built.errors
});



    /* -----------------------------------------------
       比較段階で検出された不正データを引き継ぐ
    ----------------------------------------------- */

    collectInvalidErrors(
        preview,
        built.errors
    );

    /* -----------------------------------------------
       家計・推し活費の追加候補数
    ----------------------------------------------- */

    const moneyComparison =
        mainComparison.items &&
        mainComparison.items.money;

    const moneyAddCandidates =
        moneyComparison
            ? getComparisonItems(moneyComparison).length
            : 0;

    /* -----------------------------------------------
       メインデータの追加候補数
    ----------------------------------------------- */

    const mainItemKeys = [
    "events",
    "categories",
    "plannerNotes",
    "plannerStickerPlacements",
    "plannerPhotos",
    "anniversaryDays",
    "dayMemories",
    "settings",
    "favorites",
    "sportsCalendar",
    "healthCalendar",
    "money",
    "memorialDays",
    "favoriteEvents",
    "favoritePhotos",
    "eventShareHistory",
    "eventShareImportHistory"
];

    let mainDataAddCandidates =

        getComparisonItems(
            mainComparison.oshiList
        ).length +

        getComparisonItems(
            mainComparison.oshiDetails
        ).length +

        getComparisonItems(
            mainComparison.oshiRecords
        ).length;

    mainItemKeys.forEach(key => {

        const item =
            mainComparison.items &&
            mainComparison.items[key];

        mainDataAddCandidates +=
            getComparisonItems(item).length;

    });

    /* -----------------------------------------------
       家族予定の追加候補数
    ----------------------------------------------- */

    const familyComparison =
        mainComparison.familySchedule;

    const familyKeys = [
        "members",
        "events",
        "rules",
        "exceptions"
    ];

    const familyAddCandidates =
        familyComparison
            ? familyKeys.reduce((total, key) => {

                return total +
                    getComparisonItems(
                        familyComparison[key]
                    ).length;

            }, 0) +
            (
                Array.isArray(familyComparison.unknown)
                    ? familyComparison.unknown.filter(
                        item => item && item.status === "add"
                    ).length
                    : 0
            )
            : 0;            

    /* -----------------------------------------------
       家族予定の保留項目
    ----------------------------------------------- */

    const familyHeld = {};

    if(familyComparison){

        familyKeys.forEach(key => {

            const section =
                familyComparison[key];

            familyHeld[key] = {

                conflict:
                    section &&
                    Array.isArray(section.conflict)
                        ? section.conflict
                        : [],

                invalid:
                    section &&
                    Array.isArray(section.invalid)
                        ? section.invalid
                        : []

            };

        });

        /* 未知の項目の競合 */

        familyHeld.unknown =
            Array.isArray(familyComparison.unknown)
                ? familyComparison.unknown.filter(
                    item => item && item.status === "conflict"
                )
                : [];

        familyHeld.invalid =
            Array.isArray(familyComparison.invalid)
                ? familyComparison.invalid
                : [];

    }

    

    /* -----------------------------------------------
       比較結果の配列形式を最終確認
    ----------------------------------------------- */

    if(
        !Array.isArray(preview.localStorage.add) ||
        !Array.isArray(preview.localStorage.conflict) ||
        !Array.isArray(preview.media.add) ||
        !Array.isArray(preview.media.sameId) ||
        !Array.isArray(preview.media.conflict)
    ){

        throw new Error(
            "localStorageまたはメディアの比較結果が不正です。"
        );

    }


console.log(
    "【アプリ設定の競合確認】",
    preview.localStorage.conflict.map(item => ({
        key: item.key,
        backup: item.backup,
        current: item.current
    }))
);


    /* =================================================
   通常のlocalStorage競合・置き換え候補を作成
================================================= */

const localStorageReplace = [];

const localStorageChoices =
    choices && typeof choices === "object"
        ? choices
        : {};

for(const item of preview.localStorage.conflict){

    if(
        !item ||
        typeof item.key !== "string"
    ){
        throw new Error(
            "localStorage競合データの形式が不正です。"
        );
    }

    /* 子どもデータは専用処理のため除外 */

    if(item.key === "oshi_app_children"){
        continue;
    }

    const choiceKey = JSON.stringify([
        "localStorage",
        item.key
    ]);

    const choice = localStorageChoices[choiceKey];

    /* PC側を残す場合は変更しない */

    if(choice === "pc"){
        continue;
    }

    if(choice !== "backup"){
        throw new Error(
            "競合項目の選択が完了していません: " +
            item.key
        );
    }

    /* PC側の元データが確認できること */

    if(typeof item.currentRawValue !== "string"){
        throw new Error(
            "PC側の元データを確認できません: " +
            item.key
        );
    }

    let backupRawValue;

    if(
        Object.prototype.hasOwnProperty.call(
            item,
            "backupRawValue"
        )
    ){

        if(typeof item.backupRawValue !== "string"){
            throw new Error(
                "スマホ側の元データが不正です: " +
                item.key
            );
        }

        backupRawValue = item.backupRawValue;

    }else{

        /* 旧形式バックアップとの互換処理 */

        backupRawValue =
            typeof item.backup === "string"
                ? item.backup
                : JSON.stringify(item.backup);

    }

    /* 保存文字列と比較データの整合性確認 */

    let parsedBackup;

    try{
        parsedBackup = JSON.parse(backupRawValue);
    }catch(error){
        parsedBackup = backupRawValue;
    }

    if(
        toJSON(parsedBackup) !==
        toJSON(item.backup)
    ){
        throw new Error(
            "スマホ側の保存文字列とデータが一致しません: " +
            item.key
        );
    }

    localStorageReplace.push({

        key: item.key,

        rawValue: backupRawValue,

        expectedCurrentRawValue:
            item.currentRawValue

    });

}



/* =================================================
   PC側が空だった項目を安全な置き換え候補にする
================================================= */

for(const item of preview.localStorage.add){

    if(
        !item ||
        item.replaceEmpty !== true ||
        typeof item.key !== "string"
    ){
        continue;
    }

    /* 子どもデータは専用処理のため除外 */

    if(
        item.key === "oshi_app_children" ||
        item.key === "oshi_app_children_selected"
    ){
        continue;
    }

    if(typeof item.currentRawValue !== "string"){
        throw new Error(
            "空データの元の保存状態を確認できません: " +
            item.key
        );
    }

    if(typeof item.rawValue !== "string"){
        throw new Error(
            "バックアップ側の保存データが不正です: " +
            item.key
        );
    }

    /* バックアップの保存文字列を検証 */

    let parsedBackup;

    try{

        parsedBackup = JSON.parse(item.rawValue);

    }catch(error){

        throw new Error(
            "バックアップ側のデータを解析できません: " +
            item.key
        );

    }

    if(
        toJSON(parsedBackup) !==
        toJSON(item.value)
    ){
        throw new Error(
            "バックアップ側の保存文字列とデータが一致しません: " +
            item.key
        );
    }

    /* 空の保存先だけを置き換え対象にする */

    localStorageReplace.push({

        key: item.key,

        rawValue: item.rawValue,

        expectedCurrentRawValue:
            item.currentRawValue

    });

}

    /* -----------------------------------------------
       読み取り専用の取り込み計画
    ----------------------------------------------- */

    return {

        createdAt: new Date().toISOString(),

        mode: "READ_ONLY_PLAN",

        conflictChoices:
        cloneJSON(choices || {}),


        mainDataCandidate:
            built.candidate,


        localStorageAdd:
        cloneJSON(
        preview.localStorage.add.filter(item =>
            !item || item.replaceEmpty !== true
        )
    ),

        localStorageReplace:
            cloneJSON(localStorageReplace),

        mediaAdd:
            preview.media.add.slice(),



                    warnings: {

            familySchedule:
                Array.isArray(
                    familyComparison?.referenceWarnings
                )
                    ? cloneJSON(
                        familyComparison.referenceWarnings
                    )
                    : []

        },






        held: {

            mainData:
                Array.isArray(mainComparison.held)
                    ? mainComparison.held
                    : [],

            money:
                moneyComparison &&
                Array.isArray(moneyComparison.conflict)
                    ? moneyComparison.conflict
                    : [],

            familySchedule:
                familyHeld,

            localStorage:
                preview.localStorage.conflict,

            mediaSameId:
                preview.media.sameId,

            mediaConflict:
                preview.media.conflict

        },

        errors:
            built.errors,

        summary: {

            mainDataAddCandidates:
                mainDataAddCandidates +
                familyAddCandidates,

            moneyAddCandidates:
                moneyAddCandidates,

            familyScheduleAddCandidates:
                familyAddCandidates,

            familyScheduleMembersAdd:
                getComparisonItems(
                    familyComparison &&
                    familyComparison.members
                ).length,

            familyScheduleEventsAdd:
                getComparisonItems(
                    familyComparison &&
                    familyComparison.events
                ).length,

            familyScheduleRulesAdd:
                getComparisonItems(
                    familyComparison &&
                    familyComparison.rules
                ).length,

            familyScheduleExceptionsAdd:
                getComparisonItems(
                    familyComparison &&
                    familyComparison.exceptions
                ).length,

            familyScheduleUnknownAdd:
                Array.isArray(familyComparison?.unknown)
                    ? familyComparison.unknown.filter(
                        item => item && item.status === "add"
                    ).length
                    : 0,



            mediaAddCandidates:
                preview.media.add.length,



                localStorageAddCandidates:
    preview.localStorage.add.filter(item =>
        !item || item.replaceEmpty !== true
    ).length,

            errors:
                built.errors.length

        }

    };



}



/* =====================================================
   公開
===================================================== */

window.BackupImportPlan = {
    createImportPlan
};

})();