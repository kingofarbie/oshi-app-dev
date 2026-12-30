
/* =====================================================
   💾 保存容量・データ管理
   storage-capacity.js

   ・ブラウザ全体の保存容量を取得
   ・localStorage の使用量と内訳を取得
   ・oshi_app_data の項目別容量を推定
   ・IndexedDB の保存データを調査
   ・容量不足の警告を表示

   ※ 保存データの追加・変更・削除は行わない
===================================================== */


/* =====================================================
   1. 共通
===================================================== */

function formatStorageSize(bytes){

    if(
        bytes === null ||
        bytes === undefined ||
        !Number.isFinite(bytes)
    ){
        return I18n.t("storageUnavailable");
    }

    if(bytes < 1024){
        return bytes.toFixed(0) + " B";
    }

    if(bytes < 1024 * 1024){
        return (bytes / 1024).toFixed(1) + " KB";
    }

    if(bytes < 1024 * 1024 * 1024){
        return (bytes / (1024 * 1024)).toFixed(1) + " MB";
    }

    return (
        bytes / (1024 * 1024 * 1024)
    ).toFixed(2) + " GB";

}


function storageCapacityEscape(value){

    return String(value ?? "").replace(/[&<>"']/g, char => {

        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];

    });

}


function getStorageWarningLevel(usage, quota){

    if(
        typeof usage !== "number" ||
        typeof quota !== "number" ||
        quota <= 0
    ){
        return "unknown";
    }

    const ratio = usage / quota;

    if(ratio >= 0.90) return "danger";
    if(ratio >= 0.75) return "warning";

    return "safe";

}


function getStorageWarningText(level){

    const messages = {
        safe: "storageSafe",
        warning: "storageWarning",
        danger: "storageDanger",
        unknown: "storageUnknown"
    };

    return I18n.t(
        messages[level] || "storageUnknown"
    );

}

function getStorageWarningColor(level){

    if(level === "danger") return "#dc2626";
    if(level === "warning") return "#d97706";
    if(level === "safe") return "#16a34a";

    return "#888888";

}


/* =====================================================
   2. localStorage の内訳
===================================================== */

const STORAGE_KEY_LABELS = {

    "oshi_app_data": {
        name: "storageKeyMain",
        description: "storageItemDescription"
    },

    "oshi_app_children": {
        name: "storageKeyChildren",
        description: "storageItemDescription"
    },

    "oshi_app_children_selected": {
        name: "storageKeyChildrenSelected",
        description: "storageItemDescription"
    },

    "anniversary_color_history": {
        name: "storageKeyAnniversary",
        description: "storageItemDescription"
    },

    "oshi_notification_history": {
        name: "storageKeyNotification",
        description: "storageItemDescription"
    },

    "favoriteMovieSort": {
        name: "storageKeyFavoriteMovie",
        description: "storageItemDescription"
    },

    "calendarMovieSort": {
        name: "storageKeyCalendarMovie",
        description: "storageItemDescription"
    },

    "favoritePhotoSort": {
        name: "storageKeyFavoritePhoto",
        description: "storageItemDescription"
    },

    "calendarPhotoSort": {
        name: "storageKeyCalendarPhoto",
        description: "storageItemDescription"
    },

    "theme": {
        name: "storageKeyTheme",
        description: "storageItemDescription"
    },

    "oshi_last_page": {
        name: "storageKeyLastPage",
        description: "storageItemDescription"
    },

    "oshi_last_planner_date": {
        name: "storageKeyLastPlannerDate",
        description: "storageItemDescription"
    }

};



function getLocalStorageUsage(){

    let totalBytes = 0;
    const items = [];

    try{

        for(let i = 0; i < localStorage.length; i++){

            const key = localStorage.key(i);
            const value = localStorage.getItem(key);

            if(key === null) continue;

            const bytes =
                new Blob([key, value ?? ""]).size;

            totalBytes += bytes;

            const info = STORAGE_KEY_LABELS[key];

            items.push({

                key: key,

                name: info
                    ? I18n.t(info.name)
                    : key,

                description: info
                    ? I18n.t(info.description)
                    : I18n.t("storageItemDescription"),

                bytes: bytes

            });

        }

    }catch(error){

        console.warn(
            "localStorage容量の取得に失敗しました",
            error
        );

    }

    items.sort((a, b) => b.bytes - a.bytes);

    return {

        bytes: totalBytes,

        kilobytes: totalBytes / 1024,

        megabytes: totalBytes / (1024 * 1024),

        items: items

    };

}

/* =====================================================
   3. メインデータの内訳
===================================================== */

const STORAGE_DATA_LABELS = {

    events: "storageDataEvents",

    oshis: "storageDataOshis",

    oshiDetails: "storageDataOshiDetails",

    money: "storageDataMoney",

    settings: "storageDataSettings",

    familySchedule: "storageDataFamilySchedule",

    categories: "storageDataCategories",

    templates: "storageDataTemplates",

    anniversaries: "storageDataAnniversaries",

    health: "storageDataHealth",

    sports: "storageDataSports",

    games: "storageDataGames",

    children: "storageDataChildren"

};


function getMainDataBreakdown(){

    const result = [];

    try{

        const raw = localStorage.getItem("oshi_app_data");

        if(!raw){

            return result;

        }

        const data = JSON.parse(raw);

        if(
            !data ||
            typeof data !== "object" ||
            Array.isArray(data)
        ){

            return result;

        }

        Object.keys(data).forEach(key => {

            let json = "";

            try{

                json = JSON.stringify(data[key]);

            }catch(error){

                json = "";

            }

            const bytes =
                new Blob([json || ""]).size;

            result.push({

                key: key,

                name: STORAGE_DATA_LABELS[key]
    ? I18n.t(STORAGE_DATA_LABELS[key])
    : key,


                bytes: bytes

            });

        });

    }catch(error){

        console.warn(
            "メインデータの内訳取得に失敗しました",
            error
        );

    }

    result.sort((a, b) => b.bytes - a.bytes);

    return result;

}


/* =====================================================
   4. ブラウザ全体の保存容量
===================================================== */

async function getBrowserStorageEstimate(){

    if(
        !navigator.storage ||
        !navigator.storage.estimate
    ){

        return {

            supported: false,

            usage: null,

            quota: null,

            usageDetails: null

        };

    }

    try{

        const estimate =
            await navigator.storage.estimate();

        return {

            supported: true,

            usage: estimate.usage ?? null,

            quota: estimate.quota ?? null,

            usageDetails:
                estimate.usageDetails ?? null

        };

    }catch(error){

        console.warn(
            "ブラウザ保存容量の取得に失敗しました",
            error
        );

        return {

            supported: false,

            usage: null,

            quota: null,

            usageDetails: null

        };

    }

}


/* =====================================================
   5. IndexedDB の容量調査

   ※既存データベースを読み取り専用で確認
===================================================== */

function measureStoredValue(value, seen){

    if(value === null || value === undefined){
        return 0;
    }

    if(typeof value === "string"){
        return new Blob([value]).size;
    }

    if(typeof value === "number"){
        return 8;
    }

    if(typeof value === "boolean"){
        return 1;
    }

    if(typeof value !== "object"){
        return 0;
    }

    if(seen.has(value)){
        return 0;
    }

    seen.add(value);

    if(value instanceof Blob){
        return value.size;
    }

    if(value instanceof ArrayBuffer){
        return value.byteLength;
    }

    if(ArrayBuffer.isView(value)){
        return value.byteLength;
    }

    let total = 0;

    if(Array.isArray(value)){

        value.forEach(item => {

            total += measureStoredValue(item, seen);

        });

        return total;

    }

    Object.keys(value).forEach(key => {

        total += new Blob([key]).size;

        total += measureStoredValue(
            value[key],
            seen
        );

    });

    return total;

}


async function getIndexedDBMediaInfo(){

    const result = {

        supported: false,

        found: false,

        databaseName: "oshi_app_media",

        stores: [],

        count: 0,

        bytes: null,

        error: null

    };

    if(
        !window.indexedDB ||
        typeof indexedDB.databases !== "function"
    ){

        result.error =
        I18n.t("storageDatabaseListUnavailable");

        return result;

    }

    try{

        const databases =
            await indexedDB.databases();

        const exists = databases.some(db => {

            return db.name === "oshi_app_media";

        });

        result.supported = true;

        if(!exists){

            result.error =
    I18n.t("storageDatabaseNotFound");

            return result;

        }

        result.found = true;

        const db = await new Promise((resolve, reject) => {

            const request =
                indexedDB.open("oshi_app_media");

            request.onsuccess = () => {
                resolve(request.result);
            };

            request.onerror = () => {
                reject(request.error);
            };

        });

        const storeNames =
            Array.from(db.objectStoreNames);

        let totalBytes = 0;
        let totalCount = 0;

        for(const storeName of storeNames){

            const storeResult = await new Promise(resolve => {

                let count = 0;
                let bytes = 0;

                try{

                    const transaction =
                        db.transaction(
                            storeName,
                            "readonly"
                        );

                    const store =
                        transaction.objectStore(storeName);

                    const request = store.openCursor();

                    request.onsuccess = event => {

                        const cursor = event.target.result;

                        if(cursor){

                            count++;

                            bytes += measureStoredValue(
                                cursor.value,
                                new WeakSet()
                            );

                            cursor.continue();

                        }

                    };

                    request.onerror = () => {

                        resolve({

                            count: count,

                            bytes: null

                        });

                    };

                    transaction.oncomplete = () => {

                        resolve({

                            count: count,

                            bytes: bytes

                        });

                    };

                    transaction.onerror = () => {

                        resolve({

                            count: count,

                            bytes: null

                        });

                    };

                }catch(error){

                    resolve({

                        count: 0,

                        bytes: null

                    });

                }

            });

            result.stores.push({

                name: storeName,

                count: storeResult.count,

                bytes: storeResult.bytes

            });

            totalCount += storeResult.count;

            if(typeof storeResult.bytes === "number"){

                totalBytes += storeResult.bytes;

            }

        }

        result.count = totalCount;

        result.bytes = totalBytes;

        db.close();

    }catch(error){

        console.warn(
            "IndexedDB容量の取得に失敗しました",
            error
        );

        result.error =
    I18n.t("storageDatabaseDetailsUnavailable");

    }

    return result;

}


/* =====================================================
   6. 容量情報をまとめて取得
===================================================== */

async function getStorageCapacityInfo(){

    const local = getLocalStorageUsage();

    const mainData = getMainDataBreakdown();

    const browser =
        await getBrowserStorageEstimate();

    const media =
        await getIndexedDBMediaInfo();

    const warning =
        getStorageWarningLevel(
            browser.usage,
            browser.quota
        );

    const details = browser.usageDetails || {};

    return {

        localStorage: local,

        mainData: mainData,

        indexedDB: {

            estimate:
                details.indexedDB ?? null,

            media: media

        },

        browser: browser,

        warning: warning,

        checkedAt: new Date().toISOString()

    };

}


/* =====================================================
   7. 動作確認用
===================================================== */

async function testStorageCapacity(){

    const info =
        await getStorageCapacityInfo();

    console.log(
        "保存容量チェック結果",
        info
    );

    return info;

}


/* =====================================================
   8. 内訳表示の開閉
===================================================== */

function toggleStorageCapacityDetail(id){

    const target =
        document.getElementById(id);

    if(!target) return;

    target.style.display =
        target.style.display === "none"
            ? "block"
            : "none";

}


/* =====================================================
   9. 内訳HTML作成
===================================================== */

function createStorageDetailButton(id, label){

    return `

        <button
            type="button"
            onclick="toggleStorageCapacityDetail('${id}')"
            style="
                width:100%;
                margin-top:8px;
                padding:10px;
            ">

            📂 ${label}

        </button>

    `;

}


function createStorageDetailRow(name, description, bytes){

    return `

        <div style="
            padding:10px 0;
            border-bottom:1px solid #ddd;
        ">

            <div style="
                display:flex;
                justify-content:space-between;
                gap:8px;
                flex-wrap:wrap;
            ">

                <strong>
                    ${storageCapacityEscape(name)}
                </strong>

                <strong>
                    ${formatStorageSize(bytes)}
                </strong>

            </div>

            <small style="color:#777;">
                ${storageCapacityEscape(description || "")}
            </small>

        </div>

    `;

}


function createStorageProgress(
    title,
    bytes,
    maximum,
    note,
    status
){

    const hasMaximum =
        typeof maximum === "number" &&
        maximum > 0;

    const percent = hasMaximum
        ? Math.min(100, bytes / maximum * 100)
        : 0;

    const color =
        getStorageWarningColor(status);

    return `

        <div style="margin:16px 0;">

            <strong>${title}</strong>

            <div style="
                font-size:22px;
                font-weight:bold;
                margin:6px 0;
            ">

                ${formatStorageSize(bytes)}

            </div>

            <div style="
                width:100%;
                height:12px;
                background:#e5e5e5;
                border-radius:20px;
                overflow:hidden;
            ">

                <div style="
                    width:${percent}%;
                    height:100%;
                    background:${color};
                    border-radius:20px;
                "></div>

            </div>

            <div style="
                font-size:12px;
                color:#777;
                margin-top:6px;
            ">

                ${note}

            </div>

        </div>

    `;

}


/* =====================================================
   10. localStorage 内訳表示
===================================================== */

function createLocalStorageDetails(info){

    const items = info.localStorage.items;

    let html = "";

    if(items.length === 0){

        html =
            `<p>${I18n.t("storageNoSavedData")}</p>`;

    }

    items.forEach(item => {

        html += createStorageDetailRow(

            item.name,

            item.description,

            item.bytes

        );

        if(item.key === "oshi_app_data"){

            const mainItems =
                info.mainData;

            if(mainItems.length){

                html += `

                    <div style="
                        margin:10px 0 10px 12px;
                        padding-left:10px;
                        border-left:3px solid #aaa;
                    ">

                        <strong>
                            ${I18n.t("storageMainBreakdown")}
                        </strong>

                `;

                mainItems.forEach(data => {

                    html += createStorageDetailRow(

                        data.name,

                        I18n.t("storageMainDataDescription"),

                        data.bytes

                    );

                });

                html += "</div>";

            }

        }

    });

    return html;

}

/* =====================================================
   11. IndexedDB 内訳表示
===================================================== */

function createIndexedDBDetails(info){

    const media = info.indexedDB.media;

    let html = "";

    if(!media.supported || !media.found){

        return `

            <p>
                ${storageCapacityEscape(media.error)}
            </p>

        `;

    }

    html += `

        <p>
            ${I18n.t("storageMediaDatabaseDescription")}
        </p>

        <p>
            ${I18n.t("storageSavedCount")}：
            <strong>${media.count}</strong>
        </p>

        <p>
            ${I18n.t("storageEstimatedSize")}：
            <strong>${formatStorageSize(media.bytes)}</strong>
        </p>

    `;

    media.stores.forEach(store => {

        html += createStorageDetailRow(

            store.name,

            I18n.t("storageIndexedStoreDescription"),

            store.bytes

        );

        html += `

            <small style="color:#777;">
                ${I18n.t("storageSavedCount")}：
                ${store.count}
            </small>

        `;

    });

    html += `

        <p style="font-size:12px;color:#777;">
            ${I18n.t("storageEstimateDisclaimer")}
        </p>

    `;

    return html;

}

/* =====================================================
   12. 設定画面への容量表示
===================================================== */

async function refreshStorageCapacity(){

console.log(
    "現在の言語:",
    I18n.getLanguage()
);

console.log(
    "保存容量翻訳テスト:",
    I18n.t("storageKeyMain"),
    I18n.t("storageNoSavedData"),
    I18n.t("storageMediaDatabaseDescription")
);



    const result =
        document.getElementById(
            "storageCapacityResult"
        );

    if(!result) return;

    result.textContent =
        I18n.t("storageChecking");

    try{

        const info =
            await getStorageCapacityInfo();

        const browser = info.browser;
        const local = info.localStorage;

        const usage = browser.usage;
        const quota = browser.quota;

        const remaining =
            typeof usage === "number" &&
            typeof quota === "number"
                ? Math.max(0, quota - usage)
                : null;

        const warning = info.warning;

        let overallHtml = "";

        if(
            typeof usage === "number" &&
            typeof quota === "number"
        ){

            const percent =
                Math.min(100, usage / quota * 100);

            overallHtml = `

                <div style="
                    font-size:26px;
                    font-weight:bold;
                    margin:8px 0;
                ">

                    ${percent.toFixed(1)}% ${I18n.t("storagePercentUsed")}

                </div>

                ${createStorageProgress(

                    I18n.t("storageBrowserTotalUsage"),

                    usage,

                    quota,

                    I18n.t("storageUsageLabel") + "：" +
                    formatStorageSize(usage) +
                    " ／ " +
                    I18n.t("storageMaxCapacityLabel") + "：" +
                    formatStorageSize(quota),

                    warning

                )}

                <p>
                    ${I18n.t("storageRemainingLabel")}：
                    <strong>
                        ${formatStorageSize(remaining)}
                    </strong>
                </p>

            `;

        }else{

            overallHtml = `

                <p>
                    ${I18n.t("storageBrowserUnavailable")}
                </p>

                <p>
                    ${I18n.t("storageUsageLabel")}：
                    ${formatStorageSize(usage)}
                </p>

                <p>
                    ${I18n.t("storageMaxCapacityLabel")}：
                    ${formatStorageSize(quota)}
                </p>

            `;

        }


        /* localStorage */

        const localHtml = `

            <h4>📋 localStorage</h4>

            <div style="
                font-size:22px;
                font-weight:bold;
            ">

                ${formatStorageSize(local.bytes)}

            </div>

            <p style="font-size:12px;color:#777;">
                ${I18n.t("storageLocalMaxUnavailable")}
            </p>

            ${createStorageDetailButton(

                "storageLocalDetails",

                I18n.t("storageLocalDetails")

            )}

            <div
                id="storageLocalDetails"
                style="display:none;margin-top:10px;">

                ${createLocalStorageDetails(info)}

            </div>

        `;


        /* IndexedDB */

        const media = info.indexedDB.media;

        const indexedEstimate =
            info.indexedDB.estimate;

        let indexedUsageText =
            typeof indexedEstimate === "number"
                ? formatStorageSize(indexedEstimate)
                : I18n.t("storageUnavailable");

        let mediaUsageText =
            typeof media.bytes === "number"
                ? formatStorageSize(media.bytes)
                : I18n.t("storageUnavailable");

        const indexedHtml = `

            <h4>🖼 IndexedDB</h4>

            <div style="
                font-size:22px;
                font-weight:bold;
            ">

                ${indexedUsageText}

            </div>

            <p style="font-size:12px;color:#777;">
                ${I18n.t("storageIndexedEstimate")}
            </p>

            <p>
                ${I18n.t("storageMediaLabel")}：
                <strong>${mediaUsageText}</strong>
            </p>

            <p style="font-size:12px;color:#777;">
                ${I18n.t("storageIndexedMaxUnavailable")}
            </p>

            ${createStorageDetailButton(

                "storageIndexedDBDetails",

                I18n.t("storageIndexedDetails")

            )}

            <div
                id="storageIndexedDBDetails"
                style="display:none;margin-top:10px;">

                ${createIndexedDBDetails(info)}

            </div>

        `;


        /* 対応が必要な場所 */

        let actionText = "";

        if(warning === "danger"){

            actionText = `
                <p style="color:#dc2626;font-weight:bold;">
                    🔴 ${I18n.t("storageActionDanger")}
                </p>
            `;

        }else if(warning === "warning"){

            actionText = `
                <p style="color:#d97706;font-weight:bold;">
                    🟡 ${I18n.t("storageActionWarning")}
                </p>
            `;

        }else if(warning === "safe"){

            actionText = `
                <p style="color:#16a34a;font-weight:bold;">
                    🟢 ${I18n.t("storageActionSafe")}
                </p>
            `;

        }else{

            actionText = `
                <p>
                    ⚪ ${I18n.t("storageActionUnknown")}
                </p>
            `;

        }


        result.innerHTML = `

            <div style="
                padding:12px;
                border-radius:10px;
                background:rgba(128,128,128,0.08);
                margin-bottom:16px;
            ">

                <h3>💾 ${I18n.t("storageTitle")}</h3>

                <p style="
                    font-weight:bold;
                    color:${getStorageWarningColor(warning)};
                ">

                    ${getStorageWarningText(warning)}

                </p>

                ${overallHtml}

            </div>


            <div style="
                padding:12px;
                border:1px solid #ddd;
                border-radius:10px;
                margin-bottom:12px;
            ">

                ${localHtml}

            </div>


            <div style="
                padding:12px;
                border:1px solid #ddd;
                border-radius:10px;
                margin-bottom:12px;
            ">

                ${indexedHtml}

            </div>


            <div style="
                padding:12px;
                border-radius:10px;
                background:rgba(128,128,128,0.08);
            ">

                <h4>🔎 ${I18n.t("storageAction")}</h4>

                ${actionText}

                <p style="font-size:12px;color:#777;">
                    ${I18n.t("storageLastCheckedLabel")}：
                    ${new Date(info.checkedAt).toLocaleString(
                        document.documentElement.lang || "ja"
                    )}
                </p>

            </div>


            <p style="
                font-size:12px;
                color:#777;
                margin-top:12px;
            ">

                ${I18n.t("storageEstimateNote")}
                ${I18n.t("storageReadOnly")}

            </p>

        `;

    }catch(error){

        console.error(
            "容量表示エラー",
            error
        );

        result.textContent =
            I18n.t("storageUnavailable");

    }

}