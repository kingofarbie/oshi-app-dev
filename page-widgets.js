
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
   画面外へのはみ出し防止
===================== */

function clampWidgetToScreen(card, item, saveFunction){

    const rect = card.getBoundingClientRect();

    const screenWidth =
        document.documentElement.clientWidth || window.innerWidth;

    const screenHeight =
        document.documentElement.clientHeight || window.innerHeight;

    const halfWidth = Math.min(rect.width / 2, screenWidth / 2);
    const halfHeight = Math.min(rect.height / 2, screenHeight / 2);

    const centerX = Math.max(
        halfWidth,
        Math.min(
            screenWidth - halfWidth,
            rect.left + rect.width / 2
        )
    );

    const centerY = Math.max(
        halfHeight,
        Math.min(
            screenHeight - halfHeight,
            rect.top + rect.height / 2
        )
    );

    card.style.left = centerX / screenWidth * 100 + "%";
    card.style.top = centerY / screenHeight * 100 + "%";

    const newX = centerX / screenWidth * 100;
    const newY = centerY / screenHeight * 100;

    if(item.x !== newX || item.y !== newY){

        item.x = newX;
        item.y = newY;

        saveFunction();
    }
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


        clampWidgetToScreen(card, note, saveNotes);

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
    const rect = card.getBoundingClientRect();

    const screenWidth =
        document.documentElement.clientWidth || window.innerWidth;

    const screenHeight =
        document.documentElement.clientHeight || window.innerHeight;

    const maxLeft = Math.max(0, screenWidth - rect.width);
    const maxTop = Math.max(0, screenHeight - rect.height);

    const left = Math.max(
        0,
        Math.min(maxLeft, dragState.originalX + dx)
    );

    const top = Math.max(
        0,
        Math.min(maxTop, dragState.originalY + dy)
    );

    card.style.left =
        (left + rect.width / 2) / screenWidth * 100 + "%";

    card.style.top =
        (top + rect.height / 2) / screenHeight * 100 + "%";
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





/* =====================================================
   チェックリスト機能
===================================================== */

const CHECKLIST_STORAGE_KEY = "oshi_checklists";
const MAX_CHECKLISTS = 3;

let checklists = [];
let expandedChecklistId = null;
let checklistDrag = null;
let checklistPressTimer = null;
let checklistLongPressed = false;
let checklistJustDragged = false;

/* =====================
   保存・読み込み
===================== */

function loadChecklists(){

    try{
        const saved = JSON.parse(
            localStorage.getItem(CHECKLIST_STORAGE_KEY) || "[]"
        );

        checklists = Array.isArray(saved)
            ? saved.slice(0, MAX_CHECKLISTS)
            : [];

    }catch(error){
        checklists = [];
    }
}

function saveChecklists(){

    localStorage.setItem(
        CHECKLIST_STORAGE_KEY,
        JSON.stringify(checklists)
    );
}


/* =====================
   チェックリスト表示
===================== */

function renderChecklists(){

    let area = document.getElementById("checklistArea");

    if(!area){

        area = document.createElement("div");
        area.id = "checklistArea";
        area.className = "checklist-area";

        document.body.appendChild(area);
    }

    area.innerHTML = "";

    checklists.forEach(checklist => {

        const card = document.createElement("div");

        card.className = "checklist-card";
        card.dataset.id = checklist.id;

        card.style.left = (checklist.x ?? 25) + "%";
        card.style.top = (checklist.y ?? 35) + "%";
        card.style.backgroundColor =
            checklist.color || "#d5efff";

        if(checklist.shape === "square"){
            card.classList.add("checklist-square");
        }

        if(checklist.shape === "round"){
            card.classList.add("checklist-round");
        }

        if(expandedChecklistId === checklist.id){
            card.classList.add("checklist-expanded");
        }

        const header = document.createElement("div");

        header.className = "checklist-header";
        header.textContent = checklist.title || "チェックリスト";

card.addEventListener("pointerdown", event => {

    // チェックボックス操作はドラッグ開始しない
    if(event.target.closest("input[type='checkbox']")){
        return;
    }

    startChecklistPress(event, checklist.id, card);
});

card.addEventListener("pointermove", moveChecklist);
card.addEventListener("pointerup", endChecklistPress);
card.addEventListener("pointercancel", cancelChecklistPress);




card.addEventListener("click", event => {

    if(checklistLongPressed) return;

    if(checklistJustDragged){
        checklistJustDragged = false;
        return;
    }

    // チェックボックス自体の操作は除外
    if(event.target.closest("input[type='checkbox']")){
        return;
    }

    expandedChecklistId =
        expandedChecklistId === checklist.id
            ? null
            : checklist.id;

    renderChecklists();
});



        card.appendChild(header);

        if(expandedChecklistId === checklist.id){

            const itemArea = document.createElement("div");
            itemArea.className = "checklist-items";

            (checklist.items || []).forEach((item, index) => {

                const row = document.createElement("div");
                row.className = "checklist-item";

                const checkbox = document.createElement("input");
                checkbox.type = "checkbox";
                checkbox.checked = !!item.checked;

                checkbox.addEventListener("change", () => {

                    item.checked = checkbox.checked;
                    saveChecklists();

                    row.classList.toggle(
                        "checklist-item-checked",
                        checkbox.checked
                    );
                });

                const text = document.createElement("span");
                text.textContent = item.text || "";

                if(item.checked){
                    row.classList.add("checklist-item-checked");
                }

row.append(checkbox, text);

/* 文字部分ではチェックを変更させない */
text.addEventListener("click", event => {
    event.preventDefault();
});

/* 行のどこを押してもカード側へクリックを伝える */
row.addEventListener("click", event => {
    if(event.target !== checkbox){
        event.preventDefault();
    }
});

itemArea.appendChild(row);

            });

            card.appendChild(itemArea);
        }

        area.appendChild(card);

        clampWidgetToScreen(card, checklist, saveChecklists);


    });
}


/* =====================
   ドラッグ・長押し
===================== */

function startChecklistPress(event, id, card){

    if(event.button !== undefined && event.button !== 0){
        return;
    }

    event.preventDefault();

    checklistLongPressed = false;

    const rect = card.getBoundingClientRect();

    checklistDrag = {
        id,
        card,
        startX: event.clientX,
        startY: event.clientY,
        originalX: rect.left,
        originalY: rect.top,
        moved: false
    };

    try{
        event.currentTarget.setPointerCapture(event.pointerId);
    }catch(error){}

    checklistPressTimer = setTimeout(() => {

        if(!checklistDrag || checklistDrag.moved) return;

        checklistLongPressed = true;

        if(navigator.vibrate){
            navigator.vibrate(30);
        }

        openChecklistEditor(id);

    }, 450);
}



function moveChecklist(event){

    if(!checklistDrag) return;

    const dx = event.clientX - checklistDrag.startX;
    const dy = event.clientY - checklistDrag.startY;

    if(Math.abs(dx) > 5 || Math.abs(dy) > 5){

        checklistDrag.moved = true;
        clearTimeout(checklistPressTimer);
    }

    if(!checklistDrag.moved) return;

    const card = checklistDrag.card;
    const rect = card.getBoundingClientRect();

    const screenWidth =
        document.documentElement.clientWidth || window.innerWidth;

    const screenHeight =
        document.documentElement.clientHeight || window.innerHeight;

    const maxLeft = Math.max(0, screenWidth - rect.width);
    const maxTop = Math.max(0, screenHeight - rect.height);

    const left = Math.max(
        0,
        Math.min(maxLeft, checklistDrag.originalX + dx)
    );

    const top = Math.max(
        0,
        Math.min(maxTop, checklistDrag.originalY + dy)
    );

    card.style.left =
        (left + rect.width / 2) / screenWidth * 100 + "%";

    card.style.top =
        (top + rect.height / 2) / screenHeight * 100 + "%";
}


function endChecklistPress(){

    clearTimeout(checklistPressTimer);

    if(checklistDrag && checklistDrag.moved){

        const rect =
            checklistDrag.card.getBoundingClientRect();

        const screenWidth =
            document.documentElement.clientWidth ||
            window.innerWidth;

        const screenHeight =
            document.documentElement.clientHeight ||
            window.innerHeight;

        const checklist =
            checklists.find(
                item => item.id === checklistDrag.id
            );

        if(checklist){

            checklist.x =
                (rect.left + rect.width / 2) /
                screenWidth * 100;

            checklist.y =
                (rect.top + rect.height / 2) /
                screenHeight * 100;

            saveChecklists();
        }
    }

    if(checklistDrag && checklistDrag.moved){
        checklistJustDragged = true;
    }

    checklistDrag = null;

    setTimeout(()=>{
        checklistLongPressed = false;
    },100);
}


function cancelChecklistPress(){

    clearTimeout(checklistPressTimer);
    checklistDrag = null;
}


/* =====================
   管理画面
===================== */

function openChecklistManager(){

    document.getElementById("checklistManagerOverlay")?.remove();

    const overlay = document.createElement("div");
    overlay.id = "checklistManagerOverlay";
    overlay.className = "checklist-manager-overlay";

    const panel = document.createElement("div");
    panel.className = "checklist-manager-panel";

    const heading = document.createElement("h3");
    heading.textContent = "チェックリスト";

    const description = document.createElement("p");
    description.textContent = "リストは最大3個まで作成できます。";

    const addButton = document.createElement("button");
    addButton.textContent = "＋ リストを追加";
    addButton.disabled = checklists.length >= MAX_CHECKLISTS;

    addButton.addEventListener("click", () => {

        if(checklists.length >= MAX_CHECKLISTS) return;

        const checklist = {
            id: "checklist_" + Date.now(),
            title: "チェックリスト",
            items: [],
            color: "#d5efff",
            shape: "normal",
            x: 25,
            y: 35 + checklists.length * 15
        };

        checklists.push(checklist);

        saveChecklists();
        renderChecklists();

        overlay.remove();
        openChecklistEditor(checklist.id);
    });

    const closeButton = document.createElement("button");
    closeButton.textContent = "閉じる";

    closeButton.addEventListener("click", () => {
        overlay.remove();
    });

    panel.append(
        heading,
        description,
        addButton,
        closeButton
    );

    overlay.appendChild(panel);

    overlay.addEventListener("click", event => {
        if(event.target === overlay){
            overlay.remove();
        }
    });

    document.body.appendChild(overlay);
}


/* =====================
   編集画面
===================== */

function openChecklistEditor(id){

    document.getElementById("checklistEditorOverlay")?.remove();

    const checklist = checklists.find(item => item.id === id);

    if(!checklist) return;

    const overlay = document.createElement("div");
    overlay.id = "checklistEditorOverlay";
    overlay.className = "checklist-editor-overlay";

    const panel = document.createElement("div");
    panel.className = "checklist-editor-panel";

    const heading = document.createElement("h3");
    heading.textContent = "チェックリストを編集";

    const titleLabel = document.createElement("label");
    titleLabel.textContent = "タイトル";

    const titleInput = document.createElement("input");
    titleInput.value = checklist.title || "";
    titleInput.maxLength = 30;

    const itemsLabel = document.createElement("label");
    itemsLabel.textContent = "項目（1行に1つ）";

    const itemsInput = document.createElement("textarea");
    itemsInput.rows = 7;
    itemsInput.value = (checklist.items || [])
        .map(item => item.text)
        .join("\n");

    const colorLabel = document.createElement("label");
    colorLabel.textContent = "色";

    const colorSelect = document.createElement("select");

    [
        ["黄色", "#fff2a8"],
        ["ピンク", "#ffd6e5"],
        ["水色", "#d5efff"],
        ["緑", "#dff3d1"],
        ["紫", "#e9ddff"],
        ["白", "#ffffff"]
    ].forEach(([name, value]) => {

        const option = document.createElement("option");
        option.value = value;
        option.textContent = name;

        colorSelect.appendChild(option);
    });

    colorSelect.value = checklist.color || "#d5efff";

    const shapeLabel = document.createElement("label");
    shapeLabel.textContent = "形";

    const shapeSelect = document.createElement("select");

    [
        ["normal", "角丸"],
        ["square", "四角"],
        ["round", "丸みのある形"]
    ].forEach(([value, name]) => {

        const option = document.createElement("option");
        option.value = value;
        option.textContent = name;

        shapeSelect.appendChild(option);
    });

    shapeSelect.value = checklist.shape || "normal";

    const saveButton = document.createElement("button");
    saveButton.textContent = "保存";

    saveButton.addEventListener("click", () => {

        const oldItems = checklist.items || [];

        checklist.title = titleInput.value.trim() || "チェックリスト";

        checklist.items = itemsInput.value
            .split("\n")
            .map(text => text.trim())
            .filter(Boolean)
            .map(text => {

                const old = oldItems.find(
                    item => item.text === text
                );

                return {
                    text,
                    checked: old ? !!old.checked : false
                };
            });

        checklist.color = colorSelect.value;
        checklist.shape = shapeSelect.value;

        saveChecklists();

        overlay.remove();
        renderChecklists();
    });

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", () => {

        if(!confirm("このチェックリストを削除しますか？")){
            return;
        }

        checklists = checklists.filter(
            item => item.id !== id
        );

        if(expandedChecklistId === id){
            expandedChecklistId = null;
        }

        saveChecklists();

        overlay.remove();
        renderChecklists();
    });

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "キャンセル";

    cancelButton.addEventListener("click", () => {
        overlay.remove();
    });

    panel.append(
        heading,
        titleLabel,
        titleInput,
        itemsLabel,
        itemsInput,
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
            overlay.remove();
        }
    });

    document.body.appendChild(overlay);
}


/* =====================
   3点メニュー連携
===================== */

function connectChecklistMenu(){

    document.addEventListener("click", event => {

        const button = event.target.closest(
            "#pageUtilityMenu button"
        );

        if(!button) return;

        if(button.textContent.trim() !== "チェックリスト"){
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        openChecklistManager();

    }, true);
}


/* =====================
   初期化
===================== */

function initializeChecklists(){

    loadChecklists();
    renderChecklists();
    connectChecklistMenu();

}

initializeChecklists();

window.openChecklistManager = openChecklistManager;


})();
