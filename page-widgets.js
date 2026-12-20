
/* =====================================================
   推し活手帳
   付箋メモ機能
   page-widgets.js
===================================================== */

(function(){
"use strict";

const STORAGE_KEY = "oshi_sticky_notes";
const MAX_NOTES = 3;

let notes = [];
let expandedId = null;
let dragState = null;
let pressTimer = null;
let longPressed = false;

const COLORS = [
    {name:"黄色", value:"#fff2a8"},
    {name:"ピンク", value:"#ffd6e5"},
    {name:"水色", value:"#d5efff"},
    {name:"緑", value:"#dff3d1"},
    {name:"紫", value:"#e9ddff"},
    {name:"白", value:"#ffffff"}
];


/* =====================
   保存・読み込み
===================== */

function loadNotes(){

    try{
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        notes = Array.isArray(saved)
            ? saved.slice(0, MAX_NOTES)
            : [];

    }catch(error){
        notes = [];
    }
}

function saveNotes(){

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(notes)
    );
}


/* =====================
   HTML要素作成
===================== */

function createElement(tag, className, text){

    const element = document.createElement(tag);

    if(className){
        element.className = className;
    }

    if(text !== undefined){
        element.textContent = text;
    }

    return element;
}


/* =====================
   付箋表示エリア
===================== */

function createArea(){

    if(document.getElementById("stickyNoteArea")){
        return;
    }

    const area = createElement("div", "sticky-note-area");
    area.id = "stickyNoteArea";

    document.body.appendChild(area);
}


/* =====================
   付箋描画
===================== */

function renderNotes(){

    const area = document.getElementById("stickyNoteArea");

    if(!area) return;

    area.innerHTML = "";

    notes.forEach(note => {

        const card = createElement("div", "sticky-note");

        card.dataset.id = note.id;

        card.style.left = (note.x ?? 75) + "%";
        card.style.top = (note.y ?? 30) + "%";
        card.style.backgroundColor = note.color || COLORS[0].value;

        card.classList.toggle(
            "sticky-note-expanded",
            expandedId === note.id
        );

        if(note.shape === "square"){
            card.classList.add("sticky-note-square");
        }

        if(note.shape === "round"){
            card.classList.add("sticky-note-round");
        }

        const title = createElement(
            "div",
            "sticky-note-title",
            note.title || "メモ"
        );

        const content = createElement(
            "div",
            "sticky-note-content",
            note.content || ""
        );

        card.append(title, content);

        card.addEventListener("pointerdown", event => {
            startPress(event, note.id, card);
        });

        card.addEventListener("pointermove", event => {
            moveNote(event);
        });

        card.addEventListener("pointerup", event => {
            endPress(event, note.id);
        });

        card.addEventListener("pointercancel", cancelPress);

        card.addEventListener("click", event => {

            if(longPressed) return;

            expandedId =
                expandedId === note.id ? null : note.id;

            renderNotes();
        });

        area.appendChild(card);
    });
}


/* =====================
   ドラッグ・長押し
===================== */

function startPress(event, id, card){

    if(event.button !== undefined && event.button !== 0){
        return;
    }

    event.preventDefault();

    longPressed = false;

    const rect = card.getBoundingClientRect();

    dragState = {
        id,
        card,
        startX: event.clientX,
        startY: event.clientY,
        originalX: rect.left,
        originalY: rect.top,
        moved: false
    };

    try{
        card.setPointerCapture(event.pointerId);
    }catch(error){}

    pressTimer = setTimeout(() => {

        if(!dragState || dragState.moved) return;

        longPressed = true;

        if(navigator.vibrate){
            navigator.vibrate(30);
        }

        openEditor(id);

    }, 450);
}


function moveNote(event){

    if(!dragState) return;

    const dx = event.clientX - dragState.startX;
    const dy = event.clientY - dragState.startY;

    if(Math.abs(dx) > 5 || Math.abs(dy) > 5){

        dragState.moved = true;
        clearTimeout(pressTimer);
    }

    if(!dragState.moved) return;

    const card = dragState.card;

    card.style.left =
        (dragState.originalX + dx +
        card.offsetWidth / 2) / window.innerWidth * 100 + "%";

    card.style.top =
        (dragState.originalY + dy +
        card.offsetHeight / 2) / window.innerHeight * 100 + "%";
}

function endPress(){

    clearTimeout(pressTimer);

    if(dragState && dragState.moved){

        const card = dragState.card;

        const rect = card.getBoundingClientRect();

        const note = notes.find(
            item => item.id === dragState.id
        );

        if(note){

            note.x =
                (rect.left + rect.width / 2) /
                window.innerWidth * 100;

            note.y =
                (rect.top + rect.height / 2) /
                window.innerHeight * 100;

            saveNotes();
        }
    }

    dragState = null;

    setTimeout(() => {
        longPressed = false;
    }, 100);
}

function cancelPress(){

    clearTimeout(pressTimer);
    dragState = null;
}


/* =====================
   付箋管理画面
===================== */

function openManager(){

    closeManager();

    const overlay = createElement(
        "div",
        "sticky-manager-overlay"
    );

    overlay.id = "stickyManagerOverlay";

    const panel = createElement(
        "div",
        "sticky-manager-panel"
    );

    const heading = createElement(
        "h3",
        "",
        "付箋メモ"
    );

    const description = createElement(
        "p",
        "",
        "付箋を追加できます（最大3枚）"
    );

    const list = createElement(
        "div",
        "sticky-manager-list"
    );

    notes.forEach(note => {

        const item = createElement(
            "div",
            "sticky-manager-item"
        );

        item.textContent =
            (note.title || "メモ") + "： " +
            (note.content || "");

        list.appendChild(item);
    });

    const addButton = createElement(
        "button",
        "sticky-manager-add",
        "＋ 付箋を追加"
    );

    addButton.disabled = notes.length >= MAX_NOTES;

    addButton.addEventListener("click", () => {

        if(notes.length >= MAX_NOTES) return;

        const note = {
            id: "note_" + Date.now(),
            title: "メモ",
            content: "",
            color: COLORS[0].value,
            shape: "normal",
            x: 75,
            y: 30 + notes.length * 17
        };

        notes.push(note);
        saveNotes();
        renderNotes();
        closeManager();
        openEditor(note.id);
    });

    const closeButton = createElement(
        "button",
        "sticky-manager-close",
        "閉じる"
    );

    closeButton.addEventListener("click", closeManager);

    panel.append(
        heading,
        description,
        list,
        addButton,
        closeButton
    );

    overlay.appendChild(panel);

    overlay.addEventListener("click", event => {
        if(event.target === overlay){
            closeManager();
        }
    });

    document.body.appendChild(overlay);
}

function closeManager(){

    document.getElementById(
        "stickyManagerOverlay"
    )?.remove();
}


/* =====================
   編集画面
===================== */

function openEditor(id){

    closeEditor();

    const note = notes.find(item => item.id === id);

    if(!note) return;

    const overlay = createElement(
        "div",
        "sticky-editor-overlay"
    );

    overlay.id = "stickyEditorOverlay";

    const panel = createElement(
        "div",
        "sticky-editor-panel"
    );

    const heading = createElement(
        "h3",
        "",
        "付箋を編集"
    );

    const titleLabel = createElement("label", "", "タイトル");

    const titleInput = createElement("input");
    titleInput.value = note.title || "";
    titleInput.maxLength = 30;

    const contentLabel = createElement("label", "", "内容");

    const contentInput = createElement("textarea");
    contentInput.value = note.content || "";
    contentInput.rows = 5;
    contentInput.maxLength = 500;

    const colorLabel = createElement("label", "", "色");

    const colorSelect = createElement("select");

    COLORS.forEach(color => {

        const option = createElement(
            "option",
            "",
            color.name
        );

        option.value = color.value;
        colorSelect.appendChild(option);
    });

    colorSelect.value = note.color || COLORS[0].value;

    const shapeLabel = createElement("label", "", "形");

    const shapeSelect = createElement("select");

    [
        {value:"normal", name:"角丸"},
        {value:"square", name:"四角"},
        {value:"round", name:"丸みのある形"}
    ].forEach(shape => {

        const option = createElement(
            "option",
            "",
            shape.name
        );

        option.value = shape.value;
        shapeSelect.appendChild(option);
    });

    shapeSelect.value = note.shape || "normal";

    const saveButton = createElement(
        "button",
        "sticky-editor-save",
        "保存"
    );

    saveButton.addEventListener("click", () => {

        note.title = titleInput.value.trim() || "メモ";
        note.content = contentInput.value;
        note.color = colorSelect.value;
        note.shape = shapeSelect.value;

        saveNotes();
        closeEditor();
        renderNotes();
    });

    const deleteButton = createElement(
        "button",
        "sticky-editor-delete",
        "削除"
    );

    deleteButton.addEventListener("click", () => {

        if(!confirm("この付箋を削除しますか？")){
            return;
        }

        notes = notes.filter(item => item.id !== id);

        if(expandedId === id){
            expandedId = null;
        }

        saveNotes();
        closeEditor();
        renderNotes();
    });

    const cancelButton = createElement(
        "button",
        "sticky-editor-cancel",
        "キャンセル"
    );

    cancelButton.addEventListener("click", closeEditor);

    panel.append(
        heading,
        titleLabel,
        titleInput,
        contentLabel,
        contentInput,
        colorLabel,
        colorSelect,
        shapeLabel,
        shapeSelect,
        saveButton,
        deleteButton,
        cancelButton
    );

    overlay.appendChild(panel);

    overlay.addEventListener("click", event => {
        if(event.target === overlay){
            closeEditor();
        }
    });

    document.body.appendChild(overlay);
}

function closeEditor(){

    document.getElementById(
        "stickyEditorOverlay"
    )?.remove();
}


/* =====================
   3点メニュー連携
===================== */

function connectMenu(){

    document.addEventListener("click", event => {

        const button = event.target.closest(
            "#pageUtilityMenu button"
        );

        if(!button) return;

        if(button.textContent.trim() !== "付箋メモ"){
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        closeManager();
        closeEditor();
        openManager();

    }, true);
}


/* =====================
   初期化
===================== */

function initialize(){

    loadNotes();
    createArea();
    renderNotes();
    connectMenu();

}

if(document.readyState === "loading"){

    document.addEventListener(
        "DOMContentLoaded",
        initialize
    );

}else{

    initialize();
}

window.openStickyNoteManager = openManager;

})();
