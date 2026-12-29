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
                label: "保留",
                canSelect: false,
                detail: "比較結果を取得できません"
            };
        }

        const add = Array.isArray(comparison.add)
            ? comparison.add.length
            : 0;

        const same = Array.isArray(comparison.same)
            ? comparison.same.length
            : 0;

        const conflict = Array.isArray(comparison.conflict)
            ? comparison.conflict.length
            : 0;

        const invalid = Array.isArray(comparison.invalid)
            ? comparison.invalid.length
            : 0;

        const held = extraHold + conflict + invalid;

        if(add > 0){

            if(same > 0 || held > 0){

                return {
                    label: "一部",
                    canSelect: true,
                    detail:
                        "追加可能：" + add + "件 / " +
                        "既存：" + same + "件 / " +
                        "保留：" + held + "件"
                };

            }

            return {
                label: "未取込",
                canSelect: true,
                detail: "新規追加可能：" + add + "件"
            };

        }

        if(held > 0){

            return {
                label: "保留",
                canSelect: false,
                detail: "競合・不正・確認が必要：" + held + "件"
            };

        }

        if(same > 0){

            return {
                label: "取込済",
                canSelect: false,
                detail: "同じ内容のデータがすべて存在します"
            };

        }

        return {
            label: "保留",
            canSelect: false,
            detail: "比較できるデータがありません"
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
                label: "保留",
                canSelect: false,
                detail: "メディアの比較結果がありません"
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
            invalid: []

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

        statusText.textContent = status
            ? "【" + status.label + "】"
            : "【保留】";

        const detail = document.createElement("span");

        detail.style.fontSize = "0.8em";
        detail.style.opacity = "0.7";

        detail.textContent = status
            ? status.detail
            : "比較結果を確認できません";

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
                "選択中：" + selected.length + "項目";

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
            "取り込み項目選択画面の表示場所が見つかりません。"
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
            "バックアップ項目一覧を取得できません。"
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
            name: "子ども・成長記録"
        },
        {
            id: "childrenSelected",
            key: "oshi_app_children_selected",
            name: "選択中の子ども"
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

    heading.textContent = "📋 取り込む項目を選択";
    heading.style.marginTop = "0";

    panel.appendChild(heading);

    const description = document.createElement("p");

    description.textContent =
        "ZIPに含まれている項目のうち、取り込みたいものを選択してください。";

    panel.appendChild(description);

    const note = document.createElement("p");

    note.textContent =
        "取込済の項目と保留項目は選択できません。一部の場合は追加可能なデータだけを取り込みます。";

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
            item.category || "その他";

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
                "■ 子どもカレンダー";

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
                    sourceItem.value.length + "人分";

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
                    "新規追加：" + addedCount + "人";

            }

            if(heldCount > 0){

                detail +=
                    (detail ? " / " : "") +
                    "保留：" + heldCount + "件";

            }

        }else{

            detail = "選択状態";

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
            "■ その他の保存データ";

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
            name: "家族メンバー"
        },
        {
            id: "events",
            name: "家族予定"
        },
        {
            id: "rules",
            name: "繰り返しルール"
        },
        {
            id: "exceptions",
            name: "例外設定"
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

                categoryTitle.textContent = "■ 家族予定";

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
                familySource[section.id].length + "件",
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
                    reason: "安全でない項目名です"
                });

            }else if(item.status === "add"){

                itemComparison.add.push(item.backup);

            }else if(item.status === "same"){

                itemComparison.same.push(item.backup);

            }else if(item.status === "conflict"){

                itemComparison.conflict.push(item.backup);

            }else{

                itemComparison.invalid.push({
                    reason: "項目の比較結果が不正です"
                });

            }

            if(familySectionCount === 0){

                const categoryTitle =
                    document.createElement("p");

                categoryTitle.textContent = "■ 家族予定";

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
                "追加項目：" + key,
                "1項目",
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

        categoryTitle.textContent = "■ 写真・動画";

        categoryTitle.style.fontWeight = "bold";
        categoryTitle.style.margin = "14px 0 4px";

        checkboxArea.appendChild(categoryTitle);

        const mediaStatus =
            getMediaImportStatus(comparison);

        addRestoreCheckbox(
            checkboxArea,
            "media",
            mediaSource.name || "写真・動画の実ファイル",
            media.length + "件",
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
            "このZIPには、現在の取り込み計画が対応している項目がありません。";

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
        "取込済：同じ内容が存在 / " +
        "未取込：新規追加可能 / " +
        "一部：追加可能分あり / " +
        "保留：競合などで取り込み不可";

    panel.appendChild(statusHelp);

    /* =====================
       選択数表示
    ===================== */

    const count = document.createElement("p");

    count.id = "restoreBackupSelectionCount";
    count.textContent = "選択中：0項目";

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
                "メディアファイルを読み取れません。"
            );
        }

        if(!window.crypto?.subtle){
            throw new Error(
                "ファイル内容の比較機能が利用できません。"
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
                "現在のPCデータ確認機能がありません。"
            );

        }

        showMessage("現在のPCデータを読み取っています…");

        const currentResult =
            await BackupSafety.inspectCurrentData();

        if(!currentResult || !currentResult.snapshot){
            throw new Error(
                "PCデータを正常に取得できませんでした。"
            );
        }

        const snapshot = currentResult.snapshot;

        const backupMain = backupData.mainData || {};
        const currentMain = snapshot.mainData || {};

        showMessage("メインデータを比較しています…");

        const main = compareMainData(
            backupMain,
            currentMain
        );

        const oshiList = compareOshiListDetail(
            backupMain,
            currentMain
        );

        showMessage("推し詳細情報を比較しています…");

        const oshiDetails = compareOshiDetails(
            backupMain.oshiDetails,
            currentMain.oshiDetails
        );

        const detailsLinks = checkDetailsLinks(
            oshiDetails,
            oshiList
        );

        showMessage("推し記録を比較しています…");

        const oshiRecords = compareOshiRecords(
            backupMain.oshiRecords,
            currentMain.oshiRecords
        );

        const recordsLinks = checkRecordsLinks(
            oshiRecords,
            oshiList
        );

        showMessage("その他の保存データを比較しています…");

        const storage = compareLocalStorage(
            backupData.localStorage,
            snapshot.localStorage
        );

        showMessage("写真・動画の内容を比較しています…");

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
                    : "なし"
            );

    }


    function formatOshiList(label, items){

        const values = (items || []).map(item => {

            return (
                (item.name || "名前なし") +
                "（ID：" +
                (item.id || "IDなし") +
                "）"
            );

        });

        return label + "：" +
            (values.length ? values.join("、") : "なし");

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
                nameMap.get(item.oshiId) || "名前不明";

            return (
                name +
                "（" + item.oshiId + "）：" +
                item.count + "件"
            );

        });

        return label + "：" +
            (values.length ? values.join("、") : "なし");

    }


    function formatRecordList(label, items){

        const values = (items || []).map(item => {

            return (
                "記録ID：" +
                (item.recordId || "不明") +
                " / 推しID：" +
                (item.oshiId || "未設定")
            );

        });

        return label + "：" +
            (values.length ? values.join("、") : "なし");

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
                "検査結果の表示欄が見つかりません。"
            );
        }

        const lines = [

            "【スマホZIP検査結果】",
            "検査成功",
            "ファイル名：" + report.filename,
            "作成日時：" + report.createdAt,

            "メインデータ：" +
                report.mainDataItems.length + "項目",

            "その他の保存データ：" +
                report.localStorageItems.length + "項目",

            "写真・動画：" +
                report.mediaCount + "件",

            "メディア容量：" +
                (report.mediaSize / 1024 / 1024).toFixed(2) +
                " MB",

            "ZIP内ファイル：" +
                report.zipEntryCount + "件",

            "CRC検証：" +
                report.checkedCRCCount + "件",

            "",
            "====================",
            "【PCとの比較結果】",
            "※まだデータの変更はありません。",

            "",
            "■ メインデータ",

            "スマホ：" + comparison.main.backupCount + "項目",
            "PC：" + comparison.main.currentCount + "項目",
            "一致：" + comparison.main.identical.length + "項目",
            "内容相違：" + comparison.main.different.length + "項目",
            "スマホのみ：" + comparison.main.backupOnly.length + "項目",
            "PCのみ：" + comparison.main.currentOnly.length + "項目",

            formatList(
                "内容が異なる項目",
                comparison.main.different
            ),

            "",
            "====================",
            "⭐【推し一覧の比較】",

            "スマホ登録件数：" +
                comparison.oshiList.backupCount + "件",

            "PC登録件数：" +
                comparison.oshiList.currentCount + "件",

            "共通ID・同じ名前：" +
                comparison.oshiList.identical.length + "件",

            "スマホのみ：" +
                comparison.oshiList.backupOnly.length + "件",

            "PCのみ：" +
                comparison.oshiList.currentOnly.length + "件",

            "同じID・名前相違：" +
                comparison.oshiList.nameDifferent.length + "件",

            formatOshiList(
                "スマホ側",
                comparison.oshiList.backupItems
            ),

            formatOshiList(
                "PC側",
                comparison.oshiList.currentItems
            ),

            formatOshiList(
                "スマホのみ",
                comparison.oshiList.backupOnly
            ),

            formatOshiList(
                "PCのみ",
                comparison.oshiList.currentOnly
            ),

            formatList(
                "スマホ側の重複ID",
                comparison.oshiList.duplicateBackupIds.map(x => x.id)
            ),

            formatList(
                "PC側の重複ID",
                comparison.oshiList.duplicateCurrentIds.map(x => x.id)
            ),

            "",
            "====================",
            "📘【推し詳細情報の比較】",

            "スマホ側：" +
                comparison.oshiDetails.backupCount + "件",

            "PC側：" +
                comparison.oshiDetails.currentCount + "件",

            "内容一致：" +
                comparison.oshiDetails.identical.length + "件",

            "同じ推しID・内容相違：" +
                comparison.oshiDetails.different.length + "件",

            "スマホのみ：" +
                comparison.oshiDetails.backupOnly.length + "件",

            "PCのみ：" +
                comparison.oshiDetails.currentOnly.length + "件",

            formatList(
                "スマホ側の推しID",
                comparison.oshiDetails.backupIds
            ),

            formatList(
                "PC側の推しID",
                comparison.oshiDetails.currentIds
            ),

            formatList(
                "スマホ側の孤立した推しID",
                comparison.detailsLinks.backupOrphans
            ),

            formatList(
                "PC側の孤立した推しID",
                comparison.detailsLinks.currentOrphans
            ),

            "",
            "====================",
            "📝【推し記録の比較】",

            "スマホ側：" +
                comparison.oshiRecords.backupCount + "件",

            "PC側：" +
                comparison.oshiRecords.currentCount + "件",

            "内容一致：" +
                comparison.oshiRecords.identical.length + "件",

            "同じ記録ID・内容相違：" +
                comparison.oshiRecords.different.length + "件",

            "スマホのみ：" +
                comparison.oshiRecords.backupOnly.length + "件",

            "PCのみ：" +
                comparison.oshiRecords.currentOnly.length + "件",

            formatRecordList(
                "スマホのみの記録",
                comparison.oshiRecords.backupOnly
            ),

            formatRecordList(
                "PCのみの記録",
                comparison.oshiRecords.currentOnly
            ),

            formatOwnerCounts(
                "スマホ側・推しごとの記録件数",
                comparison.oshiRecords.backupByOshi,
                comparison.oshiList.backupItems
            ),

            formatOwnerCounts(
                "PC側・推しごとの記録件数",
                comparison.oshiRecords.currentByOshi,
                comparison.oshiList.currentItems
            ),

            "スマホ側・ID未設定記録：" +
                comparison.oshiRecords.noIdBackup.length + "件",

            "PC側・ID未設定記録：" +
                comparison.oshiRecords.noIdCurrent.length + "件",

            formatList(
                "スマホ側の重複記録ID",
                comparison.oshiRecords.duplicateBackupIds
            ),

            formatList(
                "PC側の重複記録ID",
                comparison.oshiRecords.duplicateCurrentIds
            ),

            formatList(
                "スマホ側の孤立した推しID",
                comparison.recordsLinks.backupOrphans
            ),

            formatList(
                "PC側の孤立した推しID",
                comparison.recordsLinks.currentOrphans
            ),

            "",
            "====================",
            "■ その他の保存データ",

            "スマホ：" +
                comparison.storage.backupCount + "キー",

            "PC：" +
                comparison.storage.currentCount + "キー",

            "一致：" +
                comparison.storage.identical.length + "キー",

            "内容相違：" +
                comparison.storage.different.length + "キー",

            "スマホのみ：" +
                comparison.storage.backupOnly.length + "キー",

            "PCのみ：" +
                comparison.storage.currentOnly.length + "キー",

            formatList(
                "内容が異なるキー",
                comparison.storage.different
            ),

            "",
            "====================",
            "■ 写真・動画",

            "スマホ：" +
                comparison.media.backupCount + "件",

            "PC：" +
                comparison.media.currentCount + "件",

            "同一ID・同一内容：" +
                comparison.media.identical.length + "件",

            "同一ID・内容相違：" +
                comparison.media.different.length + "件",

            "スマホのみ：" +
                comparison.media.backupOnly.length + "件",

            "PCのみ：" +
                comparison.media.currentOnly.length + "件",

            formatList(
                "内容が異なるメディアID",
                comparison.media.different
            ),

            "",
            "====================",
            "比較完了。",
            "この処理では保存・追加・上書き・削除はしていません。"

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

            /* =====================
               ZIP検査
            ===================== */

            showMessage("ZIPファイルを検査しています…");

            if(
                !window.BackupManager ||
                typeof BackupManager.inspectBackupFile !== "function"
            ){
                throw new Error(
                    "バックアップ検査機能が読み込まれていません。"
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
                    "ZIPファイルの検査に失敗しました。"
                );
            }

            inspectedBackupData = inspected.backupData;

            console.log(
                "バックアップZIP検査成功:",
                inspected.report
            );


            /* =====================
               PC側データの読み取り
            ===================== */

            let currentMainData = {};

            try{

                currentMainData = JSON.parse(
                    localStorage.getItem("oshi_app_data") || "{}"
                );

            }catch(error){

                throw new Error(
                    "PC側メインデータを読み取れません。"
                );

            }


            /* =====================
               実データを一時公開
               読み取り専用
            ===================== */

            window.lastBackupMainDataRaw =
                inspectedBackupData.mainData;

            window.lastCurrentMainDataRaw =
                currentMainData;

            console.log(
                "📦 ZIP全体の構造:",
                inspectedBackupData
            );

            console.log(
                "📱 ZIP側メインデータの実体:",
                window.lastBackupMainDataRaw
            );

            console.log(
                "📱 ZIP側メインデータのキー:",
                Object.keys(
                    window.lastBackupMainDataRaw || {}
                )
            );

            console.log(
                "💻 PC側メインデータのキー:",
                Object.keys(
                    window.lastCurrentMainDataRaw || {}
                )
            );


            /* =====================
               従来の詳細比較
            ===================== */

            showMessage("PCデータと比較しています…");

            const comparison = await compareBackupData(
                inspectedBackupData
            );

            showInspectionResult(
                inspected.report,
                comparison
            );


            /* =====================
               推し記録の確認
            ===================== */

            console.log(
                "📱 スマホ側oshiRecords実データ:",
                inspectedBackupData.mainData?.oshiRecords
            );

            console.log(
                "💻 PC側oshiRecords実データ:",
                currentMainData.oshiRecords
            );


            /* =====================
               安全な取り込み予定
               読み取り専用
            ===================== */

            showMessage(
                "安全な取り込み予定を確認しています…"
            );

            if(
                !window.BackupImport ||
                typeof BackupImport.createImportPreview !== "function"
            ){
                throw new Error(
                    "安全な取り込み準備機能が読み込まれていません。"
                );
            }

            const importPreview =
                await BackupImport.createImportPreview(
                    inspectedBackupData
                );

            window.lastBackupImportPreview = importPreview;

            console.log(
                "🔐 安全な取り込み予定（読み取り専用）:",
                importPreview
            );

            console.log(
                "🔐 取り込み予定の件数:",
                importPreview.summary
            );

            console.log(
                "📝 推し記録の詳細比較結果:",
                comparison.oshiRecords
            );

            console.log(
                "🔐 新方式の推し記録比較結果:",
                importPreview.mainData.oshiRecords
            );

            console.log(
                "PC・スマホデータ比較結果:",
                comparison
            );


            /* =====================
               取り込み項目選択画面
            ===================== */

            showMessage(
                "ZIP内の取り込み可能な項目を確認しています…"
            );

            renderRestoreSelectionList(
                inspectedBackupData,
                comparison,
                importPreview
            );


            /* =====================
               完了
            ===================== */

            showMessage(
                "ZIP検査・PCデータ比較が完了しました。\n" +
                "取り込みたい項目を選択してください。"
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
                "検査・比較エラー：" + error.message,
                true
            );

            console.error(
                "バックアップ検査・比較エラー:",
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
                "復元用ファイル選択欄が見つかりません。",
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
                "保存した保護バックアップが正常ではありません。"
            );
        }

        if(savedFile.size !== originalFile.size){
            throw new Error(
                "保存前後のZIP容量が一致しません。"
            );
        }

        if(!sameStringItems(
            originalReport.mainDataItems,
            savedReport.mainDataItems
        )){
            throw new Error(
                "メインデータの検証に失敗しました。"
            );
        }

        if(!sameStringItems(
            originalReport.localStorageItems,
            savedReport.localStorageItems
        )){
            throw new Error(
                "保存データの検証に失敗しました。"
            );
        }

        if(
            originalReport.mediaCount !== savedReport.mediaCount ||
            originalReport.mediaSize !== savedReport.mediaSize ||
            originalReport.zipEntryCount !== savedReport.zipEntryCount ||
            originalReport.checkedCRCCount !== savedReport.checkedCRCCount
        ){
            throw new Error(
                "保護バックアップの内容が一致しません。"
            );
        }

        if(
            !originalSnapshot ||
            !savedBackupData ||
            !window.BackupSafety ||
            typeof BackupSafety.verifyBackupContent !== "function"
        ){
            throw new Error(
                "元データと保存後データの照合機能がありません。"
            );
        }

        const contentVerified =
            await BackupSafety.verifyBackupContent(
                originalSnapshot,
                savedBackupData
            );

        if(contentVerified !== true){
            throw new Error(
                "保存先から読み戻したデータが元データと一致しません。"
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
                "保護バックアップの作成または元データ取得に失敗しました。"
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
            "推し活手帳_復元前保護バックアップ_" +
            date + "_" + time + ".zip"
        );

    }


    /* =====================================================
       選択項目だけの取り込みデータを作成
    ===================================================== */




function createSelectedBackupData(selectedIds){

    if(!inspectedBackupData){

        throw new Error(
            "検査済みのZIPデータがありません。"
        );

    }

    if(!Array.isArray(selectedIds)){

        throw new Error(
            "復元項目の選択情報が正しくありません。"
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

    /*
       全体選択が優先。
       個別選択処理で上書きしない。
    */

    if(!selected.has("main:familySchedule")){

        const selectedFamilySections =
            familySections.filter(section =>
                selected.has("familySchedule:" + section)
            );

        /* -----------------------------------------------
           未知の家族予定項目の選択を取得
        ----------------------------------------------- */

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
                    "ZIP内の家族予定データを取得できません。"
                );

            }

            const filteredFamily = {};


            /* -----------------------------------------------
               既存の家族予定4項目
            ----------------------------------------------- */

            selectedFamilySections.forEach(section => {

                if(!Object.prototype.hasOwnProperty.call(
                    sourceFamily,
                    section
                )){

                    throw new Error(
                        "ZIP内に家族予定の「" +
                        section +
                        "」データがありません。"
                    );

                }

                if(!Array.isArray(sourceFamily[section])){

                    throw new Error(
                        "家族予定の「" + section +
                        "」データが正しい配列ではありません。"
                    );

                }

                filteredFamily[section] =
                    sourceFamily[section];

            });


            /* -----------------------------------------------
               未知の家族予定項目
               元のデータ形式を維持して選択分だけ追加
            ----------------------------------------------- */

            selectedUnknownKeys.forEach(key => {

                if(
                    typeof key !== "string" ||
                    key.length === 0 ||
                    key === "__proto__" ||
                    key === "prototype" ||
                    key === "constructor"
                ){

                    throw new Error(
                        "家族予定の未知の項目名が不正です。"
                    );

                }

                if(!Object.prototype.hasOwnProperty.call(
                    sourceFamily,
                    key
                )){

                    throw new Error(
                        "ZIP内に家族予定の未知の項目「" +
                        key +
                        "」がありません。"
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
                "ZIP内のバックアップデータが見つかりません: " +
                source.name
            );

        }

        if(item.exists === false){

            throw new Error(
                "ZIP内に保存データが存在しません: " +
                source.name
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
       取り込み結果表示
    ===================================================== */


    /* =====================================================
       取り込み結果表示・項目別一覧
    ===================================================== */




function showImportSuccess(result){

    const safetyName =
        result.safetyBackup &&
        result.safetyBackup.fileName
            ? result.safetyBackup.fileName
            : "保存済み";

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
            name +
            "：追加対象 " + c.add + "件 / " +
            "既存 " + c.same + "件 / " +
            "保留 " + held + "件"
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

        "【取り込み結果】",
        "取り込みと保存後の確認が完了しました。",

        "",
        "■ 保護バックアップ",
        safetyName,

        "",
        "■ メインデータの項目別内訳"
    ];

    addLine(lines, "推し一覧", main.oshiList);
    addLine(lines, "推し詳細", main.oshiDetails);
    addLine(lines, "推し記録", main.oshiRecords);

    addLine(lines, "予定", items.events);
    addLine(lines, "カテゴリー", items.categories);
    addLine(lines, "思い出", items.dayMemories);

    addLine(lines, "手帳メモ", items.plannerNotes);
    addLine(lines, "手帳ステッカー", items.plannerStickerPlacements);
    addLine(lines, "1日手帳の写真配置", items.plannerPhotos);
    addLine(lines, "記念日", items.anniversaryDays);
    addLine(lines, "思い出記念日", items.memorialDays);

    addLine(lines, "お気に入り予定", items.favoriteEvents);
    addLine(lines, "お気に入り写真", items.favoritePhotos);
    addLine(lines, "お気に入り", items.favorites);

    addLine(lines, "設定", items.settings);

    addLine(lines, "スポーツカレンダー", items.sportsCalendar);
    addLine(lines, "健康カレンダー", items.healthCalendar);

    addLine(lines, "家計・推し活費", items.money);

    /* =====================
       予定共有履歴
    ===================== */

    addLine(
        lines,
        "予定共有履歴",
        items.eventShareHistory
    );

    addLine(
        lines,
        "共有予定の受信履歴",
        items.eventShareImportHistory
    );

    /* =====================
       家族予定4項目の結果
    ===================== */

    addLine(
        lines,
        "家族メンバー",
        familySchedule.members
    );

    addLine(
        lines,
        "家族予定",
        familySchedule.events
    );

    addLine(
        lines,
        "繰り返しルール",
        familySchedule.rules
    );

    addLine(
        lines,
        "例外設定",
        familySchedule.exceptions
    );

    lines.push(
        "",
        "■ メインデータの追加候補合計",
        mainAdded + "件"
    );


    lines.push(
    "",
    "■ 独立保存データ（localStorage）",
    "新規追加：" + localStorageAdded + "件",
    "置き換え：" + localStorageReplaced + "件"
);



    lines.push(
        "",
        "■ 写真・動画",
        "実際に追加：" + mediaAdded + "件",
        "既存IDのためスキップ：" + mediaSkipped + "件"
    );

    lines.push(
        "",
        "■ 保存後の確認",

        "メインデータ：" +
            (
                result.mainData &&
                result.mainData.verified === true
                    ? "確認済み"
                    : "未確認"
            ),

        "写真・動画：" +
            (
                result.media &&
                result.media.verified === true
                    ? "確認済み"
                    : "未確認"
            ),

        "",


"選択した競合項目のみ、バックアップ側のデータに置き換えました。",
"それ以外の既存データは保護されています。",

        "",
        "別の項目を取り込む場合は、同じZIPをもう一度選択してください。"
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
                ? "推し：" + name
                : "推し情報";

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
                ? "家族メンバー：" + name
                : "家族メンバー";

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
                ? "家族予定：" + name
                : "家族予定";

        }

        if(
            section === "familySchedule" &&
            path.includes("rules")
        ){
            return "家族予定の繰り返し設定";
        }

        if(
            section === "familySchedule" &&
            path.includes("exceptions")
        ){
            return "家族予定の例外設定";
        }

        const labels = {
            oshiDetails: "推し詳細",
            oshiRecords: "推し記録",
            events: "カレンダー予定",
            categories: "カテゴリー",
            plannerNotes: "1日手帳メモ",
            plannerStickerPlacements: "1日手帳スタンプ",
            plannerPhotos: "1日手帳の写真配置",
            anniversaryDays: "記念日",
            dayMemories: "思い出",
            settings: "設定",
            favorites: "お気に入り",
            sportsCalendar: "スポーツカレンダー",
            healthCalendar: "健康カレンダー",
            money: "お金の記録"
        };

        return labels[section] || section || "その他のデータ";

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
            "競合選択画面を表示する場所が見つかりません。"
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
        "内容が異なるデータの選択";

    panel.appendChild(heading);

    const description = document.createElement("p");

    description.textContent =
        "それぞれの項目について、取り込む側を選択してください。";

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
                label: "スマホ側を採用"
            },
            {
                value: "pc",
                label: "PC側を残す"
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
    confirmButton.textContent = "この選択で続ける";
    confirmButton.disabled = true;

    const cancelButton =
        document.createElement("button");

    cancelButton.type = "button";
    cancelButton.textContent = "キャンセル";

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


    console.log("【復元選択ID診断】", {
    selectedIds,
    plannerPhotosSelected:
        selectedIds.includes("main:plannerPhotos"),
    mediaSelected:
        selectedIds.includes("media"),
    backupPlannerPhotos:
        inspectedBackupData?.mainData?.plannerPhotos?.length,
    backupMedia:
        inspectedBackupData?.media?.length
});





    if(selectedIds.length === 0){

        showMessage(
            "取り込む項目を1つ以上選択してください。",
            true
        );

        updateRestoreSelectionState();

        return;
    }

    if(!selectedBackupFile || !inspectedBackupData){

        showMessage(
            "先にバックアップZIPを選択してください。",
            true
        );

        return;
    }

    if(
        !window.BackupImport ||
        typeof BackupImport.createImportPreview !== "function"
    ){

        showMessage(
            "安全な取り込み準備機能がありません。",
            true
        );

        return;
    }

    if(
        !window.BackupImportExecute ||
        typeof BackupImportExecute.executeImport !== "function"
    ){

        showMessage(
            "取り込み実行機能が読み込まれていません。",
            true
        );

        return;
    }

    if(
        !window.BackupManager ||
        typeof BackupManager.getSources !== "function"
    ){

        showMessage(
            "バックアップ項目の登録情報がありません。",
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
            "選択した項目だけを取り込み対象にしています…"
        );

        const selectedBackupData =
            createSelectedBackupData(selectedIds);

        console.log(
            "📦 選択された取り込み項目:",
            selectedIds
        );

        console.log(
            "📦 選択後の取り込みデータ:",
            selectedBackupData
        );

        /* =====================
           選択後のデータで再比較
        ===================== */

        showMessage(
            "選択した項目を現在のPCデータと再比較しています…"
        );

        const selectedPreview =
            await BackupImport.createImportPreview(
                selectedBackupData
            );

        window.lastBackupImportPreview =
            selectedPreview;

        window.lastBackupImportSelectionPreview =
            selectedPreview;


            console.log("【写真復元・比較結果の確認】", {
    plannerPhotosComparison:
        selectedPreview.mainData?.items?.plannerPhotos,

    plannerPhotosAdd:
        selectedPreview.mainData?.items?.plannerPhotos?.add?.length,

    mediaAddCount:
        selectedPreview.media?.add?.length,

    mediaAddIds:
        selectedPreview.media?.add?.map(item => item.id),

    plannerPhotosBackup:
        selectedPreview.mainData?.items?.plannerPhotos?.add
});

        console.log(
            "🔐 選択項目だけの取り込み予定:",
            selectedPreview
        );

        /* =====================
           実行直前の確認
        ===================== */

        if(
            !selectedPreview ||
            selectedPreview.mode !== "READ_ONLY"
        ){

            throw new Error(
                "選択項目の比較結果が正しくありません。"
            );
        }

        /* =====================
           競合ごとの選択
        ===================== */

        const conflictChoices =
            await requestConflictChoices(selectedPreview);

        if(conflictChoices === null){

            showMessage(
                "取り込みをキャンセルしました。",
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
                    "未登録または不正な個別保存データが含まれています。安全のため中止しました。"
                );
            }

            if(seenLocalStorageKeys.has(item.key)){

                throw new Error(
                    "同じ個別保存データが重複しています: " +
                    item.key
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
                    "個別保存データの内容がありません: " +
                    item.key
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
                "選択していない個別保存データが取り込み対象に含まれています。安全のため中止しました。"
            );
        }

        /* =====================
           保護バックアップと取り込み
        ===================== */

        showMessage(
            "PC全体の保護バックアップを作成しています…\n" +
            "保存先を選択してください。"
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
                    : "取り込み処理が正常に完了しませんでした。"
            );
        }

        /* =====================
           成功
        ===================== */

        console.log(
            "✅ 取り込み完了:",
            importResult
        );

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
            "取り込みが完了しました。アプリを更新しています…",
            false
        );

        setTimeout(() => {

            window.location.reload();

        }, 1500);

    }catch(error){

        console.error(
            "バックアップ取り込みエラー:",
            error
        );

        if(error && error.name === "AbortError"){

            showMessage(
                "バックアップの保存をキャンセルしました。取り込みは実行されていません。",
                false
            );

        }else{

            showMessage(
                "取り込み処理でエラーが発生しました。\n" +
                error.message +
                "\n\n安全確認が必要なため、同じZIPでの再実行は一旦行わず、現在のPCデータを確認してください。",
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
                "復元用ファイル選択欄が見つかりません。"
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

        console.log(
            "バックアップ復元UI初期化成功"
        );

        return true;

    };

})();