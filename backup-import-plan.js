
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

function addArrayItems(target, comparison, label, errors){

    if(!Array.isArray(target)){
        errors.push(label + "：PC側の形式が配列ではありません");
        return;
    }

    const ids = new Set();

    for(const item of target){

        if(!item || item.id == null) continue;

        const id = String(item.id);

        if(ids.has(id)){
            errors.push(
                label + "：PC側に重複IDがあります：" + id
            );
            return;
        }

        ids.add(id);
    }

    for(const item of getComparisonItems(comparison)){

        if(!item || item.id == null){
            errors.push(label + "：追加候補にIDがありません");
            continue;
        }

        const id = String(item.id);

        if(ids.has(id)){
            errors.push(
                label + "：追加候補のIDが既存データと重複：" + id
            );
            continue;
        }

        ids.add(id);
        target.push(cloneJSON(item));
    }
}


/* =====================================================
   オブジェクトの未登録キーだけを追加
===================================================== */

function addObjectItems(target, comparison, label, errors){

    if(!isObject(target)){
        errors.push(label + "：PC側の形式がオブジェクトではありません");
        return;
    }

    for(const item of getComparisonItems(comparison)){

        if(!item || typeof item.key !== "string"){
            errors.push(label + "：追加候補のキーが不正です");
            continue;
        }

        if(hasOwn(target, item.key)){
            errors.push(
                label + "：追加候補のキーが既存と重複：" +
                item.key
            );
            continue;
        }

        target[item.key] = cloneJSON(item.value);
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

function buildMoneyCandidate(currentMoney, comparison, errors){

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

    /* 既知の配列 */
    arrayKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        if(!Array.isArray(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(key + "：PC側の保存形式が不正です");
                return;
            }
            candidate[key] = [];
        }

        addArrayItems(
            candidate[key],
            section,
            "money." + key,
            errors
        );
    });

    /* 既知のオブジェクト */
    objectKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        if(!isObject(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(key + "：PC側の保存形式が不正です");
                return;
            }
            candidate[key] = {};
        }

        addObjectItems(
            candidate[key],
            section,
            "money." + key,
            errors
        );
    });

    /* 単独の設定値 */
    scalarKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        const items = getComparisonItems(section);

        items.forEach(item => {

            if(!item || item.key !== key){
                errors.push(key + "：追加候補の形式が不正です");
                return;
            }

            if(hasOwn(candidate, key)){
                errors.push(key + "：既存設定があるため保留しました");
                return;
            }

            candidate[key] = cloneJSON(item.value);
        });
    });

    /* 配列全体で扱う設定 */
    wholeArrayKeys.forEach(key => {

        const section = sections[key];

        if(!section) return;

        const items = getComparisonItems(section);

        items.forEach(item => {

            if(!item || item.key !== key){
                errors.push(key + "：追加候補の形式が不正です");
                return;
            }

            if(!Array.isArray(item.value)){
                errors.push(key + "：バックアップ側の形式が不正です");
                return;
            }

            if(hasOwn(candidate, key)){
                errors.push(key + "：既存データがあるため保留しました");
                return;
            }

            candidate[key] = cloneJSON(item.value);
        });
    });

    /* 未知の項目も候補に反映 */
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

        if(!items.length) return;

        /* 配列形式の追加候補 */
        const isArrayItems = items.every(item =>
            item &&
            typeof item === "object" &&
            !hasOwn(item, "key")
        );

        if(isArrayItems){

            if(!Array.isArray(candidate[key])){
                if(hasOwn(candidate, key)){
                    errors.push(key + "：PC側の保存形式が不正です");
                    return;
                }
                candidate[key] = [];
            }

            addArrayItems(
                candidate[key],
                section,
                "money." + key,
                errors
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

        if(!isKeyValueItems){
            errors.push(key + "：未知の項目の追加形式を確認できません");
            return;
        }

        /* 項目自身の値なら単独設定として扱う */
        if(items.every(item => item.key === key)){

            if(hasOwn(candidate, key)){
                errors.push(key + "：既存データがあるため保留しました");
                return;
            }

            candidate[key] = cloneJSON(items[0].value);
            return;
        }

        /* それ以外はオブジェクトのキー単位 */
        if(!isObject(candidate[key])){
            if(hasOwn(candidate, key)){
                errors.push(key + "：PC側の保存形式が不正です");
                return;
            }
            candidate[key] = {};
        }

        addObjectItems(
            candidate[key],
            section,
            "money." + key,
            errors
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
    errors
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

    const hasAdditions = keys.some(key =>
        getComparisonItems(comparison[key]).length > 0
    );

    if(!hasAdditions){
        return currentFamily;
    }


    let candidate = currentFamily;


    /* -----------------------------------------------
       家族予定データがまだない場合だけ新規作成
    ----------------------------------------------- */

    if(candidate === undefined || candidate === null){
        candidate = {};
    }

    if(!isObject(candidate)){
        errors.push(
            "familySchedule：PC側の保存形式がオブジェクトではありません"
        );
        return currentFamily;
    }


    /* -----------------------------------------------
       4項目を個別に追加

       members
       events
       rules
       exceptions

       既存配列は変更せず、未登録IDだけ追加する。
    ----------------------------------------------- */

    keys.forEach(key => {

        const section = comparison[key];

        if(!section) return;

        const additions = getComparisonItems(section);

        if(additions.length === 0) return;


        /* -------------------------------------------
           既存プロパティがない場合のみ空配列を用意
        ------------------------------------------- */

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
            errors
        );

    });


    return candidate;
}


/* =====================================================
   メインDBの追加候補を組み立てる
===================================================== */


function buildMainDataCandidate(currentData, comparison){

    const candidate = cloneJSON(currentData);
    const errors = [];

    /* -----------------------------------------------
       推し一覧
    ----------------------------------------------- */

    if(comparison.oshiList){

        if(!Array.isArray(candidate.oshiList)){

            errors.push(
                "oshiList：PC側の形式が配列ではありません"
            );

        }else{

            addArrayItems(
                candidate.oshiList,
                comparison.oshiList,
                "oshiList",
                errors
            );
        }
    }

    /* -----------------------------------------------
       推し詳細
    ----------------------------------------------- */

    if(comparison.oshiDetails){

        if(!isObject(candidate.oshiDetails)){

            errors.push(
                "oshiDetails：PC側の形式が不正です"
            );

        }else{

            addObjectItems(
                candidate.oshiDetails,
                comparison.oshiDetails,
                "oshiDetails",
                errors
            );
        }
    }

    /* -----------------------------------------------
       推し記録
    ----------------------------------------------- */

    if(comparison.oshiRecords){

        if(!isObject(candidate.oshiRecords)){

            errors.push(
                "oshiRecords：PC側がオブジェクト形式ではないため保留"
            );

        }else{

            const recordIds = new Set();

            Object.values(candidate.oshiRecords).forEach(records => {

                if(!Array.isArray(records)) return;

                records.forEach(record => {

                    if(record && record.id != null){
                        recordIds.add(String(record.id));
                    }
                });
            });

            getComparisonItems(comparison.oshiRecords).forEach(record => {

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

                if(recordIds.has(id)){

                    errors.push(
                        "oshiRecords：ID重複のため保留：" + id
                    );
                    return;
                }

                const oshiId = String(record.oshiId);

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
        "anniversaryDays"
    ].forEach(key => {

        const item = comparison.items[key];

        if(!item) return;

        if(!Array.isArray(candidate[key])){

            errors.push(
                key + "：PC側の形式が配列ではありません"
            );
            return;
        }

        addArrayItems(
            candidate[key],
            item,
            key,
            errors
        );
    });



        /* -----------------------------------------------
       予定共有履歴
       既存履歴を保持して新規IDだけ追加
    ----------------------------------------------- */

    [
        "eventShareHistory",
        "eventShareImportHistory"
    ].forEach(key => {

        const item = comparison.items[key];

        if(!item) return;

        /*
         * PC側にまだ履歴の保存先がない場合だけ
         * 空配列を準備する
         */

        if(!hasOwn(candidate, key)){
            candidate[key] = [];
        }

        if(!Array.isArray(candidate[key])){

            errors.push(
                key + "：PC側の形式が配列ではないため保留"
            );
            return;
        }

        addArrayItems(
            candidate[key],
            item,
            key,
            errors
        );
    });





    /* -----------------------------------------------
       日付キーの思い出
    ----------------------------------------------- */

    if(comparison.items.dayMemories){

        if(!isObject(candidate.dayMemories)){

            errors.push(
                "dayMemories：PC側の形式が不正です"
            );

        }else{

            addObjectItems(
                candidate.dayMemories,
                comparison.items.dayMemories,
                "dayMemories",
                errors
            );
        }
    }

    /* -----------------------------------------------
       設定
    ----------------------------------------------- */

    if(comparison.items.settings){

        if(!isObject(candidate.settings)){

            errors.push(
                "settings：PC側の形式が不正です"
            );

        }else{

            const settingResult = comparison.items.settings;

            addObjectItems(
                candidate.settings,
                settingResult,
                "settings",
                errors
            );

            /*
             * notificationsは内部キー単位で追加。
             * 既存の通知設定は変更しない。
             */

            const notificationConflict =
                (settingResult.conflict || []).find(
                    item => item.key === "notifications"
                );

            if(notificationConflict){

                const backupValue =
                    notificationConflict.backup;

                const currentValue =
                    candidate.settings.notifications;

                if(
                    isObject(backupValue) &&
                    isObject(currentValue)
                ){

                    Object.entries(backupValue).forEach(
                        ([key, value]) => {

                            if(!hasOwn(currentValue, key)){
                                currentValue[key] = cloneJSON(value);
                            }
                        }
                    );
                }
            }
        }
    }

    /* -----------------------------------------------
       お気に入り
    ----------------------------------------------- */

    if(comparison.items.favorites){

        if(!isObject(candidate.favorites)){

            errors.push(
                "favorites：PC側の形式が不正です"
            );

        }else{

            addObjectItems(
                candidate.favorites,
                comparison.items.favorites,
                "favorites",
                errors
            );
        }
    }

    /* ===============================================
       スポーツ・健康の階層データ追加
    =============================================== */

    function applyNestedAdd(target, path, value, label){

        if(
            !Array.isArray(path) ||
            path.length === 0 ||
            path.some(part =>
                typeof part !== "string" ||
                part.length === 0
            )
        ){

            errors.push(
                label + "：追加先の階層情報が不正です"
            );
            return;
        }

        let parent = target;

        for(let i = 0; i < path.length - 1; i++){

            const key = path[i];

            if(!hasOwn(parent, key)){
                parent[key] = {};
            }

            if(!isObject(parent[key])){

                errors.push(
                    label + "：" + path.slice(0, i + 1).join(".") +
                    " の保存形式が不正です"
                );
                return;
            }

            parent = parent[key];
        }

        const finalKey = path[path.length - 1];

        if(hasOwn(parent, finalKey)){

            errors.push(
                label + "：既存データがあるため保留：" +
                path.join(".")
            );
            return;
        }

        parent[finalKey] = cloneJSON(value);
    }

    /* -----------------------------------------------
       スポーツカレンダー
    ----------------------------------------------- */

    if(comparison.items.sportsCalendar){

        const item = comparison.items.sportsCalendar;

        if(!isObject(candidate.sportsCalendar)){

            errors.push(
                "sportsCalendar：PC側の形式が不正です"
            );

        }else{

            const sports = candidate.sportsCalendar;

            /*
             * 比較結果のaddだけを反映する。
             * conflict / invalidは変更しない。
             */

            (item.add || []).forEach(entry => {

                if(!entry || typeof entry !== "object"){
                    errors.push(
                        "sportsCalendar：追加候補が不正です"
                    );
                    return;
                }

                /* games[index][date] */
                if(Array.isArray(entry.path)){

                    if(
                        entry.path.length !== 3 ||
                        entry.path[0] !== "games"
                    ){

                        errors.push(
                            "sportsCalendar：試合データの階層が不正です"
                        );
                        return;
                    }

                    if(!isObject(sports.games)){

                        if(hasOwn(sports, "games")){
                            errors.push(
                                "sportsCalendar：gamesの形式が不正です"
                            );
                            return;
                        }

                        sports.games = {};
                    }

                    applyNestedAdd(
                        sports,
                        entry.path,
                        entry.value,
                        "sportsCalendar"
                    );

                    return;
                }

                /*
                 * favoriteSportsなどの通常キー
                 */
                if(
                    typeof entry.key !== "string" ||
                    !hasOwn(entry, "value")
                ){

                    errors.push(
                        "sportsCalendar：追加項目の形式が不正です"
                    );
                    return;
                }

                if(hasOwn(sports, entry.key)){

                    errors.push(
                        "sportsCalendar：" + entry.key +
                        " は既存データがあるため保留"
                    );
                    return;
                }

                sports[entry.key] = cloneJSON(entry.value);
            });
        }
    }

    /* -----------------------------------------------
       健康カレンダー
    ----------------------------------------------- */

    if(comparison.items.healthCalendar){

        const item = comparison.items.healthCalendar;

        if(!isObject(candidate.healthCalendar)){

            errors.push(
                "healthCalendar：PC側の形式が不正です"
            );

        }else{

            const health = candidate.healthCalendar;

            (item.add || []).forEach(entry => {

                if(!entry || typeof entry !== "object"){
                    errors.push(
                        "healthCalendar：追加候補が不正です"
                    );
                    return;
                }

                /*
                 * records[日付] の追加
                 */
                if(Array.isArray(entry.path)){

                    if(
                        entry.path.length !== 2 ||
                        entry.path[0] !== "records"
                    ){

                        errors.push(
                            "healthCalendar：記録の階層が不正です"
                        );
                        return;
                    }

                    if(!isObject(health.records)){

                        if(hasOwn(health, "records")){
                            errors.push(
                                "healthCalendar：recordsの形式が不正です"
                            );
                            return;
                        }

                        health.records = {};
                    }

                    applyNestedAdd(
                        health,
                        entry.path,
                        entry.value,
                        "healthCalendar"
                    );

                    return;
                }

                /*
                 * records以外の追加項目
                 */
                if(
                    typeof entry.key !== "string" ||
                    !hasOwn(entry, "value")
                ){

                    errors.push(
                        "healthCalendar：追加項目の形式が不正です"
                    );
                    return;
                }

                if(hasOwn(health, entry.key)){

                    errors.push(
                        "healthCalendar：" + entry.key +
                        " は既存データがあるため保留"
                    );
                    return;
                }

                health[entry.key] = cloneJSON(entry.value);
            });
        }
    }

    /* -----------------------------------------------
       家計・推し活費
    ----------------------------------------------- */

    if(comparison.items.money){

        candidate.money = buildMoneyCandidate(
            candidate.money,
            comparison.items.money,
            errors
        );
    }

    /* -----------------------------------------------
       家族予定
    ----------------------------------------------- */

    if(comparison.familySchedule){

        candidate.familySchedule =
            buildFamilyScheduleCandidate(
                candidate.familySchedule,
                comparison.familySchedule,
                errors
            );
    }



    /* ===============================================
       記念日・お気に入り予定・お気に入り写真
       既存データを残して新規項目だけ追加
    =============================================== */

    function applyAdditiveComparison(currentValue, item, label){

        let result =
    currentValue === undefined
        ? undefined
        : cloneJSON(currentValue);


        if(!item || !Array.isArray(item.add)){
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

            const path = entry.path;

            /*
             * ルート自体への追加
             */

            if(path.length === 0){

                if(entry.operation === "set"){

                    if(result !== undefined){

                        errors.push(
                            label + "：既存データがあるため保留"
                        );
                        return;
                    }

                    result = cloneJSON(entry.value);
                    return;
                }

                if(entry.operation === "append"){

                    if(!Array.isArray(result)){

                        errors.push(
                            label + "：追加先が配列ではありません"
                        );
                        return;
                    }

                    result.push(cloneJSON(entry.value));
                    return;
                }
            }

            /*
             * 追加先まで移動
             */

            let parent = result;

            for(let i = 0; i < path.length - 1; i++){

                const key = path[i];

                if(
                    parent === null ||
                    typeof parent !== "object" ||
                    !hasOwn(parent, key)
                ){

                    errors.push(
                        label + "：" + path.join(".") +
                        " の追加先が見つかりません"
                    );
                    return;
                }

                parent = parent[key];
            }

            const finalKey = path[path.length - 1];

            /*
             * オブジェクトの新規キー追加
             */

            if(entry.operation === "set"){

                if(
                    parent === null ||
                    typeof parent !== "object" ||
                    hasOwn(parent, finalKey)
                ){

                    errors.push(
                        label + "：" + path.join(".") +
                        " は既存データがあるため保留"
                    );
                    return;
                }

                parent[finalKey] = cloneJSON(entry.value);
                return;
            }

            /*
             * 配列への新規項目追加
             */

            if(entry.operation === "append"){

                if(
                    parent === null ||
                    typeof parent !== "object" ||
                    !hasOwn(parent, finalKey) ||
                    !Array.isArray(parent[finalKey])
                ){

                    errors.push(
                        label + "：" + path.join(".") +
                        " の追加先が配列ではありません"
                    );
                    return;
                }

                parent[finalKey].push(
                    cloneJSON(entry.value)
                );
            }
        });

        return result;
    }

    [
        "memorialDays",
        "favoriteEvents",
        "favoritePhotos"
    ].forEach(key => {

        const item = comparison.items[key];

        if(!item) return;

        const currentValue = hasOwn(candidate, key)
            ? candidate[key]
            : undefined;

        const mergedValue = applyAdditiveComparison(
            currentValue,
            item,
            key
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


async function createImportPlan(source){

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
       PC側の現在データを取得
    ----------------------------------------------- */

    const currentRaw =
        localStorage.getItem("oshi_app_data");

    if(currentRaw === null){

        throw new Error(
            "PC側のメインデータがありません"
        );

    }

    let currentData;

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

    /* -----------------------------------------------
       追加候補を組み立てる
    ----------------------------------------------- */

    const built = buildMainDataCandidate(
        currentData,
        preview.mainData
    );

    /*
     * 比較側で検出された不正データを
     * 取り込み計画のエラーへ引き継ぐ。
     */

    collectInvalidErrors(
        preview,
        built.errors
    );

    /* -----------------------------------------------
       比較結果の集計
    ----------------------------------------------- */

    const moneyComparison =
        preview.mainData.items &&
        preview.mainData.items.money;

    const moneyAddCandidates =
        moneyComparison
            ? getComparisonItems(moneyComparison).length
            : 0;

    /*
     * メインデータの追加候補数
     * 推し・通常予定・各カレンダー・お金などを集計
     */

    const mainItemKeys = [

        "events",
        "categories",
        "plannerNotes",
        "plannerStickerPlacements",
        "anniversaryDays",
        "dayMemories",
        "settings",
        "favorites",
        "sportsCalendar",
        "healthCalendar",
        "money",
        "memorialDays",
        "favoriteEvents",
/* 予定共有履歴 */
    "eventShareHistory",
    "eventShareImportHistory"


    ];

    let mainDataAddCandidates =

        getComparisonItems(
            preview.mainData.oshiList
        ).length +

        getComparisonItems(
            preview.mainData.oshiDetails
        ).length +

        getComparisonItems(
            preview.mainData.oshiRecords
        ).length;

    mainItemKeys.forEach(key => {

        const item =
            preview.mainData.items &&
            preview.mainData.items[key];

        mainDataAddCandidates +=
            getComparisonItems(item).length;

    });

    /* -----------------------------------------------
       家族予定の追加候補数
    ----------------------------------------------- */

    const familyComparison =
        preview.mainData.familySchedule;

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

            }, 0)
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

        familyHeld.invalid =
            Array.isArray(familyComparison.invalid)
                ? familyComparison.invalid
                : [];

    }

    /* -----------------------------------------------
       読み取り専用の取り込み計画
    ----------------------------------------------- */

    return {

        createdAt: new Date().toISOString(),

        mode: "READ_ONLY_PLAN",

        mainDataCandidate:
            built.candidate,

        localStorageAdd:
            cloneJSON(preview.localStorage.add),

        mediaAdd:
            preview.media.add.slice(),

        held: {

            mainData:
                preview.mainData.held,

            money:
                moneyComparison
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

            mediaAddCandidates:
                preview.media.add.length,

            localStorageAddCandidates:
                preview.localStorage.add.length,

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
