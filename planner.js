
/* =====================
   1日手帳ビュー
   左時間固定 + 予定自由配置版
   短時間予定は最低3行表示
   タップで実時間表示
   長押しで編集・削除モード
===================== */

/* =====================
   1日手帳ビュー
   左時間固定 + 予定配置

   ・00:00～25:00表示
   ・日をまたぐ予定に対応
   ・元の予定データは変更しない
   ・短時間予定は最低40px
   ・内容が隠れた場合はタップで展開
   ・長押しで編集・削除モード
   ・短い重複予定は右へ約7mmずらす
===================== */


/* =========================================================
   1日手帳 写真・スタンプ・手書きメモ 共通重なり順管理
========================================================= */

// 共通管理用の識別キー
function getPlannerObjectKey(type, id){

    return String(type) + ":" + String(id);

}


// 指定日のオブジェクト一覧を取得
function getPlannerObjects(date){

    const data = db.load();

    const objects = [];

    // 写真
    (data.plannerPhotos || []).forEach(photo => {

        if(photo.date !== date) return;

        objects.push({
            type: "photo",
            id: photo.id,
            zIndex: photo.zIndex || 0
        });

    });

    // スタンプ
    (data.plannerStickerPlacements || []).forEach(sticker => {

        if(sticker.date !== date) return;

        objects.push({
            type: "sticker",
            id: sticker.id,
            zIndex: sticker.zIndex || 0
        });

    });

    // 手書きメモ
    (data.plannerNotes || []).forEach(note => {

        if(note.date !== date || note.type !== "drawing") return;

        objects.push({
            type: "drawing",
            id: note.id,
            zIndex: note.zIndex || 0
        });

    });

    return objects;

}


// 共通重なり順を保存
function savePlannerObjectOrder(date, orderedObjects){

    const data = db.load();

    if(!Array.isArray(data.plannerObjectOrders)){
        data.plannerObjectOrders = [];
    }

    const existing =
        data.plannerObjectOrders.filter(
            item => item.date === date
        );

    // 今回並べ替えたオブジェクトのキー
    const updatedKeys = new Set(
        orderedObjects.map(item =>
            getPlannerObjectKey(item.type, item.id)
        )
    );

    // 対象外の日付と、今回変更しないオブジェクトは維持
    data.plannerObjectOrders =
        data.plannerObjectOrders.filter(item => {

            if(item.date !== date) return true;

            return !updatedKeys.has(
                getPlannerObjectKey(item.type, item.id)
            );

        });

    // 今回変更したオブジェクトだけ保存
    orderedObjects.forEach((item, index) => {

        data.plannerObjectOrders.push({

            date: date,

            type: item.type,

            id: item.id,

            order: index + 1

        });

    });

    db.save(data);

}

// 指定日の共通重なり順を取得
function getPlannerObjectOrder(date){

    const data = db.load();

    const objects = getPlannerObjects(date);

    const savedOrders =
        (data.plannerObjectOrders || [])
            .filter(item => item.date === date);

    objects.sort((a, b) => {

        const keyA = getPlannerObjectKey(a.type, a.id);
        const keyB = getPlannerObjectKey(b.type, b.id);

        const savedA = savedOrders.find(
            item => getPlannerObjectKey(item.type, item.id) === keyA
        );

        const savedB = savedOrders.find(
            item => getPlannerObjectKey(item.type, item.id) === keyB
        );

        // 保存済みの順番を優先
        if(savedA && savedB){
            return savedA.order - savedB.order;
        }

        if(savedA) return -1;
        if(savedB) return 1;

        // 未登録同士は従来のzIndex順
        return a.zIndex - b.zIndex;

    });

    return objects;

}



/* =========================================================
   写真・スタンプ・手書きメモの重なり判定
========================================================= */

function getPlannerOverlappingObjects(date, type, id){

    const layout = document.querySelector(
        "#plannerTimeline .planner-layout"
    );

    if (!layout) return [];

    // 各種類の画面上の要素を取得
    const elements = [];

    layout.querySelectorAll(".planner-photo-box").forEach(element => {

        elements.push({
            type: "photo",
            id: element.dataset.photoId,
            element: element
        });

    });

    layout.querySelectorAll(".planner-sticker").forEach(element => {

        elements.push({
            type: "sticker",
            id: element.dataset.stickerId,
            element: element
        });

    });

    layout.querySelectorAll(".planner-drawing-group").forEach(element => {

        elements.push({
            type: "drawing",
            id: element.dataset.noteId,
            element: element
        });

    });

    // 並べ替え対象の要素を探す
    const target = elements.find(item =>
        item.type === type &&
        String(item.id) === String(id)
    );

    if (!target) return [];

    const targetRect =
        target.element.getBoundingClientRect();

    // 実際の表示位置・サイズで重なりを判定
    const overlapping = elements.filter(item => {

        const rect =
            item.element.getBoundingClientRect();

        return (
            targetRect.left < rect.right &&
            targetRect.right > rect.left &&
            targetRect.top < rect.bottom &&
            targetRect.bottom > rect.top
        );

    });

    // 保存されている共通順に並べる
    const commonOrder =
        getPlannerObjectOrder(date);

    overlapping.sort((a, b) => {

        const indexA = commonOrder.findIndex(obj =>
            obj.type === a.type &&
            String(obj.id) === String(a.id)
        );

        const indexB = commonOrder.findIndex(obj =>
            obj.type === b.type &&
            String(obj.id) === String(b.id)
        );

        return indexA - indexB;

    });

    return overlapping;

}


/* =========================================================
   写真・スタンプ・手書きメモの順番入れ替え
========================================================= */

function movePlannerObjectOrder(date, type, id, direction){

    // 指定したものと実際に重なっているものだけ取得
    const overlapping =
        getPlannerOverlappingObjects(date, type, id);

    if (overlapping.length < 2) return;

    // 重なっているものだけ共通順を取得
    const objects = getPlannerObjectOrder(date);

    const overlappingKeys = new Set(
        overlapping.map(item =>
            getPlannerObjectKey(item.type, item.id)
        )
    );

    const group = objects.filter(item =>
        overlappingKeys.has(
            getPlannerObjectKey(item.type, item.id)
        )
    );

    const currentIndex = group.findIndex(item =>
        item.type === type &&
        String(item.id) === String(id)
    );

    if (currentIndex === -1) return;

    const nextIndex = currentIndex - direction;

    // 重なっているグループの端なら移動しない
    if (
        nextIndex < 0 ||
        nextIndex >= group.length
    ){
        return;
    }

    // 重なっているもの同士だけ順番を交換
    [
        group[currentIndex],
        group[nextIndex]
    ] = [
        group[nextIndex],
        group[currentIndex]
    ];

    // 元の一覧の該当位置だけ交換
    const firstIndex = objects.findIndex(item =>
        overlappingKeys.has(
            getPlannerObjectKey(item.type, item.id)
        )
    );

    const groupPositions = objects
        .map((item, index) => ({
            item,
            index
        }))
        .filter(entry =>
            overlappingKeys.has(
                getPlannerObjectKey(
                    entry.item.type,
                    entry.item.id
                )
            )
        )
        .map(entry => entry.index);

    groupPositions.forEach((position, index) => {
        objects[position] = group[index];
    });

    // 新しい順番を保存
    savePlannerObjectOrder(date, objects);

}


// 重なっているグループ内で最前面・最背面へ移動
function movePlannerObjectToEdge(date, type, id, edge){

    const overlapping =
        getPlannerOverlappingObjects(date, type, id);

    if (overlapping.length < 2) return;

    const objects = getPlannerObjectOrder(date);

    const overlappingKeys = new Set(
        overlapping.map(item =>
            getPlannerObjectKey(item.type, item.id)
        )
    );

    const group = objects.filter(item =>
        overlappingKeys.has(
            getPlannerObjectKey(item.type, item.id)
        )
    );

    const currentIndex = group.findIndex(item =>
        item.type === type &&
        String(item.id) === String(id)
    );

    if (currentIndex === -1) return;

    const [target] = group.splice(currentIndex, 1);

    if (edge === "front") {
        group.push(target);
    } else {
        group.unshift(target);
    }

    const positions = objects
        .map((item, index) => ({ item, index }))
        .filter(entry =>
            overlappingKeys.has(
                getPlannerObjectKey(
                    entry.item.type,
                    entry.item.id
                )
            )
        )
        .map(entry => entry.index);

    positions.forEach((position, index) => {
        objects[position] = group[index];
    });

    savePlannerObjectOrder(date, objects);
}





/* =========================================
   写真・スタンプ・手書き 共通の重なり順ツールバー
========================================= */

// 現在選択しているオブジェクト
window.plannerSelectedOrderObject = null;


// 共通ツールバーを作成
function ensurePlannerObjectOrderToolbar() {

    const title =
        document.getElementById("plannerTitle");

    if (!title) return null;

    let toolbar =
        document.querySelector(
            ".planner-object-order-toolbar"
        );

    if (toolbar) {
        return toolbar;
    }

    toolbar = document.createElement("div");

    toolbar.className =
        "planner-object-order-toolbar";

    Object.assign(toolbar.style, {
        display: "none",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        margin: "10px auto",
        padding: "6px 10px",
        width: "fit-content",
        maxWidth: "90%",
        borderRadius: "12px",
        background: "rgba(40,40,40,0.92)",
        boxShadow: "0 2px 8px #0004",

        position: "fixed",
top: "105px",
left: "50%",
transform: "translateX(-50%)",
zIndex: "10000"

    });

    const buttons = [
        {
            label: "🔼",
            title: "1つ前へ",
            direction: -1
        },
        {
            label: "🔽",
            title: "1つ後ろへ",
            direction: 1
        },
        {
            label: "⏫",
            title: "最前面へ",
            edge: "front"
        },
        {
            label: "⏬",
            title: "最背面へ",
            edge: "back"
        }
    ];

    buttons.forEach(item => {

        const button =
            document.createElement("button");

        button.type = "button";
        button.textContent = item.label;
        button.title = item.title;

        Object.assign(button.style, {
            width: "42px",
            height: "38px",
            border: "none",
            borderRadius: "8px",
            background: "#ffffff",
            fontSize: "20px",
            cursor: "pointer"
        });

        button.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            const selected =
                window.plannerSelectedOrderObject;

            if (!selected) return;

            if (item.edge) {

                movePlannerObjectToEdge(
                    selected.date,
                    selected.type,
                    selected.id,
                    item.edge
                );

            } else {

                movePlannerObjectOrder(
                    selected.date,
                    selected.type,
                    selected.id,
                    item.direction
                );
            }

            applyPlannerObjectOrderToDom(
                selected.date
            );
        });

        toolbar.appendChild(button);
    });

    title.insertAdjacentElement(
        "afterend",
        toolbar
    );

    return toolbar;
}


// 共通ツールバーを表示
function showPlannerObjectOrderToolbar(
    date,
    type,
    id
) {

    const toolbar =
        ensurePlannerObjectOrderToolbar();

    if (!toolbar) return;

    window.plannerSelectedOrderObject = {
        date: date,
        type: type,
        id: id
    };

    toolbar.style.display = "flex";
}


// 共通ツールバーを非表示
function hidePlannerObjectOrderToolbar() {

    const toolbar =
        document.querySelector(
            ".planner-object-order-toolbar"
        );

    if (toolbar) {
        toolbar.style.display = "none";
    }

    window.plannerSelectedOrderObject = null;
}


// 保存された共通順を画面に反映
function applyPlannerObjectOrderToDom(date) {

    const commonOrder =
        getPlannerObjectOrder(date);

    const layout =
        document.querySelector(
            "#plannerTimeline .planner-layout"
        );

    if (!layout) return;

    commonOrder.forEach((item, index) => {

        let selector = "";

        if (item.type === "photo") {
            selector = ".planner-photo-box";
        }

        if (item.type === "sticker") {
            selector = ".planner-sticker";
        }

        if (item.type === "drawing") {
            selector = ".planner-drawing-group";
        }

        if (!selector) return;

        layout.querySelectorAll(selector).forEach(element => {

            let elementId = "";

            if (item.type === "photo") {
                elementId = element.dataset.photoId;
            }

            if (item.type === "sticker") {
                elementId = element.dataset.stickerId;
            }

            if (item.type === "drawing") {
                elementId = element.dataset.noteId;
            }

            if (String(elementId) === String(item.id)) {
                element.style.zIndex = String(index + 1);
            }
        });
    });
}





function showPlanner(date, fromCalendar = false){

    selectedCalendarDate = date;

    localStorage.setItem(
        "oshi_last_planner_date",
        date
    );

    const calendarBack =
        document.getElementById("plannerCalendarBack");

    if(calendarBack){

        calendarBack.style.display =
            fromCalendar ? "block" : "none";

    }

    const planner =
        document.getElementById("dayPlanner");

    const calendar =
        document.getElementById("calendar");

    const title =
        document.getElementById("plannerTitle");

    const timeline =
        document.getElementById("plannerTimeline");

    if(!planner || !title || !timeline){

        console.error(
            "1日手帳の表示に必要な要素がありません",
            { planner, title, timeline }
        );

        return;
    }

    /* =====================
       日付情報
    ===================== */

    const d =
        new Date(date + "T00:00:00");

    if(Number.isNaN(d.getTime())){

        console.error("1日手帳の日付が不正です:", date);

        return;

    }

    const dayOfWeek =
        d.getDay();

    const holiday =
        getHoliday(date);

    const plannerClass =
        holiday
            ? "planner-holiday-day"
            : dayOfWeek === 6
                ? "planner-saturday"
                : dayOfWeek === 0
                    ? "planner-sunday"
                    : "";

    if(calendar){

        calendar.style.display = "none";

    }

    planner.classList.remove(
        "planner-saturday",
        "planner-sunday",
        "planner-holiday-day"
    );

    if(plannerClass){

        planner.classList.add(plannerClass);

    }

    planner.style.display = "block";

    const oldAnniversary =
        planner.querySelector(".planner-anniversary-badge");

    if(oldAnniversary){

        oldAnniversary.remove();

    }

/* =====================
   現在の言語に合わせた日付表示
===================== */

const language = I18n.getLanguage();

const localeMap = {
    ja: "ja-JP",
    en: "en-US",
    ko: "ko-KR",
    "zh-CN": "zh-CN",
    "zh-TW": "zh-TW",
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    "pt-BR": "pt-BR",
    th: "th-TH"
};

const plannerDateText =
    new Intl.DateTimeFormat(
        localeMap[language] || "ja-JP",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "long",
            calendar: "gregory"
        }
    ).format(d);


    /* =====================
       タイトル
    ===================== */

    title.innerHTML = `
        <div class="planner-date-title">
            📅 ${plannerDateText}
        </div>


        ${
            holiday
                ? `
                    <div class="planner-holiday">
                        ${holiday.localName}
                    </div>
                  `
                : ""
        }
    `;

    /* =====================
       🎂 記念日・誕生日
    ===================== */

    const plannerData =
        db.load();

    const anniversaryDays =
        plannerData.anniversaryDays || [];

    const todayAnniversaries =
        anniversaryDays.filter(m => {

            if(!m.visible || !m.date){

                return false;

            }

            if(m.yearly){

                return (
                    m.date.substring(5) ===
                    date.substring(5)
                );

            }

            return m.date === date;

        });

    let anniversaryHtml = "";

    if(todayAnniversaries.length > 0){

        anniversaryHtml = `
            <div class="planner-anniversary-badge">

                ${todayAnniversaries.map(m => {

                    let icon = "🎉";

                    if(m.type === "birthday"){

                        icon = "🎂";

                    }
                    else if(m.type === "anniversary"){

                        icon = "🎉";

                    }

                    return `
                        <div
                            class="planner-anniversary-item"
                            onclick="togglePlannerAnniversary(this)"
                        >

                            <span class="planner-anniversary-icon">
                                ${icon}
                            </span>

                            <span class="planner-anniversary-text">
                                ${m.title || ""}
                            </span>

                            ${
                                m.memo
                                    ? `
                                        <span class="planner-anniversary-memo">
                                            ${m.memo}
                                        </span>
                                      `
                                    : ""
                            }

                        </div>
                    `;

                }).join("")}

            </div>
        `;

    }


if(anniversaryHtml){

    title.insertAdjacentHTML(
        "afterend",
        anniversaryHtml
    );

}


    /* =====================
       現在時刻
    ===================== */

    const now =
        new Date();

    const todayString =
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const currentMinutes =
        now.getHours() * 60 +
        now.getMinutes();

    /* =====================
       時間軸の設定
       30分 = 40px
       00:00～25:00
    ===================== */

    const scale =
        40 / 30;

    const minimumEventHeight =
        40;

    const displayMinutes =
        25 * 60;

    const dayStart =
        new Date(date + "T00:00:00");

    const displayEnd =
        new Date(
            dayStart.getTime() +
            displayMinutes * 60000
        );

    /* =====================
       日時表示
    ===================== */

    function plannerFormatDateTime(value){

        const dt =
            new Date(value);

        if(Number.isNaN(dt.getTime())){

            return "";

        }

        const month =
            String(dt.getMonth() + 1).padStart(2, "0");

        const day =
            String(dt.getDate()).padStart(2, "0");

        const hour =
            String(dt.getHours()).padStart(2, "0");

        const minute =
            String(dt.getMinutes()).padStart(2, "0");

        return `${month}/${day} ${hour}:${minute}`;

    }

    function plannerFormatTime(value){

        const dt =
            new Date(value);

        if(Number.isNaN(dt.getTime())){

            return "";

        }

        return (
            String(dt.getHours()).padStart(2, "0") +
            ":" +
            String(dt.getMinutes()).padStart(2, "0")
        );

    }

    /* =====================
       予定を取得
       表示日の時間範囲と重なる予定を取得
       元の保存データは変更しない
    ===================== */


const allEvents = [];

(plannerData.events || []).forEach(e => {

    if(!e.start){
        return;
    }

    const occurrences = getRecurringEventOccurrences(
        e,
        dayStart,
        displayEnd
    );

    occurrences.forEach(occurrence => {

        const eventStart = occurrence.start;

        const eventEnd = occurrence.end;

        if(
            !eventStart ||
            !eventEnd ||
            Number.isNaN(eventStart.getTime()) ||
            Number.isNaN(eventEnd.getTime())
        ){
            return;
        }

        // この日の時間範囲と重なる予定だけを表示
        if(
            eventStart < displayEnd &&
            eventEnd > dayStart
        ){

            // 表示用の予定を作成。保存データは変更しない
            const startText =
                `${eventStart.getFullYear()}-` +
                `${String(eventStart.getMonth() + 1).padStart(2, "0")}-` +
                `${String(eventStart.getDate()).padStart(2, "0")}T` +
                `${String(eventStart.getHours()).padStart(2, "0")}:` +
                `${String(eventStart.getMinutes()).padStart(2, "0")}`;

            const endText =
                `${eventEnd.getFullYear()}-` +
                `${String(eventEnd.getMonth() + 1).padStart(2, "0")}-` +
                `${String(eventEnd.getDate()).padStart(2, "0")}T` +
                `${String(eventEnd.getHours()).padStart(2, "0")}:` +
                `${String(eventEnd.getMinutes()).padStart(2, "0")}`;

allEvents.push({
    ...e,
    start: startText,
    end: endText,
    occurrenceDate: occurrence.occurrenceDate || startText.slice(0, 10)
});
        }

    });

});

allEvents.sort((a, b) => {
    return new Date(a.start) - new Date(b.start);
});

    /* =====================
       表示区間を計算
       日をまたぐ予定は当日の範囲に切り分ける
       元の開始・終了日時は変更しない
    ===================== */

    const displayEvents =
        allEvents.map(e => {

            const eventStart =
                new Date(e.start);

            let eventEnd =
                e.end
                    ? new Date(e.end)
                    : new Date(eventStart.getTime() + 30 * 60000);

            if(
                Number.isNaN(eventEnd.getTime()) ||
                eventEnd <= eventStart
            ){

                eventEnd =
                    new Date(eventStart.getTime() + 30 * 60000);

            }

            const segmentStart =
                new Date(
                    Math.max(
                        eventStart.getTime(),
                        dayStart.getTime()
                    )
                );

            const segmentEnd =
                new Date(
                    Math.min(
                        eventEnd.getTime(),
                        displayEnd.getTime()
                    )
                );

            const startMinutes =
                (segmentStart.getTime() - dayStart.getTime()) / 60000;

            const segmentDuration =
                Math.max(
                    0,
                    (segmentEnd.getTime() - segmentStart.getTime()) / 60000
                );

            const top =
                15 + startMinutes * scale;

            const actualHeight =
                segmentDuration * scale;

            const displayHeight =
                Math.max(
                    minimumEventHeight,
                    actualHeight
                );

            return {
                event: e,
                eventStart,
                eventEnd,
                segmentStart,
                segmentEnd,
                startMinutes,
                segmentDuration,
                top,
                actualHeight,
                displayHeight,
                overlapLane: 0,
                verticalOffset: 0,
                offsetRight: false
            };

        });

    /* =====================
       重複する予定を判定・配置

       1列目：左端
       2列目：約7mm右
       3列目：約14mm右

       4件目以降：
       3列目の位置を使い、重なりを避けて下へ配置

       元の予定日時・保存データは変更しない
    ===================== */

    const overlapOffsetPx =
        26.5;

    const maxOverlapLane =
        2;

    const overlapGapPx =
        4;

    displayEvents.sort((a, b) => {

        return (
            a.segmentStart.getTime() -
            b.segmentStart.getTime() ||
            a.segmentEnd.getTime() -
            b.segmentEnd.getTime()
        );

    });

    const laneEndTimes = [];

    const thirdLaneItems = [];

    displayEvents.forEach(item => {

        const start =
            item.segmentStart.getTime();

        const end =
            item.segmentEnd.getTime();

        let lane = 0;

        while(
            lane < 3 &&
            laneEndTimes[lane] > start
        ){

            lane++;

        }

        if(lane > maxOverlapLane){

            lane = maxOverlapLane;

        }
        else{

            laneEndTimes[lane] = end;

        }

        item.overlapLane =
            lane;

        item.offsetRight =
            lane > 0;

        /*
           3列目に表示する予定同士が
           時間・縦位置の両方で重なる場合は、
           表示位置だけ下へ移動する。
        */

        if(lane === maxOverlapLane){

            let verticalOffset = 0;

            let hasCollision = true;

            while(hasCollision){

                hasCollision = false;

                const candidateTop =
                    item.top + verticalOffset;

                const candidateBottom =
                    candidateTop + item.displayHeight;

                for(const other of thirdLaneItems){

                    const timeOverlaps =
                        item.segmentStart < other.segmentEnd &&
                        item.segmentEnd > other.segmentStart;

                    if(!timeOverlaps){

                        continue;

                    }

                    const otherTop =
                        other.top + other.verticalOffset;

                    const otherBottom =
                        otherTop + other.displayHeight;

                    const verticalOverlaps =
                        candidateTop < otherBottom + overlapGapPx &&
                        candidateBottom + overlapGapPx > otherTop;

                    if(verticalOverlaps){

                        verticalOffset =
                            otherBottom + overlapGapPx - item.top;

                        hasCollision = true;

                        break;

                    }

                }

            }

            item.verticalOffset =
                verticalOffset;

            thirdLaneItems.push(item);

        }

    });

    /* =====================
       左時間軸
    ===================== */

    let html = `
        <div class="planner-layout">

            <div class="planner-times">
    `;

    for(
        let minute = 0;
        minute <= displayMinutes;
        minute += 30
    ){

        const hour =
            Math.floor(minute / 60);

        const min =
            minute % 60;

        html += `
            <div class="planner-time-fixed">
                ${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}
            </div>
        `;

    }

    html += `
            </div>

            <div class="planner-board">
    `;


/* =====================
   時間線
   30分ごとに40px間隔
   25:00の線まで描画
   00:00より上の最上部にも線を追加
===================== */

// 時間枠の最上端の横線
html += `
    <div
        class="planner-line planner-line-major"
        style="top:0px;"
    ></div>
`;

for(
    let i = 0;
    i <= 50;
    i++
){

    const top =
        15 + i * 40;

    html += `
        <div
            class="planner-line ${i % 2 === 0 ? "planner-line-major" : "planner-line-minor"}"
            style="top:${top}px;"
        ></div>
    `;

}

    /* =====================
       現在時刻ライン
    ===================== */

    if(
        date === todayString &&
        currentMinutes <= displayMinutes
    ){

        const top =
            15 + currentMinutes * scale;

        html += `
            <div
                class="planner-now-line"
                style="top:${top}px;"
            >
                ${I18n.t("plannerNow")}
            </div>
        `;

    }

    /* =====================
       📌 予定配置
    ===================== */

    displayEvents.forEach(item => {

        const e =
            item.event;

        const {
            eventStart,
            eventEnd,
            top,
            actualHeight,
            displayHeight,
            segmentStart,
            segmentEnd
        } = item;

        const displayTop =
            top + item.verticalOffset;

            const originalTimeTop = top;

        const finished =
            eventEnd < now;

        const category =
            getCategoryInfo(e.category);

        const categoryColor =
            category?.color || "#ffb3cc";

        const lightColor =
            getLightCategoryColor(categoryColor);

        /* =====================
           展開方向
        ===================== */

        const expandDirection =
            eventStart < dayStart
                ? "down"
                : "up";

        /* =====================
           日をまたぐ予定の判定
        ===================== */

        const crossesMidnight =
            eventStart.toDateString() !==
            eventEnd.toDateString();

        let eventTimeText = "";

        if(crossesMidnight){

            eventTimeText =
                `${plannerFormatDateTime(e.start)} ～ ${e.end ? plannerFormatDateTime(e.end) : ""}`;

        }
        else{

            eventTimeText =
                `${plannerFormatTime(e.start)}${e.end ? " ～ " + plannerFormatTime(e.end) : ""}`;

        }

        /* =====================
           継続ラベル
        ===================== */

        let continuationHtml = "";

        if(eventStart < dayStart){

            continuationHtml = `
                <div class="planner-continuation-label">
                    ${I18n.t("plannerContinueFromPrevious")}
                </div>
            `;

        }
        else if(eventEnd > displayEnd){

            continuationHtml = `
                <div class="planner-continuation-label">
                    ${I18n.t("plannerContinueToNext")}
                </div>
            `;

        }
        else if(crossesMidnight){

            continuationHtml = `
                <div class="planner-continuation-label">
                    ${I18n.t("plannerCrossesMidnight")}
                </div>
            `;

        }

        /* =====================
           共有情報
        ===================== */

        const shareInfoHtml = `
            ${
                e.shareInfo &&
                e.importedFromShare !== true
                    ? `
                        <div class="planner-share-info planner-share-sent">

                            <div>
                                ${I18n.t("plannerShareSent")}
                            </div>

                            ${
                                e.shareInfo.recipients &&
                                e.shareInfo.recipients.length > 0
                                    ? `
                                        <div>
                                            ${I18n.t("plannerShareRecipients")}
                                            ${
                                                Array.isArray(e.shareInfo.recipients)
                                                    ? e.shareInfo.recipients.join("、")
                                                    : e.shareInfo.recipients
                                            }
                                        </div>
                                      `
                                    : ""
                            }

                            ${
                                e.shareInfo.sharedAt
                                    ? `
                                        <div>
                                            ${I18n.t("plannerShareDate")}
                                            ${formatShareDateTime(e.shareInfo.sharedAt)}
                                        </div>
                                      `
                                    : ""
                            }

                        </div>
                      `
                    : ""
            }

            ${
                e.importedFromShare === true
                    ? `
                        <div class="planner-share-info planner-share-received">

                            <div>
                                ${I18n.t("plannerShareReceived")}
                            </div>

                            <div>
                                ${I18n.t("plannerShareSender")}
                                ${e.shareInfo?.sender || I18n.t("plannerShareUnknown")}
                            </div>

                            ${
                                e.importedAt
                                    ? `
                                        <div>
                                            ${I18n.t("plannerShareReceivedDate")}
                                            ${formatShareDateTime(e.importedAt)}
                                        </div>
                                      `
                                    : ""
                            }

                        </div>
                      `
                    : ""
            }
        `;





        /* =====================
           重複予定の位置
        ===================== */

        const overlapStyle = `
            left:${item.overlapLane * overlapOffsetPx}px;
            right:0;
            width:auto;
            z-index:${item.overlapLane + 1};
        `;

        /* =====================
           付箋
        ===================== */

        html += `
            <div
                class="planner-event ${finished ? "finished-event" : ""}"
                data-event-id="${e.id}"
                data-occurrence-date="${e.occurrenceDate || e.start.slice(0, 10)}"
                data-actual-height="${actualHeight}"
                data-display-height="${displayHeight}"
                data-original-top="${displayTop}"
                
                data-expand-direction="${expandDirection}"
                data-segment-start="${segmentStart.getTime()}"
                data-segment-end="${segmentEnd.getTime()}"
                data-event-start="${eventStart.getTime()}"
                data-event-end="${eventEnd.getTime()}"
                data-overlap-short="${item.offsetRight ? "true" : "false"}"
                data-overlap-lane="${item.overlapLane}"
data-vertical-offset="${item.verticalOffset}"


                style="
                    top:${displayTop}px;
                    height:${displayHeight}px;
                    background:${lightColor};
                    border-left-color:${categoryColor};
                    ${overlapStyle}
                "

                ontouchstart="plannerEventTouchStart(event, ${e.id})"
                ontouchend="plannerEventTouchEnd(event, ${e.id})"
                ontouchmove="plannerEventTouchMove(event)"

                onmousedown="plannerEventMouseDown(event, ${e.id})"
                onmouseup="plannerEventMouseUp(event)"
                onmouseleave="plannerEventMouseLeave(event)"

                onclick="plannerEventTap(event, ${e.id})"
            >

                ${continuationHtml}

                <div class="planner-event-time">
                    🕒 ${eventTimeText}
                </div>

                <div class="planner-event-title">
                    ${category?.icon || "📌"}

                    <strong>
                        ${e.title || ""}
                    </strong>
                </div>

                ${
                    e.place
                        ? `
                            <div class="planner-place">
                                📍 ${e.place}
                            </div>
                          `
                        : ""
                }

                ${
                    e.companion
                        ? `
                            <div class="planner-companion">
                                👥 ${e.companion}
                            </div>
                          `
                        : ""
                }

                ${shareInfoHtml}


                <div class="planner-event-actions">

                    <button
                        type="button"
                        class="planner-edit-btn"
                        onclick="plannerEditEvent(event, ${e.id})"
                    >
                        ${I18n.t("plannerEdit")}
                    </button>

                    <button
                        type="button"
                        class="planner-delete-btn"
                        onclick="plannerDeleteEvent(event, ${e.id})"
                    >
                        ${I18n.t("plannerDelete")}
                    </button>

                    <button
                        type="button"
                        class="planner-cancel-btn"
                        onclick="event.stopPropagation(); plannerCancelEditMode();"
                    >
                        ${I18n.t("plannerCancel")}
                    </button>

                </div>

            </div>
        `;

    });

    html += `
            </div>

        </div>
    `;

    /* =====================
       描画
    ===================== */

timeline.innerHTML = html;

plannerFamilyRenderLanes();

renderPlannerNotes(date);

/* ✍️ 保存済み手書きメモを表示 */
renderPlannerDrawings(date);

/* 🎨 スタンプ表示 */
renderPlannerStickers(date);

renderPlannerPhotos(date);



requestAnimationFrame(plannerUpdateStickyOffsets);

    /* =====================
       付箋以外をタップ
       → 編集モード解除
    ===================== */






timeline.onclick =
    function(event){

        /* =====================
           🎨 スタンプの配置
        ===================== */

        if(
            plannerStickerPlacementMode &&
            !event.target.closest(".planner-event") &&
            !event.target.closest(".planner-free-note")
        ){

            // タップした場所に関係なく、基準となるボードを取得
            const board =
                timeline.querySelector(".planner-board");

            if(board){

                event.stopPropagation();

                const rect =
                    board.getBoundingClientRect();

                // 家族レーン上のタップ位置もボード基準に変換
                const top =
                    board.scrollTop +
                    event.clientY -
                    rect.top;

                const left =
                    board.scrollLeft +
                    event.clientX -
                    rect.left;

                const position = {
                    top: Math.max(0, top),
                    left: Math.max(0, left)
                };

                const stickerId =
                    plannerSelectedStickerId;

                plannerStickerPlacementMode = false;

                plannerCancelEditMode();

                if(stickerId){

                    placePlannerStickerAtPosition(
                        selectedCalendarDate,
                        stickerId,
                        position
                    );

                }

                return;

            }

        }


        /* =====================
           📝 自由メモの配置
        ===================== */

        if(
            plannerNotePlacementMode &&
            !event.target.closest(".planner-event") &&
            !event.target.closest(".planner-free-note")
        ){

            // タップした場所に関係なく、基準となるボードを取得
            const board =
                timeline.querySelector(".planner-board");

            if(board){

                event.stopPropagation();

const notesLayer =
    timeline.querySelector(".planner-notes-layer");

if (!notesLayer) {
    return;
}






const layerRect =
    notesLayer.getBoundingClientRect();

/* 保存後と同じ座標基準 */
const noteTop =
    Math.max(
        0,
        event.clientY -
        layerRect.top
    );

const noteLeft =
    Math.max(
        0,
        event.clientX -
        layerRect.left
    );

const noteMode =
    plannerNotePlacementMode;

plannerNotePlacementTop =
    noteTop;

plannerNotePlacementMode = "";

plannerCancelEditMode();

/* 仮メモを表示 */
const placeholder =
    document.createElement("div");

placeholder.className =
    "planner-free-note planner-free-note-placeholder";

placeholder.textContent =
    noteMode === "drawing"
        ? I18n.t("plannerDrawingPlaceholder")
        : I18n.t("plannerNotePlaceholder");


Object.assign(placeholder.style, {
    position: "absolute",
    top: `${noteTop}px`,
    left: `${noteLeft}px`,
    width: "180px",
    height: "60px",
    minWidth: "100px",
    minHeight: "40px",
    padding: "8px",
    boxSizing: "border-box",
    border: "2px dashed #e91e63",
    borderRadius: "8px",
    background: "#fff0f6",
    color: "#c2185b",
    fontFamily: "sans-serif",
    fontSize: "16px",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    zIndex: "31",
    cursor: "pointer",
    pointerEvents: "auto"
});

placeholder.addEventListener(
    "click",
    function(noteEvent) {

        noteEvent.stopPropagation();

        openPlannerNoteEditor(noteMode);

        placeholder.remove();
    }
);

/* 保存後と同じレイヤーに配置 */
notesLayer.appendChild(placeholder);

return;

}
}



        /* =====================
           既存の予定編集モード解除
        ===================== */

        if(
            !event.target.closest(".planner-event") &&
            !event.target.closest(".planner-free-note")
        ){

            plannerCancelEditMode();

        }

    };






    /* =====================
       写真・動画
    ===================== */

    renderDayMemory();

    /* =====================
       現在時刻へ移動
    ===================== */

    if(date === todayString){

        setTimeout(() => {

            const nowLine =
                document.querySelector(".planner-now-line");

            if(nowLine){

                nowLine.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            }

        }, 300);

    }

    setupPlannerSwipe();


}

/* =====================
   📝 ワードアート風文字変形
   ・自動折り返しなし
   ・手動改行は維持
   ・横幅の上限に合わせて圧縮
   ・雲形は内側に文字を収める
===================== */

function fitPlannerNoteText(element) {

    if (!element) return;

    const textElement =
        element.querySelector(".planner-note-text") ||
        element.querySelector("#plannerNotePreviewText");

    if (!textElement) return;

    const isPreview =
        textElement.id === "plannerNotePreviewText";

    const style = isPreview
        ? (
            element.classList.contains("planner-note-preview-border-cloud")
                ? "cloud"
                : element.classList.contains("planner-note-preview-border-wavy")
                    ? "wavy"
                    : element.classList.contains("planner-note-preview-border-zigzag")
                        ? "zigzag"
                        : "solid"
        )
        : (element.dataset.plannerNoteBorderStyle || "solid");

    /* 変形前の文字本来の寸法を取得 */
    textElement.style.transform = "none";

    Object.assign(textElement.style, {
        display: "inline-block",
        width: "max-content",
        maxWidth: "none",
        whiteSpace: "pre",
        overflowWrap: "normal",
        wordBreak: "normal",
        transformOrigin: "top left"
    });

    const naturalWidth = textElement.offsetWidth;
    const naturalHeight = textElement.offsetHeight;

    if (naturalWidth <= 0 || naturalHeight <= 0) return;

    const width = element.clientWidth;
    const height = element.clientHeight;

    if (width <= 0 || height <= 0) return;

let availableWidth = Math.max(1, width - 36);
let availableHeight = Math.max(1, height - 22);

/* 波線・ギザギザの突起と文字が重ならないようにする */
if (style === "wavy" || style === "zigzag") {
    availableWidth = Math.max(1, width - 40);
    availableHeight = Math.max(1, height - 16);
}





    /* 雲形は中央の安全領域に文字を収める */
    if (style === "cloud") {

        availableWidth = Math.max(1, width * 0.60);
        availableHeight = Math.max(1, height * 0.50);

        Object.assign(textElement.style, {
            position: "absolute",
            left: "20%",
            top: "25%"
        });

    } else {

        Object.assign(textElement.style, {
            position: "relative",
            left: "auto",
            top: "auto"
        });
    }

    /* 枠に合わせて文字を縦横に拡大・縮小 */
    const scaleX = availableWidth / naturalWidth;
    const scaleY = availableHeight / naturalHeight;

    textElement.style.transform =
        `scale(${scaleX}, ${scaleY})`;
}

/* =====================
   📝 自由メモの特殊な枠線
   ・辺の長さに応じた均等配置
   ・文字と枠の重なりを軽減
   ・背景色と枠線色を維持
===================== */

function applyPlannerNoteCustomBorder(
    element,
    textElement,
    note
) {

    const style =
        note.borderStyle || "solid";

    /* 通常枠の場合 */
    if (
        !["wavy", "zigzag", "cloud"].includes(style)
    ) {
        element.querySelector(
            ".planner-note-custom-border"
        )?.remove();

        delete element.dataset.plannerNoteBorderStyle;

        return;
    }



    const backgroundColor =
        note.backgroundColor || "#FFF8FC";

    const borderColor =
        note.borderColor || "#E8A6C1";

    element.dataset.plannerNoteBorderStyle =
        style;

    element.querySelector(
        ".planner-note-custom-border"
    )?.remove();

    const svgNS =
        "http://www.w3.org/2000/svg";

    const svg =
        document.createElementNS(
            svgNS,
            "svg"
        );

const width =
    Math.max(
        1,
        Number(note.width) || 220
    );

const height =
    Math.max(
        1,
        Number(note.height) || 60
    );


    svg.setAttribute(
        "viewBox",
        `0 0 ${width} ${height}`
    );

    svg.setAttribute(
        "preserveAspectRatio",
        "none"
    );

    svg.setAttribute(
        "aria-hidden",
        "true"
    );

    svg.classList.add(
        "planner-note-custom-border"
    );

    Object.assign(svg.style, {
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: "0"
    });

    const path =
        document.createElementNS(
            svgNS,
            "path"
        );

    let pathData = "";

    /*
       均等な波型・ギザギザの辺を生成
       count は辺の長さから個別に計算
    */
    function makeEdge(
        x1,
        y1,
        x2,
        y2,
        count,
        depth,
        type
    ) {

        const dx = (x2 - x1) / count;
        const dy = (y2 - y1) / count;

        let result = "";

        for (let i = 0; i < count; i++) {

            const sx = x1 + dx * i;
            const sy = y1 + dy * i;

            const ex = x1 + dx * (i + 1);
            const ey = y1 + dy * (i + 1);

            const mx = (sx + ex) / 2;
            const my = (sy + ey) / 2;

            /*
               辺の外側に向く方向を決める
            */
            let ox = 0;
            let oy = 0;

            if (y1 === y2) {
                oy = y1 < height / 2 ? -depth : depth;
            } else {
                ox = x1 < width / 2 ? -depth : depth;
            }

            if (type === "wavy") {

                result +=
                    ` Q ${mx + ox} ${my + oy} ${ex} ${ey}`;

            } else {

                result +=
                    ` L ${mx + ox} ${my + oy}` +
                    ` L ${ex} ${ey}`;

            }
        }

        return result;
    }

    if (
        style === "wavy" ||
        style === "zigzag"
    ) {

        const inset = 9;
        const depth = 5;

        const left = inset;
        const right = width - inset;
        const top = inset;
        const bottom = height - inset;

        /*
           約18pxごとに配置。
           縦辺は縦辺の長さだけで数を計算する。
        */
        const spacing = 18;

        const horizontalCount =
            Math.max(
                1,
                Math.floor(
                    (right - left) / spacing
                )
            );

        const verticalCount =
            Math.max(
                1,
                Math.ceil(
                    (bottom - top) / spacing
                )
            );

        const type =
            style === "wavy"
                ? "wavy"
                : "zigzag";

        pathData =
            `M ${left} ${top}`;

        pathData += makeEdge(
            left, top,
            right, top,
            horizontalCount,
            depth,
            type
        );

        pathData += makeEdge(
            right, top,
            right, bottom,
            verticalCount,
            depth,
            type
        );

        pathData += makeEdge(
            right, bottom,
            left, bottom,
            horizontalCount,
            depth,
            type
        );

        pathData += makeEdge(
            left, bottom,
            left, top,
            verticalCount,
            depth,
            type
        );

        pathData += " Z";

    } else {

        /*
           雲型の外枠
        */
        pathData =
            `M ${width * 0.20} ${height * 0.16} ` +
            `C ${width * 0.18} ${height * 0.04}, ${width * 0.31} ${height * 0.03}, ${width * 0.35} ${height * 0.13} ` +
            `C ${width * 0.40} ${height * 0.02}, ${width * 0.48} ${height * 0.03}, ${width * 0.50} ${height * 0.13} ` +
            `C ${width * 0.59} ${height * 0.02}, ${width * 0.68} ${height * 0.04}, ${width * 0.70} ${height * 0.14} ` +
            `C ${width * 0.83} ${height * 0.04}, ${width * 0.93} ${height * 0.14}, ${width * 0.87} ${height * 0.25} ` +
            `C ${width * 0.98} ${height * 0.30}, ${width * 0.97} ${height * 0.40}, ${width * 0.88} ${height * 0.46} ` +
            `C ${width * 0.98} ${height * 0.56}, ${width * 0.95} ${height * 0.66}, ${width * 0.85} ${height * 0.70} ` +
            `C ${width * 0.91} ${height * 0.84}, ${width * 0.78} ${height * 0.93}, ${width * 0.67} ${height * 0.85} ` +
            `C ${width * 0.59} ${height * 0.96}, ${width * 0.49} ${height * 0.94}, ${width * 0.45} ${height * 0.85} ` +
            `C ${width * 0.35} ${height * 0.95}, ${width * 0.26} ${height * 0.91}, ${width * 0.26} ${height * 0.83} ` +
            `C ${width * 0.13} ${height * 0.93}, ${width * 0.05} ${height * 0.82}, ${width * 0.12} ${height * 0.72} ` +
            `C ${width * 0.02} ${height * 0.65}, ${width * 0.04} ${height * 0.55}, ${width * 0.12} ${height * 0.51} ` +
            `C ${width * 0.03} ${height * 0.42}, ${width * 0.05} ${height * 0.32}, ${width * 0.13} ${height * 0.29} ` +
            `C ${width * 0.06} ${height * 0.20}, ${width * 0.12} ${height * 0.14}, ${width * 0.20} ${height * 0.16} Z`;

    }

    path.setAttribute("d", pathData);
    path.setAttribute("fill", backgroundColor);
    path.setAttribute("stroke", borderColor);
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("vector-effect", "non-scaling-stroke");

    svg.appendChild(path);

    element.insertBefore(
        svg,
        textElement
    );

    Object.assign(textElement.style, {
        position: "relative",
        zIndex: "1"
    });

    element.style.border = "none";
    element.style.borderRadius = "0";
    element.style.background = "transparent";

    /*
       文字を枠の突起から離す
    */
    if (style === "cloud") {

        element.style.padding = "14px 18px";

        Object.assign(textElement.style, {
            maxWidth: "100%",
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
            boxSizing: "border-box"
        });

    } else {

        element.style.padding = "8px 14px";

    }

}


/* =====================================================
   📝 1日手帳：保存済み文字メモを表示・ドラッグ移動
===================================================== */


function renderPlannerNotes(date) {

    const timeline =
        document.getElementById("plannerTimeline");

    const layout =
        timeline?.querySelector(".planner-layout");

    const board =
        layout?.querySelector(".planner-board");

    const times =
        layout?.querySelector(".planner-times");

    if (!layout || !board || !times) {
        return;
    }

    layout
        .querySelector(".planner-notes-layer")
        ?.remove();

    const data = db.load();

    const notes = (data.plannerNotes || []).filter(
        note =>
            note.date === date &&
            note.type === "text"
    );

    const layer =
        document.createElement("div");

    layer.className = "planner-notes-layer";


Object.assign(layer.style, {
    position: "absolute",
    top: `${board.offsetTop}px`,
    left: `${times.offsetWidth}px`,
    right: "0",
    height: `${board.offsetHeight}px`,
    overflow: "visible",
    pointerEvents: "none",
    zIndex: "30",
    boxSizing: "border-box"
});    

    notes.forEach(note => {

        const element =
            document.createElement("div");

        element.className = "planner-free-note";
        element.dataset.noteId = note.id;
        element.tabIndex = 0;
        element.setAttribute("role", "button");
        element.setAttribute(
            "aria-label",
            "メモを選択。もう一度タップすると編集"
        );



/* =====================
   📝 変形できる文字部分
===================== */

const textElement =
    document.createElement("span");

textElement.className =
    "planner-note-text";

textElement.textContent =
    note.text || "";

Object.assign(textElement.style, {
    display: "inline-block",
    width: "max-content",
    whiteSpace: "pre",
    transformOrigin: "top left",
    verticalAlign: "top"
});

element.appendChild(textElement);




        /* =====================
           📝 メモの基本スタイル
        ===================== */

        const noteBorderStyle =
            note.borderStyle || "solid";

        const noteBorderColor =
            note.borderColor || "#e8a6c1";

        const noteBackgroundColor =
            note.backgroundColor || "#fff8fc";

        const borderWidth =
            noteBorderStyle === "thick" ||
            noteBorderStyle === "double"
                ? 3
                : 1;

        const normalBorderStyle =
            ["solid", "dashed", "dotted", "double"]
                .includes(noteBorderStyle)
                ? noteBorderStyle
                : "solid";

        Object.assign(element.style, {
            
            position: "absolute",

            transform:
                `rotate(${Number(note.rotation) || 0}deg)`,

            top: `${Math.max(0, Number(note.top) || 0)}px`,
            left: `${Math.max(0, Number(note.left) || 6)}px`,

            width: `${Number(note.width) || 220}px`,
            maxWidth: "calc(100% - 12px)",

            height: note.height
                ? `${Number(note.height)}px`
                : "auto",

            minWidth: "100px",
            minHeight: "40px",

            padding: "8px",
            boxSizing: "border-box",

            border:
                `${borderWidth}px ${normalBorderStyle} ${noteBorderColor}`,

            borderRadius: "8px",

            background: noteBackgroundColor,
            color: note.color || "#333333",
            fontFamily: note.font || "sans-serif",

            /* 文字サイズは固定。枠のサイズ変更で文字をフィット */
            fontSize: `${Number(note.fontSize) || 16}px`,

            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",

            zIndex: "31",
            cursor: "grab",
            pointerEvents: "auto",
            touchAction: "none",
            userSelect: "none",        
            boxShadow: "none"
        
        });

        applyPlannerNoteCustomBorder(element, textElement, note);



        /* =====================
           ✕ 削除ボタン
           スタンプと同じ左上
        ===================== */

        const deleteHandle =
            document.createElement("button");

        deleteHandle.type = "button";
        deleteHandle.className =
            "planner-note-delete-handle";

        deleteHandle.textContent = "✕";

        deleteHandle.setAttribute(
            "aria-label",
            "メモを削除"
        );

        Object.assign(deleteHandle.style, {
            position: "absolute",
            top: "-28px",
            left: "-10px",
            width: "26px",
            height: "26px",
            padding: "0",
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid white",
            borderRadius: "50%",
            background: "#e85b76",
            color: "#ffffff",
            fontSize: "14px",
            fontWeight: "bold",
            cursor: "pointer",
            boxSizing: "border-box",
            zIndex: "101",
            pointerEvents: "auto",
            touchAction: "manipulation"
        });

        /* 削除ボタンからのドラッグを防止 */
        deleteHandle.addEventListener(
            "pointerdown",
            function(event) {
                event.preventDefault();
                event.stopPropagation();
            }
        );

        deleteHandle.addEventListener(
            "click",
            function(event) {

                event.preventDefault();
                event.stopPropagation();

                if (
                    !confirm("このメモを削除しますか？")
                ) {
                    return;
                }

                const latestData = db.load();

                if (
                    !Array.isArray(
                        latestData.plannerNotes
                    )
                ) {
                    return;
                }

                const exists =
                    latestData.plannerNotes.some(
                        item =>
                            String(item.id) ===
                            String(note.id)
                    );

                if (!exists) {
                    return;
                }

                latestData.plannerNotes =
                    latestData.plannerNotes.filter(
                        item =>
                            String(item.id) !==
                            String(note.id)
                    );

                db.save(latestData);

                showPlanner(date);
            }
        );

        element.appendChild(deleteHandle);

        /* =====================
           ↔ サイズ変更ハンドル
           スタンプと同じ右下
        ===================== */

        const resizeHandle =
            document.createElement("div");

        resizeHandle.className =
            "planner-note-resize-handle";

        Object.assign(resizeHandle.style, {
            position: "absolute",
            right: "0",
            bottom: "0",
            width: "22px",
            height: "22px",
            borderRadius: "6px 0 7px 0",
            background: "#e8a6c1",
            border: "1px solid #d77da3",
            boxSizing: "border-box",
            cursor: "nwse-resize",
            touchAction: "none",
            zIndex: "5",
            display: "none"
        });

        resizeHandle.setAttribute(
            "aria-label",
            "メモのサイズを変更"
        );

        element.appendChild(resizeHandle);

        /* =====================
           ↻ 回転ハンドル
           スタンプと同じ右上
        ===================== */

        const rotateHandle =
            document.createElement("div");

        rotateHandle.className =
            "planner-note-rotate-handle";

        Object.assign(rotateHandle.style, {
            position: "absolute",
            top: "-28px",
            right: "0",
            width: "24px",
            height: "24px",
            borderRadius: "50%",
            background: "#e8a6c1",
            border: "1px solid #d77da3",
            boxSizing: "border-box",
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            color: "#ffffff",
            fontSize: "16px",
            cursor: "grab",
            touchAction: "none",
            zIndex: "6"
        });

        rotateHandle.textContent = "↻";

        rotateHandle.setAttribute(
            "aria-label",
            "メモを回転"
        );

        element.appendChild(rotateHandle);

        element.dataset.editMode = "false";

        element.dataset.rotation =
    String(Number(note.rotation) || 0);

        /* =====================
           編集モード切り替え
        ===================== */

        function setNoteEditMode(enabled) {

            element.dataset.editMode =
                enabled ? "true" : "false";

            element.style.outline =
                enabled
                    ? "2px solid #e8a6c1"
                    : "none";

            deleteHandle.style.display =
                enabled ? "flex" : "none";

            resizeHandle.style.display =
                enabled ? "block" : "none";

            rotateHandle.style.display =
                enabled ? "flex" : "none";
        }

        /* =====================
           ↻ 回転処理
        ===================== */

        let rotating = false;
        let rotatePointerId = null;
        let rotateCenterX = 0;
        let rotateCenterY = 0;
        let rotateStartAngle = 0;
        let rotateInitialValue = 0;

        rotateHandle.addEventListener(
            "pointerdown",
            function(event) {

                if (
                    event.pointerType === "mouse" &&
                    event.button !== 0
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const rect =
                    element.getBoundingClientRect();

                rotateCenterX =
                    rect.left + rect.width / 2;

                rotateCenterY =
                    rect.top + rect.height / 2;

                rotateStartAngle = Math.atan2(
                    event.clientY - rotateCenterY,
                    event.clientX - rotateCenterX
                );

                rotateInitialValue =
                    Number(note.rotation) || 0;

                rotatePointerId = event.pointerId;
                rotating = true;

                rotateHandle.setPointerCapture(
                    event.pointerId
                );
            }
        );





        rotateHandle.addEventListener(
            "pointermove",
            function(event) {

                if (
                    !rotating ||
                    event.pointerId !== rotatePointerId
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const currentAngle = Math.atan2(
                    event.clientY - rotateCenterY,
                    event.clientX - rotateCenterX
                );

                const nextRotation =
                    rotateInitialValue +
                    (currentAngle - rotateStartAngle) *
                    180 / Math.PI;

                element.dataset.rotation =
                    String(nextRotation);

                element.style.transform =
                    `rotate(${nextRotation}deg)`;
            }
        );




        function finishNoteRotation(event) {

            if (
                !rotating ||
                event.pointerId !== rotatePointerId
            ) {
                return;
            }

            rotating = false;
            rotatePointerId = null;

            const latestData = db.load();

            const savedNotes =
                Array.isArray(latestData.plannerNotes)
                    ? latestData.plannerNotes
                    : [];

            const savedNote = savedNotes.find(
                item =>
                    String(item.id) === String(note.id)
            );

            if (!savedNote) {
                alert("メモの回転を保存できませんでした。");
                showPlanner(date);
                return;
            }

            savedNote.rotation =
                Number(element.dataset.rotation) || 0;

            db.save(latestData);

            element.dataset.dragged = "true";

            event.stopPropagation();
        }

        rotateHandle.addEventListener(
            "pointerup",
            finishNoteRotation
        );

        rotateHandle.addEventListener(
            "pointercancel",
            finishNoteRotation
        );

        rotateHandle.addEventListener(
            "click",
            function(event) {
                event.preventDefault();
                event.stopPropagation();
            }
        );

        /* =====================
           ↔ サイズ変更処理
           スタンプと同じ座標補正
        ===================== */

        let resizing = false;
        let resizePointerId = null;

        let resizeStartX = 0;
        let resizeStartY = 0;

        let resizeStartWidth = 0;
        let resizeStartHeight = 0;

        let resizeScaleX = 1;
        let resizeScaleY = 1;


        /* =====================
           サイズ変更開始
        ===================== */

        resizeHandle.addEventListener(
            "pointerdown",
            function(event) {

                if (
                    event.pointerType === "mouse" &&
                    event.button !== 0
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const layerRect =
                    layer.getBoundingClientRect();

                /*
                   画面上の表示倍率を計算
                */

                resizeScaleX =
                    layer.offsetWidth > 0
                        ? layerRect.width /
                            layer.offsetWidth
                        : 1;

                resizeScaleY =
                    layer.offsetHeight > 0
                        ? layerRect.height /
                            layer.offsetHeight
                        : 1;

                if (resizeScaleX <= 0) {
                    resizeScaleX = 1;
                }

                if (resizeScaleY <= 0) {
                    resizeScaleY = 1;
                }

                resizePointerId = event.pointerId;

                resizeStartX = event.clientX;
                resizeStartY = event.clientY;

                /*
                   表示倍率補正前のサイズを取得
                */

                resizeStartWidth =
                    element.offsetWidth;

                resizeStartHeight =
                    element.offsetHeight;

                resizing = true;

                resizeHandle.setPointerCapture(
                    event.pointerId
                );
            }
        );


        /* =====================
           サイズ変更中
        ===================== */

        resizeHandle.addEventListener(
            "pointermove",
            function(event) {

                if (
                    !resizing ||
                    event.pointerId !== resizePointerId
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                /*
                   指の移動距離を内部座標に変換
                */

                const dx =
                    (event.clientX - resizeStartX) /
                    resizeScaleX;

                const dy =
                    (event.clientY - resizeStartY) /
                    resizeScaleY;

                const currentLeft =
                    parseFloat(element.style.left) || 0;

                const currentTop =
                    parseFloat(element.style.top) || 0;

                const maxWidth = Math.max(
                    100,
                    layer.clientWidth - currentLeft
                );

                const maxHeight = Math.max(
                    40,
                    layer.clientHeight - currentTop
                );

                const nextWidth = Math.max(
                    100,
                    Math.min(
                        maxWidth,
                        resizeStartWidth + dx
                    )
                );

                const nextHeight = Math.max(
                    40,
                    Math.min(
                        maxHeight,
                        resizeStartHeight + dy
                    )
                );

                element.style.width =
                    `${nextWidth}px`;

                element.style.height =
                    `${nextHeight}px`;

                element.style.maxWidth = "none";

                /*
                   既存の文字変形処理を維持
                */

                fitPlannerNoteText(element);
            }
        );


        /* =====================
           サイズ変更終了・保存
        ===================== */

        function finishNoteResize(event) {

            if (
                !resizing ||
                event.pointerId !== resizePointerId
            ) {
                return;
            }

            resizing = false;
            resizePointerId = null;

            const latestData = db.load();

            const savedNotes =
                Array.isArray(latestData.plannerNotes)
                    ? latestData.plannerNotes
                    : [];

            const savedNote = savedNotes.find(
                item =>
                    String(item.id) ===
                    String(note.id)
            );

            if (!savedNote) {
                alert(
                    "メモのサイズを保存できませんでした。"
                );

                showPlanner(date);
                return;
            }

            savedNote.width =
                element.offsetWidth;

            savedNote.height =
                element.offsetHeight;

            savedNote.fontSize =
                parseFloat(element.style.fontSize) || 16;

            db.save(latestData);

            element.dataset.dragged = "true";

            event.stopPropagation();
        }


        resizeHandle.addEventListener(
            "pointerup",
            finishNoteResize
        );

        resizeHandle.addEventListener(
            "pointercancel",
            finishNoteResize
        );

        resizeHandle.addEventListener(
            "click",
            function(event) {

                event.preventDefault();
                event.stopPropagation();
            }
        );



        /* =====================
           メモの移動処理
        ===================== */

        /* =====================
           メモの移動処理
           スタンプと同じ移動方式
        ===================== */

        let startX = 0;
        let startY = 0;

        let originalLeft = 0;
        let originalTop = 0;

        let dragging = false;
        let moved = false;
        let activePointerId = null;

        let dragScaleX = 1;
        let dragScaleY = 1;


        /* =====================
           移動開始
        ===================== */

        element.addEventListener(
            "pointerdown",
            function(event) {

                /* 操作ハンドルからのイベントは除外 */
                if (
                    event.target.closest(
                        ".planner-note-delete-handle, " +
                        ".planner-note-resize-handle, " +
                        ".planner-note-rotate-handle"
                    )
                ) {
                    return;
                }

                if (
                    event.pointerType === "mouse" &&
                    event.button !== 0
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                /*
                   メモの配置基準である
                   レイヤーの表示倍率を計算
                */

                const layerRect =
                    layer.getBoundingClientRect();

                dragScaleX =
                    layer.offsetWidth > 0
                        ? layerRect.width /
                            layer.offsetWidth
                        : 1;

                dragScaleY =
                    layer.offsetHeight > 0
                        ? layerRect.height /
                            layer.offsetHeight
                        : 1;

                if (dragScaleX <= 0) {
                    dragScaleX = 1;
                }

                if (dragScaleY <= 0) {
                    dragScaleY = 1;
                }

                activePointerId = event.pointerId;

                startX = event.clientX;
                startY = event.clientY;

                originalLeft =
                    parseFloat(element.style.left) || 0;

                originalTop =
                    parseFloat(element.style.top) || 0;

                dragging = true;
                moved = false;

                element.style.cursor = "grabbing";
                element.style.zIndex = "32";

                element.setPointerCapture(
                    event.pointerId
                );
            }
        );


        /* =====================
           移動中
        ===================== */

        element.addEventListener(
            "pointermove",
            function(event) {

                if (
                    !dragging ||
                    event.pointerId !== activePointerId
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const rawDeltaX =
                    event.clientX - startX;

                const rawDeltaY =
                    event.clientY - startY;

                /* 少しの指の揺れでは移動しない */
                if (
                    !moved &&
                    Math.abs(rawDeltaX) < 5 &&
                    Math.abs(rawDeltaY) < 5
                ) {
                    return;
                }

                moved = true;

                /*
                   指の移動距離を
                   レイヤー内部の座標に変換
                */

                const deltaX =
                    rawDeltaX / dragScaleX;

                const deltaY =
                    rawDeltaY / dragScaleY;

                const maxLeft = Math.max(
                    0,
                    layer.clientWidth -
                        element.offsetWidth
                );

                const maxTop = Math.max(
                    0,
                    layer.clientHeight -
                        element.offsetHeight
                );

                const nextLeft = Math.max(
                    0,
                    Math.min(
                        maxLeft,
                        originalLeft + deltaX
                    )
                );

                const nextTop = Math.max(
                    0,
                    Math.min(
                        maxTop,
                        originalTop + deltaY
                    )
                );

                element.style.left =
                    `${nextLeft}px`;

                element.style.top =
                    `${nextTop}px`;
            }
        );


        /* =====================
           移動終了・保存
        ===================== */

        function finishNoteDrag(event) {

            if (
                !dragging ||
                event.pointerId !== activePointerId
            ) {
                return;
            }

            dragging = false;
            activePointerId = null;

            element.style.cursor = "grab";
            element.style.zIndex = "31";

            if (!moved) {
                return;
            }

            const finalLeft =
                parseFloat(element.style.left) || 0;

            const finalTop =
                parseFloat(element.style.top) || 0;

            const latestData = db.load();

            const savedNotes =
                Array.isArray(latestData.plannerNotes)
                    ? latestData.plannerNotes
                    : [];

            const savedNote = savedNotes.find(
                item =>
                    String(item.id) ===
                    String(note.id)
            );

            if (!savedNote) {
                alert("メモを保存できませんでした。");
                showPlanner(date);
                return;
            }

            savedNote.left = finalLeft;
            savedNote.top = finalTop;

            db.save(latestData);

            element.dataset.dragged = "true";

            event.stopPropagation();
        }

        element.addEventListener(
            "pointerup",
            finishNoteDrag
        );

        element.addEventListener(
            "pointercancel",
            finishNoteDrag
        );



        /* =====================
           1回タップ：操作ボタン表示
           2回目：内容を編集
        ===================== */

        element.addEventListener(
            "click",
            function(event) {

                event.stopPropagation();

                if (
                    event.target.closest(
                        ".planner-note-delete-handle, " +
                        ".planner-note-resize-handle, " +
                        ".planner-note-rotate-handle"
                    )
                ) {
                    return;
                }

                /* 移動・回転・サイズ変更直後は無視 */
                if (element.dataset.dragged === "true") {
                    element.dataset.dragged = "false";
                    event.preventDefault();
                    return;
                }

                /* 1回目のタップ */
                if (element.dataset.editMode !== "true") {

                    layer.querySelectorAll(
                        ".planner-free-note"
                    ).forEach(otherNote => {

                        otherNote.dataset.editMode = "false";
                        otherNote.style.outline = "none";

                        const otherDelete =
                            otherNote.querySelector(
                                ".planner-note-delete-handle"
                            );

                        const otherResize =
                            otherNote.querySelector(
                                ".planner-note-resize-handle"
                            );

                        const otherRotate =
                            otherNote.querySelector(
                                ".planner-note-rotate-handle"
                            );

                        if (otherDelete) {
                            otherDelete.style.display = "none";
                        }

                        if (otherResize) {
                            otherResize.style.display = "none";
                        }

                        if (otherRotate) {
                            otherRotate.style.display = "none";
                        }
                    });

                    setNoteEditMode(true);

                    return;
                }

                /* 2回目のタップ：内容を編集 */
                setNoteEditMode(false);

                openPlannerNoteEditor(
                    "text",
                    note.id
                );
            }
        );

layer.appendChild(element);


    });

    /* 予定ボードと家族レーンより手前に配置 */
    layout.appendChild(layer);



    
requestAnimationFrame(() => {

    layer.querySelectorAll(
        ".planner-free-note"
    ).forEach(noteElement => {

        fitPlannerNoteText(noteElement);

    });

});




    /* メモ以外をタップしたら操作ボタンを隠す */
    if (!layout.dataset.noteOutsideTapBound) {

        layout.dataset.noteOutsideTapBound = "true";

        layout.addEventListener(
            "click",
            function(event) {

                if (
                    event.target.closest(
                        ".planner-free-note"
                    )
                ) {
                    return;
                }

                layout.querySelectorAll(
                    ".planner-free-note"
                ).forEach(element => {

                    element.dataset.editMode = "false";
                    element.style.outline = "none";

                    const deleteHandle =
                        element.querySelector(
                            ".planner-note-delete-handle"
                        );

                    const resize =
                        element.querySelector(
                            ".planner-note-resize-handle"
                        );

                    const rotate =
                        element.querySelector(
                            ".planner-note-rotate-handle"
                        );

                    if (deleteHandle) {
                        deleteHandle.style.display = "none";
                    }

                    if (resize) {
                        resize.style.display = "none";
                    }

                    if (rotate) {
                        rotate.style.display = "none";
                    }
                });
            }
        );
    }
}



/* =====================================================
   📝 メモ操作メニュー
===================================================== */

function showPlannerNoteMenu(noteId) {

    const action = prompt(
        "メモの操作を選んでください\n\n" +
        "1：メモ編集\n" +
        "2：メモ削除\n\n" +
        "番号を入力してください"
    );

    if (action === "1") {

        openPlannerNoteEditor(
            "text",
            noteId
        );

        return;
    }

    if (action === "2") {

        const confirmed = confirm(
            "このメモを削除しますか？"
        );

        if (!confirmed) {
            return;
        }

        const data = db.load();

        if (!Array.isArray(data.plannerNotes)) {
            return;
        }

        data.plannerNotes =
            data.plannerNotes.filter(
                note => String(note.id) !== String(noteId)
            );

        db.save(data);

        showPlanner(
            selectedPlannerDate
        );

    }

}




/* =====================================================
   ✍️ 1日手帳の直接手書きメモ
   ・日付ごとに保存
   ・文字メモとは別管理
   ・既存の plannerNotes を利用
===================================================== */

let plannerDirectDrawing = null;


/* 保存済み手書きメモの表示 */

/* 保存済み手書きメモの表示 */

function renderPlannerDrawings(date) {

    const timeline =
        document.getElementById("plannerTimeline");

    const layout =
        timeline?.querySelector(".planner-layout");

    const board =
        layout?.querySelector(".planner-board");

    if (!timeline || !layout || !board) return;

    /* =====================
       前回の描画レイヤーを削除
    ===================== */

    layout
        .querySelectorAll(".planner-drawings-layer")
        .forEach(layer => layer.remove());

    /* =====================
       時間軸と家族レーンを含む範囲
    ===================== */

    const familyLanes =
        layout.querySelector(".planner-family-lanes");

    const boardRect =
        board.getBoundingClientRect();

    const familyRect =
        familyLanes?.getBoundingClientRect();

    const layoutRect =
        layout.getBoundingClientRect();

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

    /* =====================
       保存データ
    ===================== */

    const data = db.load();

    const drawings =
        (data.plannerNotes || []).filter(note =>
            note.date === date &&
            note.type === "drawing"
        );

    /* =====================
       描画レイヤー
    ===================== */

    const layer = document.createElement("div");

    layer.className = "planner-drawings-layer";

    Object.assign(layer.style, {
        position: "absolute",
        top: `${
            bounds.top -
            layoutRect.top +
            layout.scrollTop
        }px`,
        left: `${
            bounds.left -
            layoutRect.left +
            layout.scrollLeft
        }px`,
        width: `${width}px`,
        height: `${height}px`,
        overflow: "visible",
        pointerEvents: "none",
        zIndex: "auto"
    });

    /* 選択中のグループ */
    let selectedGroup = null;

    /* =====================
       選択解除
    ===================== */

    function clearSelection() {

    layer
        .querySelectorAll(".planner-drawing-group")
        .forEach(group => {

            group.dataset.editMode = "false";

            group.style.outline = "none";

            group
                .querySelectorAll(
                    ".planner-drawing-handle"
                )
                .forEach(handle => {
                    handle.style.display = "none";
                });
        });

    selectedGroup = null;

    hidePlannerObjectOrderToolbar();
}

    /* =====================
       選択状態にする
    ===================== */

    function selectGroup(group) {

    clearSelection();

    selectedGroup = group;

    group.dataset.editMode = "true";

    group.style.outline =
        "2px dashed #ec6a9b";

    group
        .querySelectorAll(
            ".planner-drawing-handle"
        )
        .forEach(handle => {
            handle.style.display = "flex";
        });

    // 共通ツールバーを表示
    showPlannerObjectOrderToolbar(
        date,
        "drawing",
        group.dataset.noteId
    );
}

    /* =====================
       保存データを更新
    ===================== */

    function updateDrawing(noteId, updates) {

        const latestData = db.load();

        if (!Array.isArray(latestData.plannerNotes)) {
            return;
        }

        const target =
            latestData.plannerNotes.find(note =>
                note.id === noteId &&
                note.date === date &&
                note.type === "drawing"
            );

        if (!target) return;

        Object.assign(target, updates);

        db.save(latestData);
    }

    /* =====================
       キャンバス再描画
    ===================== */

    function redrawCanvas(canvas, noteWidth, noteHeight, strokes) {

        const ratio =
            window.devicePixelRatio || 1;

        canvas.width =
            Math.max(1, Math.round(noteWidth * ratio));

        canvas.height =
            Math.max(1, Math.round(noteHeight * ratio));

        canvas.style.width =
            `${noteWidth}px`;

        canvas.style.height =
            `${noteHeight}px`;

        const context = canvas.getContext("2d");

        context.setTransform(
            ratio, 0, 0, ratio, 0, 0
        );

        context.clearRect(
            0, 0, noteWidth, noteHeight
        );

        (strokes || []).forEach(stroke => {

            plannerNoteDrawingDrawStroke(
                context,
                stroke,
                noteWidth,
                noteHeight
            );
        });
    }

    /* =====================
       各手書きグループを作成
    ===================== */


    const commonOrder =
    getPlannerObjectOrder(date);

    drawings.forEach(note => {

        const noteWidth =
            Math.max(30, Number(note.width) || 180);

        const noteHeight =
            Math.max(30, Number(note.height) || 120);

        const noteTop =
            Number(note.top) || 0;

        const noteLeft =
            Number(note.left) || 0;

        const rotation =
            Number(note.rotation) || 0;

        /* グループ全体を包む枠 */
        const group = document.createElement("div");

        group.className = "planner-drawing-group";

        group.dataset.noteId = note.id;
        group.dataset.editMode = "false";
        group.tabIndex = 0;
        group.setAttribute("role", "button");
        group.setAttribute(
            "aria-label",
            "手書きグループ。タップして選択"
        );

        Object.assign(group.style, {
            position: "absolute",
            top: `${noteTop}px`,
            left: `${noteLeft}px`,
            width: `${noteWidth}px`,
            height: `${noteHeight}px`,
            boxSizing: "border-box",
            transform: `rotate(${rotation}deg)`,
            transformOrigin: "center center",
            outline: "none",
            cursor: "grab",
            pointerEvents: "auto",
            touchAction: "none",
            userSelect: "none",
            WebkitUserSelect: "none",


zIndex: String(
    Math.max(
        1,
        commonOrder.findIndex(obj =>
            obj.type === "drawing" &&
            String(obj.id) === String(note.id)
        ) + 1
    )
),

        });

        /* 手書きキャンバス */
        const canvas = document.createElement("canvas");

        canvas.className = "planner-drawing-group-canvas";

        Object.assign(canvas.style, {
            position: "absolute",
            inset: "0",
            display: "block",
            pointerEvents: "none"
        });

        group.appendChild(canvas);

        redrawCanvas(
            canvas,
            noteWidth,
            noteHeight,
            note.strokes
        );

        /* =====================
           操作用ハンドル
        ===================== */

        function createHandle(
            className,
            symbol,
            position
        ) {

            const handle =
                document.createElement("button");

            handle.type = "button";
            handle.className =
                `planner-drawing-handle ${className}`;

            handle.textContent = symbol;
            handle.setAttribute("aria-label", symbol);

            Object.assign(handle.style, {
                position: "absolute",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                width: "30px",
                height: "30px",
                padding: "0",
                border: "2px solid white",
                borderRadius: "50%",
                background: "#ec6a9b",
                color: "#ffffff",
                fontSize: "17px",
                lineHeight: "1",
                boxShadow: "0 1px 5px #0004",
                zIndex: "5",
                cursor: "pointer",
                touchAction: "none"
            });

            Object.assign(handle.style, position);

            group.appendChild(handle);

            return handle;
        }

        /* 左上：削除 */
        const deleteHandle = createHandle(
            "planner-drawing-delete",
            "×",
            {
                top: "-15px",
                left: "-15px"
            }
        );

        /* 右下：サイズ変更 */
        const resizeHandle = createHandle(
            "planner-drawing-resize",
            "↘",
            {
                right: "-15px",
                bottom: "-15px"
            }
        );

        /* 右上：回転 */
        const rotateHandle = createHandle(
            "planner-drawing-rotate",
            "⟳",
            {
                top: "-15px",
                right: "-15px"
            }
        );

        /* =====================
           削除
        ===================== */

        deleteHandle.addEventListener(
            "pointerdown",
            event => {
                event.stopPropagation();
            }
        );

        deleteHandle.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            if (!confirm("この手書きグループを削除しますか？")) {
                return;
            }

            const latestData = db.load();

            latestData.plannerNotes =
                (latestData.plannerNotes || []).filter(item =>
                    item.id !== note.id
                );

            db.save(latestData);

            showPlanner(date);
        });

        /* =====================
           グループ移動
        ===================== */

        let dragState = null;

        group.addEventListener("pointerdown", event => {

            if (event.button !== undefined && event.button !== 0) {
                return;
            }

            if (
                event.target.closest(
                    ".planner-drawing-handle"
                )
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const layerRect =
                layer.getBoundingClientRect();

            const scaleX =
                layerRect.width /
                Math.max(1, layer.offsetWidth);

            const scaleY =
                layerRect.height /
                Math.max(1, layer.offsetHeight);

            dragState = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY,
                startLeft: parseFloat(group.style.left) || 0,
                startTop: parseFloat(group.style.top) || 0,
                scaleX: scaleX || 1,
                scaleY: scaleY || 1,
                moved: false
            };

            try {
                group.setPointerCapture(event.pointerId);
            } catch (_) {}
        });


                /* =====================
           📱 タッチ操作が日付スワイプへ伝わるのを防ぐ
        ===================== */

        ["touchstart", "touchmove", "touchend", "touchcancel"]
            .forEach(type => {

                group.addEventListener(
                    type,
                    event => {
                        event.stopPropagation();

                        if (type === "touchmove") {
                            event.preventDefault();
                        }
                    },
                    { passive: false }
                );

            });




        group.addEventListener("pointermove", event => {

            if (
                !dragState ||
                event.pointerId !== dragState.pointerId
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const dx =
                (event.clientX - dragState.startX) /
                dragState.scaleX;

            const dy =
                (event.clientY - dragState.startY) /
                dragState.scaleY;

            if (
                Math.abs(dx) > 2 ||
                Math.abs(dy) > 2
            ) {
                dragState.moved = true;
            }

            const nextLeft = Math.max(
                0,
                Math.min(
                    layer.clientWidth - group.offsetWidth,
                    dragState.startLeft + dx
                )
            );

            const nextTop = Math.max(
                0,
                Math.min(
                    layer.clientHeight - group.offsetHeight,
                    dragState.startTop + dy
                )
            );

            group.style.left = `${nextLeft}px`;
            group.style.top = `${nextTop}px`;
        });

        function finishDrag(event) {

            if (
                !dragState ||
                (
                    event &&
                    event.pointerId !== dragState.pointerId
                )
            ) {
                return;
            }

            const finished = dragState;

            dragState = null;

            if (finished.moved) {

                group.dataset.dragged = "true";

                updateDrawing(note.id, {
                    left: parseFloat(group.style.left) || 0,
                    top: parseFloat(group.style.top) || 0
                });
            }
        }

        group.addEventListener("pointerup", finishDrag);
        group.addEventListener("pointercancel", finishDrag);

        /* =====================
           サイズ変更
        ===================== */

        resizeHandle.addEventListener(
            "pointerdown",
            event => {

                event.preventDefault();
                event.stopPropagation();

                selectGroup(group);

                const layerRect =
                    layer.getBoundingClientRect();

                const scaleX =
                    layerRect.width /
                    Math.max(1, layer.offsetWidth);

                const scaleY =
                    layerRect.height /
                    Math.max(1, layer.offsetHeight);

                const rect =
                    group.getBoundingClientRect();

                resizeHandle.setPointerCapture(
                    event.pointerId
                );

                resizeHandle.dataset.pointerId =
                    String(event.pointerId);

                resizeHandle._resizeState = {
                    startX: event.clientX,
                    startY: event.clientY,
                    startWidth: parseFloat(group.style.width),
                    startHeight: parseFloat(group.style.height),
                    startLeft: parseFloat(group.style.left) || 0,
                    startTop: parseFloat(group.style.top) || 0,
                    scaleX: scaleX || 1,
                    scaleY: scaleY || 1,
                    rectWidth: rect.width,
                    rectHeight: rect.height
                };
            }
        );

        resizeHandle.addEventListener("pointermove", event => {

            const state = resizeHandle._resizeState;

            if (
                !state ||
                String(event.pointerId) !==
                    resizeHandle.dataset.pointerId
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const dx =
                (event.clientX - state.startX) /
                state.scaleX;

            const dy =
                (event.clientY - state.startY) /
                state.scaleY;

            const nextWidth = Math.max(
                40,
                Math.min(
                    layer.clientWidth,
                    state.startWidth + dx
                )
            );

            const nextHeight = Math.max(
                40,
                Math.min(
                    layer.clientHeight,
                    state.startHeight + dy
                )
            );

            group.style.width = `${nextWidth}px`;
            group.style.height = `${nextHeight}px`;

            redrawCanvas(
                canvas,
                nextWidth,
                nextHeight,
                note.strokes
            );
        });

        function finishResize(event) {

            const state = resizeHandle._resizeState;

            if (
                !state ||
                String(event.pointerId) !==
                    resizeHandle.dataset.pointerId
            ) {
                return;
            }

            resizeHandle._resizeState = null;

            updateDrawing(note.id, {
                width: parseFloat(group.style.width),
                height: parseFloat(group.style.height)
            });
        }

        resizeHandle.addEventListener("pointerup", finishResize);
        resizeHandle.addEventListener("pointercancel", finishResize);

        /* =====================
           回転
        ===================== */

        rotateHandle.addEventListener(
            "pointerdown",
            event => {

                event.preventDefault();
                event.stopPropagation();

                selectGroup(group);

                const rect =
                    group.getBoundingClientRect();

                rotateHandle.setPointerCapture(
                    event.pointerId
                );

                const centerX =
                    rect.left + rect.width / 2;

                const centerY =
                    rect.top + rect.height / 2;

                rotateHandle.dataset.pointerId =
                    String(event.pointerId);

                rotateHandle._rotateState = {
                    centerX,
                    centerY,
                    startAngle: Math.atan2(
                        event.clientY - centerY,
                        event.clientX - centerX
                    ) * 180 / Math.PI,
                    startRotation:
                        parseFloat(
                            (group.style.transform.match(
                                /rotate\(([-\d.]+)deg\)/
                            ) || [])[1]
                        ) || 0
                };
            }
        );

        rotateHandle.addEventListener("pointermove", event => {

            const state = rotateHandle._rotateState;

            if (
                !state ||
                String(event.pointerId) !==
                    rotateHandle.dataset.pointerId
            ) {
                return;
            }

            event.preventDefault();
            event.stopPropagation();

            const currentAngle =
                Math.atan2(
                    event.clientY - state.centerY,
                    event.clientX - state.centerX
                ) * 180 / Math.PI;

            const nextRotation =
                state.startRotation +
                currentAngle -
                state.startAngle;

            group.style.transform =
                `rotate(${nextRotation}deg)`;
        });

        function finishRotate(event) {

            const state = rotateHandle._rotateState;

            if (
                !state ||
                String(event.pointerId) !==
                    rotateHandle.dataset.pointerId
            ) {
                return;
            }

            rotateHandle._rotateState = null;

            const match =
                group.style.transform.match(
                    /rotate\(([-\d.]+)deg\)/
                );

            updateDrawing(note.id, {
                rotation: match
                    ? Number(match[1])
                    : 0
            });
        }

        rotateHandle.addEventListener("pointerup", finishRotate);
        rotateHandle.addEventListener("pointercancel", finishRotate);

        /* =====================
           タップで選択
        ===================== */

        group.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            if (
                group.dataset.dragged === "true"
            ) {
                group.dataset.dragged = "false";
                return;
            }

            selectGroup(group);
        });

        /* キーボードでも選択可能 */
        group.addEventListener("keydown", event => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {
                event.preventDefault();
                selectGroup(group);
            }
        });

        layer.appendChild(group);
    });

    /* =====================
       レイヤーを表示
    ===================== */

    layout.appendChild(layer);

    /* =====================
       レイヤー外をタップしたら選択解除
    ===================== */

    if (layout.dataset.drawingOutsideTapBound !== "true") {

        layout.dataset.drawingOutsideTapBound = "true";

        layout.addEventListener("pointerdown", event => {

            if (
                !event.target.closest(
                    ".planner-drawing-group"
                )
            ) {
                const currentLayer =
                    layout.querySelector(
                        ".planner-drawings-layer"
                    );

                if (currentLayer) {

                    currentLayer
                        .querySelectorAll(
                            ".planner-drawing-group"
                        )
                        .forEach(group => {

                            group.dataset.editMode = "false";
                            group.style.outline = "none";

                            group
                                .querySelectorAll(
                                    ".planner-drawing-handle"
                                )
                                .forEach(handle => {
                                    handle.style.display = "none";
                                });
                        });
                }
            }
        });
    }
}











/* =================================
   📅 1日手帳：今日に戻る
================================= */

function goToPlannerToday() {
    const now = new Date();

    const today =
        `${now.getFullYear()}-` +
        `${String(now.getMonth() + 1).padStart(2, "0")}-` +
        `${String(now.getDate()).padStart(2, "0")}`;

    showPlanner(today, false);
}


/* =========================================
📅 1日手帳：上部の高さに合わせて位置を調整
========================================= */

function plannerUpdateStickyOffsets() {
const planner = document.getElementById("dayPlanner");
const title = document.getElementById("plannerTitle");

if (!planner || !title) return;

const badge = planner.querySelector(".planner-anniversary-badge");

// 日付・祝日表示を含む実際の高さ
const titleHeight = title.getBoundingClientRect().height;

// 日付の下の余白も含める
const titleStyle = getComputedStyle(title);
const titleMarginBottom =
    parseFloat(titleStyle.marginBottom) || 0;

const badgeTop = titleHeight + titleMarginBottom;

// 記念日バブルを日付の直下に配置
if (badge) {
    badge.style.top = `${badgeTop}px`;
    planner.style.setProperty(
        "--planner-anniversary-top",
        `${badgeTop}px`
    );
} else {
    planner.style.setProperty(
        "--planner-anniversary-top",
        "0px"
    );
}

// 家族アイコンを記念日バブルの下に配置
const badgeHeight = badge
    ? badge.getBoundingClientRect().height
    : 0;

const familyTop = badgeTop + badgeHeight;

planner.querySelectorAll(
    ".planner-family-lane-header"
).forEach(header => {
    header.style.top = `${familyTop}px`;
});

}


if (!window.__plannerStickyOffsetResizeBound) {
window.__plannerStickyOffsetResizeBound = true;

window.addEventListener(
    "resize",
    plannerUpdateStickyOffsets
);

}

/* =====================
   共有日時を表示用に変換
   ISO → 日本時間 24時間表示
===================== */

function formatShareDateTime(value){

    if(!value){
        return "";
    }

    const d = new Date(value);

    if(isNaN(d.getTime())){
        return value;
    }

    return new Intl.DateTimeFormat(
        "ja-JP",
        {
            timeZone: "Asia/Tokyo",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: false
        }
    )
    .format(d)
    .replace(/\//g, "/");

}





/* =====================
   🎂 記念日タップ
   拡大 ⇄ メモ表示
===================== */

function togglePlannerAnniversary(element){

    if(!element){
        return;
    }

    element.classList.toggle(
        "planner-anniversary-expanded"
    );

}



/* =====================
   1日手帳 左右スワイプ
   左 → 翌日
   右 → 前日
===================== */

let plannerSwipeStartX = 0;
let plannerSwipeStartY = 0;
let plannerSwipeBlocked = false;


function setupPlannerSwipe(){

    const planner =
        document.getElementById("dayPlanner");

    if(!planner) return;

    if(planner.dataset.swipeReady === "true"){
        return;
    }

    planner.dataset.swipeReady = "true";

    planner.addEventListener("touchstart", function(event){

        plannerSwipeBlocked = false;

        // 写真・ステッカーなどの操作中はスワイプ禁止
        if(
            window.plannerPhotoInteractionActive ||
            window.plannerStickerIsDragging
        ){
            plannerSwipeBlocked = true;
            return;
        }

        if(event.touches.length !== 1) return;

        // 写真レイヤー上でのタッチはスワイプに使わない
        if(event.target.closest(
            ".planner-photos-layer"
        )){
            plannerSwipeBlocked = true;
            return;
        }

        if(event.target.closest(
            ".planner-event, .planner-drawing-group"
        )) return;

        if(event.target.closest(
            ".planner-stickers-layer, .planner-free-note, .memory-photo-box, .memory-photo, video, textarea, input, select, button"
        )){
            return;
        }

        plannerSwipeStartX =
            event.touches[0].clientX;

        plannerSwipeStartY =
            event.touches[0].clientY;

    }, {passive:true});


    planner.addEventListener("touchend", function(event){

        if(plannerSwipeBlocked) return;

        if(
            window.plannerPhotoInteractionActive ||
            window.plannerStickerIsDragging
        ) return;

        if(!selectedCalendarDate) return;

        if(event.target.closest(
            ".planner-photos-layer"
        )) return;

        if(event.target.closest(
            ".planner-event, .planner-drawing-group"
        )) return;

        if(event.target.closest(
            ".planner-stickers-layer, .planner-free-note, .memory-photo-box, .memory-photo, video, textarea, input, select, button"
        )){
            return;
        }

        const diffX =
            event.changedTouches[0].clientX -
            plannerSwipeStartX;

        const diffY =
            event.changedTouches[0].clientY -
            plannerSwipeStartY;

        if(
            Math.abs(diffX) < 120 ||
            Math.abs(diffX) <= Math.abs(diffY) * 1.3
        ){
            return;
        }

        const current =
            new Date(
                selectedCalendarDate + "T00:00:00"
            );

        if(diffX < 0){
            current.setDate(
                current.getDate() + 1
            );
        }else{
            current.setDate(
                current.getDate() - 1
            );
        }

        const nextDate =
            `${current.getFullYear()}-` +
            `${String(current.getMonth()+1).padStart(2,"0")}-` +
            `${String(current.getDate()).padStart(2,"0")}`;

        showPlanner(nextDate, false);

    }, {passive:true});

}



/* =====================
   1日手帳
   タップ・長押し制御
===================== */

let plannerPressTimer = null;
let plannerLongPressTriggered = false;
let plannerTouchMoved = false;


/* =====================
   タッチ開始
===================== */

function plannerEventTouchStart(event, id){

    if(event.touches && event.touches.length > 1){
        return;
    }

    plannerLongPressTriggered = false;
    plannerTouchMoved = false;

    plannerPressTimer =
        setTimeout(()=>{

            plannerLongPressTriggered = true;

            plannerEnterEditMode(id);

        },700);

}


/* =====================
   タッチ終了
===================== */

function plannerEventTouchEnd(event, id){

    clearTimeout(plannerPressTimer);

    if(
        plannerTouchMoved ||
        plannerLongPressTriggered
    ){
        return;
    }

}


/* =====================
   タッチ移動
===================== */

function plannerEventTouchMove(){

    plannerTouchMoved = true;

    clearTimeout(plannerPressTimer);

}


/* =====================
   PC用マウス長押し
===================== */

function plannerEventMouseDown(event, id){

    if(event.button !== 0){
        return;
    }

    plannerLongPressTriggered = false;

    plannerPressTimer =
        setTimeout(()=>{

            plannerLongPressTriggered = true;

            plannerEnterEditMode(id);

        },700);

}


function plannerEventMouseUp(){

    clearTimeout(plannerPressTimer);

}


function plannerEventMouseLeave(){

    clearTimeout(plannerPressTimer);

}


/* =====================
   タップ
   内容が隠れている場合に展開
   再タップで元に戻す
===================== */


/* =====================================================
   📌 展開中の個人予定を元に戻す
===================================================== */

function plannerCollapseExpandedEvent(eventBox) {

    if (!eventBox) return;

    const displayHeight =
        Number(eventBox.dataset.displayHeight);

    const originalTop =
        Number(eventBox.dataset.originalTop);

    if (
        !Number.isFinite(displayHeight) ||
        !Number.isFinite(originalTop)
    ) {
        return;
    }

    /* 元の親と位置を取得 */
    const originalParent =
        eventBox._plannerOriginalParent;

    const originalNextSibling =
        eventBox._plannerOriginalNextSibling;

    /* 元の表示位置・サイズに戻す */
    eventBox.style.top =
        `${originalTop}px`;

    eventBox.style.height =
        `${displayHeight}px`;

    /* 前面表示のために変更した横幅などを戻す */
    if (eventBox._plannerOriginalStyles) {

        const styles =
            eventBox._plannerOriginalStyles;

        eventBox.style.left = styles.left;
        eventBox.style.right = styles.right;
        eventBox.style.width = styles.width;
        eventBox.style.zIndex = styles.zIndex;
    }

    /* 元の親要素へ戻す */
    if (originalParent) {

        if (
            originalNextSibling &&
            originalNextSibling.parentNode ===
                originalParent
        ) {
            originalParent.insertBefore(
                eventBox,
                originalNextSibling
            );

        } else {
            originalParent.appendChild(eventBox);
        }
    }

    /* 展開状態を解除 */
    eventBox.classList.remove(
        "planner-event-expanded",
        "planner-event-compact"
    );

    /* 次回の展開に備えて保存情報を消す */
    delete eventBox._plannerOriginalParent;
    delete eventBox._plannerOriginalNextSibling;
    delete eventBox._plannerOriginalStyles;
}


/* =====================================================
   📌 個人予定の外側をタップしたら閉じる
===================================================== */

if (
    !document.documentElement.dataset
        .plannerExpandedEventCloseBound
) {

    document.documentElement.dataset
        .plannerExpandedEventCloseBound = "true";

document.addEventListener("click", function(event) {

    /* 予定カードをタップした場合は何もしない */
    if (
        event.target.closest(".planner-event")
    ) {
        return;
    }

    /* 展開中の予定を取得 */
    const expandedEvents =
        document.querySelectorAll(
            ".planner-event-expanded"
        );

    expandedEvents.forEach(eventBox => {

        plannerCollapseExpandedEvent(eventBox);

    });

}, true);


}


/* =====================================================
   📌 個人予定タップ：展開・元に戻す
===================================================== */

function plannerEventTap(event, id) {

    if (
        event.target.closest(
            ".planner-event-actions"
        )
    ) {
        return;
    }

    if (plannerLongPressTriggered) {
        plannerLongPressTriggered = false;
        return;
    }

    const eventBox = event.currentTarget;

    if (!eventBox) return;

    const displayHeight =
        Number(eventBox.dataset.displayHeight);

    const originalTop =
        Number(eventBox.dataset.originalTop);

    if (
        !Number.isFinite(displayHeight) ||
        !Number.isFinite(originalTop)
    ) {
        return;
    }

    /* 同じ予定を再タップしたら元に戻す */
    if (
        eventBox.classList.contains(
            "planner-event-expanded"
        )
    ) {
        plannerCollapseExpandedEvent(eventBox);
        return;
    }

    /* ほかの展開中の予定を先に元へ戻す */
    document
        .querySelectorAll(
            ".planner-event-expanded"
        )
        .forEach(otherBox => {

            if (otherBox !== eventBox) {
                plannerCollapseExpandedEvent(
                    otherBox
                );
            }
        });

    const board =
        eventBox.closest(".planner-board");

    const layout =
        eventBox.closest(".planner-layout");

    if (!board || !layout) return;

    /* 展開前の実際の表示位置を取得 */
    const eventRect =
        eventBox.getBoundingClientRect();

    const layoutRect =
        layout.getBoundingClientRect();

    /* 元の親と兄弟位置を保存 */
    eventBox._plannerOriginalParent =
        eventBox.parentNode;

    eventBox._plannerOriginalNextSibling =
        eventBox.nextSibling;

    /* 元のインラインスタイルを保存 */
    eventBox._plannerOriginalStyles = {
        left: eventBox.style.left,
        right: eventBox.style.right,
        width: eventBox.style.width,
        zIndex: eventBox.style.zIndex
    };

    /* 前面レイヤーを取得。なければ作成 */
    let frontLayer =
        board.querySelector(
            ":scope > .planner-event-front-layer"
        );

    if (!frontLayer) {

        frontLayer =
            document.createElement("div");

        frontLayer.className =
            "planner-event-front-layer";

        board.appendChild(frontLayer);
    }

    /*
       予定カード自体を前面レイヤーへ移す。
       レイヤーは同じ .planner-board 内にあるため、
       top の時間軸計算はそのまま引き継がれる。
    */
    frontLayer.appendChild(eventBox);

    /*
       top は再計算しない。
       元の時間軸上の位置をそのまま維持する。
    */
    eventBox.style.top =
        `${originalTop}px`;

    /* 内容を表示するための高さだけを調整 */
    const actualHeight =
        Number(eventBox.dataset.actualHeight) || 0;

    const contentHeight =
        eventBox.scrollHeight;

    const expandedHeight = Math.max(
        displayHeight,
        actualHeight,
        contentHeight
    );

    eventBox.style.height =
        `${expandedHeight}px`;

    /*
       横幅は家族レーン側まで広げる。
       左端の位置は元のまま変更しない。
    */
    const rightGap = 6;

    const expandedWidth = Math.max(
        eventRect.width,
        layoutRect.right -
            eventRect.left -
            rightGap
    );

    eventBox.style.right = "auto";

    eventBox.style.width =
        `${expandedWidth}px`;

    /* 前面表示 */
    eventBox.style.zIndex = "9999";

    eventBox.classList.add(
        "planner-event-expanded",
        "planner-event-compact"
    );
}




/* =====================
   長押し
   編集モード
===================== */

function plannerEnterEditMode(id){

    document
        .querySelectorAll(".planner-event")
        .forEach(el => {

            el.classList.remove(
                "planner-event-editing"
            );

        });

    const target =
        document.querySelector(
            `.planner-event[data-event-id="${id}"]`
        );

    if(!target){

        return;

    }

    target.classList.add(
        "planner-event-editing"
    );

    const originalTop =
        Number(target.dataset.originalTop) || 15;

    const displayHeight =
        Number(target.dataset.displayHeight) || 40;

    const actualHeight =
        Number(target.dataset.actualHeight) || 40;

    target.style.height = "auto";

    const contentHeight =
        target.scrollHeight;

    const expandedHeight =
        Math.max(
            actualHeight,
            contentHeight
        );

    target.style.height =
        `${expandedHeight}px`;

    const expandDirection =
        target.dataset.expandDirection;

    if(expandDirection === "up"){

        target.style.top =
            `${Math.max(15, originalTop - (expandedHeight - displayHeight))}px`;

    }
    else{

        target.style.top =
            `${originalTop}px`;

    }

}


/* =====================
   編集モード解除
===================== */



function plannerCancelEditMode(){

    /* =====================================
       📌 編集モード・展開状態を解除
    ===================================== */

    document.querySelectorAll(".planner-event").forEach(el => {

        /* 展開中なら前面レイヤーから元に戻す */
        if (
            el.classList.contains(
                "planner-event-expanded"
            ) &&
            typeof plannerCollapseExpandedEvent === "function"
        ) {
            plannerCollapseExpandedEvent(el);
        }

        /* 編集モードを解除 */
        el.classList.remove(
            "planner-event-editing",
            "planner-event-compact",
            "planner-event-expanded"
        );

        /* 元の高さと位置を復元 */
        const displayHeight =
            Number(el.dataset.displayHeight);

        const originalTop =
            Number(el.dataset.originalTop);

        if (Number.isFinite(displayHeight)) {
            el.style.height =
                `${displayHeight}px`;
        }

        if (Number.isFinite(originalTop)) {
            el.style.top =
                `${originalTop}px`;
        }

        /* 横幅なども元に戻す */
        if (el.dataset.originalLeft !== undefined) {

            el.style.left =
                el.dataset.originalLeft;

            el.style.right =
                el.dataset.originalRight;

            el.style.width =
                el.dataset.originalWidth;

            el.style.zIndex =
                el.dataset.originalZIndex || "";
        }
    });
}




/* =====================
   編集
===================== */

function plannerEditEvent(event, id){

    event.stopPropagation();

    const eventData =
        db.load()
        .events
        .find(e => e.id === id);

    if(!eventData){
        return;
    }

    // 編集対象をセット
    selectedEventId = id;
    editingEventId = id;

    // 編集モード表示を解除
    const target =
        document.querySelector(
            `.planner-event[data-event-id="${id}"]`
        );

    if(target){

        target.classList.remove(
            "planner-event-editing"
        );

    }

    // 既存の編集処理をそのまま利用
    selectEvent(id);

}

/* =====================
   削除
===================== */

function plannerDeleteEvent(event, id){

    event.stopPropagation();

    const target = document.querySelector(
        `.planner-event[data-event-id="${id}"]`
    );

    if(target){
        target.classList.remove("planner-event-editing");
    }

    const data = db.load();

    const eventData = (data.events || []).find(
        e => String(e.id) === String(id)
    );

    if(!eventData){
        return;
    }

    const isRecurring =
        !!eventData.repeat &&
        eventData.repeat !== "none";

    // 繰り返し予定以外は、従来どおり予定全体を削除
    if(!isRecurring){

        if(!confirm(`「${eventData.title}」を削除しますか？`)){
            return;
        }

        data.events = data.events.filter(
            e => String(e.id) !== String(id)
        );

    }
    else{

        // タップした付箋から、対象の日付を取得
        const eventElement =
            event.target.closest(".planner-event");

        const occurrenceDate =
            eventElement?.dataset.occurrenceDate;

        if(!occurrenceDate){
            alert("削除する予定の日付を取得できませんでした。");
            return;
        }

        const deleteChoice = prompt(
            `「${eventData.title}」の削除方法を選んでください。\n\n1：この日だけ削除\n2：繰り返し予定をすべて削除\n\n数字を入力してください。`,
            "1"
        );

        if(deleteChoice === null){
            return;
        }

        if(deleteChoice === "1"){

            if(!Array.isArray(eventData.excludedOccurrences)){
                eventData.excludedOccurrences = [];
            }

            if(!eventData.excludedOccurrences.includes(occurrenceDate)){
                eventData.excludedOccurrences.push(occurrenceDate);
            }

        }
        else if(deleteChoice === "2"){

            data.events = data.events.filter(
                e => String(e.id) !== String(id)
            );

        }
        else{
            alert("1 または 2 を入力してください。");
            return;
        }

    }

    db.save(data);

    showPlanner(selectedCalendarDate, false);

    displayEventList();
    displayHomeSchedule();
    displayUpcomingEvents();
    displayCountdown();
    renderCalendar();
}


/* =====================
   時刻表示補助
===================== */

function formatPlannerTime(value){

    if(!value)
        return "";

    const d =
        new Date(value);

    return (
        String(d.getHours())
        .padStart(2,"0")
        +
        ":" +
        String(d.getMinutes())
        .padStart(2,"0")
    );

}



/* =====================
   手帳イベントクリック用
===================== */

function openPlannerEvent(id){

    const event =
        db.load()
        .events
        .find(
            e=>e.id===id
        );


    if(!event)
        return;


    selectedEventId =
        event.id;


    openEventSelectModal();

}


/* =====================
   カレンダーへ戻る
===================== */

function backToCalendar(){

    const calendar =
        document.getElementById("calendar");

    const planner =
        document.getElementById("dayPlanner");

    const calendarBack =
        document.getElementById(
            "plannerCalendarBack"
        );


    /* カレンダーを表示 */

    if(calendar){

        calendar.style.display = "block";

    }


    /* 1日手帳を非表示 */

    if(planner){

        planner.style.display = "none";

    }


    /* 戻るボタンを非表示 */

    if(calendarBack){

        calendarBack.style.display = "none";

    }


    /* カレンダーページへ移動 */

    switchTab(
        'calendarPage',
        null
    );


    /* カレンダーを再描画 */

    setTimeout(() => {

        if(typeof renderCalendar === "function"){

            renderCalendar();

        }

    }, 50);

}




/* =====================================================
   🎨 1日手帳：スタンプ配置・保存・表示
===================================================== */

// スタンプを配置して保存

async function placePlannerStickerAtPosition(
    date,
    stickerId,
    position
) {

    try {

        /* =====================
           🎨 絵文字スタンプ
        ===================== */


const emojiStickers = {
    "emoji-heart": "❤️",
    "emoji-star": "⭐",
    "emoji-flower": "🌸",
    "emoji-ribbon": "🎀",
    "emoji-sparkles": "✨",
    "emoji-music": "🎵",
    "emoji-cat": "🐱",
    "emoji-rabbit": "🐰",
    "emoji-clap": "👏",
    "emoji-gift": "🎁",
    "emoji-crown": "👑",
    "emoji-rainbow": "🌈",
    "emoji-laugh": "😆",
    "emoji-love": "😍",
    "emoji-dog": "🐶",
    "emoji-panda": "🐼",
    "emoji-penguin": "🐧",
    "emoji-wildboar": "🐗",
    "emoji-sweat": "😰",
    "emoji-peek": "🫣",
    "emoji-down": "⬇️",
    "emoji-check": "✅",
    "emoji-repeat": "🔁",
    "emoji-eyes": "👁️‍🗨️",
    "emoji-chart": "💹",
    "emoji-laughcry": "😂"
};

        const isEmoji =
            Object.prototype.hasOwnProperty.call(
                emojiStickers,
                stickerId
            );

        let emoji = "";

        if (isEmoji) {

            emoji = emojiStickers[stickerId];

        } else {

            /* =====================
               🖼️ 登録画像スタンプ
            ===================== */

            const media =
                await getMediaFile(stickerId);

            if (!media || !media.file) {

                alert("スタンプ画像を読み込めませんでした。");
                return;

            }

        }

        /* =====================
           💾 配置データを保存
        ===================== */

        const data = db.load();

        if (!Array.isArray(data.plannerStickerPlacements)) {

            data.plannerStickerPlacements = [];

        }

        data.plannerStickerPlacements.push({

            id:
                "placement_" +
                Date.now() +
                "_" +
                Math.random().toString(36).slice(2, 8),

            date: date,

            stickerId: stickerId,

            type: isEmoji ? "emoji" : "image",

            emoji: emoji,

            top: position.top,

            left: position.left,

            width: 80,

            height: 80,

            rotation: 0,

            zIndex: Date.now()

        });

        db.save(data);

        await renderPlannerStickers(date);

    } catch (error) {

        console.error(
            "スタンプ配置エラー:",
            error
        );

        alert("スタンプを配置できませんでした。");

    }

}




// 保存済みスタンプを表示



async function renderPlannerStickers(date) {

    const board =
        document.querySelector(
            "#plannerTimeline .planner-board"
        );

    if (!board) return;

    const timeline =
        document.getElementById("plannerTimeline");

    /* =====================
       前回の専用レイヤーを削除
    ===================== */

    const oldLayer =
        board.querySelector(
            ".planner-stickers-layer"
        );

    if (oldLayer) {

        oldLayer.querySelectorAll("img").forEach(image => {

            if (image.dataset.objectUrl) {

                URL.revokeObjectURL(
                    image.dataset.objectUrl
                );

            }

        });

        oldLayer.remove();

    }

    /* =====================
       スタンプ専用レイヤー
    ===================== */

    const layer =
        document.createElement("div");

    layer.className =
        "planner-stickers-layer";

    Object.assign(layer.style, {
        position: "absolute",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        overflow: "visible",
        pointerEvents: "none",
        zIndex: "auto"
    });

    const data = db.load();




const placements =
    Array.isArray(data.plannerStickerPlacements)
        ? data.plannerStickerPlacements.filter(
            item => item.date === date
        )
        : [];

// 共通の重なり順を取得
const commonOrder =
    getPlannerObjectOrder(date);

// 共通順に合わせてスタンプを並べる
placements.sort((a, b) => {

    const indexA = commonOrder.findIndex(
        obj =>
            obj.type === "sticker" &&
            String(obj.id) === String(a.id)
    );

    const indexB = commonOrder.findIndex(
        obj =>
            obj.type === "sticker" &&
            String(obj.id) === String(b.id)
    );

    return indexA - indexB;

});




    /* =====================
       編集状態を管理
    ===================== */

    function exitStickerEditMode() {

        const currentLayer =
            timeline
                ? timeline.querySelector(
                    ".planner-stickers-layer"
                )
                : layer;

        if (!currentLayer) return;

        currentLayer.querySelectorAll(
            ".planner-sticker"
        ).forEach(sticker => {

            sticker.dataset.editMode = "false";
            sticker.style.outline = "none";

            const resizeHandle =
                sticker.querySelector(
                    ".planner-sticker-resize-handle"
                );

            const rotateHandle =
                sticker.querySelector(
                    ".planner-sticker-rotate-handle"
                );

            if (resizeHandle) {
                resizeHandle.style.display = "none";
            }

            if (rotateHandle) {
                rotateHandle.style.display = "none";
            }



            const deleteButton =
    sticker.querySelector(
        ".planner-sticker-delete-button"
    );

if (deleteButton) {
    deleteButton.style.display = "none";
}

const oldOrderToolbar =
    sticker.querySelector(".planner-sticker-order-toolbar");

if (oldOrderToolbar) {
    oldOrderToolbar.style.display = "none";
}



        });

    hidePlannerObjectOrderToolbar();

    }

    function saveStickerProperty(id, property, value) {

        const latestData = db.load();

        if (
            !Array.isArray(
                latestData.plannerStickerPlacements
            )
        ) {
            return;
        }

        const savedSticker =
            latestData.plannerStickerPlacements.find(
                placement => placement.id === id
            );

        if (!savedSticker) return;

        savedSticker[property] = value;

        db.save(latestData);

    }

    /* =====================
       スタンプ以外をタップしたら編集解除
       家族レーンを含むタイムライン全体で判定
    ===================== */

    if (
        timeline &&
        timeline.dataset.stickerOutsideTapReady !== "true"
    ) {

        timeline.dataset.stickerOutsideTapReady = "true";

        timeline.addEventListener(
            "click",
            event => {

                if (
                    event.target.closest(
                        ".planner-sticker"
                    )
                ) {
                    return;
                }

                exitStickerEditMode();

            }
        );

    }

    /* =====================
       スタンプを表示
    ===================== */

    for (const item of placements) {

        let element;

        /* =====================
           絵文字スタンプ
        ===================== */

        if (
            item.type === "emoji" ||
            (
                typeof item.stickerId === "string" &&
                item.stickerId.startsWith("emoji-")
            )
        ) {

            const emojiStickers = {

                "emoji-heart": "❤️",
                "emoji-star": "⭐",
                "emoji-flower": "🌸",
                "emoji-ribbon": "🎀",
                "emoji-sparkles": "✨",
                "emoji-music": "🎵",
                "emoji-cat": "🐱",
                "emoji-rabbit": "🐰",
                "emoji-clap": "👏",
                "emoji-gift": "🎁",
                "emoji-crown": "👑",
                "emoji-rainbow": "🌈",
                "emoji-laugh": "😆",
                "emoji-love": "😍",
                "emoji-dog": "🐶",
                "emoji-panda": "🐼",
                "emoji-penguin": "🐧",
                "emoji-wildboar": "🐗",
                "emoji-sweat": "😰",
                "emoji-peek": "🫣",
                "emoji-down": "⬇️",
                "emoji-check": "✅",
                "emoji-repeat": "🔁",
                "emoji-eyes": "👁️‍🗨️",
                "emoji-chart": "💹",
                "emoji-laughcry": "😂"

            };

            const emoji =
                item.emoji ||
                emojiStickers[item.stickerId];

            if (!emoji) continue;

            element =
                document.createElement("div");

            element.textContent = emoji;

            element.setAttribute(
                "aria-label",
                "スタンプ"
            );

            Object.assign(element.style, {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "64px",
                lineHeight: "1"
            });

        } else {

            /* =====================
               登録画像スタンプ
            ===================== */

            const media =
                await getMediaFile(item.stickerId);

            if (!media || !media.file) continue;

            const imageUrl =
                createMediaURL(media);

            if (!imageUrl) continue;

            element =
                document.createElement("img");

            element.src = imageUrl;
            element.dataset.objectUrl = imageUrl;
            element.alt = "マイスタンプ";
            element.draggable = false;

            Object.assign(element.style, {
                objectFit: "contain"
            });

        }

        /* =====================
           共通の配置設定
        ===================== */

        element.classList.add("planner-sticker");

        element.dataset.stickerId = item.id;
        element.dataset.editMode = "false";
        element.dataset.dragged = "false";
        element.dataset.rotation =
            String(item.rotation || 0);

        Object.assign(element.style, {

            position: "absolute",
            top: `${item.top || 0}px`,
            left: `${item.left || 0}px`,
            width: `${item.width || 80}px`,
            height: `${item.height || 80}px`,
            boxSizing: "border-box",
            transform: `rotate(${item.rotation || 0}deg)`,
            transformOrigin: "center center",


zIndex: String(
    Math.max(
        1,
        commonOrder.findIndex(obj =>
            obj.type === "sticker" &&
            String(obj.id) === String(item.id)
        ) + 1
    )
),


            pointerEvents: "auto",
            userSelect: "none",
            touchAction: "none",
            cursor: "grab",
            outline: "none"

        });

        /* =====================
           右下：拡大・縮小ハンドル
        ===================== */

        const resizeHandle =
            document.createElement("div");

        resizeHandle.className =
            "planner-sticker-resize-handle";

        resizeHandle.textContent = "↘";

        Object.assign(resizeHandle.style, {

            position: "absolute",
            right: "-9px",
            bottom: "-9px",
            width: "22px",
            height: "22px",
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid white",
            borderRadius: "50%",
            background: "#e8a6c1",
            color: "white",
            fontSize: "15px",
            fontWeight: "bold",
            lineHeight: "1",
            cursor: "nwse-resize",
            touchAction: "none",
            userSelect: "none",
            zIndex: "100",
            boxSizing: "border-box"

        });

        /* =====================
           右上：回転ハンドル
        ===================== */

        const rotateHandle =
            document.createElement("div");

        rotateHandle.className =
            "planner-sticker-rotate-handle";

        rotateHandle.textContent = "↻";

        Object.assign(rotateHandle.style, {

            position: "absolute",
            top: "-28px",
            right: "-10px",
            width: "24px",
            height: "24px",
            display: "none",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid white",
            borderRadius: "50%",
            background: "#e8a6c1",
            color: "white",
            fontSize: "17px",
            fontWeight: "bold",
            lineHeight: "1",
            cursor: "grab",
            touchAction: "none",
            userSelect: "none",
            zIndex: "100",
            boxSizing: "border-box"

        });

        element.appendChild(resizeHandle);
        element.appendChild(rotateHandle);


        
/* =====================
   ✕ スタンプ削除ボタン
===================== */

const deleteButton =
    document.createElement("button");

deleteButton.type = "button";
deleteButton.className =
    "planner-sticker-delete-button";

deleteButton.textContent = "✕";

deleteButton.setAttribute(
    "aria-label",
    "スタンプを削除"
);

Object.assign(deleteButton.style, {
    position: "absolute",
    top: "-28px",
    left: "-10px",
    width: "26px",
    height: "26px",
    display: "none",
    alignItems: "center",
    justifyContent: "center",
    padding: "0",
    border: "2px solid white",
    borderRadius: "50%",
    background: "#e85b76",
    color: "white",
    fontSize: "14px",
    cursor: "pointer",
    zIndex: "101",
    boxSizing: "border-box",
    pointerEvents: "auto",
    touchAction: "manipulation"
});

deleteButton.addEventListener(
    "click",
    function(event) {

        event.preventDefault();
        event.stopPropagation();

        if (
            !confirm("このスタンプを削除しますか？")
        ) {
            return;
        }

        const latestData = db.load();

        if (
            !Array.isArray(
                latestData.plannerStickerPlacements
            )
        ) {
            return;
        }

        latestData.plannerStickerPlacements =
            latestData.plannerStickerPlacements.filter(
                placement =>
                    String(placement.id) !==
                    String(item.id)
            );

        db.save(latestData);

        renderPlannerStickers(date);

    }
);

element.appendChild(deleteButton);


/*
  重なり順の操作ボタン
*/

const orderToolbar = document.createElement("div");

orderToolbar.className = "planner-sticker-order-toolbar";

Object.assign(orderToolbar.style, {
    position: "absolute",
    left: "50%",
    top: "-48px",
    transform: "translateX(-50%)",
    display: "none",
    alignItems: "center",
    gap: "4px",
    padding: "4px",
    borderRadius: "10px",
    background: "rgba(40,40,40,0.9)",
    zIndex: "30",
    whiteSpace: "nowrap",
    pointerEvents: "auto"
});

const orderButtons = [
    { label: "🔼", title: "1つ前へ", action: -1 },
    { label: "🔽", title: "1つ後ろへ", action: 1 },
    { label: "⏫", title: "最前面へ", action: "front" },
    { label: "⏬", title: "最背面へ", action: "back" }
];

orderButtons.forEach(item => {

    const button = document.createElement("button");

    button.type = "button";
    button.textContent = item.label;
    button.title = item.title;

    Object.assign(button.style, {
        width: "34px",
        height: "32px",
        border: "none",
        borderRadius: "7px",
        background: "#ffffff",
        color: "#333333",
        fontSize: "16px",
        fontWeight: "bold",
        padding: "0",
        touchAction: "manipulation"
    });

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        event.stopPropagation();
    });

    button.addEventListener("click", event => {

        event.preventDefault();
        event.stopPropagation();

        if (item.action === "front") {

            movePlannerObjectToEdge(
                date,
                "sticker",
                element.dataset.stickerId,
                "front"
            );

        } else if (item.action === "back") {

            movePlannerObjectToEdge(
                date,
                "sticker",
                element.dataset.stickerId,
                "back"
            );

        } else {

            movePlannerObjectOrder(
                date,
                "sticker",
                element.dataset.stickerId,
                item.action
            );

        }

        renderPlannerPhotos(date);
        renderPlannerStickers(date);
        renderPlannerDrawings(date);

    });

    orderToolbar.appendChild(button);

});

element.appendChild(orderToolbar);







        /* =====================
           編集モードの切り替え
        ===================== */

        

function exitStickerEditMode() {
    const currentLayer =
        timeline
            ? timeline.querySelector(".planner-stickers-layer")
            : layer;

    if (!currentLayer) return;

    currentLayer.querySelectorAll(".planner-sticker").forEach(sticker => {
        sticker.dataset.editMode = "false";
        sticker.style.outline = "none";

        const resizeHandle =
            sticker.querySelector(".planner-sticker-resize-handle");

        const rotateHandle =
            sticker.querySelector(".planner-sticker-rotate-handle");

        const deleteButton =
            sticker.querySelector(".planner-sticker-delete-button");

        const oldOrderToolbar =
            sticker.querySelector(".planner-sticker-order-toolbar");

        if (resizeHandle) resizeHandle.style.display = "none";
        if (rotateHandle) rotateHandle.style.display = "none";
        if (deleteButton) deleteButton.style.display = "none";
        if (oldOrderToolbar) oldOrderToolbar.style.display = "none";
    });

    hidePlannerObjectOrderToolbar();
}


function enterStickerEditMode() {

    exitStickerEditMode();

    element.dataset.editMode = "true";

    element.style.outline = "2px solid #e8a6c1";

    resizeHandle.style.display = "flex";
    rotateHandle.style.display = "flex";
    deleteButton.style.display = "flex";

    showPlannerObjectOrderToolbar(
        date,
        "sticker",
        element.dataset.stickerId
    );

}



        /* =====================
           スタンプ本体のドラッグ移動
        ===================== */

        let dragStartX = 0;
        let dragStartY = 0;
        let originalLeft = 0;
        let originalTop = 0;
        let isDragging = false;
        let dragMoved = false;
        let dragScaleX = 1;
        let dragScaleY = 1;

        function saveStickerPosition() {

            if (!isDragging) return;

            if (dragMoved) {

                saveStickerProperty(
                    item.id,
                    "left",
                    parseFloat(element.style.left) || 0
                );

                saveStickerProperty(
                    item.id,
                    "top",
                    parseFloat(element.style.top) || 0
                );

            }

            isDragging = false;

            window.plannerStickerIsDragging = false;

            element.style.cursor = "grab";

            if (dragMoved) {
                element.dataset.dragged = "true";
            }

        }

        element.addEventListener(
            "pointerdown",
            event => {

                if (
                    event.target.closest(
                        ".planner-sticker-resize-handle, " +
                        ".planner-sticker-rotate-handle"
                    )
                ) {
                    return;
                }

                event.preventDefault();
                event.stopPropagation();

                const currentBoard =
                    element.closest(".planner-board");

                if (!currentBoard) return;

                const boardRect =
                    currentBoard.getBoundingClientRect();

                dragScaleX =
                    currentBoard.offsetWidth > 0
                        ? boardRect.width /
                          currentBoard.offsetWidth
                        : 1;

                dragScaleY =
                    currentBoard.offsetHeight > 0
                        ? boardRect.height /
                          currentBoard.offsetHeight
                        : 1;

                if (!dragScaleX) dragScaleX = 1;
                if (!dragScaleY) dragScaleY = 1;

                isDragging = true;
                dragMoved = false;

                window.plannerStickerIsDragging = true;

                dragStartX = event.clientX;
                dragStartY = event.clientY;

                originalLeft =
                    parseFloat(element.style.left) || 0;

                originalTop =
                    parseFloat(element.style.top) || 0;

                element.style.cursor = "grabbing";

                element.setPointerCapture(
                    event.pointerId
                );

            }
        );

        element.addEventListener(
            "pointermove",
            event => {

                if (!isDragging) return;

                event.preventDefault();
                event.stopPropagation();

                const rawDeltaX =
                    event.clientX - dragStartX;

                const rawDeltaY =
                    event.clientY - dragStartY;

                if (
                    Math.abs(rawDeltaX) >= 5 ||
                    Math.abs(rawDeltaY) >= 5
                ) {
                    dragMoved = true;
                }

                const deltaX =
                    rawDeltaX / dragScaleX;

                const deltaY =
                    rawDeltaY / dragScaleY;

                element.style.left =
                    `${originalLeft + deltaX}px`;

                element.style.top =
                    `${Math.max(
                        0,
                        originalTop + deltaY
                    )}px`;

            }
        );

        element.addEventListener(
            "pointerup",
            event => {

                event.stopPropagation();

                saveStickerPosition();

            }
        );

        element.addEventListener(
            "pointercancel",
            saveStickerPosition
        );

        /* =====================
           右下ハンドル：サイズ変更
        ===================== */

        let resizing = false;
        let resizeStartX = 0;
        let resizeStartY = 0;
        let resizeStartWidth = 0;
        let resizeStartHeight = 0;
        let resizeScaleX = 1;
        let resizeScaleY = 1;

        function finishStickerResize() {

            if (!resizing) return;

            resizing = false;

            saveStickerProperty(
                item.id,
                "width",
                element.offsetWidth
            );

            saveStickerProperty(
                item.id,
                "height",
                element.offsetHeight
            );

            element.dataset.dragged = "true";

        }

        resizeHandle.addEventListener(
            "pointerdown",
            event => {

                event.preventDefault();
                event.stopPropagation();

                resizing = true;

                const rect =
                    element.getBoundingClientRect();

                const currentBoard =
                    element.closest(".planner-board");

                if (!currentBoard) {
                    resizing = false;
                    return;
                }

                const boardRect =
                    currentBoard.getBoundingClientRect();

                resizeScaleX =
                    currentBoard.offsetWidth > 0
                        ? boardRect.width /
                          currentBoard.offsetWidth
                        : 1;

                resizeScaleY =
                    currentBoard.offsetHeight > 0
                        ? boardRect.height /
                          currentBoard.offsetHeight
                        : 1;

                if (!resizeScaleX) resizeScaleX = 1;
                if (!resizeScaleY) resizeScaleY = 1;

                resizeStartX = event.clientX;
                resizeStartY = event.clientY;

                resizeStartWidth =
                    parseFloat(element.style.width) ||
                    rect.width;

                resizeStartHeight =
                    parseFloat(element.style.height) ||
                    rect.height;

                resizeHandle.setPointerCapture(
                    event.pointerId
                );

            }
        );

        resizeHandle.addEventListener(
            "pointermove",
            event => {

                if (!resizing) return;

                event.preventDefault();
                event.stopPropagation();

                const deltaX =
                    (event.clientX - resizeStartX) /
                    resizeScaleX;

                const deltaY =
                    (event.clientY - resizeStartY) /
                    resizeScaleY;

                const nextWidth =
                    Math.max(
                        40,
                        resizeStartWidth + deltaX
                    );

                const nextHeight =
                    Math.max(
                        40,
                        resizeStartHeight + deltaY
                    );

                element.style.width =
                    `${nextWidth}px`;

                element.style.height =
                    `${nextHeight}px`;

                /* =====================
                   絵文字の表示サイズも連動
                ===================== */

                if (
                    element.getAttribute("aria-label") ===
                    "スタンプ"
                ) {

                    element.style.fontSize =
                        `${64 * nextWidth / 80}px`;

                }

            }
        );

        resizeHandle.addEventListener(
            "pointerup",
            event => {

                event.preventDefault();
                event.stopPropagation();

                finishStickerResize();

            }
        );

        resizeHandle.addEventListener(
            "pointercancel",
            finishStickerResize
        );

        /* =====================
           右上ハンドル：回転
        ===================== */

        let rotating = false;
        let rotateCenterX = 0;
        let rotateCenterY = 0;
        let rotateStartAngle = 0;
        let rotateInitialValue = 0;

        function finishStickerRotate() {

            if (!rotating) return;

            rotating = false;

            saveStickerProperty(
                item.id,
                "rotation",
                Number(element.dataset.rotation) || 0
            );

            element.dataset.dragged = "true";

        }

        rotateHandle.addEventListener(
            "pointerdown",
            event => {

                event.preventDefault();
                event.stopPropagation();

                rotating = true;

                const rect =
                    element.getBoundingClientRect();

                rotateCenterX =
                    rect.left + rect.width / 2;

                rotateCenterY =
                    rect.top + rect.height / 2;

                rotateStartAngle =
                    Math.atan2(
                        event.clientY - rotateCenterY,
                        event.clientX - rotateCenterX
                    ) * 180 / Math.PI;

                rotateInitialValue =
                    Number(element.dataset.rotation) || 0;

                rotateHandle.setPointerCapture(
                    event.pointerId
                );

            }
        );

        rotateHandle.addEventListener(
            "pointermove",
            event => {

                if (!rotating) return;

                event.preventDefault();
                event.stopPropagation();

                const currentAngle =
                    Math.atan2(
                        event.clientY - rotateCenterY,
                        event.clientX - rotateCenterX
                    ) * 180 / Math.PI;

                const nextRotation =
                    rotateInitialValue +
                    currentAngle -
                    rotateStartAngle;

                element.dataset.rotation =
                    String(nextRotation);

                element.style.transform =
                    `rotate(${nextRotation}deg)`;

            }
        );

        rotateHandle.addEventListener(
            "pointerup",
            event => {

                event.preventDefault();
                event.stopPropagation();

                finishStickerRotate();

            }
        );

        rotateHandle.addEventListener(
            "pointercancel",
            finishStickerRotate
        );

        /* =====================
           タップで編集モードに入る
        ===================== */

        element.addEventListener(
            "click",
            event => {

                event.preventDefault();
                event.stopPropagation();

                if (
                    element.dataset.dragged === "true"
                ) {
                    element.dataset.dragged = "false";
                    return;
                }

                if (
                    element.dataset.editMode !== "true"
                ) {
                    enterStickerEditMode();
                }

            }
        );

        /* =====================
           レイヤーに追加
        ===================== */

        layer.appendChild(element);

    }

    board.appendChild(layer);

}



/* =====================================================
   📷 1日手帳・自由配置写真
===================================================== */



async function renderPlannerPhotos(date) {

    const timeline =
        document.getElementById("plannerTimeline");

    const layout =
        timeline?.querySelector(".planner-layout");

    const board =
        layout?.querySelector(".planner-board");

    const times =
        layout?.querySelector(".planner-times");

    if (!layout || !board || !times) return;

    layout.querySelector(".planner-photos-layer")?.remove();

    window.currentPlannerPhotoDate = date;

    window.plannerPhotoInteractionActive = false;

    if (window.plannerPhotoOutsideHandler) {
        document.removeEventListener(
            "pointerdown",
            window.plannerPhotoOutsideHandler,
            true
        );
    }

    const data = db.load();

    const photos = (
        Array.isArray(data.plannerPhotos)
            ? data.plannerPhotos
            : []
    ).filter(item => item.date === date);


        // 写真・スタンプ・手書きメモの共通順
    const commonOrder =
        getPlannerObjectOrder(date);


    const layer = document.createElement("div");

    layer.className = "planner-photos-layer";

    Object.assign(layer.style, {
        position: "absolute",
        top: `${board.offsetTop}px`,
        left: `${times.offsetWidth}px`,
        right: "0",
        height: `${board.offsetHeight}px`,
        overflow: "visible",
        pointerEvents: "none",
        zIndex: "auto",
        boxSizing: "border-box"
    });

    let selectedBox = null;
    let selectedImage = null;

    function setPhotoInteraction(active) {

        window.plannerPhotoInteractionActive = active;

        if (active) {
            plannerSwipeBlocked = true;
        }
    }

    function savePhotoData(id, callback) {

        const latestData = db.load();

        const savedPhoto = (
            Array.isArray(latestData.plannerPhotos)
                ? latestData.plannerPhotos
                : []
        ).find(item =>
            String(item.id) === String(id)
        );

        if (!savedPhoto) return;

        callback(savedPhoto);

        db.save(latestData);
    }

    function exitPhotoEditMode() {

        if (!selectedBox) return;

        selectedBox
            .querySelectorAll(".planner-photo-handle")
            .forEach(handle => {
                handle.style.display = "none";
            });

        if (selectedImage) {
            selectedImage.style.outline = "none";
        }


                selectedBox
            .querySelector(".planner-photo-order-toolbar")
            ?.style.setProperty("display", "none");



        selectedBox = null;
        selectedImage = null;

        setPhotoInteraction(false);

        hidePlannerObjectOrderToolbar();
    }

window.plannerPhotoOutsideHandler = event => {

    if (!selectedBox) return;

    // 写真本体・操作ハンドル内なら解除しない
    if (selectedBox.contains(event.target)) return;

    // トリミング画面内なら解除しない
    if (
        event.target.closest(".planner-crop-editor")
    ) return;

    // 共通の重なり順ツールバー内なら解除しない
    if (
        event.target.closest(".planner-object-order-toolbar")
    ) return;

    exitPhotoEditMode();
};


    document.addEventListener(
        "pointerdown",
        window.plannerPhotoOutsideHandler,
        true
    );

    for (const photo of photos) {

        console.log("【写真表示診断】配置データ", {
            id: photo.id,
            date: photo.date
        });

        const media = await getMediaFile(photo.id);

        console.log("【写真表示診断】IndexedDB取得", {
            id: photo.id,
            exists: !!media,
            hasFile: !!media?.file,
            fileType: media?.file?.type,
            size: media?.file?.size
        });

        if (!media?.file) {
            console.error("【写真表示診断】実ファイル取得失敗", photo.id);
            continue;
        }

        const imageURL = createMediaURL(media);

        console.log("【写真表示診断】Blob URL生成", {
            id: photo.id,
            imageURL
        });

        if (!imageURL) {
            console.error("【写真表示診断】Blob URL生成失敗", photo.id);
            continue;
        }



        

        const photoBox = document.createElement("div");

        photoBox.className = "planner-photo-box";
photoBox.dataset.photoId = photo.id;

        Object.assign(photoBox.style, {
            position: "absolute",
            top: `${Math.max(0, Number(photo.top) || 0)}px`,
            left: `${Math.max(0, Number(photo.left) || 0)}px`,
            width: `${Math.max(50, Number(photo.width) || 150)}px`,
            pointerEvents: "auto",


                        zIndex: String(
                Math.max(
                    1,
                    commonOrder.findIndex(obj =>
                        obj.type === "photo" &&
                        String(obj.id) === String(photo.id)
                    ) + 1
                )
            ),



            transform: `rotate(${Number(photo.rotation) || 0}deg)`,
            transformOrigin: "center center"
        });

        const image = document.createElement("img");

image.className = "planner-free-photo";
image.alt = "手帳に配置した写真";
image.draggable = false;

/* 写真の読み込み診断 */

image.addEventListener("load", () => {
    console.log("【写真表示診断】画像読み込み成功", {
        id: photo.id,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight
    });
});

image.addEventListener("error", event => {
    console.error("【写真表示診断】画像読み込み失敗", {
        id: photo.id,
        src: image.src,
        event
    });
});

image.src = imageURL;





        Object.assign(image.style, {
            display: "block",
            width: "100%",
            height: "auto",
            maxWidth: "none",
            borderRadius: "5px",
            objectFit: "contain",
            boxShadow: "0 2px 8px #0003",
            pointerEvents: "auto",
            touchAction: "none",
            cursor: "grab",
            userSelect: "none",
            boxSizing: "border-box"
        });

        photoBox.appendChild(image);

        /*
          保存済みトリミングを表示
          元画像はIndexedDBに残す
        */

        image.addEventListener("load", () => {

            if (!photo.crop) return;

            const crop = photo.crop;

            const naturalWidth = image.naturalWidth;
            const naturalHeight = image.naturalHeight;

            if (!naturalWidth || !naturalHeight) return;

            const sx = Math.max(
                0,
                Math.min(0.99, Number(crop.x) || 0)
            );

            const sy = Math.max(
                0,
                Math.min(0.99, Number(crop.y) || 0)
            );

            const sw = Math.max(
                0.01,
                Math.min(1 - sx, Number(crop.width) || 1)
            );

            const sh = Math.max(
                0.01,
                Math.min(1 - sy, Number(crop.height) || 1)
            );

            const canvas = document.createElement("canvas");

            canvas.width = Math.max(
                1,
                Math.round(naturalWidth * sw)
            );

            canvas.height = Math.max(
                1,
                Math.round(naturalHeight * sh)
            );

            const ctx = canvas.getContext("2d");

            if (!ctx) return;

            ctx.drawImage(
                image,
                Math.round(naturalWidth * sx),
                Math.round(naturalHeight * sy),
                canvas.width,
                canvas.height,
                0,
                0,
                canvas.width,
                canvas.height
            );

            try {
                image.src = canvas.toDataURL("image/png");
            } catch(error) {
                console.error("トリミング表示エラー:", error);
            }
        }, { once: true });

        /*
          操作アイコン
        */

        function createHandle(symbol, position, color = "#c85d8b") {

            const handle = document.createElement("div");

            handle.className = "planner-photo-handle";

            Object.assign(handle.style, {
                position: "absolute",
                width: "27px",
                height: "27px",
                borderRadius: "50%",
                background: color,
                border: "2px solid white",
                boxShadow: "0 1px 5px #0006",
                color: "#ffffff",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "19px",
                fontWeight: "bold",
                lineHeight: "1",
                pointerEvents: "auto",
                touchAction: "none",
                userSelect: "none",
                zIndex: "20",
                boxSizing: "border-box",
                cursor: "pointer",
                ...position
            });

            handle.textContent = symbol;

            photoBox.appendChild(handle);

            return handle;
        }

        const deleteHandle = createHandle(
            "×",
            {
                top: "-13px",
                left: "-13px"
            },
            "#d94c55"
        );

        const rotateHandle = createHandle(
            "↻",
            {
                top: "-13px",
                right: "-13px"
            }
        );

        const resizeHandle = createHandle(
            "↘",
            {
                right: "-13px",
                bottom: "-13px"
            }
        );

        const cropHandle = createHandle(
            "✂",
            {
                left: "-13px",
                bottom: "-13px"
            },
            "#6b83c9"
        );

        const handles = [
            deleteHandle,
            rotateHandle,
            resizeHandle,
            cropHandle
        ];


                /*
          重なり順の操作ボタン
        */

        const orderToolbar = document.createElement("div");

        orderToolbar.className = "planner-photo-order-toolbar";

        Object.assign(orderToolbar.style, {
            position: "absolute",
            left: "50%",
            top: "-48px",
            transform: "translateX(-50%)",
            display: "none",
            alignItems: "center",
            gap: "4px",
            padding: "4px",
            borderRadius: "10px",
            background: "rgba(40,40,40,0.9)",
            zIndex: "30",
            whiteSpace: "nowrap",
            pointerEvents: "auto"
        });

        const orderButtons = [
    { label: "🔼", title: "1つ前へ", action: -1 },
    { label: "🔽", title: "1つ後ろへ", action: 1 },
    { label: "⏫", title: "最前面へ", action: "front" },
    { label: "⏬", title: "最背面へ", action: "back" }
];

        orderButtons.forEach(item => {

            const button = document.createElement("button");

            button.type = "button";
            button.textContent = item.label;
            button.title = item.title;

            Object.assign(button.style, {
                width: "34px",
                height: "32px",
                border: "none",
                borderRadius: "7px",
                background: "#ffffff",
                color: "#333333",
                fontSize: "16px",
                fontWeight: "bold",
                padding: "0",
                touchAction: "manipulation"
            });

            button.addEventListener("pointerdown", event => {
                event.preventDefault();
                event.stopPropagation();
            });

            button.addEventListener("click", event => {

                event.preventDefault();
                event.stopPropagation();

                if (item.action === "front") {
                    movePlannerObjectToEdge(
                        date,
                        "photo",
                        photo.id,
                        "front"
                    );
                } else if (item.action === "back") {
                    movePlannerObjectToEdge(
                        date,
                        "photo",
                        photo.id,
                        "back"
                    );
                } else {
                    movePlannerObjectOrder(
                        date,
                        "photo",
                        photo.id,
                        item.action
                    );
                }

                renderPlannerPhotos(date);
                renderPlannerStickers(date);
                renderPlannerDrawings(date);

            });

            orderToolbar.appendChild(button);

        });

        photoBox.appendChild(orderToolbar);





        function updateHandleRotation() {

            const angle = -(Number(photo.rotation) || 0);

            handles.forEach(handle => {
                handle.style.transform =
                    `rotate(${angle}deg)`;
            });
        }

        updateHandleRotation();

        /*
          編集モード
        */


        
function enterPhotoEditMode() {

    if (selectedBox && selectedBox !== photoBox) {
        exitPhotoEditMode();
    }

    selectedBox = photoBox;
    selectedImage = image;

    handles.forEach(handle => {
        handle.style.display = "flex";
    });

    // 共通ツールバーを表示
    showPlannerObjectOrderToolbar(
        date,
        "photo",
        photo.id
    );

    image.style.outline = "2px solid #c85d8b";
}


        image.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            if (image.dataset.dragged === "true") {
                image.dataset.dragged = "false";
                return;
            }

            enterPhotoEditMode();
        });

        /*
          写真のドラッグ移動
        */

        let dragging = false;
        let moved = false;
        let pointerId = null;

        let startX = 0;
        let startY = 0;
        let originalLeft = 0;
        let originalTop = 0;
        let scaleX = 1;
        let scaleY = 1;

        image.addEventListener("pointerdown", event => {

            if (
                event.pointerType === "mouse" &&
                event.button !== 0
            ) return;

            event.preventDefault();
            event.stopPropagation();


            const rect = layer.getBoundingClientRect();

            scaleX = layer.offsetWidth
                ? rect.width / layer.offsetWidth
                : 1;

            scaleY = layer.offsetHeight
                ? rect.height / layer.offsetHeight
                : 1;

            if (scaleX <= 0) scaleX = 1;
            if (scaleY <= 0) scaleY = 1;

            pointerId = event.pointerId;
            startX = event.clientX;
            startY = event.clientY;

            originalLeft =
                parseFloat(photoBox.style.left) || 0;

            originalTop =
                parseFloat(photoBox.style.top) || 0;

            dragging = true;
            moved = false;

            setPhotoInteraction(true);

            image.style.cursor = "grabbing";

            try {
                image.setPointerCapture(event.pointerId);
            } catch(error) {}
        });

        image.addEventListener("pointermove", event => {

            if (!dragging || event.pointerId !== pointerId) return;

            event.preventDefault();
            event.stopPropagation();

            const dx = event.clientX - startX;
            const dy = event.clientY - startY;

            if (!moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) {
                return;
            }

            moved = true;

            const maxLeft = Math.max(
                0,
                layer.clientWidth - photoBox.offsetWidth
            );

            const maxTop = Math.max(
                0,
                layer.clientHeight - photoBox.offsetHeight
            );

            const nextLeft = Math.max(
                0,
                Math.min(maxLeft, originalLeft + dx / scaleX)
            );

            const nextTop = Math.max(
                0,
                Math.min(maxTop, originalTop + dy / scaleY)
            );

            photoBox.style.left = `${nextLeft}px`;
            photoBox.style.top = `${nextTop}px`;
        });

        function finishDrag(event) {

            if (!dragging || event.pointerId !== pointerId) return;

            dragging = false;
            pointerId = null;

            image.style.cursor = "grab";

            setPhotoInteraction(false);



            if (!moved) {
    enterPhotoEditMode();
    return;
}

hidePlannerObjectOrderToolbar();



            if (!moved) return;

            savePhotoData(photo.id, savedPhoto => {

                savedPhoto.left =
                    parseFloat(photoBox.style.left) || 0;

                savedPhoto.top =
                    parseFloat(photoBox.style.top) || 0;
            });

            image.dataset.dragged = "true";
        }

        image.addEventListener("pointerup", finishDrag);
        image.addEventListener("pointercancel", finishDrag);

        /*
          自由回転
        */

        let rotating = false;
        let rotatePointerId = null;
        let rotateCenterX = 0;
        let rotateCenterY = 0;
        let rotateStartAngle = 0;
        let rotateOriginal = 0;

        rotateHandle.addEventListener("pointerdown", event => {

            event.preventDefault();
            event.stopPropagation();

            enterPhotoEditMode();

            const rect = photoBox.getBoundingClientRect();

            rotateCenterX = rect.left + rect.width / 2;
            rotateCenterY = rect.top + rect.height / 2;

            rotateStartAngle = Math.atan2(
                event.clientY - rotateCenterY,
                event.clientX - rotateCenterX
            ) * 180 / Math.PI;

            rotateOriginal = Number(photo.rotation) || 0;

            rotatePointerId = event.pointerId;
            rotating = true;

            setPhotoInteraction(true);

            try {
                rotateHandle.setPointerCapture(event.pointerId);
            } catch(error) {}
        });

        rotateHandle.addEventListener("pointermove", event => {

            if (
                !rotating ||
                event.pointerId !== rotatePointerId
            ) return;

            event.preventDefault();
            event.stopPropagation();

            const currentAngle = Math.atan2(
                event.clientY - rotateCenterY,
                event.clientX - rotateCenterX
            ) * 180 / Math.PI;

            const difference = currentAngle - rotateStartAngle;

            photo.rotation = rotateOriginal + difference;

            photoBox.style.transform =
                `rotate(${photo.rotation}deg)`;

            updateHandleRotation();
        });

        function finishRotation(event) {

            if (
                !rotating ||
                event.pointerId !== rotatePointerId
            ) return;

            rotating = false;
            rotatePointerId = null;

            setPhotoInteraction(false);

            savePhotoData(photo.id, savedPhoto => {
                savedPhoto.rotation =
                    Number(photo.rotation) || 0;
            });
        }

        rotateHandle.addEventListener("pointerup", finishRotation);
        rotateHandle.addEventListener("pointercancel", finishRotation);

        /*
          拡大・縮小
        */

        let resizing = false;
        let resizePointerId = null;
        let resizeStartX = 0;
        let resizeStartWidth = 0;
        let resizeScaleX = 1;

        resizeHandle.addEventListener("pointerdown", event => {

            event.preventDefault();
            event.stopPropagation();

            enterPhotoEditMode();

            resizePointerId = event.pointerId;
            resizeStartX = event.clientX;
            resizeStartWidth = photoBox.offsetWidth;

            const rect = layer.getBoundingClientRect();

            resizeScaleX = layer.offsetWidth
                ? rect.width / layer.offsetWidth
                : 1;

            if (resizeScaleX <= 0) resizeScaleX = 1;

            resizing = true;

            setPhotoInteraction(true);

            try {
                resizeHandle.setPointerCapture(event.pointerId);
            } catch(error) {}
        });

        resizeHandle.addEventListener("pointermove", event => {

            if (
                !resizing ||
                event.pointerId !== resizePointerId
            ) return;

            event.preventDefault();
            event.stopPropagation();

            const dx =
                (event.clientX - resizeStartX) /
                resizeScaleX;

            const newWidth = Math.max(
                50,
                resizeStartWidth + dx
            );

            photoBox.style.width = `${newWidth}px`;
        });

        function finishResize(event) {

            if (
                !resizing ||
                event.pointerId !== resizePointerId
            ) return;

            resizing = false;
            resizePointerId = null;

            setPhotoInteraction(false);

            savePhotoData(photo.id, savedPhoto => {
                savedPhoto.width = photoBox.offsetWidth;
            });
        }

        resizeHandle.addEventListener("pointerup", finishResize);
        resizeHandle.addEventListener("pointercancel", finishResize);

        /*
          トリミング画面
        */

        cropHandle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
        });

        cropHandle.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            enterPhotoEditMode();

            if (
                document.querySelector(".planner-crop-editor")
            ) return;

            openCropEditor();
        });

        function openCropEditor() {

            setPhotoInteraction(true);

            const editor = document.createElement("div");

            editor.className = "planner-crop-editor";

            Object.assign(editor.style, {
                position: "fixed",
                inset: "0",
                zIndex: "99999",
                background: "rgba(0,0,0,0.82)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "16px",
                boxSizing: "border-box",
                touchAction: "none"
            });

            const title = document.createElement("div");

            title.textContent = "✂ 写真をトリミング";

            Object.assign(title.style, {
                color: "white",
                fontSize: "17px",
                fontWeight: "bold",
                marginBottom: "14px"
            });

            const help = document.createElement("div");

            help.textContent =
                "四辺・四隅を動かして切り抜く範囲を調整";

            Object.assign(help.style, {
                color: "white",
                fontSize: "12px",
                marginBottom: "14px",
                textAlign: "center"
            });

            const stage = document.createElement("div");

            Object.assign(stage.style, {
                position: "relative",
                display: "inline-block",
                maxWidth: "88vw",
                maxHeight: "65vh",
                lineHeight: "0",
                touchAction: "none"
            });

            const cropImage = document.createElement("img");

            cropImage.src = imageURL;
            cropImage.draggable = false;

            Object.assign(cropImage.style, {
                display: "block",
                maxWidth: "88vw",
                maxHeight: "65vh",
                width: "auto",
                height: "auto",
                objectFit: "contain",
                userSelect: "none",
                pointerEvents: "none"
            });

            stage.appendChild(cropImage);


const photoDim = document.createElement("div");

Object.assign(photoDim.style, {
    position: "absolute",
    inset: "0",
    pointerEvents: "none",
    overflow: "hidden",
    zIndex: "1"
});

const dimTop = document.createElement("div");
const dimBottom = document.createElement("div");
const dimLeft = document.createElement("div");
const dimRight = document.createElement("div");

[
    dimTop,
    dimBottom,
    dimLeft,
    dimRight
].forEach(panel => {
    Object.assign(panel.style, {
        position: "absolute",
        background: "rgba(0,0,0,0.55)",
        pointerEvents: "none"
    });

    photoDim.appendChild(panel);
});

stage.appendChild(photoDim);


            const frame = document.createElement("div");





Object.assign(frame.style, {
    position: "absolute",
    left: "0%",
    top: "0%",
    width: "100%",
    height: "100%",
    border: "2px solid white",
    boxSizing: "border-box",
    touchAction: "none",
    zIndex: "2"
});


            stage.appendChild(frame);

            let cropRect = {
                x: Number(photo.crop?.x) || 0,
                y: Number(photo.crop?.y) || 0,
                width: Number(photo.crop?.width) || 1,
                height: Number(photo.crop?.height) || 1
            };

            function clampCrop() {

                cropRect.x = Math.max(
                    0,
                    Math.min(0.99, cropRect.x)
                );

                cropRect.y = Math.max(
                    0,
                    Math.min(0.99, cropRect.y)
                );

                cropRect.width = Math.max(
                    0.05,
                    Math.min(1 - cropRect.x, cropRect.width)
                );

                cropRect.height = Math.max(
                    0.05,
                    Math.min(1 - cropRect.y, cropRect.height)
                );
            }

            clampCrop();


function updateCropFrame() {

    const x = cropRect.x * 100;
    const y = cropRect.y * 100;
    const right = (cropRect.x + cropRect.width) * 100;
    const bottom = (cropRect.y + cropRect.height) * 100;

    frame.style.left = `${x}%`;
    frame.style.top = `${y}%`;
    frame.style.width = `${cropRect.width * 100}%`;
    frame.style.height = `${cropRect.height * 100}%`;

    // 写真の上側
    Object.assign(dimTop.style, {
        left: "0",
        top: "0",
        width: "100%",
        height: `${y}%`
    });

    // 写真の下側
    Object.assign(dimBottom.style, {
        left: "0",
        top: `${bottom}%`,
        width: "100%",
        height: `${100 - bottom}%`
    });

    // 写真の左側
    Object.assign(dimLeft.style, {
        left: "0",
        top: `${y}%`,
        width: `${x}%`,
        height: `${bottom - y}%`
    });

    // 写真の右側
    Object.assign(dimRight.style, {
        left: `${right}%`,
        top: `${y}%`,
        width: `${100 - right}%`,
        height: `${bottom - y}%`
    });
}


            const cropHandles = [
                ["nw", "-9px", "-9px"],
                ["n", "calc(50% - 9px)", "-9px"],
                ["ne", "calc(100% - 9px)", "-9px"],
                ["e", "calc(100% - 9px)", "calc(50% - 9px)"],
                ["se", "calc(100% - 9px)", "calc(100% - 9px)"],
                ["s", "calc(50% - 9px)", "calc(100% - 9px)"],
                ["sw", "-9px", "calc(100% - 9px)"],
                ["w", "-9px", "calc(50% - 9px)"]
            ];

            const cropHandleElements = [];

            for (const [direction, left, top] of cropHandles) {

                const point = document.createElement("div");

                Object.assign(point.style, {
                    position: "absolute",
                    width: "18px",
                    height: "18px",
                    left,
                    top,
                    borderRadius: "50%",
                    background: "#ffffff",
                    border: "2px solid #638bdc",
                    boxSizing: "border-box",
                    touchAction: "none",
                    zIndex: "5"
                });

                point.dataset.direction = direction;

                frame.appendChild(point);

                cropHandleElements.push(point);
            }

            let cropDragging = false;
            let cropPointerId = null;
            let cropStartX = 0;
            let cropStartY = 0;
            let cropStartRect = null;
            let cropDirection = "";

            function cropPointerDown(event) {

                event.preventDefault();
                event.stopPropagation();

                cropDragging = true;
                cropPointerId = event.pointerId;

                cropStartX = event.clientX;
                cropStartY = event.clientY;

                cropStartRect = {
                    ...cropRect
                };

                cropDirection =
                    event.currentTarget.dataset.direction;

                try {
                    event.currentTarget.setPointerCapture(
                        event.pointerId
                    );
                } catch(error) {}
            }

            function cropPointerMove(event) {

                if (
                    !cropDragging ||
                    event.pointerId !== cropPointerId
                ) return;

                event.preventDefault();
                event.stopPropagation();

                const rect = stage.getBoundingClientRect();

                if (!rect.width || !rect.height) return;

                const dx =
                    (event.clientX - cropStartX) / rect.width;

                const dy =
                    (event.clientY - cropStartY) / rect.height;

                let x = cropStartRect.x;
                let y = cropStartRect.y;
                let width = cropStartRect.width;
                let height = cropStartRect.height;

                const minSize = 0.05;

                if (cropDirection.includes("w")) {
                    const right = x + width;

                    x = Math.max(
                        0,
                        Math.min(right - minSize, x + dx)
                    );

                    width = right - x;
                }

                if (cropDirection.includes("e")) {
                    width = Math.max(
                        minSize,
                        Math.min(1 - x, width + dx)
                    );
                }

                if (cropDirection.includes("n")) {
                    const bottom = y + height;

                    y = Math.max(
                        0,
                        Math.min(bottom - minSize, y + dy)
                    );

                    height = bottom - y;
                }

                if (cropDirection.includes("s")) {
                    height = Math.max(
                        minSize,
                        Math.min(1 - y, height + dy)
                    );
                }

                cropRect = {
                    x,
                    y,
                    width,
                    height
                };

                updateCropFrame();
            }

            function cropPointerUp(event) {

                if (
                    !cropDragging ||
                    event.pointerId !== cropPointerId
                ) return;

                cropDragging = false;
                cropPointerId = null;
            }

            cropHandleElements.forEach(point => {

                point.addEventListener(
                    "pointerdown",
                    cropPointerDown
                );

                point.addEventListener(
                    "pointermove",
                    cropPointerMove
                );

                point.addEventListener(
                    "pointerup",
                    cropPointerUp
                );

                point.addEventListener(
                    "pointercancel",
                    cropPointerUp
                );
            });

            updateCropFrame();

            const buttons = document.createElement("div");

            Object.assign(buttons.style, {
                display: "flex",
                gap: "12px",
                marginTop: "22px",
                flexWrap: "wrap",
                justifyContent: "center"
            });

            function makeButton(label, background) {

                const button = document.createElement("button");

                button.type = "button";
                button.textContent = label;

                Object.assign(button.style, {
                    border: "none",
                    borderRadius: "10px",
                    padding: "11px 20px",
                    color: "white",
                    background,
                    fontSize: "14px",
                    fontWeight: "bold"
                });

                return button;
            }

            const cancelButton =
                makeButton("キャンセル", "#666666");

            const resetButton =
                makeButton("元に戻す", "#777777");

            const confirmButton =
                makeButton("決定", "#c85d8b");

            resetButton.addEventListener("click", () => {

                cropRect = {
                    x: 0,
                    y: 0,
                    width: 1,
                    height: 1
                };

                updateCropFrame();
            });

            function closeCropEditor() {

                editor.remove();

                setPhotoInteraction(false);
            }

            cancelButton.addEventListener("click", () => {
                closeCropEditor();
            });

            confirmButton.addEventListener("click", () => {

                savePhotoData(photo.id, savedPhoto => {

                    savedPhoto.crop = {
                        x: cropRect.x,
                        y: cropRect.y,
                        width: cropRect.width,
                        height: cropRect.height
                    };
                });

                closeCropEditor();

                renderPlannerPhotos(date);
            });

            buttons.appendChild(cancelButton);
            buttons.appendChild(resetButton);
            buttons.appendChild(confirmButton);

            editor.appendChild(title);
            editor.appendChild(help);
            editor.appendChild(stage);
            editor.appendChild(buttons);

            document.body.appendChild(editor);
        }

        /*
          削除
        */

        deleteHandle.addEventListener("pointerdown", event => {
            event.stopPropagation();
        });

        deleteHandle.addEventListener("click", async event => {

            event.preventDefault();
            event.stopPropagation();

            if (!confirm("この写真を削除しますか？")) return;

            const latestData = db.load();

            latestData.plannerPhotos = (
                Array.isArray(latestData.plannerPhotos)
                    ? latestData.plannerPhotos
                    : []
            ).filter(item =>
                String(item.id) !== String(photo.id)
            );

            db.save(latestData);

            try {
                await deleteMediaFile(photo.id);
            } catch(error) {
                console.error("写真削除エラー:", error);
            }

            renderPlannerPhotos(date);
        });

        layer.appendChild(photoBox);
    }

    layout.appendChild(layer);
}



/* =====================================================
   1日手帳 写真追加メニュー
===================================================== */

function openPlannerPhotoAddMenu() {

    const date = window.currentPlannerPhotoDate;

    if (!date) {
        alert(I18n.t("plannerPhotoDateMissing"));
        return;
    }

    const overlay = document.createElement("div");

    Object.assign(overlay.style, {
        position: "fixed",
        inset: "0",
        background: "#0006",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: "10000",
        padding: "20px",
        boxSizing: "border-box"
    });

    const panel = document.createElement("div");

    Object.assign(panel.style, {
        width: "100%",
        maxWidth: "320px",
        padding: "20px",
        borderRadius: "14px",
        background: "#fff",
        color: "#444",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        boxSizing: "border-box"
    });

    const title = document.createElement("h3");

    title.textContent = I18n.t("plannerPhotoAddTitle");

    title.style.margin = "0 0 5px";

    function makeButton(label, action) {

        const button = document.createElement("button");

        button.type = "button";
        button.textContent = label;

        Object.assign(button.style, {
            display: "block",
            width: "100%",
            padding: "13px",
            border: "1px solid #b85b83",
            borderRadius: "9px",
            background: "#c85d8b",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: "bold",
            cursor: "pointer",
            opacity: "1"
        });

        button.addEventListener("click", action);

        return button;
    }

    function closeMenu() {
        overlay.remove();
    }

    async function saveFiles(files) {

        const selectedFiles = Array.from(files || [])
            .filter(file => file.type.startsWith("image/"));

        if (selectedFiles.length === 0) {
            return;
        }

        try {

            for (const file of selectedFiles) {

                const id =
                    "planner-photo-" +
                    Date.now() + "-" +
                    Math.random().toString(36).slice(2);

                await saveMediaFile(id, file, "photo");

                const latestData = db.load();

                if (!Array.isArray(latestData.plannerPhotos)) {
                    latestData.plannerPhotos = [];
                }

                latestData.plannerPhotos.push({
                    id,
                    date,
                    top: 60,
                    left: 20,
                    width: 150,
                    rotation: 0,
                    zIndex: latestData.plannerPhotos.length + 1
                });

                db.save(latestData);
            }

            closeMenu();

            showPlanner(date);

        } catch (error) {

            console.error("写真の保存に失敗しました。", error);

            alert(I18n.t("plannerPhotoSaveFailed"));
        }
    }

    function openPicker(camera = false) {

        const picker = document.createElement("input");

        picker.type = "file";
        picker.accept = "image/*";
        picker.multiple = !camera;

        if (camera) {
            picker.setAttribute("capture", "environment");
        }

        picker.style.display = "none";

        document.body.appendChild(picker);

        picker.addEventListener("change", async () => {

            await saveFiles(picker.files);

            picker.remove();

        }, { once: true });

        picker.click();
    }

    panel.appendChild(title);

    panel.appendChild(
        makeButton(I18n.t("plannerPhotoSelect"), () => {
            openPicker(false);
        })
    );

    panel.appendChild(
        makeButton(I18n.t("plannerPhotoCamera"), () => {
            openPicker(true);
        })
    );

    panel.appendChild(
        makeButton(I18n.t("cancel"), closeMenu)
    );

    overlay.appendChild(panel);

    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeMenu();
        }
    });

    document.body.appendChild(overlay);
}