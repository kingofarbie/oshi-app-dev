
/* =====================================================
   推し活手帳
   共通便利メニュー・キャラクター設定
   page-character-settings.js
===================================================== */

(function(){

"use strict";

const SETTINGS_KEY = "oshi_page_character_settings";
const CHARACTER_KEY = "oshi_character_catalog";

const DEFAULT_IMAGE =
    "./images/characters/hamster-girl.png";

const DEFAULT_MESSAGE =
    "こんにちは！今日も一緒に楽しもうね♡";

/* ==============================
   ページ一覧
============================== */

const PAGE_LIST = [
    { id:"home", name:"ホーム" },
    { id:"plannerPage", name:"1日手帳" },
    { id:"calendarPage", name:"カレンダー" },
    { id:"sportsCalendarPage", name:"スポーツカレンダー" },
    { id:"sportsGameDetailPage", name:"試合詳細" },
    { id:"sportsGameEditPage", name:"試合編集" },
    { id:"favoritePhotoPage", name:"お気に入り写真" },
    { id:"oshiPage", name:"推し" },
    { id:"moneyPage", name:"お金" },
    { id:"anniversaryPage", name:"記念日" }
];

/* ==============================
   キャラクター一覧
   画像は後から変更可能
============================== */

function getCharacters(){

    let saved = [];

    try {
        saved = JSON.parse(
            localStorage.getItem(CHARACTER_KEY) || "null"
        );
    } catch(error) {
        saved = null;
    }

    if(Array.isArray(saved) && saved.length){
        return saved;
    }

    return [
        {
            id:"A",
            name:"キャラA",
            image:DEFAULT_IMAGE
        },
        {
            id:"B",
            name:"キャラB",
            image:DEFAULT_IMAGE
        },
        {
            id:"C",
            name:"キャラC",
            image:DEFAULT_IMAGE
        }
    ];
}

/* ==============================
   ページ設定取得
============================== */

function getSettings(){

    try {

        const data = JSON.parse(
            localStorage.getItem(SETTINGS_KEY) || "{}"
        );

        return data && typeof data === "object"
            ? data
            : {};

    } catch(error) {

        console.error("設定読み込みエラー",error);
        return {};

    }
}

/* ==============================
   便利メニュー作成
============================== */

function createMenu(){

    if(document.getElementById("pageUtilityMenu")){
        return;
    }

    const tabbar = document.querySelector(".tabbar");

    if(!tabbar){
        console.error("タブバーが見つかりません。");
        return;
    }

    const button = document.createElement("button");

    button.id = "pageUtilityMenuButton";
    button.type = "button";

button.className = "page-utility-menu-trigger";

    button.textContent = "⋮";
    button.title = "便利メニュー";
    button.setAttribute("aria-label","便利メニュー");

    button.style.cssText = `
        min-width:38px;
        font-size:25px;
        font-weight:bold;
        padding-left:8px;
        padding-right:8px;
    `;

    const menu = document.createElement("div");

    menu.id = "pageUtilityMenu";

    menu.style.cssText = `
        display:none;
        position:fixed;
        right:10px;
        bottom:85px;
        z-index:10000;
        width:220px;
        padding:8px;
        background:#fffafc;
        color:#59434d;
        border:1px solid #efd9e2;
        border-radius:14px;
        box-shadow:0 5px 20px #0003;
    `;

    menu.innerHTML = `
        <div style="
            padding:10px;
            font-weight:bold;
            border-bottom:1px solid #f0dce4;
        ">
            ✨ 便利メニュー
        </div>

        <button type="button" data-action="character">
            🐹 キャラクター設定
        </button>

        <button type="button" data-action="memo">
            📝 付箋メモ
        </button>

        <button type="button" data-action="checklist">
            ☑ チェックリスト
        </button>
    `;

    menu.querySelectorAll("button").forEach(item => {

        item.style.cssText = `
            display:block;
            width:100%;
            padding:13px 10px;
            border:0;
            border-radius:8px;
            background:transparent;
            color:inherit;
            text-align:left;
            font-size:14px;
            cursor:pointer;
        `;

    });

    tabbar.appendChild(button);
    document.body.appendChild(menu);

    button.addEventListener("click",event => {

        event.stopPropagation();

        menu.style.display =
            menu.style.display === "none"
                ? "block"
                : "none";

    });

    menu.addEventListener("click",event => {

        const item = event.target.closest("[data-action]");

        if(!item) return;

        menu.style.display = "none";

        if(item.dataset.action === "character"){
            openCharacterSettings();
        }

        if(item.dataset.action === "memo"){
            window.openStickyNoteManager();
        }

        if(item.dataset.action === "checklist"){
            alert("チェックリスト機能は次の段階で追加します。");
        }

    });

    document.addEventListener("click",event => {

        if(
            !menu.contains(event.target) &&
            event.target !== button
        ){
            menu.style.display = "none";
        }

    });

}

/* ==============================
   キャラクター設定画面作成
============================== */

function createCharacterSettings(){

    if(document.getElementById("characterSettingsOverlay")){
        return;
    }

    const overlay = document.createElement("div");

    overlay.id = "characterSettingsOverlay";

    overlay.style.cssText = `
        display:none;
        position:fixed;
        inset:0;
        z-index:11000;
        background:#0007;
        align-items:center;
        justify-content:center;
        padding:12px;
        box-sizing:border-box;
    `;

    const panel = document.createElement("div");

    panel.id = "characterSettingsPanel";

    panel.style.cssText = `
        width:100%;
        max-width:480px;
        max-height:85vh;
        overflow-y:auto;
        box-sizing:border-box;
        padding:18px;
        border-radius:16px;
        background:#fffafc;
        color:#59434d;
        box-shadow:0 5px 25px #0004;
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
                id="closeCharacterSettings"
                style="
                    border:0;
                    background:none;
                    font-size:25px;
                    cursor:pointer;
                "
            >×</button>
        </div>

        <div style="
            display:grid;
            grid-template-columns:1fr 1.1fr 48px;
            gap:6px;
            align-items:center;
            padding:10px 5px;
            font-size:12px;
            font-weight:bold;
            color:#927681;
            border-bottom:2px solid #f0dce4;
        ">
            <span>ページ</span>
            <span>キャラクター</span>
            <span style="text-align:center;">表示</span>
        </div>

        <div id="characterSettingsRows"></div>

        <div style="
            margin-top:15px;
            padding:10px;
            border-radius:10px;
            background:#fff0f5;
            font-size:12px;
            line-height:1.7;
        ">
            キャラクターの画像や名前は、後から登録・変更できるようにします。
        </div>

        <button
            type="button"
            id="saveCharacterSettings"
            style="
                width:100%;
                margin-top:16px;
                padding:13px;
                border:0;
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

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    document.getElementById(
        "closeCharacterSettings"
    ).addEventListener("click",closeCharacterSettings);

    document.getElementById(
        "saveCharacterSettings"
    ).addEventListener("click",saveCharacterSettings);

    overlay.addEventListener("click",event => {

        if(event.target === overlay){
            closeCharacterSettings();
        }

    });

}

/* ==============================
   設定画面を開く
============================== */

function openCharacterSettings(){

    createCharacterSettings();

    const overlay =
        document.getElementById("characterSettingsOverlay");

    buildSettingsRows();

    overlay.style.display = "flex";

}

/* ==============================
   ページ別設定一覧
============================== */

function buildSettingsRows(){

    const container =
        document.getElementById("characterSettingsRows");

    const settings = getSettings();
    const characters = getCharacters();

    container.innerHTML = "";

    PAGE_LIST.forEach((page,index) => {

        const config = settings[page.id] || {};

        const row = document.createElement("div");

        row.style.cssText = `
            display:grid;
            grid-template-columns:1fr 1.1fr 48px;
            gap:6px;
            align-items:center;
            min-height:53px;
            padding:5px;
            border-bottom:1px solid #f0e4e9;
            ${index % 2 === 0 ? "background:#fff7fa;" : ""}
        `;

        const name = document.createElement("div");

        name.textContent = page.name;

        name.style.cssText = `
            font-size:13px;
            font-weight:500;
            overflow-wrap:anywhere;
        `;

        const select = document.createElement("select");

        select.dataset.pageId = page.id;

        select.style.cssText = `
            width:100%;
            min-width:0;
            padding:8px 3px;
            border:1px solid #e8cbd7;
            border-radius:8px;
            background:white;
            color:#59434d;
            font-size:12px;
        `;

        characters.forEach(character => {

            const option = document.createElement("option");

            option.value = character.id;
            option.textContent = character.name;

            select.appendChild(option);

        });

        select.value = config.characterId || "A";

        if(!characters.some(c => c.id === select.value)){
            select.value = characters[0].id;
        }

        const check = document.createElement("input");

        check.type = "checkbox";
        check.checked = config.enabled !== false;
        check.dataset.pageId = page.id;

        check.style.cssText = `
            width:21px;
            height:21px;
            justify-self:center;
            accent-color:#d98eac;
        `;

        row.appendChild(name);
        row.appendChild(select);
        row.appendChild(check);

        container.appendChild(row);

    });

}

/* ==============================
   設定保存
============================== */

function saveCharacterSettings(){

    const settings = getSettings();
    const characters = getCharacters();

    const rows =
        document.getElementById("characterSettingsRows");

    PAGE_LIST.forEach(page => {

        const select = rows.querySelector(
            `select[data-page-id="${page.id}"]`
        );

        const check = rows.querySelector(
            `input[data-page-id="${page.id}"]`
        );

        if(!select || !check) return;

        const character = characters.find(
            item => item.id === select.value
        );

        const old = settings[page.id] || {};

        settings[page.id] = {

            ...old,

            characterId:select.value,

            enabled:check.checked,

            image:
                character?.image ||
                old.image ||
                DEFAULT_IMAGE,

            message:
                old.message ||
                DEFAULT_MESSAGE

        };

    });

    try {

        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(settings)
        );

    } catch(error) {

        alert("設定を保存できませんでした。");
        console.error(error);
        return;

    }

    if(typeof window.updatePageCharacter === "function"){
        window.updatePageCharacter();
    }

    closeCharacterSettings();

    alert("キャラクター設定を保存しました。");

}

/* ==============================
   設定画面を閉じる
============================== */

function closeCharacterSettings(){

    const overlay =
        document.getElementById("characterSettingsOverlay");

    if(overlay){
        overlay.style.display = "none";
    }

}

/* ==============================
   起動
============================== */

function initialize(){

    createMenu();
    createCharacterSettings();

}

/* 公開関数 */

window.openCharacterSettings = openCharacterSettings;

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );

} else {

    initialize();

}

})();
