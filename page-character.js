
/* =====================================================
   全ページ共通キャラクターシステム
   page-character.js

   ・ページごとの表示ON/OFF
   ・ページごとの表示位置保存
   ・ドラッグ移動
   ・タップで吹き出し表示
   ・画面切り替えを自動検知
===================================================== */

(function(){

"use strict";


const STORAGE_KEY = "oshi_page_character_settings";

const DEFAULT_IMAGE =
    "./images/characters/hamster-girl.png";


let currentPageId = null;
let characterElement = null;
let bubbleElement = null;

let isDragging = false;
let dragMoved = false;

let startX = 0;
let startY = 0;

let elementStartX = 0;
let elementStartY = 0;

let activePointerId = null;


/* =====================================================
   設定読み込み
===================================================== */

function loadSettings(){

    try{

        const saved =
            localStorage.getItem(STORAGE_KEY);

        if(!saved){
            return {};
        }

        const data = JSON.parse(saved);

        return data && typeof data === "object"
            ? data
            : {};

    }catch(error){

        console.error(
            "キャラクター設定の読み込みエラー:",
            error
        );

        return {};

    }

}


/* =====================================================
   設定保存
===================================================== */

function saveSettings(settings){

    try{

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(settings)
        );

    }catch(error){

        console.error(
            "キャラクター設定の保存エラー:",
            error
        );

    }

}


/* =====================================================
   ページ設定取得
===================================================== */

function getPageSettings(pageId){

    const settings = loadSettings();

    return settings[pageId] || {

        enabled: true,

        image: DEFAULT_IMAGE,

        x: 15,

        y: 65,

        message:
            "こんにちは！今日も一緒に楽しもうね♡"

    };

}


/* =====================================================
   ページ設定変更
===================================================== */

function updatePageSettings(pageId, changes){

    if(!pageId){
        return;
    }

    const settings = loadSettings();

    const current =
        settings[pageId] || getPageSettings(pageId);

    settings[pageId] = {

        ...current,

        ...changes

    };

    saveSettings(settings);

}


/* =====================================================
   キャラクター表示領域作成
===================================================== */

function createCharacter(){

    if(characterElement){
        return;
    }


    characterElement =
        document.createElement("div");

    characterElement.id =
        "pageCharacter";


    characterElement.innerHTML = `

        <img
            id="pageCharacterImage"
            alt="案内キャラクター"
            draggable="false"
        >

        <div
            id="pageCharacterBubble"
            hidden
        ></div>

    `;


    document.body.appendChild(
        characterElement
    );


    bubbleElement =
        document.getElementById(
            "pageCharacterBubble"
        );


    characterElement.addEventListener(
        "pointerdown",
        onPointerDown
    );


    characterElement.addEventListener(
        "pointermove",
        onPointerMove
    );


    characterElement.addEventListener(
        "pointerup",
        onPointerUp
    );


    characterElement.addEventListener(
        "pointercancel",
        onPointerUp
    );


    characterElement.addEventListener(
        "click",
        onCharacterClick
    );

}


/* =====================================================
   現在のページにキャラクターを表示
===================================================== */

function updateCharacter(){

    const activePage =
        document.querySelector(".page.active");

    if(!activePage){
        hideCharacter();
        return;
    }


    const pageId =
        activePage.id;


    if(!pageId){
        hideCharacter();
        return;
    }


    currentPageId = pageId;


    const config =
        getPageSettings(pageId);


    createCharacter();


    if(!config.enabled){

        hideCharacter();
        return;

    }


    const image =
        document.getElementById(
            "pageCharacterImage"
        );


    characterElement.style.display =
        "block";


    characterElement.dataset.pageId =
        pageId;


    characterElement.style.left =
        `${config.x}%`;


    characterElement.style.top =
        `${config.y}%`;


    bubbleElement.hidden = true;


    image.style.display = "block";


    const imagePath =
        config.image || DEFAULT_IMAGE;


    if(image.dataset.currentSrc !== imagePath){

        image.dataset.currentSrc =
            imagePath;

        image.onerror = function(){

            image.style.display = "none";

            console.warn(
                "キャラクター画像が見つかりません:",
                imagePath
            );

        };

        image.src = imagePath;

    }


    characterElement.style.display =
        "block";

}


/* =====================================================
   キャラクターを隠す
===================================================== */

function hideCharacter(){

    if(!characterElement){
        return;
    }

    characterElement.style.display =
        "none";

}


/* =====================================================
   ドラッグ開始
===================================================== */

function onPointerDown(event){

    if(
        event.target === bubbleElement
    ){
        return;
    }


    if(event.button !== undefined && event.button !== 0){
        return;
    }


    isDragging = true;
    dragMoved = false;

    activePointerId = event.pointerId;

    startX = event.clientX;
    startY = event.clientY;


    const rect =
        characterElement.getBoundingClientRect();


    elementStartX =
        rect.left + rect.width / 2;

    elementStartY =
        rect.top + rect.height / 2;


    characterElement.setPointerCapture(
        event.pointerId
    );

}


/* =====================================================
   ドラッグ中
===================================================== */

function onPointerMove(event){

    if(
        !isDragging ||
        event.pointerId !== activePointerId
    ){
        return;
    }


    const moveX =
        event.clientX - startX;

    const moveY =
        event.clientY - startY;


    if(
        Math.abs(moveX) > 5 ||
        Math.abs(moveY) > 5
    ){

        dragMoved = true;

    }


    const newX =
        Math.max(
            5,
            Math.min(
                95,
                ((elementStartX + moveX) /
                    window.innerWidth) * 100
            )
        );


    const newY =
        Math.max(
            5,
            Math.min(
                90,
                ((elementStartY + moveY) /
                    window.innerHeight) * 100
            )
        );


    characterElement.style.left =
        `${newX}%`;


    characterElement.style.top =
        `${newY}%`;

}


/* =====================================================
   ドラッグ終了・位置保存
===================================================== */

function onPointerUp(event){

    if(
        !isDragging ||
        event.pointerId !== activePointerId
    ){
        return;
    }


    isDragging = false;
    activePointerId = null;


    if(currentPageId){

        const rect =
            characterElement.getBoundingClientRect();


        updatePageSettings(
            currentPageId,
            {

                x:
                    Math.max(
                        5,
                        Math.min(
                            95,
                            ((rect.left + rect.width / 2) /
                                window.innerWidth) * 100
                        )
                    ),

                y:
                    Math.max(
                        5,
                        Math.min(
                            90,
                            ((rect.top + rect.height / 2) /
                                window.innerHeight) * 100
                        )
                    )

            }
        );

    }


    if(dragMoved){

        characterElement.dataset.dragged = "true";

        setTimeout(() => {

            if(characterElement){
                delete characterElement.dataset.dragged;
            }

        }, 250);

    }

}


/* =====================================================
   キャラクターをタップ
===================================================== */

function onCharacterClick(){

    if(
        characterElement.dataset.dragged === "true"
    ){
        return;
    }


    const config =
        getPageSettings(currentPageId);


    if(bubbleElement.hidden){

        bubbleElement.textContent =
            config.message ||
            "こんにちは！今日も一緒に楽しもうね♡";

        bubbleElement.hidden = false;

    }else{

        bubbleElement.hidden = true;

    }

}


/* =====================================================
   ページごとの表示ON/OFF
===================================================== */

function setPageCharacterEnabled(pageId, enabled){

    updatePageSettings(
        pageId,
        {
            enabled: Boolean(enabled)
        }
    );


    if(pageId === currentPageId){

        updateCharacter();

    }

}


/* =====================================================
   ページごとの画像変更
===================================================== */

function setPageCharacterImage(pageId, imagePath){

    updatePageSettings(
        pageId,
        {
            image: imagePath
        }
    );


    if(pageId === currentPageId){

        updateCharacter();

    }

}


/* =====================================================
   ページごとの吹き出し文章変更
===================================================== */

function setPageCharacterMessage(pageId, message){

    updatePageSettings(
        pageId,
        {
            message: String(message)
        }
    );


    if(pageId === currentPageId){

        updateCharacter();

    }

}


/* =====================================================
   画面切り替え監視
===================================================== */

function startPageObserver(){

    const observer =
        new MutationObserver(() => {

            const activePage =
                document.querySelector(".page.active");

            const nextPageId =
                activePage?.id || null;


            if(nextPageId !== currentPageId){

                updateCharacter();

            }

        });


    observer.observe(
        document.body,
        {

            subtree: true,

            attributes: true,

            attributeFilter: [
                "class"
            ]

        }
    );


    updateCharacter();

}


/* =====================================================
   外部から使う関数
===================================================== */

window.setPageCharacterEnabled =
    setPageCharacterEnabled;

window.setPageCharacterImage =
    setPageCharacterImage;

window.setPageCharacterMessage =
    setPageCharacterMessage;

window.updatePageCharacter =
    updateCharacter;


/* =====================================================
   起動
===================================================== */

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        startPageObserver
    );

}else{

    startPageObserver();

}

})();
