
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
        window.OSHI_DICTIONARIES[currentLanguage];

    if(current && current[key] !== undefined){
        return current[key];
    }

    return window.OSHI_DICTIONARIES.ja[key] ?? key;
}


/* =====================================================
   HTML翻訳
===================================================== */

function translatePage(){

    const dictionary =
    window.OSHI_DICTIONARIES[currentLanguage];

    document.querySelectorAll("[data-i18n]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.textContent = value;
            }

        });


            // placeholder の翻訳
    document.querySelectorAll("[data-i18n-placeholder]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-placeholder");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.placeholder = value;
            }

        });

    // aria-label の翻訳
    document.querySelectorAll("[data-i18n-aria-label]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-aria-label");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.setAttribute("aria-label", value);
            }

        });

    // title 属性の翻訳
    document.querySelectorAll("[data-i18n-title]")
        .forEach(element => {

            const key =
                element.getAttribute("data-i18n-title");

            const value =
                dictionary[key] ??
                window.OSHI_DICTIONARIES.ja[key]

            if(value !== undefined){
                element.setAttribute("title", value);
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
        function(){

            translatePage();

            document.body.classList.remove(
                "preloading"
            );

        },
        {once:true}
    );

}else{

    translatePage();

    document.body.classList.remove(
        "preloading"
    );

}

})();