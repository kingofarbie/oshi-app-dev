
/* =====================================================
   推し活手帳
   ページ別キャラクター設定
   page-character-settings.js
===================================================== */

(function(){

"use strict";

/* ==============================
   ページ一覧
============================== */

const PAGE_LIST = [
    { id: "home", name: "ホーム" },
    { id: "calendarPage", name: "カレンダー" },
    { id: "sportsCalendarPage", name: "スポーツカレンダー" },
    { id: "sportsGameDetailPage", name: "試合詳細" },
    { id: "sportsGameEditPage", name: "試合編集" },
    { id: "plannerPage", name: "1日手帳" },
    { id: "favoritePhotoPage", name: "お気に入り写真" },
    { id: "oshiPage", name: "推し" },
    { id: "moneyPage", name: "お金" },
    { id: "anniversaryPage", name: "記念日" }
];

/* ==============================
   設定画面作成
============================== */

function createSettingsPanel(){

    if(document.getElementById("pageCharacterSettings")){
        return;
    }

    const button = document.createElement("button");

    button.id = "pageCharacterSettingsButton";
    button.type = "button";
    button.textContent = "⚙️";

    button.style.cssText = `
        position:fixed;
        right:12px;
        bottom:90px;
        z-index:8001;
        width:42px;
        height:42px;
        border:none;
        border-radius:50%;
        background:#fff0f5;
        box-shadow:0 2px 8px #0003;
        font-size:21px;
        cursor:pointer;
    `;

    const panel = document.createElement("div");

    panel.id = "pageCharacterSettings";

    panel.style.cssText = `
        display:none;
        position:fixed;
        z-index:10001;
        left:50%;
        top:50%;
        transform:translate(-50%,-50%);
        width:calc(100% - 32px);
        max-width:380px;
        max-height:80vh;
        overflow-y:auto;
        box-sizing:border-box;
        padding:20px;
        border-radius:18px;
        background:#fffafc;
        color:#59434d;
        box-shadow:0 5px 25px #0004;
        font-size:14px;
    `;

    panel.innerHTML = `
        <div style="
            display:flex;
            justify-content:space-between;
            align-items:center;
            margin-bottom:16px;
        ">
            <strong style="font-size:17px;">
                🐹 キャラクター設定
            </strong>

            <button
                type="button"
                id="pageCharacterSettingsClose"
                style="
                    border:none;
                    background:none;
                    font-size:23px;
                    cursor:pointer;
                "
            >×</button>
        </div>

        <label style="display:block;margin-bottom:7px;">
            設定するページ
        </label>

        <select
            id="pageCharacterSettingsPage"
            style="
                width:100%;
                padding:10px;
                border:1px solid #e5cbd5;
                border-radius:9px;
                margin-bottom:18px;
                background:white;
            "
        ></select>

        <div style="
            padding:12px;
            background:#fff0f5;
            border-radius:12px;
            margin-bottom:16px;
        ">
            <label style="
                display:flex;
                align-items:center;
                gap:10px;
                font-weight:bold;
            ">
                <input
                    type="checkbox"
                    id="pageCharacterEnabled"
                    style="width:19px;height:19px;"
                >
                このページにキャラクターを表示する
            </label>
        </div>

        <label style="display:block;margin-bottom:7px;">
            キャラクター画像
        </label>

        <input
            type="text"
            id="pageCharacterImage"
            placeholder="./images/characters/hamster-girl.png"
            style="
                width:100%;
                box-sizing:border-box;
                padding:10px;
                border:1px solid #e5cbd5;
                border-radius:9px;
                margin-bottom:16px;
            "
        >

        <label style="display:block;margin-bottom:7px;">
            吹き出しメッセージ
        </label>

        <textarea
            id="pageCharacterMessage"
            rows="3"
            style="
                width:100%;
                box-sizing:border-box;
                padding:10px;
                border:1px solid #e5cbd5;
                border-radius:9px;
                resize:vertical;
                margin-bottom:16px;
            "
        ></textarea>

        <button
            type="button"
            id="pageCharacterSettingsSave"
            style="
                width:100%;
                padding:12px;
                border:none;
                border-radius:10px;
                background:#e9a9c0;
                color:white;
                font-weight:bold;
                font-size:15px;
                cursor:pointer;
            "
        >
            設定を保存する
        </button>
    `;

    document.body.appendChild(button);
    document.body.appendChild(panel);

    const pageSelect =
        panel.querySelector("#pageCharacterSettingsPage");

    PAGE_LIST.forEach(page => {

        const option = document.createElement("option");

        option.value = page.id;
        option.textContent = page.name;

        pageSelect.appendChild(option);

    });

    button.addEventListener("click", () => {

        panel.style.display =
            panel.style.display === "none"
                ? "block"
                : "none";

        if(panel.style.display === "block"){
            loadPageSettings();
        }

    });

    panel.querySelector(
        "#pageCharacterSettingsClose"
    ).addEventListener("click", () => {

        panel.style.display = "none";

    });

    pageSelect.addEventListener("change", loadPageSettings);

    panel.querySelector(
        "#pageCharacterSettingsSave"
    ).addEventListener("click", savePageSettings);

}

/* ==============================
   ページ設定読み込み
============================== */

function loadPageSettings(){

    const panel =
        document.getElementById("pageCharacterSettings");

    if(!panel) return;

    const pageId =
        panel.querySelector(
            "#pageCharacterSettingsPage"
        ).value;

    let settings = {};

    try {

        settings = JSON.parse(
            localStorage.getItem(
                "oshi_page_character_settings"
            ) || "{}"
        );

    } catch(error){

        console.error("キャラクター設定の読み込みに失敗:", error);

    }

    const config = settings[pageId] || {
        enabled: true,
        image: "./images/characters/hamster-girl.png",
        message: "こんにちは！今日も一緒に楽しもうね♡"
    };

    panel.querySelector(
        "#pageCharacterEnabled"
    ).checked = config.enabled !== false;

    panel.querySelector(
        "#pageCharacterImage"
    ).value = config.image || "";

    panel.querySelector(
        "#pageCharacterMessage"
    ).value = config.message || "";

}

/* ==============================
   ページ設定保存
============================== */

function savePageSettings(){

    const panel =
        document.getElementById("pageCharacterSettings");

    if(!panel) return;

    const pageId =
        panel.querySelector(
            "#pageCharacterSettingsPage"
        ).value;

    let settings = {};

    try {

        settings = JSON.parse(
            localStorage.getItem(
                "oshi_page_character_settings"
            ) || "{}"
        );

    } catch(error){

        settings = {};

    }

    settings[pageId] = {

        enabled: panel.querySelector(
            "#pageCharacterEnabled"
        ).checked,

        image: panel.querySelector(
            "#pageCharacterImage"
        ).value.trim(),

        message: panel.querySelector(
            "#pageCharacterMessage"
        ).value

    };

    try {

        localStorage.setItem(
            "oshi_page_character_settings",
            JSON.stringify(settings)
        );

    } catch(error){

        alert("設定を保存できませんでした。");
        console.error(error);
        return;

    }

    if(typeof window.updatePageCharacter === "function"){
        window.updatePageCharacter();
    }

    panel.style.display = "none";

    alert("キャラクター設定を保存したよ！");

}

/* ==============================
   起動
============================== */

function initialize(){

    createSettingsPanel();

}

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );

} else {

    initialize();

}

})();
