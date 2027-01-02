

const PLAN = {

    free:{
        name:"無料",
        price:0,
        eventLimit:5,
        oshiLimit:3
    },

    premium:{
        name:"プレミアム",
        price:300,
        eventLimit:100,
        oshiLimit:10
    },

    vip:{
        name:"VIP",
        price:500,
        eventLimit:Infinity,
        oshiLimit:Infinity
    }

};

let oshiMaster = {
    artists: [],
    sports: []
};

let selectedOshiId = null;
let currentDetailEventId = null;



/* =====================
   推しマスタ読込
===================== */

async function loadMaster(){

    try{

        const response =
            await fetch(
                './oshi-master.json'
            );


        oshiMaster =
            await response.json();


    }
    catch(error){

        console.error(
            '推しマスタ読込失敗',
            error
        );

    }

}


/* =====================
   タブ切替
===================== */

function switchTab(pageId, event, fromCalendar = false){

    /* =====================
       ページ切り替え
    ===================== */

document
    .querySelectorAll('.page')
    .forEach(page => {

        page.classList.remove('active');

        page.style.display = "";

    });



    const targetPage =
        document.getElementById(pageId);


    if(!targetPage){

        console.error(
            "ページが見つかりません:",
            pageId
        );

        return;

    }


    targetPage.classList.add('active');


    /* =====================
   最後に開いていたページを保存
===================== */

localStorage.setItem(
    "oshi_last_page",
    pageId
);

    /* =====================
       ページ切り替え時に
       ☰メニュー表示へ戻す
    ===================== */

    setHomeMenuButton("open");


    /* =====================
       ページ切り替え時に上へ戻す
    ===================== */

    window.scrollTo({

        top: 0,
        behavior: "instant"

    });


    /* =====================
       タブ切り替え
    ===================== */

    document
        .querySelectorAll('.tab')
        .forEach(tab => {

            tab.classList.remove('active');

        });


    if(
        event &&
        event.currentTarget
    ){

        event.currentTarget.classList.add(
            'active'
        );

    }

/* =====================
   カレンダー
===================== */

if(pageId === 'calendarPage'){


        // 通常のカレンダータブから開いた場合は
    // 推し別表示を解除する
    if(
        event &&
        event.currentTarget &&
        event.currentTarget.classList.contains("tab")
    ){

        window.currentCalendarOshiId = null;

    }






    /*
       カレンダーHTMLを再読み込みして
       DOM構造を確実に復元する
    */

    setTimeout(() => {

        if(
            typeof loadCalendarHTML ===
            'function'
        ){

            loadCalendarHTML();

        }else{

            console.error(
                "❌ loadCalendarHTML() が見つかりません"
            );

        }

    }, 50);

}

    /* =====================
       1日手帳
    ===================== */

    if(pageId === 'plannerPage'){

        const today =
            new Date();


        const todayString =
            `${today.getFullYear()}-${
                String(
                    today.getMonth() + 1
                ).padStart(2,'0')
            }-${
                String(
                    today.getDate()
                ).padStart(2,'0')
            }`;


        /*
           カレンダーから来た場合
           → 選択した日を表示
        */

const plannerDate =
    fromCalendar
    ? selectedCalendarDate
    : (
        localStorage.getItem("oshi_last_planner_date")
        || todayString
    );


        /*
           1日手帳タブから直接来た場合
           → 今日を表示
        */

if(
    !fromCalendar &&
    !localStorage.getItem("oshi_last_planner_date")
){

    selectedCalendarDate =
        todayString;

}


        /* =====================
   1日手帳の表示日を保存
===================== */

if(plannerDate){

    localStorage.setItem(
        "oshi_last_planner_date",
        plannerDate
    );

}


        setTimeout(() => {

            if(
                typeof showPlanner ===
                'function'
            ){

                showPlanner(
                    plannerDate,
                    fromCalendar
                );

            }

        }, 50);

    }


/* =====================
   ⭐ 推しタブ
   推し一覧を再読み込み
===================== */

if(pageId === 'oshiPage'){

    setTimeout(() => {

        if(
            typeof loadOshiPage ===
            'function'
        ){

            loadOshiPage();

        }

    }, 50);

}

    /* =====================
       ホーム
    ===================== */

    if(pageId === 'home'){

        if(
            typeof displayHomeSchedule ===
            'function'
        ){

            displayHomeSchedule();

        }


        if(
            typeof displayUpcomingEvents ===
            'function'
        ){

            displayUpcomingEvents();

        }


        if(
            typeof displayFavoritePhotoCard ===
            'function'
        ){

            displayFavoritePhotoCard();

        }

        /* =====================
           ⭐ お気に入り写真枚数更新
        ===================== */

        if(
            typeof favoritePhotoUpdateHomeCount ===
            'function'
        ){

            favoritePhotoUpdateHomeCount();

        }


        if(
            typeof displayCountdown ===
            'function'
        ){

            displayCountdown();

        }


    }


    /* =====================
       お気に入り
    ===================== */
    if(pageId === 'favoritePage'){

    setTimeout(() => {

        if(
            typeof favoritePhotoRender ===
            'function'
        ){

            favoritePhotoRender();

        }else{

            console.error(
                "★ favoritePhotoRender() が見つかりません"
            );

        }

    }, 50);

}



    /* =====================
       💰 お金
    ===================== */

    if(pageId === 'moneyPage'){

        setTimeout(() => {

            if(
                typeof loadMoneyPage ===
                'function'
            ){

                loadMoneyPage();

            }else{

                console.error(
                    "★ loadMoneyPage() が見つかりません"
                );

            }

        }, 50);

    }

}





/* =====================
   推し候補表示
===================== */

function showCandidates(){


    const category =
        document
        .getElementById(
            'category-select'
        )
        .value;



    const results =
        document
        .getElementById(
            'search-results'
        );



    const list =
        oshiMaster[category] || [];



    results.innerHTML =

        list.map(oshi=>`

<div class="master-item"
onclick="selectOshi(
${oshi.id},
'${oshi.name.replace(/'/g,"\\'")}'
)">

${oshi.name}

</div>

`).join('');

}




/* =====================
   推し検索
===================== */

function searchOshi(){


    const category =
        document
        .getElementById(
            'category-select'
        )
        .value;



    const keyword =
        document
        .getElementById(
            'oshi-search'
        )
        .value
        .trim()
        .toLowerCase();



    const list =
        oshiMaster[category] || [];



    const matched =
        keyword===''

        ?
        list

        :

        list.filter(
            o=>
            o.name
            .toLowerCase()
            .includes(keyword)
        );



    document
    .getElementById(
        'search-results'
    )
    .innerHTML =


    matched.map(oshi=>`

<div class="master-item"
onclick="selectOshi(
${oshi.id},
'${oshi.name.replace(/'/g,"\\'")}'
)">

${oshi.name}

</div>

`).join('');

}




/* =====================
   推し選択
===================== */

function selectOshi(id,name){

    selectedOshiId=id;


    document
    .getElementById(
        'oshi-search'
    )
    .value=name;

}

/* =====================
   推し追加
===================== */

function addSelectedOshi(){

    if(!selectedOshiId){

        alert(
            '推しを選択してください'
        );

        return;

    }


    const success =
        db.addOshi(
            selectedOshiId
        );


    if(!success) return;



    selectedOshiId=null;


    document
    .getElementById(
        'oshi-search'
    )
    .value='';



    document
    .getElementById(
        'search-results'
    )
    .innerHTML='';



    displayOshiList();

}



/* =====================
   推し検索
===================== */

function findMasterById(id){

    const all=[

        ...oshiMaster.artists,

        ...oshiMaster.sports

    ];


    return all.find(
        o=>o.id===id
    );

}




/* =====================
   推し一覧
===================== */

function displayOshiList(){

    const data=db.load();


    const html =
        data.oshiList.map(item=>{


            const oshi =
                findMasterById(
                    item.masterId
                );


            if(!oshi) return '';



            return `

<div class="item oshi-item">

<div class="oshi-info">

<div class="oshi-name">
${oshi.name}
</div>

${
oshi.website
?
`<div class="oshi-link">🌐 HP</div>`
:''
}

${
oshi.instagram
?
`<div class="oshi-link">📷 Instagram</div>`
:''
}

${
oshi.x
?
`<div class="oshi-link">𝕏 X</div>`
:''
}

</div>


<div class="oshi-actions">

<button
class="icon-btn delete-btn"
onclick="deleteOshi(
${item.id},
'${oshi.name.replace(/'/g,"\\'")}'
)">
✕
</button>


</div>


</div>

`;

        }).join('');



    document
    .getElementById(
        'oshi-list'
    )
    .innerHTML =
        html || '該当なし';

}





function deleteOshi(id,name){

    if(
        !confirm(
            `「${name}」を削除しますか？`
        )
    )
    return;


    db.deleteOshi(id);


    displayOshiList();

}






/* =====================
   予定追加フォーム開閉
===================== */
function openEventForm(){

    if(!selectedCalendarDate){
        return;
    }

    loadTemplateSelect();

    // 💖 推し選択欄を生成
    renderEventOshiSelect();

    document.getElementById("event-start").value =
        selectedCalendarDate + "T12:00";

    document.getElementById("event-end").value =
        selectedCalendarDate + "T13:00";

    document.getElementById("eventFormModal").style.display =
        "block";

}


// =====================
// ＋追加メニュー
// =====================

function openPlannerAddMenu(){

    const menu =
        document.getElementById("plannerAddMenu");

    if(!menu){
        return;
    }

    menu.style.display = "block";

}


function closePlannerAddMenu(){

    const menu =
        document.getElementById("plannerAddMenu");

    if(!menu){
        return;
    }

    menu.style.display = "none";

}



/* =====================================================
   📝 1日手帳：メモ配置モード
===================================================== */

let plannerNotePlacementMode = "";
let plannerNotePlacementTop = 15;
let plannerStickerPlacementMode = false;


function openPlannerMemo() {
    closePlannerAddMenu();
    plannerNotePlacementMode = "text";
}


function openPlannerHandwriting() {

    closePlannerAddMenu();

    plannerNotePlacementMode = "";

    plannerDirectDrawingStart();
}







/* =====================================================
   ✍️ 1日手帳・直接手書き
   ・時間軸に直接描画
   ・左端固定のアイコンツールバー
   ・保存 / キャンセル
===================================================== */



function plannerDirectDrawingStart() {

    const timeline =
        document.getElementById("plannerTimeline");

    const layout =
        timeline?.querySelector(".planner-layout");

    const board =
        layout?.querySelector(".planner-board");

    if (!timeline || !layout || !board) {
        alert(I18n.t("plannerDrawingTimelineMissing"));
        return;
    }

    plannerDirectDrawingStop();

    /* 手書き編集中はページのスクロールを禁止 */
if (!window.plannerDrawingScrollLock) {

    window.plannerDrawingScrollLock = {
        bodyOverflow: document.body.style.overflow,
        htmlOverflow: document.documentElement.style.overflow
    };
}

document.body.style.overflow = "hidden";
document.documentElement.style.overflow = "hidden";


    const date =
        localStorage.getItem("oshi_last_planner_date");

    if (!date) {
        alert(I18n.t("plannerDrawingDateMissing"));
        return;
    }

    /* 時間軸と家族レーンを含む描画範囲 */
    const boardRect = board.getBoundingClientRect();

    const familyLanes =
        layout.querySelector(".planner-family-lanes");

    const familyRect =
        familyLanes?.getBoundingClientRect();

    const layoutRect = layout.getBoundingClientRect();

    const bounds = {
        left: Math.min(
            boardRect.left,
            familyRect ? familyRect.left : boardRect.left
        ),
        top: Math.min(
            boardRect.top,
            familyRect ? familyRect.top : boardRect.top
        ),
        right: Math.max(
            boardRect.right,
            familyRect ? familyRect.right : boardRect.right
        ),
        bottom: Math.max(
            boardRect.bottom,
            familyRect ? familyRect.bottom : boardRect.bottom
        )
    };

    const width = Math.max(
        1,
        Math.round(bounds.right - bounds.left)
    );

    const height = Math.max(
        1,
        Math.round(bounds.bottom - bounds.top)
    );

    const layerTop =
        bounds.top - layoutRect.top + layout.scrollTop;

    const layerLeft =
        bounds.left - layoutRect.left + layout.scrollLeft;

    /* 描画レイヤー */
    const layer = document.createElement("div");

    layer.className = "planner-direct-drawing-session";

    Object.assign(layer.style, {
        position: "absolute",
        top: `${layerTop}px`,
        left: `${layerLeft}px`,
        width: `${width}px`,
        height: `${height}px`,
        zIndex: "90",
        pointerEvents: "auto",
        touchAction: "none",
        background: "transparent"
    });

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    Object.assign(canvas.style, {
        display: "block",
        width: "100%",
        height: "100%",
        touchAction: "none",
        cursor: "crosshair",
        pointerEvents: "auto"
    });

    layer.appendChild(canvas);
    layout.appendChild(layer);

    /* 左端固定・アイコンのみのツールバー */
    const toolbar = document.createElement("div");

    toolbar.className = "planner-direct-drawing-toolbar";

    const titleElement =
        document.querySelector("#plannerTitle");

    const dateTitle =
        titleElement?.querySelector(".planner-date-title");

    const holidayTitle =
        titleElement?.querySelector(".planner-holiday");

    const titleRect =
        titleElement?.getBoundingClientRect();

    const dateRect =
        dateTitle?.getBoundingClientRect();

    const holidayRect =
        holidayTitle?.getBoundingClientRect();

    const toolbarTop = Math.ceil(
        Math.max(
            titleRect?.bottom ?? 0,
            dateRect?.bottom ?? 0,
            holidayRect?.bottom ?? 0
        ) + 4
    );

    Object.assign(toolbar.style, {
        position: "fixed",
        top: `${toolbarTop}px`,
        left: "4px",
        zIndex: "9999",
        display: "grid",
        gridTemplateColumns: "repeat(4, 34px)",
        gridTemplateRows: "repeat(2, 34px)",
        gap: "1px",
        alignItems: "center",
        justifyItems: "center",
        padding: "2px",
        borderRadius: "8px",
        background: "#ffffff",
        border: "1px solid #dddddd",
        boxShadow: "0 2px 6px #0002",
        overflow: "visible"
    });

    toolbar.style.touchAction = "auto";

    toolbar.innerHTML = `
        <button type="button"
                data-draw-tool="pen"
                title="${I18n.t("plannerDrawingPen")}"
                aria-label="${I18n.t("plannerDrawingPen")}">✏️</button>

        <button type="button"
                data-draw-tool="eraser"
                title="${I18n.t("plannerDrawingEraser")}"
                aria-label="${I18n.t("plannerDrawingEraser")}">🩹</button>

        <label title="${I18n.t("plannerDrawingColor")}"
               aria-label="${I18n.t("plannerDrawingColor")}"
               style="position:relative;display:flex;align-items:center;justify-content:center;width:34px;height:34px">
            🎨
            <input type="color"
                   class="planner-direct-drawing-color"
                   value="#222222"
                   aria-label="${I18n.t("plannerDrawingPenColor")}"
                   style="position:absolute;inset:0;width:100%;height:100%;opacity:0.01;cursor:pointer">
        </label>

        <select class="planner-direct-drawing-width"
                title="${I18n.t("plannerDrawingLineWidth")}"
                aria-label="${I18n.t("plannerDrawingLineWidth")}"
                style="width:34px;height:30px;padding:0;font-size:12px">
            <option value="2">${I18n.t("plannerDrawingThin")}</option>
            <option value="4" selected>${I18n.t("plannerDrawingMedium")}</option>
            <option value="7">${I18n.t("plannerDrawingThick")}</option>
            <option value="12">${I18n.t("plannerDrawingExtraThick")}</option>
        </select>

        <button type="button"
                data-draw-action="history-toggle"
                title="${I18n.t("plannerDrawingUndo")}・${I18n.t("plannerDrawingRedo")}"
                aria-label="${I18n.t("plannerDrawingUndo")}・${I18n.t("plannerDrawingRedo")}">↔️</button>

        <button type="button"
                data-draw-action="clear"
                title="${I18n.t("plannerDrawingClearAll")}"
                aria-label="${I18n.t("plannerDrawingClearAll")}">🗑</button>

        <button type="button"
                data-draw-action="save"
                title="${I18n.t("save")}"
                aria-label="${I18n.t("save")}">💾</button>

        <button type="button"
                data-draw-action="cancel"
                title="${I18n.t("cancel")}"
                aria-label="${I18n.t("cancel")}"
                style="position:relative;width:34px;height:34px;border:none;background:#f5f5f5;border-radius:5px">
            <span style="position:absolute;left:7px;top:16px;width:20px;height:3px;background:#111;transform:rotate(45deg);border-radius:2px"></span>
            <span style="position:absolute;left:7px;top:16px;width:20px;height:3px;background:#111;transform:rotate(-45deg);border-radius:2px"></span>
        </button>
    `;



    

    toolbar.querySelectorAll("button").forEach(button => {
        Object.assign(button.style, {
            width: "34px",
            height: "34px",
            boxSizing: "border-box",
            padding: "0",
            border: "none",
            borderRadius: "5px",
            background: "#f5f5f5",
            color: "#222222",
            fontSize: "22px",
            fontWeight: "bold",
            lineHeight: "1",
            cursor: "pointer",
            touchAction: "manipulation"
        });
    });

    /* ↩️・↪️の浮き出しメニュー
       absolute配置なので元の8個の配置を崩さない */
    const historyMenu = document.createElement("div");

    historyMenu.className = "planner-drawing-history-menu";

    Object.assign(historyMenu.style, {
        position: "absolute",
        left: "2px",
        top: "calc(100% + 5px)",
        display: "flex",
        gap: "5px",
        padding: "4px",
        borderRadius: "8px",
        background: "#ffffff",
        border: "1px solid #dddddd",
        boxShadow: "0 3px 10px #0002",
        maxHeight: "0",
        opacity: "0",
        overflow: "hidden",
        transform: "translateY(-8px)",
        pointerEvents: "none",
        transition:
            "max-height .22s ease, opacity .22s ease, transform .22s ease",
        boxSizing: "border-box"
    });

    historyMenu.innerHTML = `
        <button type="button"
                data-draw-action="undo"
                title="${I18n.t("plannerDrawingUndo")}"
                aria-label="${I18n.t("plannerDrawingUndo")}">↩️</button>

        <button type="button"
                data-draw-action="redo"
                title="${I18n.t("plannerDrawingRedo")}"
                aria-label="${I18n.t("plannerDrawingRedo")}">↪️</button>
    `;



    historyMenu.querySelectorAll("button").forEach(button => {
        Object.assign(button.style, {
            flex: "0 0 34px",
            width: "34px",
            height: "34px",
            boxSizing: "border-box",
            padding: "0",
            border: "none",
            borderRadius: "5px",
            background: "#f5f5f5",
            color: "#222222",
            fontSize: "22px",
            fontWeight: "bold",
            lineHeight: "1",
            cursor: "pointer",
            touchAction: "manipulation"
        });
    });


    toolbar.appendChild(historyMenu);
    document.body.appendChild(toolbar);

    /* =====================
       🖐️ ツールバー移動用つまみ
    ===================== */

    const dragHandle =
        document.createElement("div");

    dragHandle.textContent = "⠿";

    Object.assign(dragHandle.style, {
        position: "absolute",
        right: "-25px",
        top: "2px",
        width: "23px",
        height: "40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#ffffff",
        border: "1px solid #dddddd",
        borderRadius: "0 6px 6px 0",
        boxShadow: "2px 2px 4px #0002",
        color: "#555555",
        fontSize: "18px",
        cursor: "move",
        touchAction: "none",
        userSelect: "none",
        webkitUserSelect: "none",
        zIndex: "10000"
    });

    toolbar.appendChild(dragHandle);

    let toolbarDragState = null;

    dragHandle.addEventListener(
        "pointerdown",
        event => {

            if (
                event.button !== undefined &&
                event.button !== 0
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const rect =
                toolbar.getBoundingClientRect();

            toolbarDragState = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                startLeft: rect.left,
                startTop: rect.top
            };

            try {
                dragHandle.setPointerCapture(
                    event.pointerId
                );
            } catch (_) {}
        }
    );

    dragHandle.addEventListener(
        "pointermove",
        event => {

            if (
                !toolbarDragState ||
                event.pointerId !==
                    toolbarDragState.pointerId
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const dx =
                event.clientX -
                toolbarDragState.startX;

            const dy =
                event.clientY -
                toolbarDragState.startY;

            const maxLeft =
                Math.max(
                    0,
                    window.innerWidth -
                        toolbar.offsetWidth
                );

            const maxTop =
                Math.max(
                    0,
                    window.innerHeight -
                        toolbar.offsetHeight
                );

            toolbar.style.left =
                `${Math.max(
                    0,
                    Math.min(
                        maxLeft,
                        toolbarDragState.startLeft + dx
                    )
                )}px`;

            toolbar.style.top =
                `${Math.max(
                    0,
                    Math.min(
                        maxTop,
                        toolbarDragState.startTop + dy
                    )
                )}px`;
        }
    );

    function finishToolbarDrag(event) {

        if (
            !toolbarDragState ||
            (
                event &&
                event.pointerId !==
                    toolbarDragState.pointerId
            )
        ) {
            return;
        }

        toolbarDragState = null;
    }

    dragHandle.addEventListener(
        "pointerup",
        finishToolbarDrag
    );

    dragHandle.addEventListener(
        "pointercancel",
        finishToolbarDrag
    );

    dragHandle.addEventListener(
        "lostpointercapture",
        finishToolbarDrag
    );



    
    const context = canvas.getContext("2d");
    
    const session = {
        date,
        layer,
        toolbar,
        canvas,
        context,
        width,
        height,
        strokes: [],
        redoStrokes: [],
        currentStroke: null,
        tool: "pen",
        pointerId: null
    };

    plannerDirectDrawing = session;

    function redraw() {

        context.clearRect(0, 0, width, height);

        session.strokes.forEach(stroke => {
            plannerNoteDrawingDrawStroke(
                context,
                stroke,
                width,
                height
            );
        });

        if (session.currentStroke) {
            plannerNoteDrawingDrawStroke(
                context,
                session.currentStroke,
                width,
                height
            );
        }
    }

    function getPoint(event) {

        const rect = canvas.getBoundingClientRect();

        return {
            x: Math.max(
                0,
                Math.min(1, (event.clientX - rect.left) / rect.width)
            ),
            y: Math.max(
                0,
                Math.min(1, (event.clientY - rect.top) / rect.height)
            )
        };
    }

    /* ペン・消しゴムの切り替え */
    toolbar.querySelectorAll("[data-draw-tool]").forEach(button => {

        button.addEventListener("click", () => {

            session.tool = button.dataset.drawTool;

            toolbar.querySelectorAll("[data-draw-tool]").forEach(item => {
                item.style.background =
                    item === button ? "#f8bbd0" : "#f5f5f5";
            });
        });
    });

    /* 描画開始 */
    canvas.addEventListener("pointerdown", event => {

        if (plannerDirectDrawing !== session) return;
        if (event.button !== undefined && event.button !== 0) return;

        event.preventDefault();
        event.stopPropagation();

        session.pointerId = event.pointerId;

        session.currentStroke = {
            tool: session.tool,
            color: toolbar.querySelector(
                ".planner-direct-drawing-color"
            ).value,
            width: Number(
                toolbar.querySelector(
                    ".planner-direct-drawing-width"
                ).value
            ),
            points: [getPoint(event)]
        };

        try {
            canvas.setPointerCapture(event.pointerId);
        } catch (_) {}

        redraw();
    });

    /* 描画中 */
    canvas.addEventListener("pointermove", event => {

        if (
            plannerDirectDrawing !== session ||
            !session.currentStroke ||
            event.pointerId !== session.pointerId
        ) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        session.currentStroke.points.push(getPoint(event));

        redraw();
    });

    function finishStroke(event) {

        if (
            plannerDirectDrawing !== session ||
            !session.currentStroke
        ) {
            return;
        }

        if (
            event &&
            event.pointerId !== session.pointerId
        ) {
            return;
        }

        if (session.currentStroke.points.length === 1) {
            session.currentStroke.points.push({
                ...session.currentStroke.points[0]
            });
        }

        session.strokes.push(session.currentStroke);

        /* 新しく描いた線がある場合、
           以前のやり直し履歴は無効にする */
        session.redoStrokes = [];

        session.currentStroke = null;
        session.pointerId = null;

        redraw();
    }

    canvas.addEventListener("pointerup", finishStroke);
    canvas.addEventListener("pointercancel", finishStroke);

    /* ツールバーの操作 */
    toolbar.addEventListener("click", event => {

        const button = event.target.closest("button");

        if (!button) return;

        const action = button.dataset.drawAction;

        /* ↔️で履歴メニューを開閉 */
        if (action === "history-toggle") {

            const isOpen =
                historyMenu.dataset.open === "true";

            historyMenu.dataset.open =
                isOpen ? "false" : "true";

            historyMenu.style.maxHeight =
                isOpen ? "0" : "42px";

            historyMenu.style.opacity =
                isOpen ? "0" : "1";

            historyMenu.style.transform =
                isOpen
                    ? "translateY(-8px)"
                    : "translateY(0)";

            historyMenu.style.pointerEvents =
                isOpen ? "none" : "auto";

            return;
        }

        /* ↩️ 最後の線を戻す */
        if (action === "undo") {

            if (session.currentStroke) {
                finishStroke();
            }

            if (session.strokes.length > 0) {
                session.redoStrokes.push(
                    session.strokes.pop()
                );
                redraw();
            }

            return;
        }

        /* ↪️ 戻した線を復元 */
        if (action === "redo") {

            if (session.redoStrokes.length > 0) {
                session.strokes.push(
                    session.redoStrokes.pop()
                );
                redraw();
            }

            return;
        }

        /* 全消去 */
        if (action === "clear") {

            if (!confirm(I18n.t("plannerDrawingClearConfirm"))) {
                return;
            }

            session.strokes = [];
            session.redoStrokes = [];
            session.currentStroke = null;
            session.pointerId = null;

            redraw();
            return;
        }

        /* キャンセル */
        if (action === "cancel") {

            if (confirm(I18n.t("plannerDrawingExitConfirm"))) {
                plannerDirectDrawingStop();
            }

            return;
        }


        /* 保存 */
        if (action === "save") {

            if (session.currentStroke) {
                finishStroke();
            }

            if (session.strokes.length === 0) {
                alert(I18n.t("plannerDrawingNoStrokes"));
                return;
            }

            /* =====================
               ✂️ 実際に書いた範囲を計算
            ===================== */

            const padding = 8;

            let minX = session.width;
            let minY = session.height;
            let maxX = 0;
            let maxY = 0;

            session.strokes.forEach(stroke => {

                if (
                    !Array.isArray(stroke.points) ||
                    stroke.points.length === 0
                ) {
                    return;
                }

                const radius =
                    (Number(stroke.width) || 3) / 2;

                stroke.points.forEach(point => {

                    const x = point.x * session.width;
                    const y = point.y * session.height;

                    minX = Math.min(minX, x - radius);
                    minY = Math.min(minY, y - radius);
                    maxX = Math.max(maxX, x + radius);
                    maxY = Math.max(maxY, y + radius);

                });

            });

            minX = Math.max(0, minX - padding);
            minY = Math.max(0, minY - padding);

            maxX = Math.min(
                session.width,
                maxX + padding
            );

            maxY = Math.min(
                session.height,
                maxY + padding
            );

            const drawingWidth =
                Math.max(1, maxX - minX);

            const drawingHeight =
                Math.max(1, maxY - minY);

            /* =====================
               📐 座標を切り取った範囲に変換
            ===================== */

            const croppedStrokes =
                JSON.parse(
                    JSON.stringify(session.strokes)
                );

            croppedStrokes.forEach(stroke => {

                stroke.points.forEach(point => {

                    point.x =
                        (
                            point.x * session.width -
                            minX
                        ) / drawingWidth;

                    point.y =
                        (
                            point.y * session.height -
                            minY
                        ) / drawingHeight;

                });

            });

            /* =====================
               💾 保存
            ===================== */

            const data = db.load();

            if (!Array.isArray(data.plannerNotes)) {
                data.plannerNotes = [];
            }

            data.plannerNotes.push({

                id: "drawing-" +
                    Date.now() + "-" +
                    Math.random().toString(36).slice(2, 9),

                date: session.date,
                type: "drawing",

                top: minY,
                left: minX,

                width: drawingWidth,
                height: drawingHeight,

                rotation: 0,

                boundsTight: true,

                strokes: croppedStrokes

            });

            db.save(data);

            const savedDate = session.date;

            plannerDirectDrawingStop();

            showPlanner(savedDate);
        }



    });

    /* 背後の予定操作・スワイプにイベントを渡さない */
    [
        "pointerdown",
        "pointermove",
        "pointerup",
        "pointercancel",
        "click",
        "dblclick",
        "touchstart",
        "touchmove",
        "touchend"
    ].forEach(type => {

        layer.addEventListener(type, event => {
            event.stopPropagation();
        });
    });

    redraw();
}

/* 直接描画モードの終了 */
function plannerDirectDrawingStop() {

    const session = plannerDirectDrawing;

    if (session) {
        session.layer?.remove();
        session.toolbar?.remove();
    }

    plannerDirectDrawing = null;

    /* 手書き終了時にスクロールを元に戻す */
    const lock = window.plannerDrawingScrollLock;

    if (lock) {

        document.body.style.overflow =
            lock.bodyOverflow;

        document.documentElement.style.overflow =
            lock.htmlOverflow;

        delete window.plannerDrawingScrollLock;
    }
}


/* =====================================================
   🎨 1日手帳：マイスタンプ
===================================================== */

// スタンプ一覧を開く
async function openPlannerSticker() {

    closePlannerAddMenu();

    plannerNotePlacementMode = "";
    plannerStickerPlacementMode = false;

    await renderPlannerStickerList();

    document.getElementById("plannerStickerMenu").style.display = "flex";
}


// 画像をマイスタンプとして登録
async function plannerStickerFilesSelected(event) {

    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    try {

        const data = db.load();

        if (!Array.isArray(data.plannerStickers)) {
            data.plannerStickers = [];
        }

        for (const file of files) {

            if (!file.type.startsWith("image/")) continue;

            const id =
                "planner_sticker_" +
                Date.now() +
                "_" +
                Math.random().toString(36).slice(2, 10);

            // 画像本体は既存のIndexedDBに保存
            await saveMediaFile(id, file, "sticker");

            // アプリのデータには管理情報だけ保存
            data.plannerStickers.push({
                id,
                name: file.name,
                savedAt: Date.now()
            });
        }

        db.save(data);

        await renderPlannerStickerList();

    } catch (error) {

        console.error("スタンプ登録エラー:", error);
        alert(I18n.t("plannerStickerSaveFailed"));

    } finally {

        // 同じ画像をもう一度選べるようにする
        event.target.value = "";
    }
}




/* =====================================================
   🎨 マイスタンプ・アイコン一覧
===================================================== */

async function renderPlannerStickerList() {

    const list =
        document.getElementById("plannerStickerList");

    if (!list) return;

    list.replaceChildren();

    /* =====================
       最初から使えるスタンプ
    ===================== */

    const defaultStickers = [
        { id: "emoji-heart", emoji: "❤️" },
        { id: "emoji-star", emoji: "⭐" },
        { id: "emoji-flower", emoji: "🌸" },
        { id: "emoji-ribbon", emoji: "🎀" },
        { id: "emoji-sparkles", emoji: "✨" },
        { id: "emoji-music", emoji: "🎵" },
        { id: "emoji-cat", emoji: "🐱" },
        { id: "emoji-rabbit", emoji: "🐰" },
        { id: "emoji-clap", emoji: "👏" },
        { id: "emoji-gift", emoji: "🎁" },
        { id: "emoji-crown", emoji: "👑" },
        { id: "emoji-rainbow", emoji: "🌈" },

        { id: "emoji-laugh", emoji: "😆" },
        { id: "emoji-love", emoji: "😍" },
        { id: "emoji-dog", emoji: "🐶" },
        { id: "emoji-panda", emoji: "🐼" },
        { id: "emoji-penguin", emoji: "🐧" },
        { id: "emoji-wildboar", emoji: "🐗" },
        { id: "emoji-sweat", emoji: "😰" },
        { id: "emoji-peek", emoji: "🫣" },
        { id: "emoji-down", emoji: "⬇️" },
        { id: "emoji-check", emoji: "✅" },
        { id: "emoji-repeat", emoji: "🔁" },
        { id: "emoji-eyes", emoji: "👁️‍🗨️" },
        { id: "emoji-chart", emoji: "💹" },
        { id: "emoji-laughcry", emoji: "😂" }
    ];

    const gridStyle = {
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        gap: "8px",
        width: "100%",
        boxSizing: "border-box"
    };

    const itemStyle = {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "0 0 44px",
        width: "44px",
        height: "44px",
        padding: "0",
        margin: "0",
        border: "none",
        borderRadius: "8px",
        background: "transparent",
        cursor: "pointer",
        fontSize: "32px",
        lineHeight: "1",
        boxSizing: "border-box",
        overflow: "hidden"
    };

    const defaultGrid =
        document.createElement("div");

    Object.assign(defaultGrid.style, gridStyle);

    for (const sticker of defaultStickers) {

        const item =
            document.createElement("div");

        Object.assign(item.style, itemStyle);

        item.textContent = sticker.emoji;
        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");
        item.setAttribute("aria-label", sticker.emoji);

        item.addEventListener("click", () => {
            selectPlannerSticker(sticker.id);
        });

        item.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectPlannerSticker(sticker.id);
            }
        });

        defaultGrid.appendChild(item);
    }

    list.appendChild(defaultGrid);

    /* =====================
       自分で登録した画像スタンプ
    ===================== */

    const data = db.load();

    const stickers =
        Array.isArray(data.plannerStickers)
            ? data.plannerStickers
            : [];

    const myGrid =
        document.createElement("div");

    Object.assign(myGrid.style, {
        ...gridStyle,
        marginTop: "12px"
    });

    for (const sticker of stickers) {

        const media =
            await getMediaFile(sticker.id);

        if (!media || !media.file) continue;

        const imageUrl =
            createMediaURL(media);

        if (!imageUrl) continue;

        const item =
            document.createElement("div");

        Object.assign(item.style, itemStyle);

        item.setAttribute("role", "button");
        item.setAttribute("tabindex", "0");

        item.setAttribute(
            "aria-label",
            sticker.name || I18n.t("plannerStickerTitle")
        );

        const image =
            document.createElement("img");

        image.src = imageUrl;
        image.alt = "";
        image.draggable = false;

        Object.assign(image.style, {
            width: "100%",
            height: "100%",
            objectFit: "contain",
            pointerEvents: "none"
        });

        item.appendChild(image);

        item.addEventListener("click", () => {
            selectPlannerSticker(sticker.id);
        });

        item.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectPlannerSticker(sticker.id);
            }
        });

        myGrid.appendChild(item);
    }

    if (myGrid.childElementCount > 0) {
        list.appendChild(myGrid);
    }
}



// マイスタンプ画面を閉じる
function closePlannerStickerMenu() {

    document.getElementById("plannerStickerMenu").style.display = "none";
}



/* =====================================================
   🎨 選択したスタンプの配置準備
===================================================== */

let plannerSelectedStickerId = "";
let plannerStickerPlacementPosition = null;


function selectPlannerSticker(stickerId) {

    plannerSelectedStickerId = stickerId;

    // 絵文字スタンプか、登録画像スタンプかを判定
    const isEmojiSticker =
        typeof stickerId === "string" &&
        stickerId.startsWith("emoji-");

    plannerSelectedStickerType =
        isEmojiSticker ? "emoji" : "image";

    plannerStickerPlacementMode = true;

    closePlannerStickerMenu();

}






/* =========================
   💖 予定フォームの推し選択
========================= */

function renderEventOshiSelect(){

    const select =
        document.getElementById("event-oshi");

    const guide =
        document.getElementById("event-oshi-guide");

    if(!select || !guide) return;


    // 推し一覧を取得
    const data = db.load();

    const oshiList =
        (data.oshiList || [])
        .filter(oshi => oshi.listed !== false);


    // 選択欄を初期化
    select.innerHTML = "";


    // 推しがいない場合
    if(oshiList.length === 0){

        select.style.display = "none";

        guide.style.display = "block";

        return;

    }


    // 推しがいる場合
    select.style.display = "";

    guide.style.display = "none";


    // 推しを指定しない選択肢
    const defaultOption =
        document.createElement("option");

    defaultOption.value = "";

    defaultOption.textContent =
        "推しを指定しない";

    select.appendChild(defaultOption);


    // 登録済みの推しを追加
    oshiList.forEach(oshi => {

        const option =
            document.createElement("option");

        option.value = oshi.id;

        option.textContent = oshi.name;

        select.appendChild(option);

    });

}


/* =====================
   保存
===================== */



function saveEvent(){

    const start =
        document.getElementById('event-start').value;

    const repeat =
        document.getElementById('event-repeat')?.value || "none";

    const repeatEnd =
        document.getElementById('event-repeat-end')?.value || "never";

    const data = {

        category:
        document.getElementById('event-category').value,

        title:
        document.getElementById('event-title').value,

        // 💖 関連する推しIDを保存
        oshiId:
        document.getElementById('event-oshi')?.value || null,

        start:
        start,

        end:
        document.getElementById('event-end').value,

        place:
        document.getElementById('event-place').value,

        meeting:
        document.getElementById('meeting-time').value,

        companion:
        document.getElementById('companions').value,

        map:
        document.getElementById('map-url').value,

        ticket:
        document.getElementById('ticket-url').value,

        // ★ 持ち物リスト保存
        checklist:
        JSON.parse(JSON.stringify(checklistItems)),

        // 🔁 繰り返し設定保存
        repeat:
        repeat,

        repeatInterval:
        repeat === "interval"
            ? Math.max(1, Number(document.getElementById('event-repeat-interval')?.value) || 1)
            : 1,

        repeatUnit:
        document.getElementById('event-repeat-unit')?.value || "day",

        repeatMonthly:
        repeat === "monthly"
            ? document.getElementById('event-repeat-monthly')?.value || "date"
            : "date",

        repeatWeek:
        Number(document.getElementById('event-repeat-week')?.value || 1),

        repeatWeekday:
        Number(document.getElementById('event-repeat-weekday')?.value ?? 0),

        repeatEnd:
        repeatEnd,

        repeatUntil:
        repeatEnd === "until"
            ? document.getElementById('event-repeat-until')?.value || ""
            : "",

        repeatCount:
        repeatEnd === "count"
            ? Math.max(1, Number(document.getElementById('event-repeat-count')?.value) || 10)
            : 10

    };


    if(!data.title){

        alert("イベント名を入力してください");

        return;

    }


    if(!data.start){

        alert("開始日時を入力してください");

        return;

    }


    if(editingEventId){

        data.id = editingEventId;

        db.updateEvent(data);

        editingEventId = null;

    }else{

        if(!db.addEvent(data)){

            return;

        }

    }


    // 次回入力用に持ち物をリセット
    checklistItems = [];

    renderChecklistEditor();

    closeEventModal();

    clearEventForm();


    displayEventList();

    displaySelectedDateEvents();


    displayHomeSchedule();

    displayUpcomingEvents();

    displayFavoritePhotoCard();

    displayCountdown();


    /* =====================
       保存後の画面更新
    ===================== */

    const plannerPage =
        document.getElementById("plannerPage");

    const calendarPage =
        document.getElementById("calendarPage");


    /* 1日手帳を開いている場合だけ更新 */

    if(
        plannerPage &&
        plannerPage.classList.contains("active") &&
        selectedCalendarDate
    ){

        showPlanner(
            selectedCalendarDate,
            false
        );

    }


    /* カレンダーを開いている場合は
       カレンダーのまま */

    if(
        calendarPage &&
        calendarPage.classList.contains("active")
    ){

        renderCalendar();

    }

}



function clearEventForm(){


    document
    .getElementById(
        'event-title'
    ).value = "";


    document
    .getElementById(
        'event-place'
    ).value = "";


    document
    .getElementById(
        'meeting-time'
    ).value = "";


    document
    .getElementById(
        'companions'
    ).value = "";


    document
    .getElementById(
        'map-url'
    ).value = "";


    document
    .getElementById(
        'ticket-url'
    ).value = "";


}


function displayEventList(){

    const box =
        document.getElementById(
            'event-list'
        );


    if(!box) return;



    let events =
        db.load().events;



    const filter =
        document
        .getElementById(
            'event-filter'
        )
        ?.value || 'all';



    // カテゴリー絞り込み

    if(filter !== 'all'){

        events =
        events.filter(
            e =>
            e.category === filter
        );

    }



    // 日付順

events.sort(
    (a,b)=>
    new Date(a.start)
    -
    new Date(b.start)
);



    if(events.length===0){

        box.innerHTML =
        '該当なし';

        return;

    }




    box.innerHTML =


    events.map(e=>`


<div class="event-card">

<div class="event-card-title">
${getCategoryInfo(e.category)?.icon || "📌"}
${e.title}
</div>

<div>
📅 ${e.start ? e.start.substring(0,10) : ""}
</div>

${e.place ? `
<div>
📍 ${e.place}
</div>
` : ''}

${e.meeting ? `
<div>
⏰ ${e.meeting}
</div>
` : ''}

${e.companion ? `
<div>
👥 ${e.companion}
</div>
` : ''}

<div class="event-button-area">

${e.map ? `
<button
class="map-btn"
onclick="location.href='${e.map}'">
🗺 地図
</button>
` : ''}

${e.ticket ? `
<button
class="map-btn"
onclick="location.href='${e.ticket}'">
🎫 チケット
</button>
` : ''}

<button
class="icon-btn delete-btn"
onclick="deleteEvent(${e.id})">
🗑
</button>

</div>

</div>

`).join('');

}


function deleteEvent(id){

    db.deleteEvent(id);


    displayEventList();

    renderCalendar();

    displayHomeSchedule();

    displaySelectedDateEvents();
    
}



/* =====================
   設定メニュー開閉
===================== */

let openSettingMenu = null;



function toggleSetting(menuId) {

    const menus = [
        "planMenu",
        "themeMenu",
        "holidayMenu",
        "memorialMenu",
        "appTitleMenu",
        "anniversaryMenu",
        "notificationMenu",
        "favoritePhotoMenu",
        "templateMenu",
        "categoryMenu",
        "pageBackgroundContent",
        "storageCapacityMenu",
        "appBackupMenu"


    ];

    // IDに対応するアイコンを取得
    function getSettingIcon(id) {

        if (id === "pageBackgroundContent") {
            return document.getElementById(
                "pageBackgroundContentIcon"
            );
        }

        return document.getElementById(
            id.replace("Menu", "Icon")
        );
    }

    menus.forEach(id => {

        const menu = document.getElementById(id);

        if (!menu) return;

        const icon = getSettingIcon(id);

        if (id !== menuId) return;

        if (menu.style.display === "block") {

            menu.style.display = "none";

            if (icon) {
                icon.textContent = "＋";
            }

            openSettingMenu = null;

        } else {

            // ほかの設定を閉じる
            menus.forEach(otherId => {

                const other =
                    document.getElementById(otherId);

                if (other) {
                    other.style.display = "none";
                }

                const otherIcon =
                    getSettingIcon(otherId);

                if (otherIcon) {
                    otherIcon.textContent = "＋";
                }

            });

            menu.style.display = "block";

            if (icon) {
                icon.textContent = "−";
            }

            openSettingMenu = menuId;
        }

    });

}


/* =====================
   通知設定
===================== */


function toggleNotification(type){


    const data = db.load();


    if(!data.settings.notifications){

        data.settings.notifications = {};

    }


    const n =
        data.settings.notifications;


    if(type === "start"){

        n.start =
            !n.start;


        if(!n.startMinutes){

            n.startMinutes = 5;

        }

    }


    else if(type === "before"){

        n.before =
            !n.before;

    }


    else if(type === "today"){

        n.today =
            !n.today;

    }



    db.save(data);


    updateNotificationButtons();

}


function updateNotificationButtons(){

    const data = db.load();

    if(
        !data.settings.notifications
    )
        return;

    const n =
        data.settings.notifications;


    const beforeBtn =
        document.getElementById(
            "beforeNotificationBtn"
        );

    const todayBtn =
        document.getElementById(
            "todayNotificationBtn"
        );

    const startBtn =
        document.getElementById(
            "startNotificationBtn"
        );


    if(beforeBtn){

        beforeBtn.textContent =
            n.before
            ? I18n.t("settingsNotificationOn")
            : I18n.t("settingsNotificationOff");

    }


    if(todayBtn){

        todayBtn.textContent =
            n.today
            ? I18n.t("settingsNotificationOn")
            : I18n.t("settingsNotificationOff");

    }


    if(startBtn){

        startBtn.textContent =
            n.start
            ? I18n.t("settingsNotificationOn")
            : I18n.t("settingsNotificationOff");

    }


    const beforeTime =
        document.getElementById(
            "beforeNotificationTime"
        );

    if(beforeTime){

        beforeTime.value =
            n.beforeTime || "20:00";

    }


    const todayTime =
        document.getElementById(
            "todayNotificationTime"
        );

    if(todayTime){

        todayTime.value =
            n.todayTime || "09:00";

    }


    const startMinutes =
        document.getElementById(
            "startNotificationMinutes"
        );

    if(startMinutes){

        startMinutes.value =
            n.startMinutes || 5;

    }

}

document.addEventListener(
"change",
function(e){


    if(
        e.target.id ===
        "beforeNotificationTime"
    ){

        const data = db.load();

        data.settings.notifications.beforeTime =
            e.target.value;

        db.save(data);

    }




    if(
        e.target.id ===
        "todayNotificationTime"
    ){

        const data = db.load();

        data.settings.notifications.todayTime =
            e.target.value;

        db.save(data);

    }




    if(
        e.target.id ===
        "startNotificationMinutes"
    ){

        const data = db.load();


        data.settings.notifications.startMinutes =
            Number(e.target.value);


        db.save(data);

    }


});


/* =====================
   起動
===================== */


window.onload =
async function(){

    /* =====================
       ホームHTML読み込み
    ===================== */

    await loadHtml(
        "home",
        "home.html"
    );

    /* ホームHTMLを現在の言語に翻訳 
    I18n.translatePage(); */


    /* =====================
       ホームHTMLが入った直後に
       ホームを表示
    ===================== */

    displayHomeSchedule();
    displayUpcomingEvents();
    displayFavoritePhotoCard();
    displayCountdown();


    /* =====================
       その他HTML読み込み
    ===================== */

    await loadHtml(
        "homeMenuContainer",
        "home-menu.html"
    );

    await loadHtml(
        "plannerContainer",
        "planner.html"
    );

    /* 1日手帳HTMLを現在の言語に翻訳 
    I18n.translatePage();*/


    await loadHtml(
        "calendarContainer",
        "calendar.html"
    );
    
    
    await loadHtml(
        "settingsContainer", 
        "settings.html"
    );

    /* 💾 バックアップ復元機能を初期化 */
    if(typeof initRestoreBackupUI === "function"){
    initRestoreBackupUI();
    }

    initFavoritePhotoSettings();


    /* 🎨 保存済みのページ別背景を反映 */
    await loadPageBackgroundSettings();

    refreshCurrentTheme();



    await loadHtml(
        "aboutAppContainer",
        "about.html"
    );

    await loadHtml(
        "anniversaryContainer",
        "anniversary.html"
    );



    await loadHtml(
    "favoritePhotoContainer",
    "favorites-photo.html"
    );


    displayFavoritePhotos();



    await loadHtml(
    "oshiContainer",
    "oshi.html"
    );


    /* =====================
       初期化
    ===================== */

    initializeCategories();

    await loadMaster();
    
    initOshiList();


    /* =====================
       イベント
    ===================== */

    displayEventList();


    /* =====================
       カレンダー
    ===================== */

    renderCalendar();


    /* =====================
       通知
    ===================== */

    updateNotificationButtons();

    await initNotification();


    /* =====================
       カテゴリ
    ===================== */

    displayCategories();

    updateEventCategoryOptions();


    /* =====================
       プラン
    ===================== */

    updatePlanDisplay();

    displayPlans();


    /* =====================
       テンプレート
    ===================== */

    displayTemplateList();

    updateTemplateSelect();

    initAppTitle();


    /* =====================
   再読み込み時に
   最後に開いていたページを復元
    ===================== */

    const lastPage = localStorage.getItem("oshi_last_page");

            if(lastPage){

            const targetPage =
            document.getElementById(lastPage);

        if(targetPage){

            document
            .querySelectorAll(".page")
            .forEach(page => {
                page.classList.remove("active");
            });

            targetPage.classList.add("active");

            setHomeMenuButton("open");


            /* カレンダー */
            if(lastPage === "calendarPage"){

            renderCalendar();

            }


            /* 1日手帳 */
            if(lastPage === "plannerPage"){

            const savedDate =
                localStorage.getItem(
                    "oshi_last_planner_date"
                );

            if(
                savedDate &&
                typeof showPlanner === "function"
            ){

                selectedCalendarDate =
                    savedDate;

                showPlanner(
                    savedDate,
                    false
                );

            }

            }


            /* 推し */
            if(lastPage === "oshiPage"){

            if(
                typeof loadOshiPage === "function"
            ){

                loadOshiPage();

            }
            }


            /* お気に入り */
            if(lastPage === "favoritePage"){

            if(
                typeof favoritePhotoRender === "function"
            ){

                favoritePhotoRender();

            }

            }


            /* お金 */
            if(lastPage === "moneyPage"){

            if(
                typeof loadMoneyPage === "function"
            ){
                loadMoneyPage();
            }
            }


            /* ホーム */
            if(lastPage === "home"){

            displayHomeSchedule();
            displayUpcomingEvents();
            displayFavoritePhotoCard();
            favoritePhotoUpdateHomeCount();
            displayCountdown();

            }

        }
    }

    /* =====================
       全HTML読み込み完了後に翻訳
    ===================== */

    I18n.translatePage();





};

/* =====================
   HTML読込
===================== */

async function loadHtml(id, file){

    try {

        const response = await fetch(file);

        if(!response.ok){
            throw new Error(
                `${file} の読み込みに失敗しました: ${response.status}`
            );
        }

        const html = await response.text();

        const container =
            document.getElementById(id);

        if(!container){
            throw new Error(
                `HTML内に ${id} が見つかりません`
            );
        }

        container.innerHTML = html;


    } catch(error){

        console.error(
            `★★★★★ ${file} 読み込み失敗 ★★★★★`,
            error
        );

        // ここで起動処理全体を止めない
        return false;
    }

    return true;
}




function openEventSelectModal(){

    const list =
        document.getElementById(
            "eventSelectList"
        );

    if(!list) return;


    // 保存されている予定を取得
    const allEvents =
        db.load().events || [];


    // 推し別カレンダーの場合は対象の推しに限定
    const currentOshiId =
        window.currentCalendarOshiId
            ? String(window.currentCalendarOshiId)
            : null;

    const events =
        currentOshiId
            ? allEvents.filter(e =>
                String(e.oshiId || "") === currentOshiId
            )
            : allEvents;


    // 長押しした日の範囲
    const rangeStart =
        new Date(menuDate + "T00:00:00");

    const rangeEnd =
        new Date(rangeStart);

    rangeEnd.setDate(
        rangeEnd.getDate() + 1
    );


    // 選択日に発生する予定を取得
    const occurrences =
        events.flatMap(event => {

            return getRecurringEventOccurrences(
                event,
                rangeStart,
                rangeEnd
            )

            .filter(occurrence =>
                occurrence.occurrenceDate === menuDate
            )

            .map(occurrence => ({

                ...event,

                occurrenceStart:
                    occurrence.start

            }));

        })

        .sort(
            (a, b) =>
                a.occurrenceStart -
                b.occurrenceStart
        );


    // 予定がない場合
    if(occurrences.length === 0){

        alert("予定がありません");

        return;

    }


    // 編集候補を表示
    list.innerHTML =

    occurrences.map(e=>`

        <button
        onclick="selectEvent(${e.id})">

        ${getCategoryInfo(e.category)?.icon || "📌"}
        ${e.title}

        </button>
        <br>

    `).join('');


    document.getElementById(
        "eventSelectModal"
    ).style.display = "block";

}


function closeEventSelectModal(){



    document.getElementById(
        "eventSelectModal"
    ).style.display = "none";

}

function selectEvent(id){

    selectedEventId = id;

    closeEventSelectModal();

    const event =
        db.load().events.find(
            e => e.id === selectedEventId
        );

    if(!event) return;

    editingEventId = event.id;

    document.getElementById("event-category").value = event.category;
    document.getElementById("event-title").value = event.title;

    // 💖 推し選択欄を生成
    renderEventOshiSelect();

    // 💖 登録済みの推しを復元
    document.getElementById("event-oshi").value =
        event.oshiId || "";

    document.getElementById("event-start").value = event.start || "";
    document.getElementById("event-end").value = event.end || "";
    document.getElementById("event-place").value = event.place || "";
    document.getElementById("meeting-time").value = event.meeting || "";
    document.getElementById("companions").value = event.companion || "";
    document.getElementById("map-url").value = event.map || "";
    document.getElementById("ticket-url").value = event.ticket || "";

    // 持ち物を復元
    checklistItems = event.checklist
        ? JSON.parse(JSON.stringify(event.checklist))
        : [];

    renderChecklistEditor();

    loadTemplateSelect();

    document.getElementById("templateSelect").value = "";

    document.getElementById("eventFormModal").style.display = "block";

}


function closeEventModal(){

    document.getElementById(
        "eventFormModal"
    ).style.display = "none";

    editingEventId = null;

    clearEventForm();

}

function closeCopySelectModal(){

    document.getElementById(
        "copySelectModal"
    ).style.display = "none";

}

function updatePlanDisplay(){

    const data = db.load();

    const planKey = data.settings.plan;

    const plan = PLAN[planKey];

    const planNames = {
        free: I18n.t("settingsPlanFree"),
        premium: I18n.t("settingsPlanPremium"),
        vip: I18n.t("settingsPlanVip")
    };

    const planName =
        planNames[planKey] || plan.name;

    const text =
        plan.eventLimit === Infinity

        ? `${I18n.t("settingsPlanCurrent")}${planName}${I18n.t("settingsPlanUnlimited")}`

        : `${I18n.t("settingsPlanCurrent")}${planName}${I18n.t("settingsPlanLimitedStart")}${plan.eventLimit}${I18n.t("settingsPlanEventUnit")}${plan.oshiLimit}${I18n.t("settingsPlanOshiUnit")}`;

    document.getElementById(
        "current-plan"
    ).textContent = text;

}

function displayPlans(){

    const data = db.load();

    const current = data.settings.plan;

    const box =
        document.getElementById("planList");

    if(!box) return;

    box.innerHTML = "";

    Object.keys(PLAN).forEach(key=>{

        const p = PLAN[key];

        const planNames = {
            free: I18n.t("settingsPlanFree"),
            premium: I18n.t("settingsPlanPremium"),
            vip: I18n.t("settingsPlanVip")
        };

        const planName =
            planNames[key] || p.name;

        const eventText =
            p.eventLimit === Infinity
            ? I18n.t("settingsPlanUnlimitedLabel")
            : p.eventLimit + I18n.t("settingsPlanCountUnit");

        const oshiText =
            p.oshiLimit === Infinity
            ? I18n.t("settingsPlanUnlimitedLabel")
            : p.oshiLimit + I18n.t("settingsPlanCountUnit");

        box.innerHTML += `

<div class="plan-card">

<h3>${planName}</h3>

<p>
${I18n.t("settingsPlanPrice")}${p.price}${I18n.t("settingsPlanCurrency")}${I18n.t("settingsPlanPeriod")}
</p>

<p>
${I18n.t("settingsPlanEvents")}${eventText}
</p>

<p>
${I18n.t("settingsPlanOshi")}${oshiText}
</p>

${
current===key

?

`<button disabled>${I18n.t("settingsPlanCurrentlyUsing")}</button>`

:

`<button onclick="changePlan('${key}')">
${I18n.t("settingsPlanView")}
</button>`

}

</div>

`;

    });

}

function changePlan(plan){

    const data = db.load();

    data.settings.plan = plan;

    db.save(data);

    updatePlanDisplay();

    displayPlans();

}



/* =====================
   イベント詳細表示
===================== */
/* =====================
   イベント詳細表示
===================== */
function openEventDetail(id){

    const event =
        db.load().events.find(e => e.id === id);

    if(!event) return;

    currentDetailEventId = id;

    const modal = document.getElementById("eventDetailModal");
    const title = document.getElementById("detail-title");
    const content = document.getElementById("detail-content");
    const checklist = document.getElementById("detail-checklist");

    const mapBtn = document.getElementById("detailMapBtn");
    const ticketBtn = document.getElementById("detailTicketBtn");

    const category = getCategoryInfo(event.category);

    title.innerHTML =
        `${category?.icon || "📌"} ${event.title}`;

    content.innerHTML = `

<div class="detail-card">

<div class="detail-row">
<span class="detail-icon">📅</span>
<span>${event.start ? event.start.substring(0,10) : ""}</span>
</div>

${
event.start
?
`<div class="detail-row">
<span class="detail-icon">🕕</span>
<span>
${event.start.substring(11,16)}
${event.end ? " ～ " + event.end.substring(11,16) : ""}
</span>
</div>`
:""
}

${
event.place
?
`<div class="detail-row">
<span class="detail-icon">📍</span>
<span>${event.place}</span>
</div>`
:""
}

${
event.meeting
?
`<div class="detail-row">
<span class="detail-icon">🤝</span>
<span>${event.meeting}</span>
</div>`
:""
}

${
event.companion
?
`<div class="detail-row">
<span class="detail-icon">👥</span>
<span>${event.companion}</span>
</div>`
:""
}

</div>

`;

    // 持ち物表示
    if(event.checklist && event.checklist.length){

        checklist.innerHTML = event.checklist.map(item => `
<div class="check-item">

<input
type="checkbox"
${item.checked ? "checked" : ""}
disabled>

<span class="check-text">
${item.text}
</span>

</div>
`).join("");

    }else{

        checklist.innerHTML = `
<div class="check-empty">
持ち物はありません
</div>
`;

    }

    if(event.map){

        mapBtn.style.display="inline-block";

        mapBtn.onclick=()=>window.open(event.map,"_blank");

    }else{

        mapBtn.style.display="none";

        mapBtn.onclick=null;

    }

    if(event.ticket){

        ticketBtn.style.display="inline-block";

        ticketBtn.onclick=()=>window.open(event.ticket,"_blank");

    }else{

        ticketBtn.style.display="none";

        ticketBtn.onclick=null;

    }

    modal.style.display="block";

}

function closeEventDetail(){

    document.getElementById(
        "eventDetailModal"
    ).style.display="none";

}

function editCurrentEvent(){

    closeEventDetail();

    setTimeout(function(){

        selectEvent(currentDetailEventId);

    },100);

}

function deleteCurrentEvent(){

    if(!confirm("この予定を削除しますか？"))
        return;

    db.deleteEvent(currentDetailEventId);

    closeEventDetail();

    displayEventList();

    renderCalendar();

    displayHomeSchedule();

    displayUpcomingEvents();

    displayCountdown();

}



let checklistItems = [];

let templateItems = [];
let editingTemplateId = null;

function addChecklistItem(){

    const input = document.getElementById("newChecklistItem");

    const text = input.value.trim();

    if(!text) return;

    checklistItems.push({
        text:text,
        checked:false
    });

    input.value="";

    renderChecklistEditor();

}

function removeChecklistItem(index){

    checklistItems.splice(index,1);

    renderChecklistEditor();

}

function toggleChecklistItem(index,checked){

    checklistItems[index].checked = checked;

}


function renderChecklistEditor(){

    const box = document.getElementById("checklistContainer");

    if(!box) return;

    if(checklistItems.length === 0){

        box.innerHTML = `
            <div class="check-empty">
                持ち物はありません
            </div>
        `;

        return;

    }

    let html = "";

    checklistItems.forEach((item,index)=>{

        html += `

<div class="check-item">

    <input
        type="checkbox"
        ${item.checked ? "checked" : ""}
        onchange="toggleChecklistItem(${index},this.checked)">

    <span class="check-text">
        ${item.text}
    </span>

    <button
        type="button"
        class="check-delete"
        onclick="removeChecklistItem(${index})">
        🗑️
    </button>

</div>

`;

    });

    box.innerHTML = html;

}


function addTemplate(){

    const name =
        document.getElementById("template-name").value.trim();

    if(!name){

        alert(
            I18n.t("settingsTemplateNameRequired")
        );

        return;

    }

    const data = db.load();

    if(!data.settings.checklistTemplates){

        data.settings.checklistTemplates=[];

    }

    data.settings.checklistTemplates.push({

        id:Date.now(),

        name:name,

        items:[]

    });

    db.save(data);

    document.getElementById("template-name").value="";

    displayTemplateList();

}

function displayTemplateList(){

    const box =
        document.getElementById("template-list");

    if(!box) return;

    const data = db.load();

    const list =
        data.settings.checklistTemplates || [];

    if(list.length === 0){

        box.textContent =
            I18n.t("settingsTemplateEmpty");

        return;

    }

    box.innerHTML = list.map(t=>`

<div class="item">

    <button
        onclick="openTemplateEditor(${t.id})">

        👜 ${t.name}

    </button>

</div>

`).join("");

}

function updateTemplateSelect(){

    const select =
        document.getElementById("templateSelect");

    if(!select) return;

    const data = db.load();

    const list =
        data.settings.checklistTemplates || [];

    select.innerHTML =
        '<option value="">テンプレートを選択</option>';

    list.forEach(t=>{

        select.innerHTML +=
        `<option value="${t.id}">
            ${t.name}
        </option>`;

    });

}



function openTemplateEditor(id){

    const data = db.load();

    const template =
        data.settings.checklistTemplates.find(
            t => t.id === id
        );

    if(!template) return;

    editingTemplateId = id;

    templateItems = JSON.parse(
        JSON.stringify(template.items || [])
    );

    document.getElementById(
        "templateEditorTitle"
    ).textContent =
        "👜 " + template.name;

    renderTemplateItems();

    document.getElementById(
        "templateEditorModal"
    ).style.display = "block";

}


function closeTemplateEditor(){

    const modal =
        document.getElementById(
            "templateEditorModal"
        );

    if(modal){

        modal.style.display = "none";

    }

}


function renderTemplateItems(){

    const box =
        document.getElementById("templateEditorList");

    if(!box) return;

    if(templateItems.length === 0){

        box.innerHTML =
        `<div class="check-empty">${I18n.t("settingsTemplateItemsEmpty")}</div>`;

        return;

    }

    box.innerHTML = templateItems.map((item,index)=>`

<div class="check-item">

<input
type="checkbox"
disabled>

<span class="check-text">

${item.text}

</span>

<button
type="button"
class="check-delete"
onclick="removeTemplateItem(${index})">

🗑️

</button>

</div>

`).join("");

}


function removeTemplateItem(index){

    templateItems.splice(index,1);

    renderTemplateItems();

}

function addTemplateItem(){

    const input =
        document.getElementById("newTemplateItem");

    const text =
        input.value.trim();

    if(!text) return;

    templateItems.push({

        text:text,
        checked:false

    });

    input.value="";

    renderTemplateItems();

}


function saveTemplate(){

    const data = db.load();

    const template =
        data.settings.checklistTemplates.find(
            t => t.id === editingTemplateId
        );

    if(!template) return;

    template.items = JSON.parse(
        JSON.stringify(templateItems)
    );

    db.save(data);

    closeTemplateEditor();

    displayTemplateList();

}

function loadTemplateSelect(){

    const select =
        document.getElementById("templateSelect");

    if(!select) return;

    const data = db.load();

    const list =
        data.settings.checklistTemplates || [];

    select.innerHTML =
        `<option value="">${I18n.t("settingsTemplateSelect")}</option>` +
        list.map(t=>`
<option value="${t.id}">
${t.name}
</option>
`).join("");

}

function applyTemplate(){

    const select =
        document.getElementById("templateSelect");

    if(!select.value) return;

    const data = db.load();

    const template =
        data.settings.checklistTemplates.find(
            t=>t.id==select.value
        );

    if(!template) return;

    checklistItems =
        JSON.parse(
            JSON.stringify(template.items || [])
        );

    renderChecklistEditor();

}



function openDayMemory() {
    const modal = document.getElementById("plannerShareModal");

    if (!modal) {
        alert(I18n.t("plannerShareModalMissing"));
        return;
    }

    modal.style.display = "block";
}

function plannerShareCloseModal() {
    const modal = document.getElementById("plannerShareModal");

    if (modal) {
        modal.style.display = "none";
    }
}

function plannerShareFamilyLaneIsVisible() {
    const lanes = document.querySelector(
        "#plannerTimeline .planner-family-lanes"
    );

    if (!lanes) {
        return false;
    }

    const style = window.getComputedStyle(lanes);

    return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        lanes.getClientRects().length > 0
    );
}

function plannerShareChooseFamily(includeFamily) {
    const familyVisible = plannerShareFamilyLaneIsVisible();

    plannerShareCloseModal();

    // 家族予定を含めたいのに、家族レーンが非表示
    if (includeFamily && !familyVisible) {
        alert(I18n.t("plannerShareFamilyLaneRequired"));
        return;
    }

    // 家族予定を除外したいのに、家族レーンが表示中
    if (!includeFamily && familyVisible) {
        alert(I18n.t("plannerSharePersonalLaneRequired"));
        return;
    }

    plannerCreateScheduleImage(includeFamily);
}


/* =========================================
   📤 1日手帳の予定画像を作成
   html2canvas版
   ・元画面のスクロール位置を変更しない
   ・予定と時間軸を画像化する
   ・家族レーンは選択に応じて処理する
========================================= */


async function plannerCreateScheduleImage(includeFamily) {
    if (typeof window.html2canvas !== "function") {
        alert(
            "画像生成ライブラリを読み込めませんでした。\n" +
            "インターネット接続とCDNの読み込みを確認してください。"
        );
        return;
    }

    const originalTimeline = document.getElementById("plannerTimeline");
    const originalTitle = document.getElementById("plannerTitle");
    const originalPlanner = document.getElementById("dayPlanner");

    if (!originalTimeline || !originalTitle || !originalPlanner) {
        alert("1日手帳の表示が見つかりません。");
        return;
    }

    const originalLayout = originalTimeline.querySelector(".planner-layout");

    if (!originalLayout) {
        alert("予定の表示領域が見つかりません。");
        return;
    }

    let exportRoot = null;
    let exportPhotoUrls = [];

    try {
        const layoutRect = originalLayout.getBoundingClientRect();

        const width = Math.ceil(
            Math.max(originalLayout.scrollWidth, layoutRect.width)
        );

        exportRoot = document.createElement("div");
        exportRoot.id = "plannerScheduleExportTemp";

        Object.assign(exportRoot.style, {
            position: "fixed",
            left: "-100000px",
            top: "0",
            width: width + "px",
            height: "auto",
            overflow: "visible",
            background: "#ffffff",
            color: "#222222",
            zIndex: "-1",
            pointerEvents: "none"
        });

        const titleClone = originalTitle.cloneNode(true);
        const timelineClone = originalTimeline.cloneNode(true);

        // 記念日バブルはタイトルの兄弟要素なので、別に複製する
        const originalBadge = originalPlanner.querySelector(
            ".planner-anniversary-badge"
        );

        const badgeClone = originalBadge
            ? originalBadge.cloneNode(true)
            : null;

        titleClone.style.position = "relative";
        titleClone.style.top = "0";
        titleClone.style.width = width + "px";
        titleClone.style.transform = "none";

        if (badgeClone) {
            badgeClone.style.position = "relative";
            badgeClone.style.top = "0";
            badgeClone.style.left = "0";
            badgeClone.style.transform = "none";
        }

        timelineClone.style.width = width + "px";
        timelineClone.style.height = "auto";
        timelineClone.style.maxHeight = "none";
        timelineClone.style.overflow = "visible";
        timelineClone.style.transform = "none";

        // 複製側の不要な操作ボタンだけを除外
        timelineClone.querySelectorAll(
            ".planner-event button"
        ).forEach(button => button.remove());

        // 家族レーンを含めない場合は複製側だけ変更
        const clonedLayout = timelineClone.querySelector(".planner-layout");

        if (!includeFamily) {
            timelineClone.querySelectorAll(
                ".planner-family-lanes"
            ).forEach(element => element.remove());

            if (clonedLayout) {
                clonedLayout.style.paddingTop = "0";
            }
        }

        // 共有画像内の家族予定名を縦書き用に変換
        // 元の1日手帳には影響させない
        if (includeFamily) {
            timelineClone.querySelectorAll(
                ".planner-family-event-title"
            ).forEach(title => {
                const text = title.textContent || "";
                title.textContent = "";

                Object.assign(title.style, {
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    writingMode: "horizontal-tb",
                    textOrientation: "mixed",
                    whiteSpace: "normal",
                    overflow: "hidden",
                    lineHeight: "1.2"
                });

                Array.from(text).forEach(character => {
                    const span = document.createElement("span");
                    span.textContent = character;

                    Object.assign(span.style, {
                        display: "block",
                        flex: "0 0 auto",
                        writingMode: "horizontal-tb",
                        transform: "none"
                    });

                    title.appendChild(span);
                });
            });
        }

        // 固定高・スクロール制限を複製側で解除
        timelineClone.querySelectorAll(
            ".planner-layout, .planner-board, " +
            ".planner-times, .planner-family-lanes"
        ).forEach(element => {
            element.style.maxHeight = "none";
            element.style.overflow = "visible";
        });

        exportRoot.appendChild(titleClone);

        if (badgeClone) {
            exportRoot.appendChild(badgeClone);
        }

        exportRoot.appendChild(timelineClone);
        document.body.appendChild(exportRoot);


        // レイアウト計算を待つ
        await new Promise(resolve =>
            requestAnimationFrame(() =>
                requestAnimationFrame(resolve)
            )
        );

        // ========================================
        // ✍️ 共有画像用の手書きメモを再描画
        // Canvasの描画内容はcloneNodeでは複製されないため、
        // 保存データから複製側のCanvasに描き直す
        // ========================================

        const drawingData = db.load();

        const drawingNotes = Array.isArray(
            drawingData?.plannerNotes
        )
            ? drawingData.plannerNotes
            : [];

        timelineClone.querySelectorAll(
            ".planner-drawing-group"
        ).forEach(group => {

            const noteId = group.dataset.noteId;

            const note = drawingNotes.find(item =>
                String(item.id) === String(noteId) &&
                item.type === "drawing"
            );

            const drawingCanvas = group.querySelector(
                ".planner-drawing-group-canvas"
            );

            if (
                !note ||
                !drawingCanvas ||
                typeof plannerNoteDrawingDrawStroke !== "function"
            ) {
                return;
            }

            const noteWidth = Math.max(
                30,
                Number(note.width) || 180
            );

            const noteHeight = Math.max(
                30,
                Number(note.height) || 120
            );

            const pixelRatio = window.devicePixelRatio || 1;

            drawingCanvas.width = Math.max(
                1,
                Math.round(noteWidth * pixelRatio)
            );

            drawingCanvas.height = Math.max(
                1,
                Math.round(noteHeight * pixelRatio)
            );

            drawingCanvas.style.width =
                noteWidth + "px";

            drawingCanvas.style.height =
                noteHeight + "px";

            const context = drawingCanvas.getContext("2d");

            if (!context) {
                return;
            }

            context.setTransform(
                pixelRatio,
                0,
                0,
                pixelRatio,
                0,
                0
            );

            context.clearRect(
                0,
                0,
                noteWidth,
                noteHeight
            );

            (Array.isArray(note.strokes) ? note.strokes : [])
                .forEach(stroke => {
                    plannerNoteDrawingDrawStroke(
                        context,
                        stroke,
                        noteWidth,
                        noteHeight
                    );
                });
        });



// ========================================
// 📷 共有画像用写真をCanvas画像に変換
// ========================================

const exportPhotoData = db.load();

const exportPhotos = Array.isArray(exportPhotoData?.plannerPhotos)
    ? exportPhotoData.plannerPhotos
    : [];

const clonedPhotos = [
    ...timelineClone.querySelectorAll(
        ".planner-photo-box"
    )
];

await Promise.all(
    clonedPhotos.map(async photoBox => {

        const photoId = photoBox.dataset.photoId;

        if (!photoId) return;

        const savedPhoto = exportPhotos.find(item =>
            String(item.id) === String(photoId)
        );

        if (!savedPhoto) return;

        const photoImage = photoBox.querySelector(
            ".planner-free-photo"
        );

        if (!photoImage) return;

        try {

            const media = await getMediaFile(savedPhoto.id);

            if (!media?.file) {
                console.error(
                    "共有用写真がIndexedDBにありません:",
                    photoId
                );
                return;
            }

            const newURL = URL.createObjectURL(media.file);

            exportPhotoUrls.push(newURL);

            // IndexedDBから写真を読み込む
            await new Promise((resolve, reject) => {

                photoImage.onload = resolve;

                photoImage.onerror = () => {
                    reject(new Error("写真の読み込みに失敗しました"));
                };

                photoImage.src = newURL;

                if (
                    photoImage.complete &&
                    photoImage.naturalWidth > 0
                ) {
                    resolve();
                }
            });

            const naturalWidth = photoImage.naturalWidth;
            const naturalHeight = photoImage.naturalHeight;

            if (!naturalWidth || !naturalHeight) return;

            // Canvasに写真を描き込む
            const canvas = document.createElement("canvas");

            const crop = savedPhoto.crop;

            let sx = 0;
            let sy = 0;
            let sw = 1;
            let sh = 1;

            if (crop) {

                sx = Math.max(
                    0,
                    Math.min(0.99, Number(crop.x) || 0)
                );

                sy = Math.max(
                    0,
                    Math.min(0.99, Number(crop.y) || 0)
                );

                sw = Math.max(
                    0.01,
                    Math.min(1 - sx, Number(crop.width) || 1)
                );

                sh = Math.max(
                    0.01,
                    Math.min(1 - sy, Number(crop.height) || 1)
                );
            }

            const sourceX = Math.round(naturalWidth * sx);
            const sourceY = Math.round(naturalHeight * sy);

            const sourceWidth = Math.max(
                1,
                Math.round(naturalWidth * sw)
            );

            const sourceHeight = Math.max(
                1,
                Math.round(naturalHeight * sh)
            );

            canvas.width = sourceWidth;
            canvas.height = sourceHeight;

            const context = canvas.getContext("2d");

            if (!context) return;

            context.drawImage(
                photoImage,
                sourceX,
                sourceY,
                sourceWidth,
                sourceHeight,
                0,
                0,
                sourceWidth,
                sourceHeight
            );

            // Blob URLではなくData URLに置き換える
            photoImage.src = canvas.toDataURL("image/png");

            await new Promise(resolve => {

                if (
                    photoImage.complete &&
                    photoImage.naturalWidth > 0
                ) {
                    resolve();
                    return;
                }

                photoImage.onload = resolve;
                photoImage.onerror = resolve;
            });

            console.log(
                "共有画像：Canvas変換完了",
                photoId,
                photoImage.naturalWidth,
                photoImage.naturalHeight
            );

        } catch (error) {

            console.error(
                "共有画像：Canvas変換エラー",
                photoId,
                error
            );
        }
    })
);






        // ヘッダーの下端を実際の表示位置から計測する
        const rootRect = exportRoot.getBoundingClientRect();

        let headerBottom = Math.max(
            titleClone.getBoundingClientRect().bottom,
            badgeClone
                ? badgeClone.getBoundingClientRect().bottom
                : 0
        );

        if (includeFamily) {
            timelineClone.querySelectorAll(
                ".planner-family-lane-header"
            ).forEach(header => {
                headerBottom = Math.max(
                    headerBottom,
                    header.getBoundingClientRect().bottom
                );
            });
        }

        const exportHeight = Math.ceil(exportRoot.scrollHeight);

        const headerRatio = Math.max(
            0,
            Math.min(
                1,
                (headerBottom - rootRect.top) /
                    Math.max(1, exportHeight)
            )
        );



        // ========================================
// 📷 共有画像：撮影直前の写真状態を確認
// ========================================

timelineClone.querySelectorAll(
    ".planner-photo-box"
).forEach((photoBox, index) => {

    const img = photoBox.querySelector(
        ".planner-free-photo"
    );

    const rect = photoBox.getBoundingClientRect();
    const style = getComputedStyle(photoBox);

    console.log("撮影直前：写真", index + 1, {
        src: img?.src,
        complete: img?.complete,
        naturalWidth: img?.naturalWidth,
        naturalHeight: img?.naturalHeight,
        display: style.display,
        visibility: style.visibility,
        opacity: style.opacity,
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left
    });
});



        const canvas = await window.html2canvas(exportRoot, {
            backgroundColor: "#ffffff",
            scale: Math.min(
                2,
                Math.sqrt(
                    16000000 /
                    Math.max(1, width * exportHeight)
                )
            ),
            useCORS: true,
            logging: false,
            width,
            height: exportHeight,
            windowWidth: Math.max(
                document.documentElement.clientWidth,
                width
            ),
            windowHeight: Math.max(
                window.innerHeight,
                exportHeight
            ),
            scrollX: 0,
            scrollY: 0
        });

        const blob = await new Promise(resolve => {
            canvas.toBlob(resolve, "image/png");
        });

        if (!blob) {
            throw new Error("PNG画像を作成できませんでした。");
        }

        // 実際の画像ピクセル数に変換して渡す
        const headerHeight = Math.max(
            0,
            Math.min(
                canvas.height,
                Math.round(headerRatio * canvas.height)
            )
        );

        plannerShowScheduleImage(blob, headerHeight);

    } catch (error) {
        console.error("1日手帳の画像生成エラー:", error);

        alert(
            "画像を作成できませんでした。\n" +
            "コンソールのエラーを確認してください。"
        );

    } finally {
        // 元の1日手帳には触れず、複製だけを削除
        if (exportRoot) {
            exportRoot.remove();
        }

        // 共有画像用に作った写真URLを解放
        exportPhotoUrls.forEach(url => {
            URL.revokeObjectURL(url);
        });
    }



}


/* =========================================
   🖼️ 画像プレビュー・保存・共有
========================================= */
function plannerShowScheduleImage(blob, headerHeight = 0) {
    const oldModal = document.getElementById(
        "plannerScheduleImageModal"
    );

    if (oldModal) {
        if (oldModal.dataset.imageUrl) {
            URL.revokeObjectURL(oldModal.dataset.imageUrl);
        }

        if (oldModal.dataset.resultUrl) {
            URL.revokeObjectURL(oldModal.dataset.resultUrl);
        }

        oldModal.remove();
    }

    const originalUrl = URL.createObjectURL(blob);

    let currentBlob = blob;
    let currentUrl = originalUrl;
    let resultUrl = null;

    let cropRanges = [];
    let cropMode = false;
    let waitingForRange = false;
    let activeRangeIndex = -1;

    let dragStartY = null;
    let dragCurrentY = null;
    let editingEdge = null;
    let pointerMoved = false;

    let sourceImageHeight = 0;
    let sourceHeaderHeight = headerHeight;

    const modal = document.createElement("div");
    modal.id = "plannerScheduleImageModal";
    modal.className = "modal";
    modal.dataset.imageUrl = originalUrl;

    Object.assign(modal.style, {
        display: "block",
        zIndex: "20000"
    });

    const content = document.createElement("div");
    content.className = "modal-content";

    Object.assign(content.style, {
        maxHeight: "90vh",
        overflowY: "auto",
        padding: "6px"
    });

    const heading = document.createElement("h2");
    heading.textContent = "📤 予定画像";

    Object.assign(heading.style, {
        margin: "4px 0",
        fontSize: "18px"
    });

    const toolbar = document.createElement("div");

    Object.assign(toolbar.style, {
        position: "sticky",
        top: "0",
        zIndex: "10",
        display: "flex",
        flexWrap: "wrap",
        gap: "4px",
        padding: "5px 0",
        background: "var(--card-bg, #fff)",
        borderBottom: "1px solid #ddd"
    });

    const status = document.createElement("p");





    
    // 保存完了ポップアップ
    function showSaveSuccess() {
        const toast = document.createElement("div");

        toast.innerHTML = `
            <div style="
                width: 52px;
                height: 52px;
                border-radius: 50%;
                background: #e9f9ef;
                color: #16834a;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 30px;
                font-weight: bold;
            ">✓</div>
            <div style="
                color: #ffffff;
                font-size: 17px;
                font-weight: bold;
            ">保存しました！</div>
        `;

        Object.assign(toast.style, {
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) scale(0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "14px",
            width: "min(260px, calc(100vw - 48px))",
            minHeight: "150px",
            boxSizing: "border-box",
            padding: "24px",
            background: "#22212b",
            borderRadius: "22px",
            boxShadow: "0 12px 40px rgba(0,0,0,0.3)",
            zIndex: "30000",
            opacity: "0",
            transition: "opacity 0.2s ease, transform 0.2s ease"
        });

        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.style.opacity = "1";
            toast.style.transform = "translate(-50%, -50%) scale(1)";
        });

        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translate(-50%, -50%) scale(0.95)";

            setTimeout(() => toast.remove(), 250);
        }, 1800);
    }





    status.textContent = "画像をそのまま保存・共有できます。";

    Object.assign(status.style, {
        margin: "6px 0",
        fontSize: "12px",
        lineHeight: "1.4"
    });

    const preview = document.createElement("img");
    preview.src = originalUrl;
    preview.alt = "1日手帳の予定画像";

    Object.assign(preview.style, {
        display: "block",
        width: "100%",
        height: "auto",
        marginBottom: "8px"
    });

    const cropArea = document.createElement("div");

    Object.assign(cropArea.style, {
        display: "none",
        position: "relative",
        width: "100%",
        touchAction: "pan-y",
        userSelect: "none",
        marginBottom: "8px"
    });

    const cropImage = document.createElement("img");
    cropImage.src = originalUrl;
    cropImage.alt = "トリミング範囲の選択";

    Object.assign(cropImage.style, {
        display: "block",
        width: "100%",
        height: "auto",
        pointerEvents: "none",
        userSelect: "none",
        WebkitUserDrag: "none"
    });

    const selectionLayer = document.createElement("div");

    Object.assign(selectionLayer.style, {
        position: "absolute",
        inset: "0",
        pointerEvents: "none"
    });

    cropArea.append(cropImage, selectionLayer);

    const cropButton = document.createElement("button");
    cropButton.type = "button";
    cropButton.textContent = "✂️ トリミング";

    const addRangeButton = document.createElement("button");
    addRangeButton.type = "button";
    addRangeButton.textContent = "➕ 範囲を追加";

    const removeRangeButton = document.createElement("button");
    removeRangeButton.type = "button";
    removeRangeButton.textContent = "🗑️ 選択範囲を削除";

    const previewCropButton = document.createElement("button");
    previewCropButton.type = "button";
    previewCropButton.textContent = "👀 結果を確認";

    const undoButton = document.createElement("button");
    undoButton.type = "button";
    undoButton.textContent = "✂️ 元に戻して再トリミング";

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "💾 保存";

    const shareButton = document.createElement("button");
    shareButton.type = "button";
    shareButton.textContent = "📤 共有";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.textContent = "閉じる";

    toolbar.append(
        cropButton,
        addRangeButton,
        removeRangeButton,
        previewCropButton,
        undoButton,
        saveButton,
        shareButton,
        closeButton
    );

    toolbar.querySelectorAll("button").forEach(button => {
        Object.assign(button.style, {
            fontSize: "12px",
            padding: "5px 7px",
            minHeight: "30px",
            margin: "0",
            lineHeight: "1.2",
            flex: "0 0 auto"
        });
    });

    function isResult() {
        return currentBlob !== blob;
    }

    function updateButtons() {
        const result = isResult();

        if (cropMode && waitingForRange) {
            toolbar.replaceChildren(
                saveButton,
                shareButton,
                closeButton
            );

            return;
        }

        if (cropMode) {
            toolbar.replaceChildren(
                addRangeButton,
                removeRangeButton,
                previewCropButton,
                saveButton,
                shareButton,
                closeButton
            );

            removeRangeButton.disabled =
                activeRangeIndex < 0 ||
                !cropRanges[activeRangeIndex];

            previewCropButton.disabled =
                cropRanges.length === 0;

            return;
        }

        if (result) {
            toolbar.replaceChildren(
                undoButton,
                saveButton,
                shareButton,
                closeButton
            );
        } else {
            toolbar.replaceChildren(
                cropButton,
                saveButton,
                shareButton,
                closeButton
            );

            cropButton.textContent = "✂️ トリミング";
        }
    }

    function getHeaderRatio() {
        if (!sourceImageHeight) return 0;

        return Math.max(
            0,
            Math.min(1, sourceHeaderHeight / sourceImageHeight)
        );
    }

    function getRelativeY(event) {
        const rect = cropArea.getBoundingClientRect();

        if (!rect.height) return 0;

        return Math.max(
            0,
            Math.min(1, (event.clientY - rect.top) / rect.height)
        );
    }

    function drawSelections() {
        selectionLayer.replaceChildren();

        const headerRatio = getHeaderRatio();

        // 自動で残すヘッダー領域
        if (headerRatio > 0) {
            const headerLine = document.createElement("div");

            Object.assign(headerLine.style, {
                position: "absolute",
                left: "0",
                right: "0",
                top: `${headerRatio * 100}%`,
                borderTop: "2px dashed #d97706"
            });

            selectionLayer.appendChild(headerLine);

            const headerLabel = document.createElement("span");
            headerLabel.textContent = "日付・ヘッダーは自動で残ります";

            Object.assign(headerLabel.style, {
                position: "absolute",
                left: "3px",
                top: "3px",
                padding: "3px 5px",
                background: "rgba(255,255,255,0.9)",
                color: "#92400e",
                fontSize: "11px"
            });

            selectionLayer.appendChild(headerLabel);
        }

        cropRanges.forEach((range, index) => {
            const box = document.createElement("div");

            Object.assign(box.style, {
                position: "absolute",
                left: "0",
                right: "0",
                top: `${range.start * 100}%`,
                height: `${(range.end - range.start) * 100}%`,
                boxSizing: "border-box",
                border: index === activeRangeIndex
                    ? "3px solid #2563eb"
                    : "2px solid #16a34a",
                background: index === activeRangeIndex
                    ? "rgba(37,99,235,0.10)"
                    : "rgba(22,163,74,0.10)"
            });

            const label = document.createElement("span");
            label.textContent = `残す範囲 ${index + 1}`;

            Object.assign(label.style, {
                display: "inline-block",
                background: index === activeRangeIndex
                    ? "#2563eb"
                    : "#16a34a",
                color: "#fff",
                padding: "2px 5px",
                fontSize: "11px",
                pointerEvents: "none"
            });

            box.appendChild(label);

            // 上下端の編集ハンドル
            ["start", "end"].forEach(edge => {
                const handle = document.createElement("div");

                handle.dataset.cropEdge = edge;
                handle.dataset.rangeIndex = String(index);

                Object.assign(handle.style, {
                    position: "absolute",
                    left: "0",
                    right: "0",
                    height: "32px",
                    background: "transparent",
                    pointerEvents: "auto",
                    touchAction: "none",
                    userSelect: "none",
                    WebkitUserSelect: "none",
                    zIndex: "5",
                    [edge === "start" ? "top" : "bottom"]: "-16px"
                });

                const line = document.createElement("div");

                Object.assign(line.style, {
                    position: "absolute",
                    left: "0",
                    right: "0",
                    top: "13px",
                    height: "6px",
                    borderRadius: "4px",
                    background: index === activeRangeIndex
                        ? "#2563eb"
                        : "#16a34a",
                    pointerEvents: "none"
                });

                handle.appendChild(line);
                box.appendChild(handle);
            });

            selectionLayer.appendChild(box);
        });

        // 新しい範囲をドラッグしているときの表示
        if (
            waitingForRange &&
            dragStartY !== null &&
            dragCurrentY !== null
        ) {
            const top = Math.min(dragStartY, dragCurrentY);
            const bottom = Math.max(dragStartY, dragCurrentY);

            const box = document.createElement("div");

            Object.assign(box.style, {
                position: "absolute",
                left: "0",
                right: "0",
                top: `${top * 100}%`,
                height: `${(bottom - top) * 100}%`,
                border: "2px dashed #2563eb",
                background: "rgba(37,99,235,0.12)",
                boxSizing: "border-box"
            });

            selectionLayer.appendChild(box);
        }
    }

    function startCropSelection() {
        cropMode = true;
        waitingForRange = true;
        activeRangeIndex = -1;

        dragStartY = null;
        dragCurrentY = null;
        editingEdge = null;

        cropImage.src = currentUrl;
        cropArea.style.display = "block";
        cropArea.style.touchAction = "none";

        preview.style.display = "none";

        status.textContent =
            "残したい範囲を上下にドラッグしてください。ヘッダーは自動で残ります。";

        drawSelections();
        updateButtons();
    }

    cropButton.onclick = () => {
        cropRanges = [];
        startCropSelection();
    };

    addRangeButton.onclick = () => {
        startCropSelection();
    };

    // 範囲選択・上下端のドラッグ開始
    cropArea.addEventListener("pointerdown", event => {
        if (!cropMode) return;

        const handle = event.target instanceof Element
            ? event.target.closest("[data-crop-edge]")
            : null;

        if (handle) {
            event.preventDefault();
            event.stopPropagation();
        } else if (waitingForRange) {
            event.preventDefault();
        }

        if (typeof cropArea.setPointerCapture === "function") {
            try {
                cropArea.setPointerCapture(event.pointerId);
            } catch (error) {
                // キャプチャできない場合も通常の操作を続ける
            }
        }

        // 新しい範囲を指定中
        if (waitingForRange) {
            const y = getRelativeY(event);

            dragStartY = Math.max(getHeaderRatio(), y);
            dragCurrentY = dragStartY;
            pointerMoved = false;

            drawSelections();
            return;
        }

        // 上下端のハンドルを直接つかんだ場合
        if (handle) {
            const index = Number(handle.dataset.rangeIndex);
            const edge = handle.dataset.cropEdge;

            if (
                !Number.isInteger(index) ||
                !cropRanges[index] ||
                !["start", "end"].includes(edge)
            ) {
                return;
            }

            activeRangeIndex = index;
            editingEdge = edge;

            const range = cropRanges[index];

            dragStartY = edge === "start"
                ? range.start
                : range.end;

            dragCurrentY = dragStartY;
            pointerMoved = false;

            status.textContent =
                "上下端をドラッグして範囲を調整できます。";

            drawSelections();
            updateButtons();
            return;
        }

        // 選択済み範囲の中をタップした場合
        const y = getRelativeY(event);

        const index = cropRanges.findIndex(
            range => y >= range.start && y <= range.end
        );

        if (index === -1) {
            activeRangeIndex = -1;
            editingEdge = null;
            dragStartY = null;
            dragCurrentY = null;

            drawSelections();
            updateButtons();
            return;
        }

        activeRangeIndex = index;

        const range = cropRanges[index];
        const edgeTolerance = 0.025;

        if (Math.abs(y - range.start) <= edgeTolerance) {
            editingEdge = "start";
            dragStartY = range.start;
            dragCurrentY = range.start;
            pointerMoved = false;
        } else if (Math.abs(y - range.end) <= edgeTolerance) {
            editingEdge = "end";
            dragStartY = range.end;
            dragCurrentY = range.end;
            pointerMoved = false;
        } else {
            editingEdge = null;
            dragStartY = null;
            dragCurrentY = null;
        }

        status.textContent = editingEdge
            ? "上下端をドラッグして範囲を調整できます。"
            : "上下端のバーをドラッグすると範囲を調整できます。";

        drawSelections();
        updateButtons();
    });

    // ドラッグ中
    cropArea.addEventListener("pointermove", event => {
        if (!cropMode) return;

        if (!waitingForRange && !editingEdge) {
            return;
        }

        event.preventDefault();

        const y = getRelativeY(event);

        // 新しい範囲を指定中
        if (waitingForRange && dragStartY !== null) {
            dragCurrentY = Math.max(getHeaderRatio(), y);
            pointerMoved = true;

            drawSelections();
            return;
        }

        // 既存範囲の上下端を調整中
        if (
            activeRangeIndex !== -1 &&
            editingEdge &&
            dragStartY !== null
        ) {
            const range = cropRanges[activeRangeIndex];

            if (!range) return;

            const minY = getHeaderRatio();

            dragCurrentY = Math.max(minY, y);
            pointerMoved = true;

            if (editingEdge === "start") {
                range.start = Math.max(
                    minY,
                    Math.min(
                        dragCurrentY,
                        range.end - 0.01
                    )
                );
            } else {
                range.end = Math.min(
                    1,
                    Math.max(
                        dragCurrentY,
                        range.start + 0.01
                    )
                );
            }

            drawSelections();
        }
    });

    // ドラッグ終了
    function finishPointer() {
        if (!cropMode) return;

        // 新しい範囲の指定を完了
        if (waitingForRange && dragStartY !== null) {
            const currentY = dragCurrentY ?? dragStartY;

            const start = Math.max(
                getHeaderRatio(),
                Math.min(dragStartY, currentY)
            );

            const end = Math.max(dragStartY, currentY);

            if (end - start > 0.01) {
                const newRange = { start, end };

                cropRanges.push(newRange);

                cropRanges.sort((a, b) => a.start - b.start);

                // 追加した範囲を選択状態にする
                activeRangeIndex = cropRanges.indexOf(newRange);

                status.textContent =
                    "範囲を指定しました。選択範囲を削除する場合は、削除したい範囲をタップしてください。";
            } else {
                activeRangeIndex = -1;

                status.textContent =
                    "範囲が短すぎます。もう一度指定してください。";
            }

            waitingForRange = false;
            dragStartY = null;
            dragCurrentY = null;

            cropArea.style.touchAction = "pan-y";

            drawSelections();
            updateButtons();
            return;
        }

        // 既存範囲の調整を完了
        if (editingEdge) {
            editingEdge = null;
            dragStartY = null;
            dragCurrentY = null;

            status.textContent = "範囲を調整しました。";

            drawSelections();
            updateButtons();
        }
    }

    cropArea.addEventListener("pointerup", finishPointer);

    cropArea.addEventListener("pointercancel", () => {
        dragStartY = null;
        dragCurrentY = null;
        editingEdge = null;

        if (waitingForRange) {
            waitingForRange = false;
            cropArea.style.touchAction = "pan-y";
        }

        drawSelections();
        updateButtons();
    });


    // 横の点線で画像の省略・接続位置を示す
    function drawWaveSeparator(ctx, width, y) {
        ctx.save();

        ctx.strokeStyle = "#444";
        ctx.lineWidth = Math.max(6, width / 400);
        ctx.setLineDash([
            Math.max(3, width / 100),
            Math.max(3, width / 100)
        ]);

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        ctx.restore();
    }

    // トリミング結果の生成
    previewCropButton.onclick = async () => {
        if (!cropRanges.length || waitingForRange) return;

        try {
            const image = new Image();
            image.src = currentUrl;

            await image.decode();

            const naturalWidth = image.naturalWidth;
            const naturalHeight = image.naturalHeight;

            const fixedHeaderHeight = Math.max(
                0,
                Math.min(naturalHeight, sourceHeaderHeight)
            );

            const ranges = cropRanges
                .map(range => ({
                    start: Math.max(
                        fixedHeaderHeight,
                        Math.min(
                            naturalHeight,
                            Math.round(range.start * naturalHeight)
                        )
                    ),
                    end: Math.max(
                        0,
                        Math.min(
                            naturalHeight,
                            Math.round(range.end * naturalHeight)
                        )
                    )
                }))
                .filter(range => range.end > range.start)
                .sort((a, b) => a.start - b.start);

            if (!ranges.length) {
                alert("残す範囲を指定してください。");
                return;
            }

            const selectedHeight = ranges.reduce(
                (sum, range) => sum + range.end - range.start,
                0
            );

            const output = document.createElement("canvas");
            output.width = naturalWidth;
            output.height = fixedHeaderHeight + selectedHeight;

            const ctx = output.getContext("2d");

            if (!ctx) {
                throw new Error("Canvasを利用できません。");
            }

            // 自動で残すヘッダーを最初に配置
            if (fixedHeaderHeight > 0) {
                ctx.drawImage(
                    image,
                    0,
                    0,
                    naturalWidth,
                    fixedHeaderHeight,
                    0,
                    0,
                    naturalWidth,
                    fixedHeaderHeight
                );
            }

            let destinationY = fixedHeaderHeight;

            if (fixedHeaderHeight > 0) {
                drawWaveSeparator(ctx, naturalWidth, destinationY);
            }

            ranges.forEach((range, index) => {
                const height = range.end - range.start;

                ctx.drawImage(
                    image,
                    0,
                    range.start,
                    naturalWidth,
                    height,
                    0,
                    destinationY,
                    naturalWidth,
                    height
                );

                destinationY += height;

                if (index < ranges.length - 1) {
                    drawWaveSeparator(ctx, naturalWidth, destinationY);
                }
            });

            const resultBlob = await new Promise(resolve => {
                output.toBlob(resolve, "image/png");
            });

            if (!resultBlob) {
                throw new Error("PNG画像を作成できませんでした。");
            }

            if (resultUrl) {
                URL.revokeObjectURL(resultUrl);
            }

            currentBlob = resultBlob;
            resultUrl = URL.createObjectURL(resultBlob);
            currentUrl = resultUrl;

            modal.dataset.resultUrl = resultUrl;

            preview.src = resultUrl;
            preview.style.display = "block";

            cropArea.style.display = "none";
            cropMode = false;
            waitingForRange = false;
            activeRangeIndex = -1;

            dragStartY = null;
            dragCurrentY = null;
            editingEdge = null;

            status.textContent = "トリミング結果を確認してください。";

            updateButtons();

        } catch (error) {
            console.error("トリミングエラー:", error);
            alert("トリミングに失敗しました。");
        }
    };

    // 選択中の範囲だけを削除
    removeRangeButton.onclick = () => {
        if (
            activeRangeIndex < 0 ||
            !cropRanges[activeRangeIndex]
        ) {
            return;
        }

        cropRanges.splice(activeRangeIndex, 1);

        activeRangeIndex = -1;
        editingEdge = null;
        dragStartY = null;
        dragCurrentY = null;

        drawSelections();
        updateButtons();

        status.textContent = cropRanges.length
            ? "選択範囲を削除しました。削除したい範囲をタップして選択できます。"
            : "範囲をすべて削除しました。";
    };

    // 元画像に戻して、そのまま再トリミング
    undoButton.onclick = () => {
        currentBlob = blob;
        currentUrl = originalUrl;

        if (resultUrl) {
            URL.revokeObjectURL(resultUrl);
            resultUrl = null;
            delete modal.dataset.resultUrl;
        }

        preview.src = originalUrl;

        cropRanges = [];
        cropMode = false;
        waitingForRange = false;
        activeRangeIndex = -1;

        dragStartY = null;
        dragCurrentY = null;
        editingEdge = null;

        sourceImageHeight = 0;
        sourceHeaderHeight = headerHeight;

        cropArea.style.display = "none";
        cropArea.style.touchAction = "pan-y";

        startCropSelection();
    };


    // 画像を保存
    saveButton.onclick = async () => {
        const fileName =
            "1日手帳_" +
            (
                typeof selectedCalendarDate !== "undefined"
                    ? selectedCalendarDate
                    : "予定"
            ) +
            ".png";

        // 保存先を選択できるブラウザでは、
        // 実際の書き込み完了後に保存成功を表示する
        if (typeof window.showSaveFilePicker === "function") {
            try {
                status.textContent = "画像を保存しています…";

                const fileHandle = await window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [
                        {
                            description: "PNG画像",
                            accept: {
                                "image/png": [".png"]
                            }
                        }
                    ]
                });

                const writable = await fileHandle.createWritable();

                await writable.write(currentBlob);
                
                
                
await writable.close();

showSaveSuccess();
            
            
            } catch (error) {
                if (error.name === "AbortError") {
                    status.textContent = "保存をキャンセルしました。";
                    return;
                }

                console.error("画像保存エラー:", error);

                status.textContent =
                    "保存できませんでした。もう一度お試しください。";
            }

            return;
        }

        // 非対応ブラウザでは従来のダウンロード方式を維持
        const link = document.createElement("a");

        link.href = currentUrl;
        link.download = fileName;

        document.body.appendChild(link);
        link.click();
        link.remove();

        status.textContent =
            "ダウンロードを開始しました。完了はブラウザのダウンロード一覧で確認してください。";
    };





    // 画像を共有
    shareButton.onclick = async () => {
        try {
            const file = new File(
                [currentBlob],
                "1日手帳.png",
                { type: "image/png" }
            );

            if (
                navigator.share &&
                navigator.canShare &&
                navigator.canShare({ files: [file] })
            ) {
                await navigator.share({
                    files: [file],
                    title: "1日手帳の予定"
                });
            } else {
                alert(
                    "このブラウザでは画像の直接共有に対応していません。" +
                    "先に「保存」を押してから共有してください。"
                );
            }
        } catch (error) {
            if (error.name !== "AbortError") {
                console.error("画像共有エラー:", error);
                alert(
                    "共有できませんでした。画像を保存してお試しください。"
                );
            }
        }
    };

    // 閉じる
    closeButton.onclick = () => {
        if (resultUrl) URL.revokeObjectURL(resultUrl);

        URL.revokeObjectURL(originalUrl);
        modal.remove();
    };

    content.append(
        heading,
        toolbar,
        status,
        preview,
        cropArea
    );

    modal.appendChild(content);
    document.body.appendChild(modal);

    // 画像の実際の高さを取得してから範囲選択に使う
    cropImage.onload = () => {
        sourceImageHeight = cropImage.naturalHeight;
        drawSelections();
    };

    updateButtons();
}


function addVideo(){

    alert("動画追加（次で実装します）");

}


function addExpense(){

    alert("支出追加（次で実装します）");

}

function addRating(){

    alert("評価追加（次で実装します）");

}

function addComment(){

    alert("今日の一言追加（次で実装します）");

}



let showAllDayPhotos = false;

function renderDayMemory(){

    renderDayMemos();

    renderDayPhotos();
    
    renderDayMovies();

}

let previousPageBeforeSettings = "home";

function openSettingsFromMenu(){

    closeHomeMenu();

    /* 設定を開く前のページを記憶 */
    const currentPage =
        document.querySelector(".page.active");

    if(currentPage){

        previousPageBeforeSettings =
            currentPage.id;

    }

    /* すべてのページを閉じる */
    document
        .querySelectorAll(".page")
        .forEach(page => {
            page.classList.remove("active");
        });

    /* 設定を開く */
    const settings =
        document.getElementById("settingsPage");

    if(!settings){

        console.error(
            "settingsPage が見つかりません"
        );

        return;

    }

    settings.classList.add("active");

    /* ☰ → ✕ */
    setHomeMenuButton("close");

}




function closeSettingsFromMenu(){

    /* 設定を閉じる */
    const settings =
        document.getElementById("settingsPage");

    if(settings){

        settings.classList.remove("active");

    }

    /* 設定を開く前のページへ戻る */
    const previousPage =
        document.getElementById(
            previousPageBeforeSettings
        );

    if(previousPage){

        previousPage.classList.add("active");

    }



    /* =====================
   推し詳細ページを復元
===================== */

if(
    previousPageBeforeSettings === "oshiPage"
){

    const oshiContainer =
        document.getElementById(
            "oshiContainer"
        );

    const oshiDetailPage =
        document.getElementById(
            "oshiDetailPage"
        );

    if(
        oshiContainer &&
        oshiContainer.dataset.oshiId &&
        oshiDetailPage
    ){

        oshiDetailPage.classList.add(
            "active"
        );

    }

}
    /* ✕ → ☰ */
    setHomeMenuButton("open");

}

function setHomeMenuButton(mode){

    const button =
        document.getElementById("homeMenuButton");

    if(!button) return;

    if(mode === "close"){

        button.textContent = "✕";

        button.setAttribute(
            "aria-label",
            "閉じる"
        );

        button.onclick =
            closeSettingsFromMenu;

    }else{

        button.textContent = "☰";

        button.setAttribute(
            "aria-label",
            "メニュー"
        );

        button.onclick =
            toggleHomeMenu;

    }

}



// =====================
// 🔁 繰り返し設定の表示切り替え
// =====================

function toggleRepeatOptions() {

    const repeat =
        document.getElementById("event-repeat")?.value || "none";

    const options =
        document.getElementById("repeatOptions");

    const intervalRow =
        document.getElementById("repeatIntervalRow");

    const monthlyRow =
        document.getElementById("repeatMonthlyRow");

    if (!options) return;

    const enabled = repeat !== "none";

    options.style.display =
        enabled ? "block" : "none";

    if (intervalRow) {
        intervalRow.style.display =
            repeat === "interval" ? "flex" : "none";
    }

    if (monthlyRow) {
        monthlyRow.style.display =
            repeat === "monthly" ? "flex" : "none";
    }

    toggleMonthlyOptions();
    toggleRepeatEndOptions();
}


// =====================
// 🔁 毎月の曜日指定
// =====================

function toggleMonthlyOptions() {

    const monthly =
        document.getElementById("event-repeat-monthly")?.value || "date";

    const weekdayOptions =
        document.getElementById("repeatWeekdayOptions");

    if (!weekdayOptions) return;

    weekdayOptions.style.display =
        monthly === "weekday" || monthly === "lastWeekday"
            ? "block"
            : "none";

    const weekSelect =
        document.getElementById("event-repeat-week");

    if (weekSelect) {
        weekSelect.disabled = monthly === "lastWeekday";
    }
}


// =====================
// 🔁 繰り返し終了条件
// =====================

function toggleRepeatEndOptions() {

    const endType =
        document.getElementById("event-repeat-end")?.value || "never";

    const untilRow =
        document.getElementById("repeatUntilRow");

    const countRow =
        document.getElementById("repeatCountRow");

    if (untilRow) {
        untilRow.style.display =
            endType === "until" ? "flex" : "none";
    }

    if (countRow) {
        countRow.style.display =
            endType === "count" ? "flex" : "none";
    }
}


/* ========================================
   🔁 繰り返し予定の共通処理
   ・予定データは複製しない
   ・指定期間内の発生日を計算する
   ・既存のDBデータは変更しない
======================================== */

function getRecurringEventOccurrences(event, rangeStart, rangeEnd) {

    if (!event || !event.start || !rangeStart || !rangeEnd) {
        return [];
    }

    const originalStart = new Date(event.start);
    const startLimit = new Date(rangeStart);
    const endLimit = new Date(rangeEnd);

    if (
        Number.isNaN(originalStart.getTime()) ||
        Number.isNaN(startLimit.getTime()) ||
        Number.isNaN(endLimit.getTime()) ||
        endLimit <= startLimit
    ) {
        return [];
    }

    const repeat = event.repeat || "none";

    // 繰り返さない予定
    if (repeat === "none") {
        const eventEnd = event.end
            ? new Date(event.end)
            : new Date(originalStart.getTime() + 30 * 60000);

        const safeEnd =
            !Number.isNaN(eventEnd.getTime()) && eventEnd > originalStart
                ? eventEnd
                : new Date(originalStart.getTime() + 30 * 60000);

        return originalStart < endLimit && safeEnd > startLimit
            ? [{ event, start: originalStart, end: safeEnd, occurrenceDate: event.start.slice(0, 10) }]
            : [];
    }

    const results = [];
    const originalDate = new Date(
        originalStart.getFullYear(),
        originalStart.getMonth(),
        originalStart.getDate()
    );

    const originalDay = originalDate.getDate();
    const originalMonth = originalDate.getMonth();
    const originalYear = originalDate.getFullYear();

    const interval = Math.max(1, Number(event.repeatInterval) || 1);
    const unit = event.repeatUnit || "day";
    const repeatEnd = event.repeatEnd || "never";
    const repeatUntil = event.repeatUntil
        ? new Date(event.repeatUntil + "T23:59:59")
        : null;
    const repeatCount = Math.max(1, Number(event.repeatCount) || 10);

    function makeDate(year, month, day) {
        const date = new Date(year, month, day);

        // 月末に存在しない日付を翌月へ繰り越さない
        if (
            date.getFullYear() !== year ||
            date.getMonth() !== month ||
            date.getDate() !== day
        ) {
            return null;
        }

        return date;
    }

    function getMonthlyWeekday(year, month) {
        const weekday = Number(event.repeatWeekday ?? originalDate.getDay());
        const week = Number(event.repeatWeek || 1);

        if (event.repeatMonthly === "lastWeekday") {
            const lastDay = new Date(year, month + 1, 0);
            const offset = (lastDay.getDay() - weekday + 7) % 7;
            return new Date(year, month, lastDay.getDate() - offset);
        }

        if (event.repeatMonthly === "weekday") {
            const firstDay = new Date(year, month, 1);
            const firstOffset = (weekday - firstDay.getDay() + 7) % 7;

            if (week === -1) {
                const lastDay = new Date(year, month + 1, 0);
                const lastOffset = (lastDay.getDay() - weekday + 7) % 7;
                return new Date(year, month, lastDay.getDate() - lastOffset);
            }

            return makeDate(
                year,
                month,
                1 + firstOffset + (Math.max(1, week) - 1) * 7
            );
        }

        return makeDate(year, month, originalDay);
    }

    function getOccurrenceDate(index) {
        if (index === 0) {
            return originalDate;
        }

        if (repeat === "daily") {
            const date = new Date(originalDate);
            date.setDate(date.getDate() + index);
            return date;
        }

        if (repeat === "weekly") {
            const date = new Date(originalDate);
            date.setDate(date.getDate() + index * 7);
            return date;
        }

        if (repeat === "monthly") {
            const monthOffset = index;
            const monthDate = new Date(
                originalYear,
                originalMonth + monthOffset,
                1
            );

            return getMonthlyWeekday(
                monthDate.getFullYear(),
                monthDate.getMonth()
            );
        }

        if (repeat === "yearly") {
            return makeDate(
                originalYear + index,
                originalMonth,
                originalDay
            );
        }

        if (repeat === "interval") {
            const date = new Date(originalDate);
            const amount = index * interval;

            if (unit === "day") {
                date.setDate(date.getDate() + amount);
                return date;
            }

            if (unit === "week") {
                date.setDate(date.getDate() + amount * 7);
                return date;
            }

            if (unit === "month") {
                const monthDate = new Date(
                    originalYear,
                    originalMonth + amount,
                    1
                );
                return makeDate(
                    monthDate.getFullYear(),
                    monthDate.getMonth(),
                    originalDay
                );
            }

            if (unit === "year") {
                return makeDate(
                    originalYear + amount,
                    originalMonth,
                    originalDay
                );
            }
        }

        return null;
    }

    // 時刻・期間は元の予定を維持し、発生日だけを移動する
    const duration = event.end
        ? new Date(event.end).getTime() - originalStart.getTime()
        : 30 * 60000;

    if (!Number.isFinite(duration) || duration <= 0) {
        return [];
    }

    // 無期限の繰り返しでも計算量を抑える
    const MAX_OCCURRENCES = 5000;

    for (let index = 0; index < MAX_OCCURRENCES; index++) {

        const occurrenceDate = getOccurrenceDate(index);

        // 存在しない日付（例：2月30日）はその月・年の発生を飛ばす
        if (!occurrenceDate) {
            if (repeatEnd === "count" && index + 1 >= repeatCount) {
                break;
            }
            continue;
        }

        if (repeatEnd === "count" && index >= repeatCount) {
            break;
        }

        if (repeatEnd === "until" && repeatUntil && occurrenceDate > repeatUntil) {
            break;
        }

        // 発生日が検索期間の終わりを超えたら終了
        if (occurrenceDate >= endLimit) {
            break;
        }

        const occurrenceStart = new Date(occurrenceDate);
        occurrenceStart.setHours(
            originalStart.getHours(),
            originalStart.getMinutes(),
            originalStart.getSeconds(),
            originalStart.getMilliseconds()
        );

        const occurrenceEnd = new Date(
            occurrenceStart.getTime() + duration
        );

        // この日だけ削除された繰り返し予定は表示しない
        const occurrenceDateText =
            occurrenceStart.getFullYear() + "-" +
            String(occurrenceStart.getMonth() + 1).padStart(2, "0") + "-" +
            String(occurrenceStart.getDate()).padStart(2, "0");

        const excludedOccurrences =
            Array.isArray(event.excludedOccurrences)
                ? event.excludedOccurrences
                : [];

        if (excludedOccurrences.includes(occurrenceDateText)) {
            continue;
        }

        if (
            occurrenceStart < endLimit &&
            occurrenceEnd > startLimit
        ) {

            results.push({
                event,
                start: occurrenceStart,
                end: occurrenceEnd,
                occurrenceDate: occurrenceDateText            
            
                });
        }
    }

    return results;
}
