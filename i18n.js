
/* =====================================================
   推し活手帳
   多言語システム i18n.js
   対応言語：10言語
===================================================== */

(function(){

"use strict";

const STORAGE_KEY = "oshi_app_language";
const DEFAULT_LANGUAGE = "ja";

/* =====================================================
   言語一覧
===================================================== */

const LANGUAGES = {

    ja: "日本語",
    en: "English",
    ko: "한국어",
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
    es: "Español",
    fr: "Français",
    de: "Deutsch",
    "pt-BR": "Português",
    th: "ไทย"

};

/* =====================================================
   翻訳辞書
===================================================== */

const TRANSLATIONS = {

    ja: {
        appTitle: "推し活日記",
        home: "ホーム",
        planner: "1日手帳",
        calendar: "カレンダー",
        oshi: "推し",
        money: "お金",
        menu: "メニュー",
        save: "保存",
        cancel: "キャンセル",
        close: "閉じる",
        edit: "編集",
        delete: "削除",
        add: "追加",
        settings: "設定"
    },

    en: {
        appTitle: "My Fandom Diary",
        home: "Home",
        planner: "Daily Planner",
        calendar: "Calendar",
        oshi: "Favorites",
        money: "Money",
        menu: "Menu",
        save: "Save",
        cancel: "Cancel",
        close: "Close",
        edit: "Edit",
        delete: "Delete",
        add: "Add",
        settings: "Settings"
    },

    ko: {
        appTitle: "나의 덕질 다이어리",
        home: "홈",
        planner: "하루 다이어리",
        calendar: "캘린더",
        oshi: "최애",
        money: "가계부",
        menu: "메뉴",
        save: "저장",
        cancel: "취소",
        close: "닫기",
        edit: "수정",
        delete: "삭제",
        add: "추가",
        settings: "설정"
    },

    "zh-CN": {
        appTitle: "追星日记",
        home: "首页",
        planner: "每日手账",
        calendar: "日历",
        oshi: "我的本命",
        money: "财务",
        menu: "菜单",
        save: "保存",
        cancel: "取消",
        close: "关闭",
        edit: "编辑",
        delete: "删除",
        add: "添加",
        settings: "设置"
    },

    "zh-TW": {
        appTitle: "追星日記",
        home: "首頁",
        planner: "每日手帳",
        calendar: "行事曆",
        oshi: "我的本命",
        money: "財務",
        menu: "選單",
        save: "儲存",
        cancel: "取消",
        close: "關閉",
        edit: "編輯",
        delete: "刪除",
        add: "新增",
        settings: "設定"
    },

    es: {
        appTitle: "Mi diario de fans",
        home: "Inicio",
        planner: "Agenda diaria",
        calendar: "Calendario",
        oshi: "Favoritos",
        money: "Dinero",
        menu: "Menú",
        save: "Guardar",
        cancel: "Cancelar",
        close: "Cerrar",
        edit: "Editar",
        delete: "Eliminar",
        add: "Añadir",
        settings: "Configuración"
    },

    fr: {
        appTitle: "Mon journal de fan",
        home: "Accueil",
        planner: "Agenda quotidien",
        calendar: "Calendrier",
        oshi: "Favoris",
        money: "Budget",
        menu: "Menu",
        save: "Enregistrer",
        cancel: "Annuler",
        close: "Fermer",
        edit: "Modifier",
        delete: "Supprimer",
        add: "Ajouter",
        settings: "Paramètres"
    },

    de: {
        appTitle: "Mein Fan-Tagebuch",
        home: "Startseite",
        planner: "Tagesplaner",
        calendar: "Kalender",
        oshi: "Favoriten",
        money: "Finanzen",
        menu: "Menü",
        save: "Speichern",
        cancel: "Abbrechen",
        close: "Schließen",
        edit: "Bearbeiten",
        delete: "Löschen",
        add: "Hinzufügen",
        settings: "Einstellungen"
    },

    "pt-BR": {
        appTitle: "Meu diário de fã",
        home: "Início",
        planner: "Agenda diária",
        calendar: "Calendário",
        oshi: "Favoritos",
        money: "Finanças",
        menu: "Menu",
        save: "Salvar",
        cancel: "Cancelar",
        close: "Fechar",
        edit: "Editar",
        delete: "Excluir",
        add: "Adicionar",
        settings: "Configurações"
    },

    th: {
        appTitle: "ไดอารี่แฟนคลับ",
        home: "หน้าหลัก",
        planner: "แพลนเนอร์รายวัน",
        calendar: "ปฏิทิน",
        oshi: "คนโปรด",
        money: "การเงิน",
        menu: "เมนู",
        save: "บันทึก",
        cancel: "ยกเลิก",
        close: "ปิด",
        edit: "แก้ไข",
        delete: "ลบ",
        add: "เพิ่ม",
        settings: "ตั้งค่า"
    }

};

/* =====================================================
   言語コードの正規化
===================================================== */

function normalizeLanguage(code){

    if(!code) return DEFAULT_LANGUAGE;

    const value = String(code).toLowerCase();

    if(value === "zh-cn" || value === "zh-sg"){
        return "zh-CN";
    }

    if(value === "zh-tw" || value === "zh-hk"){
        return "zh-TW";
    }

    if(value.startsWith("pt")){
        return "pt-BR";
    }

    const shortCode = value.split("-")[0];

    return LANGUAGES[shortCode]
        ? shortCode
        : DEFAULT_LANGUAGE;
}

/* =====================================================
   初期言語
===================================================== */

function getInitialLanguage(){

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if(saved && LANGUAGES[saved]){
            return saved;
        }

    } catch(e) {}

    const browserLanguage =
        navigator.languages?.[0] ||
        navigator.language ||
        DEFAULT_LANGUAGE;

    return normalizeLanguage(browserLanguage);
}

/* =====================================================
   現在の言語
===================================================== */

let currentLanguage = getInitialLanguage();

/* =====================================================
   翻訳取得
===================================================== */

function t(key){

    const current =
        TRANSLATIONS[currentLanguage];

    if(current && current[key] !== undefined){
        return current[key];
    }

    return TRANSLATIONS.ja[key] ?? key;
}

/* =====================================================
   HTML翻訳
===================================================== */

function translatePage(){

    const dictionary =
        TRANSLATIONS[currentLanguage];

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n");

            const value =
                dictionary[key] ??
                TRANSLATIONS.ja[key];

            if(value !== undefined){
                element.textContent = value;
            }

        });

    document.documentElement.lang =
        currentLanguage;



const title = document.getElementById("app-title");

if(title){

    let customTitle = "";

    try{

        const raw =
            localStorage.getItem("oshi_app_data");

        if(raw){

            const data = JSON.parse(raw);

            customTitle =
                data?.settings?.appTitle || "";

        }

    }catch(error){

        console.warn(
            "カスタムタイトルの読み込みに失敗しました",
            error
        );

    }

    title.textContent =
        customTitle || t("appTitle");

}




    const select =
        document.getElementById("languageSelect");

    if(select){
        select.value = currentLanguage;
    }


        // 現在の言語に合わせて国旗を更新
    const flags = {
        ja: "🇯🇵",
        en: "🇺🇸",
        ko: "🇰🇷",
        "zh-CN": "🇨🇳",
        "zh-TW": "🇹🇼",
        es: "🇪🇸",
        fr: "🇫🇷",
        de: "🇩🇪",
        "pt-BR": "🇧🇷",
        th: "🇹🇭"
    };

    const flagButton =
        document.getElementById("languageFlagButton");

    if(flagButton){
        flagButton.textContent =
            flags[currentLanguage] || "🇯🇵";
    }




}

/* =====================================================
   言語切り替え
===================================================== */

function changeLanguage(language){

    if(!LANGUAGES[language]){
        language = DEFAULT_LANGUAGE;
    }

    currentLanguage = language;

    try {
        localStorage.setItem(
            STORAGE_KEY,
            currentLanguage
        );
    } catch(e) {}

    // 国旗を更新
    const flags = {
        ja: "🇯🇵",
        en: "🇺🇸",
        ko: "🇰🇷",
        "zh-CN": "🇨🇳",
        "zh-TW": "🇹🇼",
        es: "🇪🇸",
        fr: "🇫🇷",
        de: "🇩🇪",
        "pt-BR": "🇧🇷",
        th: "🇹🇭"
    };

    const flagButton =
        document.getElementById("languageFlagButton");

    if(flagButton){
        flagButton.textContent =
            flags[currentLanguage] || "🇯🇵";
    }


    translatePage();

    window.dispatchEvent(
        new CustomEvent("languageChanged", {
            detail: {
                language: currentLanguage
            }
        })
    );

}


/* =====================================================
   外部公開
===================================================== */

window.I18n = {

    t,
    changeLanguage,
    translatePage,

    getLanguage(){
        return currentLanguage;
    },

    getLanguages(){
        return {...LANGUAGES};
    }

};

window.changeLanguage = changeLanguage;


window.toggleLanguageList = function(){

    const select =
        document.getElementById("languageSelect");

    if(!select) return;

    select.style.display =
        select.style.display === "block"
            ? "none"
            : "block";

};


/* =====================================================
   起動
===================================================== */

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        translatePage,
        {once:true}
    );

}else{

    translatePage();

}

})();
