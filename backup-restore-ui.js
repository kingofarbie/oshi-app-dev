/* =========================================================
   推し活手帳
   バックアップ検査・比較・保護バックアップ UI

   読み取り専用比較
   ・メインデータ
   ・推し一覧
   ・推し詳細情報
   ・推し記録
   ・localStorage
   ・写真・動画

   ・ZIP内の取り込み項目選択
   ・選択項目だけの取り込み
   ・全データの保護バックアップ
========================================================= */

(function(){

    let selectedBackupFile = null;
    let inspectedBackupData = null;
    let isRestoring = false;


    /* =====================================================
       共通処理
    ===================================================== */

    function showMessage(message, isError = false){

        const el = document.getElementById(
            "restoreBackupMessage"
        );

        if(!el) return;

        el.textContent = message;
        el.style.color = isError ? "#d33" : "";

    }


    function safeString(value){

        return value === undefined || value === null
            ? ""
            : String(value);

    }


    function normalizeValue(value){

        if(Array.isArray(value)){
            return value.map(normalizeValue);
        }

        if(value && typeof value === "object"){

            const result = {};

            Object.keys(value)
                .sort()
                .forEach(key => {
                    result[key] = normalizeValue(value[key]);
                });

            return result;

        }

        return value;

    }


    function sameValue(a, b){

        return JSON.stringify(normalizeValue(a)) ===
               JSON.stringify(normalizeValue(b));

    }


    function parseStoredValue(value){

        if(typeof value !== "string"){
            return value;
        }

        try{
            return JSON.parse(value);
        }catch(error){
            return value;
        }

    }


    /* =====================================================
       取り込み項目選択画面
    ===================================================== */

    function removeRestoreSelection(){

        const oldPanel = document.getElementById(
            "restoreBackupSelection"
        );

        if(oldPanel){
            oldPanel.remove();
        }

    }




function getSupportedRestoreItems(){

    return new Set([

        /* 推し関連 */
        "oshiList",
        "oshiDetails",
        "oshiRecords",

        /* 通常カレンダー */
        "events",
        "categories",
        "dayMemories",
        "memorialDays",
        "anniversaryDays",

        /* 手帳 */
        "plannerNotes",
        "plannerStickerPlacements",
        "plannerPhotos",

        /* お気に入り */
        "favoriteEvents",
        "favoritePhotos",
        "favorites",

        /* スポーツ・健康 */
        "sportsCalendar",
        "healthCalendar",

        /* 家族予定 */
        "familySchedule",

        /* お金 */
        "money",

        /* 設定 */
"settings",

        /* 予定共有履歴 */
        "eventShareHistory",
        "eventShareImportHistory"
    ]);

}


        /* =====================================================
       取り込みステータス判定
       ZIPと現在のPCデータを比較した結果から毎回判定
       ※履歴保存なし
    ===================================================== */

    function getImportStatus(comparison, extraHold = 0){

        if(!comparison){
            return {
                label: I18n.t("restoreStatusHold"),
                canSelect: false,
                detail: I18n.t("restoreStatusComparisonUnavailable"),
            };
        }

        const add =
            Array.isArray(comparison.add)
                ? comparison.add.length
                : 0;

        const same =
            Array.isArray(comparison.same)
                ? comparison.same.length
                : 0;

        const conflict =
            Array.isArray(comparison.conflict)
                ? comparison.conflict.length
                : 0;

        const invalid =
            Array.isArray(comparison.invalid)
                ? comparison.invalid.length
                : 0;

        const held = extraHold + conflict + invalid;

        if(add > 0){

            if(same > 0 || held > 0){

                return {
                    label: I18n.t("restoreStatusPartial"),
                    canSelect: true,
                    detail:
                        I18n.t("restoreStatusAddable")
                            .replace("{count}", add) +
                        " / " +
                        I18n.t("restoreStatusExisting")
                            .replace("{count}", same) +
                        " / " +
                        I18n.t("restoreStatusHeld")
                            .replace("{count}", held),
                };
            }

            return {
                label: I18n.t("restoreStatusNotImported"),
                canSelect: true,
                detail:
                    I18n.t("restoreStatusNewAddable")
                        .replace("{count}", add),
            };
        }

        if(held > 0){

            return {
                label: I18n.t("restoreStatusHold"),
                canSelect: false,
                detail:
                    I18n.t("restoreStatusNeedsReview")
                        .replace("{count}", held),
            };
        }

        if(same > 0){

            return {
                label: I18n.t("restoreStatusImported"),
                canSelect: false,
                detail: I18n.t("restoreStatusAllExisting"),
            };
        }

        return {
            label: I18n.t("restoreStatusNoData"),
            canSelect: false,
            detail: I18n.t("restoreStatusNoRestorableData"),
        };
    }



    function getMainItemComparison(importPreview, itemId){

        if(!importPreview || !importPreview.mainData){
            return null;
        }

        const main = importPreview.mainData;

        if(
            itemId === "oshiList" ||
            itemId === "oshiDetails" ||
            itemId === "oshiRecords"
        ){
            return main[itemId] || null;
        }

        return main.items
            ? main.items[itemId] || null
            : null;

    }




function getRestoreItemStatus(
    itemId,
    importPreview,
    comparison
){

    /* =====================
       登録済みlocalStorage項目
    ===================== */

    const registeredSources =
        window.BackupManager &&
        typeof window.BackupManager.getSources === "function"
            ? window.BackupManager.getSources()
            : [];

    const localStorageSource =
        registeredSources.find(source =>
            source.storage === "localStorage" &&
            source.id === itemId
        );

    if(localStorageSource){

        const localStorageComparison =
            importPreview?.localStorage;

        if(!localStorageComparison){

            return getImportStatus(null);

        }

        const source = {
            add: [],
            same: [],
            conflict: [],
            invalid: []
        };

        ["add", "same", "conflict", "invalid"].forEach(status => {

            const items = Array.isArray(
                localStorageComparison[status]
            )
                ? localStorageComparison[status]
                : [];

            source[status] = items.filter(item => {

                if(typeof item === "string"){

                    return item === localStorageSource.key;

                }

                return item &&
                    typeof item === "object" &&
                    item.key === localStorageSource.key;

            });

        });

        return getImportStatus(source);

    }

    /* =====================
       通常のmainData項目
    ===================== */

    const itemComparison =
        getMainItemComparison(importPreview, itemId);

    let extraHold = 0;

    if(itemId === "oshiDetails"){

        extraHold +=
            comparison?.detailsLinks?.backupOrphans?.length || 0;

    }

    if(itemId === "oshiRecords"){

        extraHold +=
            comparison?.recordsLinks?.backupOrphans?.length || 0;

        extraHold +=
            comparison?.oshiRecords?.noIdBackup?.length || 0;

        extraHold +=
            comparison?.oshiRecords?.duplicateBackupIds?.length || 0;

    }

    if(itemId === "oshiList"){

        extraHold +=
            comparison?.oshiList?.missingBackupId?.length || 0;

        extraHold +=
            comparison?.oshiList?.duplicateBackupIds?.length || 0;

    }

    return getImportStatus(
        itemComparison,
        extraHold
    );

}



    function getMediaImportStatus(comparison){

        if(!comparison || !comparison.media){

            return {
                label: I18n.t("restoreStatusHold"),
                canSelect: false,
                detail: I18n.t("restoreStatusComparisonUnavailable"),
            };
        }

        const media = comparison.media;

        const add = media.backupOnly.length;
        const same = media.identical.length;

        const conflict =
            media.different.length +
            media.duplicateBackupIds.length;

        return getImportStatus({
            add: Array(add).fill(null),
            same: Array(same).fill(null),
            conflict: Array(conflict).fill(null),
            invalid: [],
        });
    }

    function addRestoreCheckbox(
        container,
        id,
        name,
        countLabel,
        status
    ){

        const label = document.createElement("label");

        label.style.display = "flex";
        label.style.alignItems = "center";
        label.style.gap = "9px";
        label.style.padding = "9px 4px";
        label.style.cursor = status && status.canSelect
            ? "pointer"
            : "default";
        label.style.borderBottom =
            "1px solid rgba(128,128,128,0.18)";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.value = id;
        checkbox.dataset.restoreItemId = id;

        checkbox.style.flexShrink = "0";
        checkbox.style.width = "18px";
        checkbox.style.height = "18px";

        if(status && !status.canSelect){
            checkbox.disabled = true;
        }

        const textArea = document.createElement("span");

        textArea.style.display = "flex";
        textArea.style.flexDirection = "column";
        textArea.style.gap = "3px";
        textArea.style.minWidth = "0";

        const title = document.createElement("span");

        title.textContent = countLabel
            ? name + "（" + countLabel + "）"
            : name;

        const statusText = document.createElement("span");

        statusText.style.fontSize = "0.85em";
        statusText.style.opacity = "0.85";

        statusText.textContent =
            "【" + (status
                ? status.label
                : I18n.t("restoreStatusHold")) + "】";

        const detail = document.createElement("span");

        detail.style.fontSize = "0.8em";
        detail.style.opacity = "0.7";

        detail.textContent = status
            ? status.detail
            : I18n.t("restoreStatusComparisonUnavailable");

        textArea.appendChild(title);
        textArea.appendChild(statusText);
        textArea.appendChild(detail);

        label.appendChild(checkbox);
        label.appendChild(textArea);

        container.appendChild(label);

        return checkbox;

    }    

    /* =====================================================
       選択状態の取得
    ===================================================== */

    function getSelectedRestoreIds(){

        const panel = document.getElementById(
            "restoreBackupSelection"
        );

        if(!panel){
            return [];
        }

        return Array.from(
            panel.querySelectorAll(
                'input[data-restore-item-id]:checked'
            )
        ).map(input => input.dataset.restoreItemId);

    }


    /* =====================================================
       選択数・実行ボタンの更新
    ===================================================== */

    function updateRestoreSelectionState(){

        const count = document.getElementById(
            "restoreBackupSelectionCount"
        );

        const restoreButton = document.getElementById(
            "startRestoreBackupButton"
        );

        const selected = getSelectedRestoreIds();

        if(count){

            count.textContent =
                I18n.t("restoreSelectionCount")
                    .replace("{count}", selected.length);

        }

        if(restoreButton){

            restoreButton.disabled =
                selected.length === 0 ||
                !inspectedBackupData ||
                isRestoring;

        }

    }

    /* =====================================================
       取り込み項目一覧
    ===================================================== */

    function renderRestoreSelectionList(
        backupData,
        comparison,
        importPreview
    ){

        const inspection = document.getElementById(
            "restoreBackupInspection"
        );

        const result = document.getElementById(
            "restoreBackupInspectionResult"
        );

        const restoreButton = document.getElementById(
            "startRestoreBackupButton"
        );

        if(!inspection || !result || !restoreButton){

            throw new Error(
                I18n.t("restoreSelectionMissing")
            );

        }

        removeRestoreSelection();

        restoreButton.disabled = true;

        const mainData =
            backupData && backupData.mainData &&
            typeof backupData.mainData === "object"
                ? backupData.mainData
                : {};

        const supportedIds = getSupportedRestoreItems();

        if(
            !window.BackupManager ||
            typeof BackupManager.getMainDataItems !== "function" ||
            typeof BackupManager.getSources !== "function"
        ){

            throw new Error(
                I18n.t("restoreItemsUnavailable")
            );

        }

        const registeredItems =
            BackupManager.getMainDataItems();

        const mainItems = registeredItems.filter(item => {

            if(!item || !supportedIds.has(item.id)){
                return false;
            }

            return Object.prototype.hasOwnProperty.call(
                mainData,
                item.id
            );

        });

        const media = Array.isArray(backupData.media)
            ? backupData.media
            : [];

        const sources = BackupManager.getSources();

        const mediaSource = sources.find(
            source => source.id === "media"
        );

        const sourceLocalStorage =
            backupData.localStorage &&
            typeof backupData.localStorage === "object"
                ? backupData.localStorage
                : {};

        const childItems = [
            {
                id: "children",
                key: "oshi_app_children",
                name: I18n.t("restoreChildDataName")
            },
            {
                id: "childrenSelected",
                key: "oshi_app_children_selected",
                name: I18n.t("restoreChildSelectedName")
            }
        ];

        const childIds = new Set(
            childItems.map(item => item.id)
        );

        /* =====================
        その他の独立localStorage項目
        ===================== */

        const otherLocalStorageItems = sources.filter(source => {

            if(
                !source ||
                source.storage !== "localStorage" ||
                source.id === "main" ||
                childIds.has(source.id)
            ){
                return false;
            }

            const sourceItem =
                sourceLocalStorage[source.key];

            return (
                sourceItem &&
                typeof sourceItem === "object" &&
                sourceItem.exists !== false
            );

        });

        const panel = document.createElement("div");

        panel.id = "restoreBackupSelection";

        panel.style.margin = "16px 0";
        panel.style.padding = "12px";
        panel.style.border =
            "1px solid rgba(128,128,128,0.45)";
        panel.style.borderRadius = "10px";
        panel.style.background = "rgba(128,128,128,0.04)";

        const heading = document.createElement("h4");

        heading.textContent =
            I18n.t("restoreSelectionHeading");

        heading.style.marginTop = "0";

        panel.appendChild(heading);

        const description = document.createElement("p");

        description.textContent =
            I18n.t("restoreSelectionDescription");

        panel.appendChild(description);

        const note = document.createElement("p");

        note.textContent =
            I18n.t("restoreSelectionNote");

        note.style.fontSize = "0.9em";
        note.style.opacity = "0.8";

        panel.appendChild(note);

        const checkboxArea = document.createElement("div");

        let previousCategory = "";

        /* =====================
        通常のメインデータ
        ===================== */

        mainItems.forEach(item => {

            const category =
                item.category || I18n.t("restoreCategoryOther");

            if(category !== previousCategory){

                const categoryTitle =
                    document.createElement("p");

                categoryTitle.textContent =
                    "■ " + category;

                categoryTitle.style.fontWeight = "bold";
                categoryTitle.style.margin = "14px 0 4px";

                checkboxArea.appendChild(categoryTitle);

                previousCategory = category;

            }

            const status = getRestoreItemStatus(
                item.id,
                importPreview,
                comparison
            );

            addRestoreCheckbox(
                checkboxArea,
                "main:" + item.id,
                item.name || item.id,
                "",
                status
            );

        });

        /* =====================
        子ども関連データ
        ===================== */

        let childSectionCount = 0;

        const localComparison =
            importPreview &&
            importPreview.localStorage
                ? importPreview.localStorage
                : {};

        childItems.forEach(item => {

            const sourceItem =
                sourceLocalStorage[item.key];

            if(
                !sourceItem ||
                typeof sourceItem !== "object" ||
                sourceItem.exists === false
            ){
                return;
            }

            if(childSectionCount === 0){

                const categoryTitle =
                    document.createElement("p");

                categoryTitle.textContent =
                    "■ " + I18n.t("restoreCategoryChildren");

                categoryTitle.style.fontWeight = "bold";
                categoryTitle.style.margin = "14px 0 4px";

                checkboxArea.appendChild(categoryTitle);

            }

            childSectionCount++;

            const status = getRestoreItemStatus(
                item.id,
                importPreview,
                comparison
            );

            let detail = "";

            if(item.id === "children"){

                if(Array.isArray(sourceItem.value)){

                    detail =
                        I18n.t("restoreChildrenCount")
                            .replace("{count}", sourceItem.value.length);

                }

                const addItems =
                    Array.isArray(localComparison.add)
                        ? localComparison.add.filter(entry =>
                            entry &&
                            entry.key === item.key
                        )
                        : [];

                const conflictItems =
                    Array.isArray(localComparison.conflict)
                        ? localComparison.conflict.filter(entry =>
                            entry &&
                            typeof entry === "object" &&
                            entry.key === item.key
                        )
                        : [];

                const invalidItems =
                    Array.isArray(localComparison.invalid)
                        ? localComparison.invalid.filter(entry =>
                            entry &&
                            typeof entry === "object" &&
                            entry.key === item.key
                        )
                        : [];

                let addedCount = 0;

                addItems.forEach(entry => {

                    if(
                        entry.mergeMode === "children" &&
                        Array.isArray(entry.addedIds)
                    ){

                        addedCount += entry.addedIds.length;

                    }

                });

                const heldCount =
                    conflictItems.length + invalidItems.length;

                if(addedCount > 0){

                    detail +=
                        (detail ? " / " : "") +
                        I18n.t("restoreNewlyAdded")
                            .replace("{count}", addedCount);

                }

                if(heldCount > 0){

                    detail +=
                        (detail ? " / " : "") +
                        I18n.t("restoreHeldCount")
                            .replace("{count}", heldCount);

                }

            }else{

                detail = I18n.t("restoreSelectionState");

            }

            addRestoreCheckbox(
                checkboxArea,
                item.id,
                item.name,
                detail,
                status
            );

        });

        /* =====================
        その他の独立localStorage
        ===================== */

        if(otherLocalStorageItems.length > 0){

            const categoryTitle =
                document.createElement("p");

            categoryTitle.textContent =
                "■ " + I18n.t("restoreCategoryOtherStorage");

            categoryTitle.style.fontWeight = "bold";
            categoryTitle.style.margin = "14px 0 4px";

            checkboxArea.appendChild(categoryTitle);

            otherLocalStorageItems.forEach(source => {

                const status = getRestoreItemStatus(
                    source.id,
                    importPreview,
                    comparison
                );

                addRestoreCheckbox(
                    checkboxArea,
                    source.id,
                    source.name || source.id,
                    "",
                    status
                );

            });

        }

        /* =====================
        家族予定4項目
        ===================== */

        const familySource = mainData.familySchedule;

        const familySections = [
            {
                id: "members",
                name: I18n.t("restoreFamilyMembers")
            },
            {
                id: "events",
                name: I18n.t("restoreFamilyEvents")
            },
            {
                id: "rules",
                name: I18n.t("restoreFamilyRules")
            },
            {
                id: "exceptions",
                name: I18n.t("restoreFamilyExceptions")
            }
        ];

        let familySectionCount = 0;

        if(
            familySource &&
            typeof familySource === "object" &&
            !Array.isArray(familySource)
        ){

            /* -----------------------------------------------
            既存の家族予定4項目
            ----------------------------------------------- */

            familySections.forEach(section => {

                if(!Array.isArray(familySource[section.id])){
                    return;
                }

                if(familySectionCount === 0){

                    const categoryTitle =
                        document.createElement("p");

                    categoryTitle.textContent =
                        "■ " + I18n.t("restoreCategoryFamily");

                    categoryTitle.style.fontWeight = "bold";
                    categoryTitle.style.margin = "14px 0 4px";

                    checkboxArea.appendChild(categoryTitle);

                }

                familySectionCount++;

                const familyComparison =
                    importPreview &&
                    importPreview.mainData &&
                    importPreview.mainData.familySchedule
                        ? importPreview.mainData.familySchedule[section.id]
                        : null;

                const status = getImportStatus(
                    familyComparison
                );

                addRestoreCheckbox(
                    checkboxArea,
                    "familySchedule:" + section.id,
                    section.name,
                    I18n.t("restoreFamilyItemCount")
                        .replace("{count}", familySource[section.id].length),
                    status
                );

            });

            /* -----------------------------------------------
            未知の家族予定項目
            ----------------------------------------------- */

            const unknownItems =
                importPreview &&
                importPreview.mainData &&
                importPreview.mainData.familySchedule &&
                Array.isArray(
                    importPreview.mainData.familySchedule.unknown
                )
                    ? importPreview.mainData.familySchedule.unknown
                    : [];

            unknownItems.forEach(item => {

                if(
                    !item ||
                    typeof item.key !== "string" ||
                    item.key.length === 0
                ){
                    return;
                }

                const key = item.key;

                const itemComparison = {
                    add: [],
                    same: [],
                    conflict: [],
                    invalid: []
                };

                if(
                    key === "__proto__" ||
                    key === "prototype" ||
                    key === "constructor"
                ){

                    itemComparison.invalid.push({
                        reason: I18n.t("restoreUnsafeItemName")
                    });

                }else if(item.status === "add"){

                    itemComparison.add.push(item.backup);

                }else if(item.status === "same"){

                    itemComparison.same.push(item.backup);

                }else if(item.status === "conflict"){

                    itemComparison.conflict.push(item.backup);

                }else{

                    itemComparison.invalid.push({
                        reason: I18n.t("restoreInvalidComparison")
                    });

                }

                if(familySectionCount === 0){

                    const categoryTitle =
                        document.createElement("p");

                    categoryTitle.textContent =
                        "■ " + I18n.t("restoreCategoryFamily");

                    categoryTitle.style.fontWeight = "bold";
                    categoryTitle.style.margin = "14px 0 4px";

                    checkboxArea.appendChild(categoryTitle);

                }

                familySectionCount++;

                const status = getImportStatus(
                    itemComparison
                );

                addRestoreCheckbox(
                    checkboxArea,
                    "familySchedule:unknown:" + key,
                    I18n.t("restoreUnknownItem")
                        .replace("{name}", key),
                    I18n.t("restoreUnknownItemCount"),
                    status
                );

            });

        }

        /* =====================
        写真・動画
        ===================== */

        if(media.length > 0 && mediaSource){

            const categoryTitle =
                document.createElement("p");

            categoryTitle.textContent =
                "■ " + I18n.t("restoreCategoryMedia");

            categoryTitle.style.fontWeight = "bold";
            categoryTitle.style.margin = "14px 0 4px";

            checkboxArea.appendChild(categoryTitle);

            const mediaStatus =
                getMediaImportStatus(comparison);

            addRestoreCheckbox(
                checkboxArea,
                "media",
                mediaSource.name || I18n.t("restoreMediaFileName"),
                I18n.t("restoreFamilyItemCount")
                    .replace("{count}", media.length),
                mediaStatus
            );

        }

        /* =====================
        対象項目がない場合
        ===================== */

        if(
            mainItems.length === 0 &&
            childSectionCount === 0 &&
            otherLocalStorageItems.length === 0 &&
            familySectionCount === 0 &&
            media.length === 0
        ){

            const empty = document.createElement("p");

            empty.textContent =
                I18n.t("restoreNoSupportedItems");

            checkboxArea.appendChild(empty);

        }

        panel.appendChild(checkboxArea);

        /* =====================
        ステータス説明
        ===================== */

        const statusHelp = document.createElement("p");

        statusHelp.style.fontSize = "0.82em";
        statusHelp.style.lineHeight = "1.7";
        statusHelp.style.marginTop = "12px";

        statusHelp.textContent =
            I18n.t("restoreHelpImported") + " / " +
            I18n.t("restoreHelpNotImported") + " / " +
            I18n.t("restoreHelpPartial") + " / " +
            I18n.t("restoreHelpHold");

        panel.appendChild(statusHelp);

        /* =====================
        選択数表示
        ===================== */

        const count = document.createElement("p");

        count.id = "restoreBackupSelectionCount";

        count.textContent =
            I18n.t("restoreSelectionCount")
                .replace("{count}", 0);

        count.style.fontWeight = "bold";
        count.style.marginBottom = "0";

        panel.appendChild(count);

        /* =====================
        選択変更時
        ===================== */

        checkboxArea.addEventListener("change", () => {

            updateRestoreSelectionState();

        });

        /* =====================
        検査結果の直後に表示
        ===================== */

        result.insertAdjacentElement(
            "afterend",
            panel
        );

        inspection.style.display = "block";

        updateRestoreSelectionState();

    }

    /* =====================================================
       メインデータ比較
    ===================================================== */

    function compareMainData(backupData, currentData){

        const backup = backupData || {};
        const current = currentData || {};

        const backupKeys = Object.keys(backup);
        const currentKeys = Object.keys(current);

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const different = [];

        backupKeys.forEach(key => {

            if(!Object.prototype.hasOwnProperty.call(current, key)){
                backupOnly.push(key);
            }else if(sameValue(backup[key], current[key])){
                identical.push(key);
            }else{
                different.push(key);
            }

        });

        currentKeys.forEach(key => {

            if(!Object.prototype.hasOwnProperty.call(backup, key)){
                currentOnly.push(key);
            }

        });

        return {
            backupCount: backupKeys.length,
            currentCount: currentKeys.length,
            backupOnly,
            currentOnly,
            identical,
            different
        };

    }


    /* =====================================================
       推し一覧比較
    ===================================================== */

    function convertOshiList(data){

        if(Array.isArray(data)){
            return data.map(item => ({
                item,
                objectKey: ""
            }));
        }

        if(data && typeof data === "object"){

            if(Array.isArray(data.list)){
                return data.list.map(item => ({
                    item,
                    objectKey: ""
                }));
            }

            if(Array.isArray(data.items)){
                return data.items.map(item => ({
                    item,
                    objectKey: ""
                }));
            }

            return Object.entries(data).map(([key, item]) => ({
                item,
                objectKey: key
            }));

        }

        return [];

    }


    function getOshiInfo(entry){

        const item = entry.item;

        if(!item || typeof item !== "object"){
            return {id: "", name: ""};
        }

        return {
            id: safeString(
                item.id ??
                item.oshiId ??
                item.uid ??
                entry.objectKey
            ),
            name: safeString(
                item.name ??
                item.oshiName ??
                item.title ??
                item.groupName
            )
        };

    }


    function findDuplicateIds(items){

        const counts = new Map();

        items.forEach(item => {

            if(!item.id) return;

            counts.set(
                item.id,
                (counts.get(item.id) || 0) + 1
            );

        });

        return Array.from(counts.entries())
            .filter(([id, count]) => count > 1)
            .map(([id, count]) => ({id, count}));

    }


    function compareOshiListDetail(backupMain, currentMain){

        const backup = convertOshiList(
            backupMain?.oshiList
        ).map(getOshiInfo);

        const current = convertOshiList(
            currentMain?.oshiList
        ).map(getOshiInfo);

        const backupIds = new Set(
            backup.filter(x => x.id).map(x => x.id)
        );

        const currentIds = new Set(
            current.filter(x => x.id).map(x => x.id)
        );

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const nameDifferent = [];

        backup.forEach(item => {

            if(!item.id) return;

            if(!currentIds.has(item.id)){
                backupOnly.push(item);
                return;
            }

            const matched = current.find(
                other => other.id === item.id
            );

            if(matched){

                if(item.name === matched.name){
                    identical.push(item);
                }else{
                    nameDifferent.push({
                        id: item.id,
                        backupName: item.name,
                        currentName: matched.name
                    });
                }

            }

        });

        current.forEach(item => {

            if(item.id && !backupIds.has(item.id)){
                currentOnly.push(item);
            }

        });

        return {
            backupCount: backup.length,
            currentCount: current.length,
            backupItems: backup,
            currentItems: current,
            identical,
            backupOnly,
            currentOnly,
            nameDifferent,
            missingBackupId: backup.filter(x => !x.id),
            missingCurrentId: current.filter(x => !x.id),
            duplicateBackupIds: findDuplicateIds(backup),
            duplicateCurrentIds: findDuplicateIds(current)
        };

    }


    /* =====================================================
       推し詳細情報比較
    ===================================================== */

    function makeOshiDetailsMap(data){

        const result = new Map();

        if(!data || typeof data !== "object"){
            return result;
        }

        if(Array.isArray(data)){

            data.forEach(item => {

                if(!item || typeof item !== "object"){
                    return;
                }

                const id = safeString(
                    item.oshiId ?? item.id
                );

                if(id){
                    result.set(id, item);
                }

            });

            return result;

        }

        Object.entries(data).forEach(([key, value]) => {

            if(value && typeof value === "object"){
                result.set(String(key), value);
            }

        });

        return result;

    }


    function compareOshiDetails(backupData, currentData){

        const backup = makeOshiDetailsMap(backupData);
        const current = makeOshiDetailsMap(currentData);

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const different = [];

        backup.forEach((value, id) => {

            if(!current.has(id)){

                backupOnly.push({
                    oshiId: id,
                    item: value
                });

            }else if(sameValue(value, current.get(id))){

                identical.push({oshiId: id});

            }else{

                different.push({
                    oshiId: id,
                    backup: value,
                    current: current.get(id)
                });

            }

        });

        current.forEach((value, id) => {

            if(!backup.has(id)){
                currentOnly.push({
                    oshiId: id,
                    item: value
                });
            }

        });

        return {
            backupCount: backup.size,
            currentCount: current.size,
            backupOnly,
            currentOnly,
            identical,
            different,
            backupIds: Array.from(backup.keys()),
            currentIds: Array.from(current.keys())
        };

    }


    /* =====================================================
       推し記録の展開
    ===================================================== */

    function flattenRecords(data){

        const result = [];
        const noId = [];

        function visit(value, parentOshiId){

            if(value === null || value === undefined){
                return;
            }

            if(Array.isArray(value)){

                value.forEach(item => {
                    visit(item, parentOshiId);
                });

                return;

            }

            if(typeof value !== "object"){
                return;
            }

            const isRecord =
                typeof value.id === "string" &&
                (
                    Object.prototype.hasOwnProperty.call(value, "oshiId") ||
                    Object.prototype.hasOwnProperty.call(value, "fields") ||
                    Object.prototype.hasOwnProperty.call(value, "type")
                );

            if(isRecord){

                const record = {...value};

                if(!record.oshiId && parentOshiId){
                    record.oshiId = parentOshiId;
                }

                if(record.id){
                    result.push(record);
                }else{
                    noId.push(record);
                }

                return;

            }

            Object.entries(value).forEach(([key, child]) => {

                const nextOshiId =
                    key.startsWith("oshi_")
                        ? key
                        : parentOshiId;

                visit(child, nextOshiId);

            });

        }

        visit(data, "");

        return {
            records: result,
            noId
        };

    }


    function makeRecordMap(data){

        const flattened = flattenRecords(data);

        const map = new Map();
        const duplicates = [];

        flattened.records.forEach(record => {

            const id = safeString(record.id);

            if(!id) return;

            if(map.has(id)){
                duplicates.push(id);
            }else{
                map.set(id, record);
            }

        });

        return {
            map,
            noId: flattened.noId,
            duplicates,
            totalCount:
                flattened.records.length +
                flattened.noId.length
        };

    }


    function countRecordsByOshi(records){

        const counts = new Map();

        records.forEach(record => {

            const oshiId = safeString(record.oshiId);

            if(!oshiId) return;

            counts.set(
                oshiId,
                (counts.get(oshiId) || 0) + 1
            );

        });

        return Array.from(counts.entries())
            .map(([oshiId, count]) => ({
                oshiId,
                count
            }))
            .sort((a, b) =>
                a.oshiId.localeCompare(b.oshiId)
            );

    }


    function compareOshiRecords(backupData, currentData){

        const backup = makeRecordMap(backupData);
        const current = makeRecordMap(currentData);

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const different = [];

        backup.map.forEach((record, id) => {

            if(!current.map.has(id)){

                backupOnly.push({
                    recordId: id,
                    oshiId: safeString(record.oshiId),
                    item: record
                });

                return;

            }

            const currentRecord = current.map.get(id);

            if(sameValue(record, currentRecord)){

                identical.push({
                    recordId: id,
                    oshiId: safeString(record.oshiId)
                });

            }else{

                different.push({
                    recordId: id,
                    backupOshiId: safeString(record.oshiId),
                    currentOshiId: safeString(currentRecord.oshiId),
                    backup: record,
                    current: currentRecord
                });

            }

        });

        current.map.forEach((record, id) => {

            if(!backup.map.has(id)){

                currentOnly.push({
                    recordId: id,
                    oshiId: safeString(record.oshiId),
                    item: record
                });

            }

        });

        return {

            backupCount: backup.totalCount,
            currentCount: current.totalCount,

            identical,
            different,
            backupOnly,
            currentOnly,

            noIdBackup: backup.noId,
            noIdCurrent: current.noId,

            duplicateBackupIds: backup.duplicates,
            duplicateCurrentIds: current.duplicates,

            backupByOshi:
                countRecordsByOshi(
                    Array.from(backup.map.values())
                ),

            currentByOshi:
                countRecordsByOshi(
                    Array.from(current.map.values())
                ),

            backupRecords:
                Array.from(backup.map.values()),

            currentRecords:
                Array.from(current.map.values())

        };

    }


    /* =====================================================
       推しIDの孤立確認
    ===================================================== */

    function findOrphanOshiIds(ids, oshiItems){

        const knownIds = new Set(
            (oshiItems || [])
                .map(item => item.id)
                .filter(Boolean)
        );

        return (ids || []).filter(
            id => !knownIds.has(id)
        );

    }


    function checkDetailsLinks(details, oshiList){

        return {

            backupOrphans: findOrphanOshiIds(
                details.backupIds,
                oshiList.backupItems
            ),

            currentOrphans: findOrphanOshiIds(
                details.currentIds,
                oshiList.currentItems
            )

        };

    }


    function checkRecordsLinks(records, oshiList){

        const backupIds =
            records.backupByOshi.map(x => x.oshiId);

        const currentIds =
            records.currentByOshi.map(x => x.oshiId);

        return {

            backupOrphans: findOrphanOshiIds(
                backupIds,
                oshiList.backupItems
            ),

            currentOrphans: findOrphanOshiIds(
                currentIds,
                oshiList.currentItems
            )

        };

    }


    /* =====================================================
       localStorage比較
    ===================================================== */

    function makeBackupStorageMap(storageData){

        const result = new Map();

        Object.entries(storageData || {})
            .forEach(([storageId, item]) => {

                if(!item || typeof item !== "object"){
                    return;
                }

                const key = storageId;

                if(typeof key !== "string" || !key){
                    return;
                }

                if(key === "oshi_app_data"){
                    return;
                }

                if(item.exists === false){
                    return;
                }

                result.set(key, item.value);

            });

        return result;

    }


    function makeCurrentStorageMap(storageItems){

        const result = new Map();

        (storageItems || []).forEach(item => {

            if(!item || !item.key){
                return;
            }

            if(item.key === "oshi_app_data"){
                return;
            }

            result.set(
                item.key,
                parseStoredValue(item.rawValue)
            );

        });

        return result;

    }


    function compareLocalStorage(backupStorage, currentStorage){

        const backup = makeBackupStorageMap(backupStorage);
        const current = makeCurrentStorageMap(currentStorage);

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const different = [];

        backup.forEach((value, key) => {

            if(!current.has(key)){
                backupOnly.push(key);
            }else if(sameValue(value, current.get(key))){
                identical.push(key);
            }else{
                different.push(key);
            }

        });

        current.forEach((value, key) => {

            if(!backup.has(key)){
                currentOnly.push(key);
            }

        });

        return {
            backupCount: backup.size,
            currentCount: current.size,
            backupOnly,
            currentOnly,
            identical,
            different
        };

    }


    /* =====================================================
       メディア比較
    ===================================================== */

    async function calculateBlobHash(file){

        if(!file || typeof file.arrayBuffer !== "function"){
            throw new Error(
                I18n.t("restoreMediaReadFailed")
            );
        }

        if(!window.crypto?.subtle){
            throw new Error(
                I18n.t("restoreMediaHashUnavailable")
            );
        }

        const buffer = await file.arrayBuffer();

        const hash = await crypto.subtle.digest(
            "SHA-256",
            buffer
        );

        return Array.from(new Uint8Array(hash))
            .map(value =>
                value.toString(16).padStart(2, "0")
            )
            .join("");

    }    


    function makeMediaMap(records){

        const map = new Map();
        const duplicates = [];

        (records || []).forEach(item => {

            if(!item || item.id === undefined || item.id === null){
                return;
            }

            const id = String(item.id);

            if(map.has(id)){
                duplicates.push(id);
            }else{
                map.set(id, item);
            }

        });

        return {map, duplicates};

    }


    async function compareMedia(backupMedia, currentMedia){

        const backup = makeMediaMap(backupMedia);
        const current = makeMediaMap(currentMedia);

        const backupOnly = [];
        const currentOnly = [];
        const identical = [];
        const different = [];

        for(const [id, backupItem] of backup.map.entries()){

            if(!current.map.has(id)){
                backupOnly.push(id);
                continue;
            }

            const currentItem = current.map.get(id);

            const backupHash = await calculateBlobHash(
                backupItem.file
            );

            const currentHash = await calculateBlobHash(
                currentItem.file
            );

            if(backupHash === currentHash){
                identical.push(id);
            }else{
                different.push(id);
            }

        }

        current.map.forEach((item, id) => {

            if(!backup.map.has(id)){
                currentOnly.push(id);
            }

        });

        return {
            backupCount: backup.map.size,
            currentCount: current.map.size,
            backupOnly,
            currentOnly,
            identical,
            different,
            duplicateBackupIds: backup.duplicates,
            duplicateCurrentIds: current.duplicates
        };

    }


    /* =====================================================
       全体比較
    ===================================================== */

    async function compareBackupData(backupData){

        if(
            !window.BackupSafety ||
            typeof BackupSafety.inspectCurrentData !== "function"
        ){

            throw new Error(
                I18n.t("restoreCompareFeatureUnavailable")
            );

        }

        showMessage(
            I18n.t("restoreCompareReading")
        );

        const currentResult =
            await BackupSafety.inspectCurrentData();

        if(!currentResult || !currentResult.snapshot){
            throw new Error(
                I18n.t("restoreCompareReadFailed")
            );
        }

        const snapshot = currentResult.snapshot;

        const backupMain = backupData.mainData || {};
        const currentMain = snapshot.mainData || {};

        showMessage(
            I18n.t("restoreCompareMain")
        );

        const main = compareMainData(
            backupMain,
            currentMain
        );

        const oshiList = compareOshiListDetail(
            backupMain,
            currentMain
        );

        showMessage(
            I18n.t("restoreCompareOshiDetails")
        );

        const oshiDetails = compareOshiDetails(
            backupMain.oshiDetails,
            currentMain.oshiDetails
        );

        const detailsLinks = checkDetailsLinks(
            oshiDetails,
            oshiList
        );

        showMessage(
            I18n.t("restoreCompareOshiRecords")
        );

        const oshiRecords = compareOshiRecords(
            backupMain.oshiRecords,
            currentMain.oshiRecords
        );

        const recordsLinks = checkRecordsLinks(
            oshiRecords,
            oshiList
        );

        showMessage(
            I18n.t("restoreCompareStorage")
        );

        const storage = compareLocalStorage(
            backupData.localStorage,
            snapshot.localStorage
        );

        showMessage(
            I18n.t("restoreCompareMedia")
        );

        const media = await compareMedia(
            backupData.media,
            snapshot.media
        );

        return {
            main,
            oshiList,
            oshiDetails,
            detailsLinks,
            oshiRecords,
            recordsLinks,
            storage,
            media
        };

    }

    /* =====================================================
       表示用
    ===================================================== */

    function formatList(label, values){

        return label + "：" +
            (
                values.length
                    ? values.join("、")
                    : I18n.t("restoreDisplayNone")
            );

    }

    function formatOshiList(label, items){

        const values = (items || []).map(item => {

            return (
                (item.name || I18n.t("restoreDisplayNoName")) +
                "（" +
                I18n.t("restoreDisplayIdLabel") +
                (item.id || I18n.t("restoreDisplayNoId")) +
                "）"
            );

        });

        return label + "：" +
            (
                values.length
                    ? values.join("、")
                    : I18n.t("restoreDisplayNone")
            );

    }


    function formatOwnerCounts(label, items, oshiItems){

        const nameMap = new Map(
            (oshiItems || []).map(item => [
                item.id,
                item.name
            ])
        );

        const values = (items || []).map(item => {

            const name =
                nameMap.get(item.oshiId) ||
                I18n.t("restoreDisplayUnknownName");

            return (
                name +
                "（" + item.oshiId + "）：" +
                item.count +
                I18n.t("restoreDisplayCountUnit")
            );

        });

        return label + "：" +
            (
                values.length
                    ? values.join("、")
                    : I18n.t("restoreDisplayNone")
            );

    }


    function formatRecordList(label, items){

        const values = (items || []).map(item => {

            return (
                I18n.t("restoreDisplayRecordId") +
                (item.recordId || I18n.t("restoreDisplayUnknownId")) +
                " / " +
                I18n.t("restoreDisplayOshiId") +
                (item.oshiId || I18n.t("restoreDisplayUnassigned"))
            );

        });

        return label + "：" +
            (
                values.length
                    ? values.join("、")
                    : I18n.t("restoreDisplayNone")
            );

    }

    /* =====================================================
       比較結果表示
    ===================================================== */

function showInspectionResult(report, comparison){

    const container = document.getElementById(
        "restoreBackupInspection"
    );

    const result = document.getElementById(
        "restoreBackupInspectionResult"
    );

    if(!container || !result){
        throw new Error(
            I18n.t("restoreReportMissing")
        );
    }

    const msg = (key, values = {}) => {

        let text = I18n.t(key);

        Object.keys(values).forEach(name => {

            text = text.replace(
                "{" + name + "}",
                values[name]
            );

        });

        return text;

    };

    const lines = [

        msg("restoreReportPhoneZip"),
        msg("restoreReportSuccess"),
        msg("restoreReportFilename", {
            value: report.filename
        }),
        msg("restoreReportCreatedAt", {
            value: report.createdAt
        }),

        msg("restoreReportMainData", {
            count: report.mainDataItems.length
        }),

        msg("restoreReportStorage", {
            count: report.localStorageItems.length
        }),

        msg("restoreReportMedia", {
            count: report.mediaCount
        }),

        msg("restoreReportMediaSize", {
            size: (report.mediaSize / 1024 / 1024).toFixed(2)
        }),

        msg("restoreReportZipFiles", {
            count: report.zipEntryCount
        }),

        msg("restoreReportCrc", {
            count: report.checkedCRCCount
        }),

        "",
        "====================",
        msg("restoreReportPcComparison"),
        msg("restoreReportNoChanges"),

        "",
        msg("restoreReportMainTitle"),

        msg("restoreReportPhoneCount", {
            count: comparison.main.backupCount
        }),

        msg("restoreReportPcCount", {
            count: comparison.main.currentCount
        }),

        msg("restoreReportIdentical", {
            count: comparison.main.identical.length
        }),

        msg("restoreReportDifferent", {
            count: comparison.main.different.length
        }),

        msg("restoreReportPhoneOnly", {
            count: comparison.main.backupOnly.length
        }),

        msg("restoreReportPcOnly", {
            count: comparison.main.currentOnly.length
        }),

        formatList(
            I18n.t("restoreReportDifferentItems"),
            comparison.main.different
        ),

        "",
        "====================",
        msg("restoreReportOshiTitle"),

        msg("restoreReportPhoneRegistered", {
            count: comparison.oshiList.backupCount
        }),

        msg("restoreReportPcRegistered", {
            count: comparison.oshiList.currentCount
        }),

        msg("restoreReportSameIdName", {
            count: comparison.oshiList.identical.length
        }),

        msg("restoreReportPhoneOnly", {
            count: comparison.oshiList.backupOnly.length
        }),

        msg("restoreReportPcOnly", {
            count: comparison.oshiList.currentOnly.length
        }),

        msg("restoreReportSameIdDifferentName", {
            count: comparison.oshiList.nameDifferent.length
        }),

        formatOshiList(
            I18n.t("restoreReportPhoneSide"),
            comparison.oshiList.backupItems
        ),

        formatOshiList(
            I18n.t("restoreReportPcSide"),
            comparison.oshiList.currentItems
        ),

        formatOshiList(
            I18n.t("restoreReportPhoneOnly"),
            comparison.oshiList.backupOnly
        ),

        formatOshiList(
            I18n.t("restoreReportPcOnly"),
            comparison.oshiList.currentOnly
        ),

        formatList(
            I18n.t("restoreReportPhoneDuplicates"),
            comparison.oshiList.duplicateBackupIds.map(x => x.id)
        ),

        formatList(
            I18n.t("restoreReportPcDuplicates"),
            comparison.oshiList.duplicateCurrentIds.map(x => x.id)
        ),

        "",
        "====================",
        msg("restoreReportDetailsTitle"),

        msg("restoreReportPhoneDetails", {
            count: comparison.oshiDetails.backupCount
        }),

        msg("restoreReportPcDetails", {
            count: comparison.oshiDetails.currentCount
        }),

        msg("restoreReportContentSame", {
            count: comparison.oshiDetails.identical.length
        }),

        msg("restoreReportSameOshiIdDifferent", {
            count: comparison.oshiDetails.different.length
        }),

        msg("restoreReportPhoneOnly", {
            count: comparison.oshiDetails.backupOnly.length
        }),

        msg("restoreReportPcOnly", {
            count: comparison.oshiDetails.currentOnly.length
        }),

        formatList(
            I18n.t("restoreReportPhoneOshiIds"),
            comparison.oshiDetails.backupIds
        ),

        formatList(
            I18n.t("restoreReportPcOshiIds"),
            comparison.oshiDetails.currentIds
        ),

        formatList(
            I18n.t("restoreReportPhoneOrphanOshi"),
            comparison.detailsLinks.backupOrphans
        ),

        formatList(
            I18n.t("restoreReportPcOrphanOshi"),
            comparison.detailsLinks.currentOrphans
        ),

        "",
        "====================",
        msg("restoreReportRecordsTitle"),

        msg("restoreReportPhoneRecords", {
            count: comparison.oshiRecords.backupCount
        }),

        msg("restoreReportPcRecords", {
            count: comparison.oshiRecords.currentCount
        }),

        msg("restoreReportContentSame", {
            count: comparison.oshiRecords.identical.length
        }),

        msg("restoreReportSameRecordIdDifferent", {
            count: comparison.oshiRecords.different.length
        }),

        msg("restoreReportPhoneOnly", {
            count: comparison.oshiRecords.backupOnly.length
        }),

        msg("restoreReportPcOnly", {
            count: comparison.oshiRecords.currentOnly.length
        }),

        formatRecordList(
            I18n.t("restoreReportPhoneOnlyRecords"),
            comparison.oshiRecords.backupOnly
        ),

        formatRecordList(
            I18n.t("restoreReportPcOnlyRecords"),
            comparison.oshiRecords.currentOnly
        ),

        formatOwnerCounts(
            I18n.t("restoreReportPhoneRecordCounts"),
            comparison.oshiRecords.backupByOshi,
            comparison.oshiList.backupItems
        ),

        formatOwnerCounts(
            I18n.t("restoreReportPcRecordCounts"),
            comparison.oshiRecords.currentByOshi,
            comparison.oshiList.currentItems
        ),

        msg("restoreReportPhoneNoId", {
            count: comparison.oshiRecords.noIdBackup.length
        }),

        msg("restoreReportPcNoId", {
            count: comparison.oshiRecords.noIdCurrent.length
        }),

        formatList(
            I18n.t("restoreReportPhoneDuplicateRecords"),
            comparison.oshiRecords.duplicateBackupIds
        ),

        formatList(
            I18n.t("restoreReportPcDuplicateRecords"),
            comparison.oshiRecords.duplicateCurrentIds
        ),

        formatList(
            I18n.t("restoreReportPhoneRecordOrphans"),
            comparison.recordsLinks.backupOrphans
        ),

        formatList(
            I18n.t("restoreReportPcRecordOrphans"),
            comparison.recordsLinks.currentOrphans
        ),

        "",
        "====================",
        msg("restoreReportStorageTitle"),

        msg("restoreReportPhoneKeys", {
            count: comparison.storage.backupCount
        }),

        msg("restoreReportPcKeys", {
            count: comparison.storage.currentCount
        }),

        msg("restoreReportSameKeys", {
            count: comparison.storage.identical.length
        }),

        msg("restoreReportDifferentKeys", {
            count: comparison.storage.different.length
        }),

        msg("restoreReportPhoneOnlyKeys", {
            count: comparison.storage.backupOnly.length
        }),

        msg("restoreReportPcOnlyKeys", {
            count: comparison.storage.currentOnly.length
        }),

        formatList(
            I18n.t("restoreReportDifferentKeyNames"),
            comparison.storage.different
        ),

        "",
        "====================",
        msg("restoreReportMediaTitle"),



        msg("restoreReportMediaPhoneCount", {
            count: comparison.media.backupCount
        }),

        msg("restoreReportMediaPcCount", {
            count: comparison.media.currentCount
        }),

        msg("restoreReportSameMedia", {
            count: comparison.media.identical.length
        }),

        msg("restoreReportDifferentMedia", {
            count: comparison.media.different.length
        }),

        msg("restoreReportMediaPhoneOnly", {
            count: comparison.media.backupOnly.length
        }),

        msg("restoreReportMediaPcOnly", {
            count: comparison.media.currentOnly.length
        }),



        formatList(
            I18n.t("restoreReportDifferentMediaIds"),
            comparison.media.different
        ),

        "",
        "====================",
        msg("restoreReportComplete"),
        msg("restoreReportReadOnly")

    ];

    result.textContent = lines.join("\n");
    container.style.display = "block";

}

    /* =====================================================
       ZIP選択後の処理
    ===================================================== */

    async function handleBackupFileChange(event){

        const input = event.target;
        const file = input.files && input.files[0];

        if(!file) return;

        selectedBackupFile = file;
        inspectedBackupData = null;
        window.lastBackupImportPreview = null;

        removeRestoreSelection();

        window.lastBackupMainDataRaw = null;
        window.lastCurrentMainDataRaw = null;

        const button = document.getElementById(
            "startRestoreBackupButton"
        );

        if(button){
            button.disabled = true;
        }

        try{

            showMessage(
                I18n.t("restoreFileChecking")
            );

            if(
                !window.BackupManager ||
                typeof BackupManager.inspectBackupFile !== "function"
            ){
                throw new Error(
                    I18n.t("restoreBackupCheckUnavailable")
                );
            }

            const inspected =
                await BackupManager.inspectBackupFile(file);

            if(
                !inspected ||
                !inspected.report ||
                !inspected.report.valid
            ){
                throw new Error(
                    I18n.t("restoreBackupCheckFailed")
                );
            }

            inspectedBackupData = inspected.backupData;

            let currentMainData = {};

            try{
                currentMainData = JSON.parse(
                    localStorage.getItem("oshi_app_data") || "{}"
                );
            }catch(error){
                throw new Error(
                    I18n.t("restorePcMainDataReadFailed")
                );
            }

            window.lastBackupMainDataRaw =
                inspectedBackupData.mainData;

            window.lastCurrentMainDataRaw =
                currentMainData;

            showMessage(
                I18n.t("restorePcComparing")
            );

            const comparison = await compareBackupData(
                inspectedBackupData
            );

            showInspectionResult(
                inspected.report,
                comparison
            );

            showMessage(
                I18n.t("restoreImportPreparing")
            );

            if(
                !window.BackupImport ||
                typeof BackupImport.createImportPreview !== "function"
            ){
                throw new Error(
                    I18n.t("restoreImportPreparationUnavailable")
                );
            }

            const importPreview =
                await BackupImport.createImportPreview(
                    inspectedBackupData
                );

            window.lastBackupImportPreview = importPreview;

            showMessage(
                I18n.t("restoreImportItemsChecking")
            );

            renderRestoreSelectionList(
                inspectedBackupData,
                comparison,
                importPreview
            );

            showMessage(
                I18n.t("restoreInspectionComplete")
            );

        }catch(error){

            selectedBackupFile = null;
            inspectedBackupData = null;
            window.lastBackupImportPreview = null;

            removeRestoreSelection();

            if(button){
                button.disabled = true;
            }

            showMessage(
                I18n.t("restoreInspectionError").replace(
                    "{message}",
                    error.message
                ),
                true
            );

            console.error(
                I18n.t("restoreInspectionLogError"),
                error
            );

        }

    }


    /* =====================================================
       ZIP選択ボタン
    ===================================================== */

    window.selectRestoreBackup = function(){

        if(isRestoring){
            return;
        }

        const input = document.getElementById(
            "restoreBackupFile"
        );

        if(!input){

            showMessage(
                I18n.t("restoreFileInputMissing"),
                true
            );

            return;

        }

        // 同じZIPを再度選択できるようにする
        input.value = "";

        input.click();

    };



    /* =====================================================
       保護バックアップ検証
    ===================================================== */

    function sameStringItems(a, b){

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




    async function verifySafetyBackup(
        originalReport,
        savedReport,
        savedFile,
        originalFile,
        originalSnapshot,
        savedBackupData
    ){

        if(!savedReport || savedReport.valid !== true){
            throw new Error(
                I18n.t("restoreSafetyInvalid")
            );
        }

        if(savedFile.size !== originalFile.size){
            throw new Error(
                I18n.t("restoreSafetySizeMismatch")
            );
        }

        if(!sameStringItems(
            originalReport.mainDataItems,
            savedReport.mainDataItems
        )){
            throw new Error(
                I18n.t("restoreSafetyMainDataFailed")
            );
        }

        if(!sameStringItems(
            originalReport.localStorageItems,
            savedReport.localStorageItems
        )){
            throw new Error(
                I18n.t("restoreSafetyStorageFailed")
            );
        }

        if(
            originalReport.mediaCount !== savedReport.mediaCount ||
            originalReport.mediaSize !== savedReport.mediaSize ||
            originalReport.zipEntryCount !== savedReport.zipEntryCount ||
            originalReport.checkedCRCCount !== savedReport.checkedCRCCount
        ){
            throw new Error(
                I18n.t("restoreSafetyContentMismatch")
            );
        }

        if(
            !originalSnapshot ||
            !savedBackupData ||
            !window.BackupSafety ||
            typeof BackupSafety.verifyBackupContent !== "function"
        ){
            throw new Error(
                I18n.t("restoreSafetyVerifyUnavailable")
            );
        }

        const contentVerified =
            await BackupSafety.verifyBackupContent(
                originalSnapshot,
                savedBackupData
            );

        if(contentVerified !== true){
            throw new Error(
                I18n.t("restoreSafetyDataMismatch")
            );
        }

        return true;

    }


    /* =====================================================
       保護バックアップ作成・保存・再検査
    ===================================================== */

    async function createAndVerifySafetyBackup(saveHandle){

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
                I18n.t("restoreSafetyCreateFailed")
            );
        }

        let writable = null;

        try{

            writable = await saveHandle.createWritable();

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

        const savedFile = await saveHandle.getFile();

        const savedInspection =
            await BackupManager.inspectBackupFile(savedFile);

        await verifySafetyBackup(
            safetyResult.report,
            savedInspection.report,
            savedFile,
            safetyResult.file,
            safetyResult.snapshot,
            savedInspection.backupData
        );

        return savedInspection.report;

    }


    /* =====================================================
       保護バックアップファイル名
    ===================================================== */

    function createSafetyFileName(){

        const now = new Date();

        const pad = value =>
            String(value).padStart(2, "0");

        const date =
            now.getFullYear() +
            pad(now.getMonth() + 1) +
            pad(now.getDate());

        const time =
            pad(now.getHours()) +
            pad(now.getMinutes()) +
            pad(now.getSeconds());

        return (
            I18n.t("restoreSafetyFilenamePrefix") +
            date + "_" + time + ".zip"
        );

    }

    /* =====================================================
       選択項目だけの取り込みデータを作成
    ===================================================== */


    function createSelectedBackupData(selectedIds){

        if(!inspectedBackupData){

            throw new Error(
                I18n.t("restoreSelectedZipMissing")
            );

        }

        if(!Array.isArray(selectedIds)){

            throw new Error(
                I18n.t("restoreSelectedIdsInvalid")
            );

        }

        if(
            !window.BackupManager ||
            typeof window.BackupManager.getSources !== "function"
        ){

            throw new Error(
                I18n.t("restoreSelectedSourcesMissing")
            );

        }

        const selected = new Set(selectedIds);

        const sourceMain =
            inspectedBackupData.mainData || {};

        const filteredMain = {};

        /* =====================
        通常のメインデータ
        ===================== */

        Object.entries(sourceMain).forEach(([key, value]) => {

            if(selected.has("main:" + key)){

                filteredMain[key] = value;

            }

        });

        /* =====================
        家族予定4項目
        ===================== */

        const familySections = [
            "members",
            "events",
            "rules",
            "exceptions"
        ];

        if(!selected.has("main:familySchedule")){

            const selectedFamilySections =
                familySections.filter(section =>
                    selected.has("familySchedule:" + section)
                );

            const unknownPrefix =
                "familySchedule:unknown:";

            const selectedUnknownKeys =
                selectedIds
                    .filter(id =>
                        typeof id === "string" &&
                        id.startsWith(unknownPrefix)
                    )
                    .map(id =>
                        id.slice(unknownPrefix.length)
                    );

            if(
                selectedFamilySections.length > 0 ||
                selectedUnknownKeys.length > 0
            ){

                const sourceFamily =
                    sourceMain.familySchedule;

                if(
                    !sourceFamily ||
                    typeof sourceFamily !== "object" ||
                    Array.isArray(sourceFamily)
                ){

                    throw new Error(
                        I18n.t("restoreSelectedFamilyMissing")
                    );

                }

                const filteredFamily = {};

                selectedFamilySections.forEach(section => {

                    if(!Object.prototype.hasOwnProperty.call(
                        sourceFamily,
                        section
                    )){

                        throw new Error(
                            I18n.t("restoreSelectedFamilySectionMissing")
                                .replace("{section}", section)
                        );

                    }

                    if(!Array.isArray(sourceFamily[section])){

                        throw new Error(
                            I18n.t("restoreSelectedFamilyArrayInvalid")
                                .replace("{section}", section)
                        );

                    }

                    filteredFamily[section] =
                        sourceFamily[section];

                });

                selectedUnknownKeys.forEach(key => {

                    if(
                        typeof key !== "string" ||
                        key.length === 0 ||
                        key === "__proto__" ||
                        key === "prototype" ||
                        key === "constructor"
                    ){

                        throw new Error(
                            I18n.t("restoreSelectedFamilyKeyInvalid")
                        );

                    }

                    if(!Object.prototype.hasOwnProperty.call(
                        sourceFamily,
                        key
                    )){

                        throw new Error(
                            I18n.t("restoreSelectedFamilyUnknownMissing")
                                .replace("{key}", key)
                        );

                    }

                    Object.defineProperty(
                        filteredFamily,
                        key,
                        {
                            value: sourceFamily[key],
                            enumerable: true,
                            configurable: true,
                            writable: true
                        }
                    );

                });

                filteredMain.familySchedule =
                    filteredFamily;

            }

        }

        /* =====================
        独立したlocalStorage
        登録済み項目を対象にする
        ===================== */

        const sourceLocalStorage =
            inspectedBackupData.localStorage || {};

        const filteredLocalStorage = {};

        const registeredSources =
            window.BackupManager.getSources();

        for(const source of registeredSources){

            if(
                source.storage !== "localStorage" ||
                source.id === "main"
            ){
                continue;
            }

            if(!selected.has(source.id)){
                continue;
            }

            const item =
                sourceLocalStorage[source.key];

            if(
                !item ||
                typeof item !== "object" ||
                Array.isArray(item)
            ){

                throw new Error(
                    I18n.t("restoreSelectedBackupDataMissing")
                        .replace("{name}", source.name)
                );

            }

            if(item.exists === false){

                throw new Error(
                    I18n.t("restoreSelectedStorageMissing")
                        .replace("{name}", source.name)
                );

            }

            filteredLocalStorage[source.key] = {

                ...item,

                id: source.id,

                name: source.name

            };

        }

        /* =====================
        メディア選択
        ===================== */

        const selectedMedia = selected.has("media")
            ? (
                Array.isArray(inspectedBackupData.media)
                    ? inspectedBackupData.media
                    : []
            )
            : [];

        /* =====================
        選択したデータだけ返す
        ===================== */

        return {

            ...inspectedBackupData,

            mainData: filteredMain,

            localStorage: filteredLocalStorage,

            media: selectedMedia

        };

    }


    /* =====================================================
       取り込み結果表示・項目別一覧
    ===================================================== */

    function showImportSuccess(result){

        const safetyName =
            result.safetyBackup &&
            result.safetyBackup.fileName
                ? result.safetyBackup.fileName
                : I18n.t("restoreImportSafetySaved");

        const preview =
            window.lastBackupImportSelectionPreview;

        const main =
            preview && preview.mainData
                ? preview.mainData
                : {};

        const items = main.items || {};

        const familySchedule =
            main.familySchedule || {};

        function count(comparison, type){

            return comparison &&
                Array.isArray(comparison[type])
                    ? comparison[type].length
                    : 0;
        }

        function getCounts(comparison){

            return {
                add: count(comparison, "add"),
                same: count(comparison, "same"),
                conflict: count(comparison, "conflict"),
                invalid: count(comparison, "invalid")
            };
        }

        function addLine(lines, name, comparison){

            if(!comparison) return;

            const c = getCounts(comparison);
            const held = c.conflict + c.invalid;

            if(
                c.add === 0 &&
                c.same === 0 &&
                held === 0
            ){
                return;
            }

            lines.push(
                I18n.t("restoreImportItemCount")
                    .replace("{name}", name)
                    .replace("{add}", c.add)
                    .replace("{same}", c.same)
                    .replace("{held}", held)
            );
        }

        const mainAdded =
            result.mainData &&
            Number.isFinite(result.mainData.addedCandidates)
                ? result.mainData.addedCandidates
                : 0;

        const mediaAdded =
            result.media &&
            Number.isFinite(result.media.added)
                ? result.media.added
                : 0;

        const mediaSkipped =
            result.media &&
            Number.isFinite(result.media.skippedExisting)
                ? result.media.skippedExisting
                : 0;

        const localStorageAdded =
            result.localStorage &&
            Number.isFinite(result.localStorage.added)
                ? result.localStorage.added
                : 0;

        const localStorageReplaced =
            result.localStorage &&
            Number.isFinite(result.localStorage.replaced)
                ? result.localStorage.replaced
                : 0;

        const lines = [

            I18n.t("restoreImportResultTitle"),
            I18n.t("restoreImportResultComplete"),

            "",
            I18n.t("restoreImportSafetyTitle"),
            safetyName,

            "",
            I18n.t("restoreImportBreakdownTitle")
        ];

        addLine(lines, I18n.t("restoreImportOshiList"), main.oshiList);
        addLine(lines, I18n.t("restoreImportOshiDetails"), main.oshiDetails);
        addLine(lines, I18n.t("restoreImportOshiRecords"), main.oshiRecords);

        addLine(lines, I18n.t("restoreImportEvents"), items.events);
        addLine(lines, I18n.t("restoreImportCategories"), items.categories);
        addLine(lines, I18n.t("restoreImportDayMemories"), items.dayMemories);

        addLine(lines, I18n.t("restoreImportPlannerNotes"), items.plannerNotes);
        addLine(lines, I18n.t("restoreImportPlannerStickers"), items.plannerStickerPlacements);
        addLine(lines, I18n.t("restoreImportPlannerPhotos"), items.plannerPhotos);
        addLine(lines, I18n.t("restoreImportAnniversaries"), items.anniversaryDays);
        addLine(lines, I18n.t("restoreImportMemorialDays"), items.memorialDays);

        addLine(lines, I18n.t("restoreImportFavoriteEvents"), items.favoriteEvents);
        addLine(lines, I18n.t("restoreImportFavoritePhotos"), items.favoritePhotos);
        addLine(lines, I18n.t("restoreImportFavorites"), items.favorites);

        addLine(lines, I18n.t("restoreImportSettings"), items.settings);

        addLine(lines, I18n.t("restoreImportSportsCalendar"), items.sportsCalendar);
        addLine(lines, I18n.t("restoreImportHealthCalendar"), items.healthCalendar);

        addLine(lines, I18n.t("restoreImportMoney"), items.money);

        addLine(
            lines,
            I18n.t("restoreImportEventShareHistory"),
            items.eventShareHistory
        );

        addLine(
            lines,
            I18n.t("restoreImportEventShareImportHistory"),
            items.eventShareImportHistory
        );

        addLine(
            lines,
            I18n.t("restoreImportFamilyMembers"),
            familySchedule.members
        );

        addLine(
            lines,
            I18n.t("restoreImportFamilyEvents"),
            familySchedule.events
        );

        addLine(
            lines,
            I18n.t("restoreImportFamilyRules"),
            familySchedule.rules
        );

        addLine(
            lines,
            I18n.t("restoreImportFamilyExceptions"),
            familySchedule.exceptions
        );

        lines.push(
            "",
            I18n.t("restoreImportMainAddedTitle"),
            I18n.t("restoreImportCount").replace("{count}", mainAdded)
        );

        lines.push(
            "",
            I18n.t("restoreImportLocalStorageTitle"),
            I18n.t("restoreImportNewlyAdded").replace("{count}", localStorageAdded),
            I18n.t("restoreImportReplaced").replace("{count}", localStorageReplaced)
        );

        lines.push(
            "",
            I18n.t("restoreImportMediaTitle"),
            I18n.t("restoreImportMediaAdded").replace("{count}", mediaAdded),
            I18n.t("restoreImportMediaSkipped").replace("{count}", mediaSkipped)
        );

        lines.push(
            "",
            I18n.t("restoreImportVerificationTitle"),

            I18n.t("restoreImportMainVerification").replace(
                "{status}",
                result.mainData &&
                result.mainData.verified === true
                    ? I18n.t("restoreImportVerified")
                    : I18n.t("restoreImportUnverified")
            ),

            I18n.t("restoreImportMediaVerification").replace(
                "{status}",
                result.media &&
                result.media.verified === true
                    ? I18n.t("restoreImportVerified")
                    : I18n.t("restoreImportUnverified")
            ),

            "",

            I18n.t("restoreImportConflictReplaced"),
            I18n.t("restoreImportExistingProtected"),

            "",
            I18n.t("restoreImportSelectAgain")
        );

        showMessage(lines.join("\n"));
    }

    /* =================================================
    競合ごとの取り込み選択画面
    ================================================= */
    async function requestConflictChoices(preview){

        const conflicts = [];
        const seen = new Set();

        function getDisplayName(conflict, path){

            const backup = conflict.backup;
            const current = conflict.current;

            const data =
                backup && typeof backup === "object"
                    ? backup
                    : current && typeof current === "object"
                        ? current
                        : null;

            const section = path[0] || "";

            if(section === "oshiList"){

                const name =
                    data?.name ||
                    backup?.name ||
                    current?.name;

                return name
                    ? I18n.t("restoreConflictOshiPrefix")
                        .replace("{name}", name)
                    : I18n.t("restoreConflictOshi");

            }

            if(
                section === "familySchedule" &&
                path.includes("members")
            ){

                const name =
                    data?.name ||
                    backup?.name ||
                    current?.name;

                return name
                    ? I18n.t("restoreConflictFamilyMemberPrefix")
                        .replace("{name}", name)
                    : I18n.t("restoreConflictFamilyMember");

            }

            if(
                section === "familySchedule" &&
                path.includes("events")
            ){

                const name =
                    data?.title ||
                    data?.name ||
                    data?.summary;

                return name
                    ? I18n.t("restoreConflictFamilyEventPrefix")
                        .replace("{name}", name)
                    : I18n.t("restoreConflictFamilyEvent");

            }

            if(
                section === "familySchedule" &&
                path.includes("rules")
            ){
                return I18n.t("restoreConflictFamilyRules");
            }

            if(
                section === "familySchedule" &&
                path.includes("exceptions")
            ){
                return I18n.t("restoreConflictFamilyExceptions");
            }

            const labels = {
                oshiDetails: I18n.t("restoreConflictLabelOshiDetails"),
                oshiRecords: I18n.t("restoreConflictLabelOshiRecords"),
                events: I18n.t("restoreConflictLabelEvents"),
                categories: I18n.t("restoreConflictLabelCategories"),
                plannerNotes: I18n.t("restoreConflictLabelPlannerNotes"),
                plannerStickerPlacements: I18n.t("restoreConflictLabelPlannerStickers"),
                plannerPhotos: I18n.t("restoreConflictLabelPlannerPhotos"),
                anniversaryDays: I18n.t("restoreConflictLabelAnniversaries"),
                dayMemories: I18n.t("restoreConflictLabelDayMemories"),
                settings: I18n.t("restoreConflictLabelSettings"),
                favorites: I18n.t("restoreConflictLabelFavorites"),
                sportsCalendar: I18n.t("restoreConflictLabelSportsCalendar"),
                healthCalendar: I18n.t("restoreConflictLabelHealthCalendar"),
                money: I18n.t("restoreConflictLabelMoney")
            };

            return labels[section] ||
                section ||
                I18n.t("restoreConflictLabelOther");

        }

        function collect(node, currentPath = []){

            if(!node || typeof node !== "object"){
                return;
            }

            if(Array.isArray(node.conflict)){

                node.conflict.forEach(conflict => {

                    const path =
                        Array.isArray(conflict.path)
                            ? conflict.path.map(String)
                            : (
                                typeof conflict.path === "string" &&
                                conflict.path
                                    ? conflict.path.split(".")
                                    : currentPath
                            );

                    const identity =
                        typeof conflict.id === "string"
                            ? conflict.id
                            : null;

                    const key = JSON.stringify([
                        path,
                        identity
                    ]);

                    if(seen.has(key)) return;

                    seen.add(key);

                    conflicts.push({
                        key,
                        path,
                        identity,
                        label: getDisplayName(conflict, path),
                        backup: conflict.backup,
                        current: conflict.current
                    });

                });

            }

            Object.entries(node).forEach(([key, value]) => {

                if([
                    "conflict",
                    "add",
                    "same",
                    "invalid"
                ].includes(key)){
                    return;
                }

                if(value && typeof value === "object"){

                    collect(
                        value,
                        [...currentPath, key]
                    );

                }

            });

        }

        collect(preview.mainData);

        /* =================================================
        通常のlocalStorage競合も選択対象にする
        ================================================= */

        const localStorageConflicts =
            Array.isArray(preview.localStorage?.conflict)
                ? preview.localStorage.conflict
                : [];

        const registeredSources =
            window.BackupManager.getSources();

        for(const item of localStorageConflicts){

            if(
                !item ||
                typeof item.key !== "string" ||
                item.key === "oshi_app_children"
            ){
                continue;
            }

            const key = JSON.stringify([
                "localStorage",
                item.key
            ]);

            if(seen.has(key)){
                continue;
            }

            seen.add(key);

            const source = registeredSources.find(source =>
                source.storage === "localStorage" &&
                source.key === item.key
            );

            conflicts.push({

                key: key,

                path: ["localStorage"],

                identity: item.key,

                label: source
                    ? source.name
                    : item.key,

                backup: item.backup,

                current: item.current

            });

        }

        if(conflicts.length === 0){
            return {};
        }

        const result =
            document.getElementById(
                "restoreBackupInspectionResult"
            );

        if(!result){
            throw new Error(
                I18n.t("restoreConflictPanelMissing")
            );
        }

        const oldPanel =
            document.getElementById(
                "restoreBackupConflictSelection"
            );

        if(oldPanel){
            oldPanel.remove();
        }

        const panel = document.createElement("div");

        panel.id = "restoreBackupConflictSelection";

        panel.style.cssText = [
            "margin-top:16px",
            "padding:12px",
            "border:1px solid #999",
            "border-radius:8px"
        ].join(";");

        const heading = document.createElement("h3");

        heading.textContent =
            I18n.t("restoreConflictPanelTitle");

        panel.appendChild(heading);

        const description = document.createElement("p");

        description.textContent =
            I18n.t("restoreConflictPanelDescription");

        panel.appendChild(description);

        const choices = [];

        conflicts.forEach((conflict, index) => {

            const section = document.createElement("div");

            section.style.cssText =
                "padding:10px 0;border-top:1px solid #ccc";

            const title = document.createElement("p");

            title.textContent = conflict.label;
            title.style.fontWeight = "bold";

            section.appendChild(title);

            const groupName =
                "restoreConflictChoice_" + index;

            [
                {
                    value: "backup",
                    label: I18n.t("restoreConflictChooseBackup")
                },
                {
                    value: "pc",
                    label: I18n.t("restoreConflictKeepPc")
                }
            ].forEach(option => {

                const label = document.createElement("label");

                label.style.cssText =
                    "display:block;padding:6px 0";

                const radio = document.createElement("input");

                radio.type = "radio";
                radio.name = groupName;
                radio.value = option.value;

                radio.addEventListener("change", () => {

                    choices[index] = option.value;

                    confirmButton.disabled =
                        !conflicts.every((_, i) => !!choices[i]);

                });

                label.appendChild(radio);

                label.appendChild(
                    document.createTextNode(
                        " " + option.label
                    )
                );

                section.appendChild(label);

            });

            panel.appendChild(section);

        });

        const buttonArea = document.createElement("div");

        buttonArea.style.cssText =
            "display:flex;gap:8px;margin-top:12px";

        const confirmButton =
            document.createElement("button");

        confirmButton.type = "button";
        confirmButton.textContent =
            I18n.t("restoreConflictConfirm");
        confirmButton.disabled = true;

        const cancelButton =
            document.createElement("button");

        cancelButton.type = "button";
        cancelButton.textContent =
            I18n.t("restoreConflictCancel");

        buttonArea.appendChild(confirmButton);
        buttonArea.appendChild(cancelButton);

        panel.appendChild(buttonArea);

        const selectionPanel = document.getElementById(
            "restoreBackupSelection"
        );

        if(selectionPanel){
            selectionPanel.insertAdjacentElement(
                "afterend",
                panel
            );
        }else{
            result.insertAdjacentElement(
                "afterend",
                panel
            );
        }

        return await new Promise(resolve => {

            confirmButton.addEventListener("click", () => {

                const resultChoices = {};

                conflicts.forEach((conflict, index) => {

                    resultChoices[conflict.key] =
                        choices[index];

                });

                panel.remove();

                resolve(resultChoices);

            });

            cancelButton.addEventListener("click", () => {

                panel.remove();

                resolve(null);

            });

        });

    }


    /* =====================================================
    実際の取り込み
    ===================================================== */

    window.startRestoreBackup = async function(){

        if(isRestoring){
            return;
        }

        const selectedIds = getSelectedRestoreIds();

        if(selectedIds.length === 0){

            showMessage(
                I18n.t("restoreStartNoSelection"),
                true
            );

            updateRestoreSelectionState();

            return;
        }

        if(!selectedBackupFile || !inspectedBackupData){

            showMessage(
                I18n.t("restoreStartBackupMissing"),
                true
            );

            return;
        }

        if(
            !window.BackupImport ||
            typeof BackupImport.createImportPreview !== "function"
        ){

            showMessage(
                I18n.t("restoreStartPreparationUnavailable"),
                true
            );

            return;
        }

        if(
            !window.BackupImportExecute ||
            typeof BackupImportExecute.executeImport !== "function"
        ){

            showMessage(
                I18n.t("restoreStartExecutionUnavailable"),
                true
            );

            return;
        }

        if(
            !window.BackupManager ||
            typeof BackupManager.getSources !== "function"
        ){

            showMessage(
                I18n.t("restoreStartSourcesMissing"),
                true
            );

            return;
        }

        const restoreButton = document.getElementById(
            "startRestoreBackupButton"
        );

        let importCompleted = false;

        isRestoring = true;

        if(restoreButton){
            restoreButton.disabled = true;
        }

        try{

            /* =====================
            選択項目だけに絞る
            ===================== */

            showMessage(
                I18n.t("restoreStartFiltering")
            );

            const selectedBackupData =
                createSelectedBackupData(selectedIds);

            /* =====================
            選択後のデータで再比較
            ===================== */

            showMessage(
                I18n.t("restoreStartRecomparing")
            );

            const selectedPreview =
                await BackupImport.createImportPreview(
                    selectedBackupData
                );

            window.lastBackupImportPreview =
                selectedPreview;

            window.lastBackupImportSelectionPreview =
                selectedPreview;

            /* =====================
            実行直前の確認
            ===================== */

            if(
                !selectedPreview ||
                selectedPreview.mode !== "READ_ONLY"
            ){

                throw new Error(
                    I18n.t("restoreStartPreviewInvalid")
                );
            }

            /* =====================
            競合ごとの選択
            ===================== */

            const conflictChoices =
                await requestConflictChoices(selectedPreview);

            if(conflictChoices === null){

                showMessage(
                    I18n.t("restoreStartCancelled"),
                    false
                );

                return;
            }

            selectedPreview.conflictChoices =
                conflictChoices;

            /* =====================
            localStorage追加項目の検証
            ===================== */

            const localStorageAdd =
                selectedPreview.localStorage &&
                Array.isArray(selectedPreview.localStorage.add)
                    ? selectedPreview.localStorage.add
                    : [];

            const registeredSources =
                BackupManager.getSources();

            const allowedLocalStorageKeys = new Set(
                registeredSources
                    .filter(source =>
                        source &&
                        source.storage === "localStorage" &&
                        source.id !== "main"
                    )
                    .map(source => source.key)
            );

            const seenLocalStorageKeys = new Set();

            for(const item of localStorageAdd){

                if(
                    !item ||
                    typeof item !== "object" ||
                    typeof item.key !== "string" ||
                    !allowedLocalStorageKeys.has(item.key)
                ){

                    throw new Error(
                        I18n.t("restoreStartLocalStorageInvalid")
                    );
                }

                if(seenLocalStorageKeys.has(item.key)){

                    throw new Error(
                        I18n.t(
                            "restoreStartLocalStorageDuplicate",
                            { key: item.key }
                        )
                    );
                }

                seenLocalStorageKeys.add(item.key);

                if(
                    !Object.prototype.hasOwnProperty.call(
                        item,
                        "value"
                    )
                ){

                    throw new Error(
                        I18n.t(
                            "restoreStartLocalStorageValueMissing",
                            { key: item.key }
                        )
                    );
                }
            }

            /* =====================
            選択内容との照合
            ===================== */

            const selectedSourceKeys = new Set();

            registeredSources.forEach(source => {

                if(
                    source &&
                    source.storage === "localStorage" &&
                    source.id !== "main" &&
                    selectedIds.includes(source.id)
                ){

                    selectedSourceKeys.add(source.key);
                }
            });

            const unexpectedLocalStorage =
                localStorageAdd.filter(item =>
                    !selectedSourceKeys.has(item.key)
                );

            if(unexpectedLocalStorage.length > 0){

                throw new Error(
                    I18n.t("restoreStartUnexpectedLocalStorage")
                );
            }

            /* =====================
            保護バックアップと取り込み
            ===================== */

            showMessage(
                I18n.t("restoreStartSafetyBackup")
            );

            const importResult =
                await BackupImportExecute.executeImport(
                    selectedPreview
                );

            if(
                !importResult ||
                importResult.success !== true
            ){

                throw new Error(
                    importResult && importResult.message
                        ? importResult.message
                        : I18n.t("restoreStartImportFailed")
                );
            }

            /* =====================
            成功
            ===================== */

            importCompleted = true;

            showImportSuccess(importResult);

            /* =====================
            完了後は再実行を防止
            ===================== */

            const panel = document.getElementById(
                "restoreBackupSelection"
            );

            if(panel){

                panel.querySelectorAll(
                    'input[type="checkbox"]'
                ).forEach(input => {

                    input.disabled = true;

                });
            }

            if(restoreButton){
                restoreButton.disabled = true;
            }

            /* =====================
            アプリ全体を再読み込み
            ===================== */

            showMessage(
                I18n.t("restoreStartReloading"),
                false
            );

            setTimeout(() => {

                window.location.reload();

            }, 1500);

        }catch(error){

            console.error(
                I18n.t("restoreStartLogError"),
                error
            );

            if(error && error.name === "AbortError"){

                showMessage(
                    I18n.t("restoreStartSaveCancelled"),
                    false
                );

            }else{

                showMessage(
                    I18n.t(
                        "restoreStartError",
                        {
                            message: error.message
                        }
                    ),
                    true
                );
            }

        }finally{

            isRestoring = false;

            if(restoreButton){

                if(importCompleted){

                    restoreButton.disabled = true;

                }else{

                    updateRestoreSelectionState();

                }
            }
        }

    };

    /* =====================================================
    UI初期化
    ===================================================== */

    window.initRestoreBackupUI = function(){

        const input = document.getElementById(
            "restoreBackupFile"
        );

        if(!input){

            console.error(
                I18n.t("restoreInitFileInputMissing")
            );

            return false;

        }

        if(input.dataset.restoreHandlerReady !== "true"){

            input.addEventListener(
                "change",
                handleBackupFileChange
            );

            input.dataset.restoreHandlerReady = "true";

        }

        selectedBackupFile = null;
        inspectedBackupData = null;
        isRestoring = false;

        window.lastBackupImportPreview = null;
        window.lastBackupImportSelectionPreview = null;

        input.value = "";

        removeRestoreSelection();

        const button = document.getElementById(
            "startRestoreBackupButton"
        );

        if(button){
            button.disabled = true;
        }

        const inspection = document.getElementById(
            "restoreBackupInspection"
        );

        if(inspection){
            inspection.style.display = "none";
        }

        showMessage("");

        return true;

    };


})();