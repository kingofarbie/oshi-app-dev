/* =====================
   calendar.html 読み込み
===================== */

async function loadCalendarHTML(){

    const container =
        document.getElementById("calendarContainer");

    if(!container){
        return;
    }

    try{

        const response =
            await fetch("./calendar.html");

        if(!response.ok){
            throw new Error(
                "calendar.html の読み込みに失敗しました"
            );
        }

container.innerHTML =
    await response.text();

renderCalendar();

window.I18n.translatePage();

        

    }catch(error){

        console.error(
            "calendar.html 読み込みエラー:",
            error
        );

        container.innerHTML = `
            <div class="card">
                <p>
                    カレンダーを読み込めませんでした。
                </p>
            </div>
        `;

    }

}



async function loadSportsGameEditHTML(){

    const container =
        document.getElementById(
            "sportsGameEditContainer"
        );


    if(!container){

        console.error(
            "sportsGameEditContainer が見つかりません"
        );

        return;

    }


    try{

        const response =
            await fetch(
                "./sports-baseball-edit.html"
            );


        if(!response.ok){

            throw new Error(
                "sports-baseball-edit.html の読み込みに失敗しました"
            );

        }


        const html =
            await response.text();


        /*
           HTML全体ではなく、
           bodyの中身だけを読み込む。

           これにより、

           <html>
           <head>
           <body>

           が index.html の中へ
           二重に入るのを防ぐ。
        */

        const parser =
            new DOMParser();


        const doc =
            parser.parseFromString(
                html,
                "text/html"
            );


        container.innerHTML =
            doc.body.innerHTML;


        /*
           読み込み後、
           現在のスポーツに合わせて
           編集フォームを生成
        */

        renderBaseballGameEditForm();


    }catch(error){

        console.error(
            "sports-baseball-edit.html 読み込みエラー:",
            error
        );


        container.innerHTML = `

            <div class="card">

                <p>
                    試合結果編集画面を
                    読み込めませんでした。
                </p>

            </div>

        `;

    }

}

/* =====================
   カレンダー状態
===================== */


let currentCalendarDate = new Date();

let selectedCalendarDate = null;

let editingEventId = null;


/* =====================
   カレンダー月スワイプ
===================== */

/*
   月スワイプ開始位置
*/
let calendarSwipeStartX = 0;
let calendarSwipeStartY = 0;


/*
   現在のタッチが
   ピンチ操作中かどうか
*/
let calendarPinchActive = false;


/*
   現在のタッチ操作で
   月スワイプを無効にするか
*/
let calendarSwipeLocked = false;


/*
   スワイプ開始時の指の本数
*/
let calendarSwipeStartTouches = 0;


let pressTimer;
let menuDate = null;
let selectedEventId = null;

let copyEventId = [];
let copyMode = false;




/* =====================
   カレンダー生成
===================== */
async function renderCalendar(){

    const area =
        document.getElementById('calendar');

        
    if(!area) return;


    const year =
        currentCalendarDate.getFullYear();

    const month =
        currentCalendarDate.getMonth();


    const first =
        new Date(
            year,
            month,
            1
        );


    const last =
        new Date(
            year,
            month + 1,
            0
        );


    const today =
        new Date();

    

const allEvents = db.load().events || [];

const currentOshiId =
    window.currentCalendarOshiId
        ? String(window.currentCalendarOshiId)
        : null;

const events = currentOshiId
    ? allEvents.filter(event =>
        String(event.oshiId || "") === currentOshiId
    )
    : allEvents;


// =====================
// 🔁 この月に表示する予定を作成（DBには保存しない）
// =====================
const monthStart = new Date(year, month, 1);
const monthEnd = new Date(year, month + 1, 1);

const monthStartString =
    `${year}-${String(month + 1).padStart(2, "0")}-01`;

const monthEndString =
    `${year}-${String(month + 1).padStart(2, "0")}-${String(last.getDate()).padStart(2, "0")}`;

const calendarEvents = [];

events.forEach(event => {
    const occurrences = getRecurringEventOccurrences(
        event,
        monthStart,
        monthEnd
    );

    occurrences.forEach(occurrence => {
        const occurrenceDate = occurrence.occurrenceDate;

        if (
            !occurrenceDate ||
            occurrenceDate < monthStartString ||
            occurrenceDate > monthEndString
        ) {
            return;
        }

        const start = occurrence.start;

        const localStart =
            `${start.getFullYear()}-` +
            `${String(start.getMonth() + 1).padStart(2, "0")}-` +
            `${String(start.getDate()).padStart(2, "0")}T` +
            `${String(start.getHours()).padStart(2, "0")}:` +
            `${String(start.getMinutes()).padStart(2, "0")}`;

        calendarEvents.push({
            ...event,
            start: localStart
        });
    });
});

// =====================
// 祝日取得
// =====================

const data =
    db.load();

const countryCode =
    data.settings?.holidayCountry || "JP";

const holidays =
    await loadHolidays(
        year,
        countryCode
    );

    

    let html = `

<div class="calendar-header">

    <div
        class="calendar-title"
        onclick="openCalendarDatePicker()"
    >


${window.I18n.t("calendarYearMonth")
    .replace(
        "{year}",
        year
    )
    .replace(
        "{month}",
        window.I18n.getLanguage() === "en"
            ? window.I18n.t(`month${month + 1}`)
            : month + 1
    )}



    </div>

</div>

<div class="calendar-grid">


<div class="calendar-week sunday">日</div>
<div class="calendar-week">月</div>
<div class="calendar-week">火</div>
<div class="calendar-week">水</div>
<div class="calendar-week">木</div>
<div class="calendar-week">金</div>
<div class="calendar-week saturday">土</div>
`;



for (
    let i = 0;
    i < first.getDay();
    i++
) {
    html += `<div class="empty-day"></div>`;
}



    for(
        let d = 1;
        d <= last.getDate();
        d++
    ){


        const date =
        `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;


const holiday =
    holidays.find(
        h =>
        h.date === date
    );
        
const hasEvent = calendarEvents.some(
    e => e.start && e.start.startsWith(date)
);

// =====================
// 🎉 記念日・誕生日
// 📸 写真・動画
// =====================

const anniversaries =
    data.anniversaryDays || [];

const hasAnniversary =
    anniversaries.some(a => {

        if(!a.visible || !a.date){
            return false;
        }

        if(a.yearly){

            const ad =
                a.date.substring(5);

            return ad === date.substring(5);

        }

        return a.date === date;

    });

const dayMemory =
    data.dayMemories?.[date];

const hasPhotoOrMovie =
    !!(
        dayMemory &&
        (
            (
                Array.isArray(dayMemory.photos) &&
                dayMemory.photos.length > 0
            )
            ||
            (
                Array.isArray(dayMemory.movies) &&
                dayMemory.movies.length > 0
            )
        )
    );



const dayIcons =
    (hasAnniversary ? '<span class="calendar-day-icon">🎉</span>' : '') +
    (hasPhotoOrMovie ? '<span class="calendar-day-icon">📸</span>' : '');
        


    
        const isToday =
            today.getFullYear() === year
            &&
            today.getMonth() === month
            &&
            today.getDate() === d;



        const isSelected =
            selectedCalendarDate === date;


            const dayOfWeek =
    new Date(year, month, d).getDay();

let dateClass = '';

if(dayOfWeek === 0){
    dateClass = 'sunday';
}
else if(dayOfWeek === 6){
    dateClass = 'saturday';
}


const dayEvents =
    calendarEvents
    .filter(e => e.start && e.start.startsWith(date))
    .sort((a,b) => new Date(a.start) - new Date(b.start));


    

const preview =
    dayEvents
    .slice(0,2)
    .map(e=>{

        const category =
            getCategoryInfo(e.category);

        const color =
            category?.color || "#ffb3cc";

        return `
        <div
            class="calendar-event-preview"
            style="
                --event-preview-bg: color-mix(
                    in srgb,
                    ${color} 12%,
                    var(--card)
                );
                border-left:2px solid ${color};
            "
        >
            ${e.title.substring(0,6)}
        </div>
        `;

    })
    .join('');



const more =
    dayEvents.length > 2
    ? `
        <div class="calendar-more">
            +${dayEvents.length - 2}
        </div>
      `
    : '';

html += `

<div
class="calendar-day
${dateClass}
${holiday ? 'holiday' : ''}
${isToday ? 'today' : ''}
${hasEvent ? 'has-event' : ''}
${isSelected ? 'selected-day' : ''}
"

onclick="selectCalendarDate('${date}')"
ontouchstart="startPress('${date}', event)"
ontouchend="cancelPress()"
ontouchmove="cancelPress()">

<div class="calendar-date ${dateClass}">
${d}${dayIcons}
</div>


${
holiday
?
`
<div class="holiday-name">
${holiday.localName}
</div>
`
:
""
}



${preview}

${more}

</div>

`;


    }



// 月末の空白マスを追加
const totalCells = first.getDay() + last.getDate();
const trailingCells = (7 - (totalCells % 7)) % 7;

for (let i = 0; i < trailingCells; i++) {
    html += `<div class="empty-day"></div>`;
}

html += `

</div>

`;

area.innerHTML = html;

/* =====================
   カレンダー月スワイプ
===================== */

/* =====================
   カレンダー月スワイプ
===================== */

area.ontouchstart =
    function(event){

        /*
           まず現在の指の本数を確認
        */

        calendarSwipeStartTouches =
            event.touches.length;


        /*
           2本以上なら
           ピンチ操作の可能性があるため
           月スワイプをロック
        */

        if(
            event.touches.length >= 2
        ){

            calendarPinchActive = true;
            calendarSwipeLocked = true;

            return;

        }


        /*
           すでにピンチ操作中なら
           月スワイプ開始位置を作らない
        */

        if(calendarPinchActive){

            calendarSwipeLocked = true;

            return;

        }


        /*
           1本指の場合だけ
           月スワイプ開始位置を記録
        */

        if(
            event.touches.length === 1
        ){

            calendarSwipeStartX =
                event.touches[0].clientX;

            calendarSwipeStartY =
                event.touches[0].clientY;

        }

    };


area.ontouchmove =
    function(event){

        /*
           2本以上の指を検知したら
           このタッチ操作では
           月スワイプを完全に無効化
        */

        if(
            event.touches.length >= 2
        ){

            calendarPinchActive = true;
            calendarSwipeLocked = true;

            /*
               ここでは preventDefault() しない。

               ブラウザ標準の
               ピンチズーム等を邪魔しないため。
            */

            return;

        }


        /*
           ピンチ操作後に
           片方の指が離れて1本になっても
           まだ月スワイプは復帰させない
        */

        if(calendarPinchActive){

            calendarSwipeLocked = true;

            return;

        }

    };


area.ontouchend =
    function(event){

        /*
           ピンチ操作中なら
           月移動は絶対に行わない
        */

        if(calendarPinchActive){

            /*
               すべての指が離れたら
               次のタッチ操作に備えて解除
            */

            if(
                event.touches.length === 0
            ){

                calendarPinchActive = false;
                calendarSwipeLocked = false;
                calendarSwipeStartTouches = 0;

            }

            return;

        }


        /*
           何らかの理由で
           月スワイプがロックされている場合
        */

        if(calendarSwipeLocked){

            if(
                event.touches.length === 0
            ){

                calendarSwipeLocked = false;
                calendarSwipeStartTouches = 0;

            }

            return;

        }


        /*
           開始時点で1本指でなかった場合は
           月移動しない
        */

        if(
            calendarSwipeStartTouches !== 1
        ){

            return;

        }


        /*
           終了時の指が取得できない場合
        */

        if(
            event.changedTouches.length !== 1
        ){

            return;

        }


        /*
           現在のタッチがまだ残っている場合
           月移動しない

           例：
           2本指 → 1本指になった瞬間
        */

        if(
            event.touches.length !== 0
        ){

            return;

        }


        const touch =
            event.changedTouches[0];


        const diffX =
            touch.clientX -
            calendarSwipeStartX;


        const diffY =
            touch.clientY -
            calendarSwipeStartY;


        /*
           =====================
           スワイプ距離
           =====================

           以前の60pxより少し余裕を持たせる。

           指の微妙な動きでは
           月が変わらないようにする。
        */

        const SWIPE_DISTANCE = 80;


        /*
           横移動が小さい場合
           → 月移動しない
        */

        if(
            Math.abs(diffX) < SWIPE_DISTANCE
        ){

            calendarSwipeStartTouches = 0;

            return;

        }


        /*
           =====================
           横方向の操作か確認
           =====================

           縦方向の移動が大きい場合は
           月スワイプにしない。
        */

        if(
            Math.abs(diffX) <=
            Math.abs(diffY) * 1.2
        ){

            calendarSwipeStartTouches = 0;

            return;

        }


        /*
           =====================
           月変更
        =====================
        */

        if(diffX < 0){

            /*
               左スワイプ
               → 次月
            */

            changeMonth(1);

        }
        else{

            /*
               右スワイプ
               → 前月
            */

            changeMonth(-1);

        }


        /*
           スワイプ終了
        */

        calendarSwipeStartTouches = 0;

    };


/*
   =====================
   タッチキャンセル
   =====================

   OSやブラウザ側で
   タッチ操作がキャンセルされた場合も
   状態を確実にリセットする。
*/

area.ontouchcancel =
    function(){

        calendarSwipeStartX = 0;
        calendarSwipeStartY = 0;

        calendarSwipeStartTouches = 0;

        calendarPinchActive = false;
        calendarSwipeLocked = false;

    };

updateSelectedDateArea();


}



/* =====================
   今日に戻る
===================== */

function goToToday(){

    currentCalendarDate =
        new Date();

    selectedCalendarDate =
        null;

    window.selectedCalendarDate =
        null;

    renderCalendar();

}


/* =====================
   月変更
===================== */

function changeMonth(value){


    currentCalendarDate.setMonth(
        currentCalendarDate.getMonth()
        +
        value
    );


    renderCalendar();

}

/* =====================
   日付選択
===================== */



function selectCalendarDate(date){

    /* =====================
       コピー貼り付け
    ===================== */

    if(copyMode){

        const data = db.load();

        const plan =
            PLAN[data.settings.plan];

        const remain =
            plan.eventLimit === Infinity
            ? Infinity
            : plan.eventLimit - data.events.length;


        if(remain <= 0){

            alert(
                `${plan.name}は予定${plan.eventLimit}件までです`
            );

            copyMode = false;
            copyEventId = [];

            return;

        }


        const ids =
            copyEventId.slice(
                0,
                remain === Infinity
                    ? copyEventId.length
                    : remain
            );


        ids.forEach(id => {

            const event =
                data.events.find(
                    e => e.id === id
                );

            if(!event) return;


            const startTime =
                event.start
                ? event.start.substring(11,16)
                : null;


            const endTime =
                event.end
                ? event.end.substring(11,16)
                : null;


            const newEvent = {

                ...event,

                id:
                    Date.now() +
                    Math.random(),

                start:
                    startTime
                    ? `${date}T${startTime}`
                    : "",

                end:
                    endTime
                    ? `${date}T${endTime}`
                    : ""

            };


            data.events.push(newEvent);

        });


        const copiedCount =
            ids.length;


        const originalCount =
            copyEventId.length;


        copyMode = false;
        copyEventId = [];


        /*
        =====================
           コピー先の日付を選択
        =====================
        */

        selectedCalendarDate =
            date;

        window.selectedCalendarDate =
            date;



        db.save(data);


        renderCalendar();

        displayEventList();

        displaySelectedDateEvents();

        displayHomeSchedule();

        displayUpcomingEvents();

        displayCountdown();


        if(copiedCount < originalCount){

            alert(
                `予定の上限のため、${copiedCount}件のみ貼り付けました`
            );

        }else{

            alert(
                "予定を貼り付けました"
            );

        }


        return;

    }


    /* =====================
       通常の日付選択
    ===================== */
    selectedCalendarDate =
        date;


    window.selectedCalendarDate =
        date;

    /* =====================
       予定追加フォームを閉じる
    ===================== */

    const form =
        document.getElementById(
            "event-form-card"
        );


    if(form){

        form.style.display =
            "none";

    }


    /* =====================
       入力途中の内容を消す
    ===================== */

    if(typeof clearEventForm === "function"){

        clearEventForm();

    }


    /* =====================
       カレンダー再描画
    ===================== */

    if(typeof renderCalendar === "function"){

        renderCalendar();

    }


    /* =====================
       予定表示更新
    ===================== */

    if(typeof displayEventList === "function"){

        displayEventList();

    }


    if(typeof displaySelectedDateEvents === "function"){

        displaySelectedDateEvents();

    }


    /* =====================
       📅 推し別・通常カレンダーの分岐
    ===================== */

    if(window.currentCalendarOshiId){

        // 推し別カレンダーでは画面移動しない
        // 選択日の予定一覧をカレンダー内に表示

        updateSelectedDateArea();

        console.log(
            "📅 推し別カレンダーにとどまります"
        );

    }else{

        // 通常カレンダーは従来どおり1日手帳へ

        switchTab(
            "plannerPage",
            null,
            true
        );

    }


    /* =====================
       🎥 動画表示

       movie.js が読み込まれていて
       renderDayMovies が存在する場合だけ実行
    ===================== */



    if(
        typeof renderDayMovies === "function"
    ){
        
        renderDayMovies();

    }else{

        console.error(
            "❌ renderDayMovies が見つかりません"
        );

        console.error(
            "❌ movie.js が読み込まれているか確認してください"
        );

    }



}



/* =====================
   選択日の表示更新
===================== */
function updateSelectedDateArea(){

    const area =
        document.getElementById(
            "selected-event-area"
        );

    if(!area) return;

    // 推し別カレンダー以外では非表示
    if(!window.currentCalendarOshiId){

        area.style.display = "none";

        return;

    }

    // 推し別カレンダーでは表示
    area.style.display = "block";

    const list =
        document.getElementById(
            "selected-date-events"
        );

    if(!list) return;

    if(!selectedCalendarDate){

        list.innerHTML =
            "📌 日付を選択してください";

        return;

    }

    displaySelectedDateEvents();

}




/* =====================
   選択日の予定表示
===================== */

/* =====================
   選択日の予定表示
===================== */

function displaySelectedDateEvents(){

    const box =
        document.getElementById(
            "selected-date-events"
        );

    if(!box) return;


const allEvents =
    db.load().events || [];

const currentOshiId =
    window.currentCalendarOshiId
        ? String(window.currentCalendarOshiId)
        : null;

const events = currentOshiId
    ? allEvents.filter(e =>
        String(e.oshiId || "") === currentOshiId
    )
    : allEvents;




const rangeStart =
    new Date(
        selectedCalendarDate + "T00:00:00"
    );

const rangeEnd =
    new Date(rangeStart);

rangeEnd.setDate(
    rangeEnd.getDate() + 1
);


const list =
    events.flatMap(event => {

        const occurrences =
            getRecurringEventOccurrences(
                event,
                rangeStart,
                rangeEnd
            );

        return occurrences

            // 選択した日付に発生する予定だけにする
            .filter(occurrence =>
                occurrence.occurrenceDate ===
                selectedCalendarDate
            )

            // 元の予定情報を残しながら、
            // 表示用の発生日時を追加する
            .map(occurrence => ({

                ...event,

                occurrenceStart:
                    occurrence.start,

                occurrenceEnd:
                    occurrence.end

            }));

    })

    .sort(
        (a, b) =>
            a.occurrenceStart -
            b.occurrenceStart
    );



    if(list.length === 0){

        box.innerHTML =
            "該当なし";

        return;

    }


    box.innerHTML =
        list.map(e => {

            /* =====================
               📤 送信情報
            ===================== */

            const shareInfo =
                e.shareInfo;


            let shareHTML = "";


            if(
                shareInfo &&
                shareInfo.sharedAt
            ){

                const recipients =
                    Array.isArray(
                        shareInfo.recipients
                    )
                    ? shareInfo.recipients.join("、")
                    : "";


                const sharedDate =
                    formatEventImportDate(
                        shareInfo.sharedAt
                    );


                shareHTML = `

                    <div class="event-share-record">

                        <div>
                            📤 共有済み
                        </div>

                        ${
                            recipients
                            ?
                            `
                            <div>
                                👥 共有先：
                                ${escapeEventShareHTML(
                                    recipients
                                )}
                            </div>
                            `
                            :
                            ""
                        }

                        <div>
                            🕒 共有日時：
                            ${sharedDate}
                        </div>

                    </div>

                `;

            }


            /* =====================
               📥 取り込み情報
            ===================== */

            let importHTML = "";


            if(
                e.importedFromShare &&
                e.importedAt
            ){

                const sender =
                    e.shareInfo?.sender ||
                    "不明";


                const importedDate =
                    formatEventImportDate(
                        e.importedAt
                    );


                importHTML = `

                    <div class="event-import-record">

                        <div>
                            📥 共有予定を取り込みました
                        </div>

                        <div>
                            👤 発信者：
                            ${escapeEventShareHTML(
                                sender
                            )}
                        </div>

                        <div>
                            🕒 受信日時：
                            ${importedDate}
                        </div>

                    </div>

                `;

            }


            return `

                <div class="event-card">

                    <div class="event-card-title">

                        ${
                            getCategoryInfo(
                                e.category
                            )?.icon ||
                            "📌"
                        }

                        ${escapeEventShareHTML(
                            e.title
                        )}

                    </div>


                    ${
                        e.start
                        ?
                        `
                        <div>
                            🕒 ${e.start.substring(11,16)}

                            ${
                                e.end
                                ?
                                " ～ " +
                                e.end.substring(
                                    11,
                                    16
                                )
                                :
                                ""
                            }
                        </div>
                        `
                        :
                        ""
                    }


                    ${
                        e.place
                        ?
                        `
                        <div>
                            📍
                            ${escapeEventShareHTML(
                                e.place
                            )}
                        </div>
                        `
                        :
                        ""
                    }


                    ${shareHTML}

                    ${importHTML}


                    <div class="event-button-area">

                        <button
                            class="icon-btn"
                            onclick="selectEvent(${e.id})"
                        >
                            ✏️
                        </button>


                        <button
                            class="icon-btn delete-btn"
                            onclick="deleteEvent(${e.id})"
                        >
                            🗑️
                        </button>

                    </div>

                </div>

            `;

        })
        .join("");

}



function startPress(date, event){

    if(event.touches.length > 1){
        return;
    }

    pressTimer = setTimeout(()=>{

        showDayMenu(date);

    },1000);

}


function cancelPress(){

    clearTimeout(pressTimer);

}

function showDayMenu(date){

    menuDate = date;

    document.getElementById(
        "dayMenuDate"
    ).textContent = date;

    document.getElementById(
        "dayMenuModal"
    ).style.display = "block";

}


function closeDayMenu(){

    document.getElementById(
        "dayMenuModal"
    ).style.display = "none";

}


function addEventFromMenu(){

    closeDayMenu();

    selectedCalendarDate = menuDate;

    openEventForm();


    const start = menuDate + "T18:00";
    const end   = menuDate + "T21:00";

    document.getElementById("event-start").value = start;
    document.getElementById("event-end").value = end;

}

function editEventFromMenu(){

    closeDayMenu();

    openEventSelectModal();

}


function deleteEventFromMenu(){

    closeDayMenu();

    openDeleteSelectModal();

}



function copyEventFromMenu(){

    closeDayMenu();

    openCopySelectModal();

}


function openDeleteSelectModal() {
    const list = document.getElementById("deleteEventList");

    const data = db.load();

    // 対象日をローカル日付として扱う
    const [year, month, day] = menuDate.split("-").map(Number);

    const dayStart = new Date(year, month - 1, day);
    const dayEnd = new Date(year, month - 1, day + 1);

    // 対象日に実際に発生する予定を集める
    const entries = [];

    data.events.forEach(event => {
        if (!event.start) return;

        const occurrences = getRecurringEventOccurrences(
            event,
            dayStart,
            dayEnd
        );

        const occurrence = occurrences.find(
            item => item.occurrenceDate === menuDate
        );

        if (occurrence) {
            entries.push({
                event,
                occurrenceDate: occurrence.occurrenceDate
            });
        }
    });

    if (entries.length === 0) {
        alert("予定がありません");
        return;
    }

    list.innerHTML = entries.map(({ event, occurrenceDate }) => `
        <label class="delete-item">
            <input
                type="checkbox"
                value="${String(event.id)}"
                data-occurrence-date="${occurrenceDate}"
                class="delete-check"
            >
            ${getCategoryInfo(event.category)?.icon || "📌"}
            ${event.title}
        </label>
    `).join("");

    document.getElementById("deleteSelectModal").style.display = "block";
}


function closeDeleteSelectModal(){

    document.getElementById(
        "deleteSelectModal"
    ).style.display="none";

}


async function deleteSelectedEvents() {
    const checks = Array.from(
        document.querySelectorAll(".delete-check:checked")
    );

    if (checks.length === 0) {
        alert("削除する予定を選択してください");
        return;
    }

    if (!confirm("選択した予定を削除しますか？")) {
        return;
    }

    const data = db.load();
    const pendingActions = [];

    // 先に削除方法を確認し、選択結果を保持する
    for (const check of checks) {
        const eventId = check.value;
        const occurrenceDate = check.dataset.occurrenceDate;

        const event = data.events.find(
            item => String(item.id) === eventId
        );

        if (!event) continue;

        const isRecurring =
            event.repeat &&
            event.repeat !== "none";

        if (!isRecurring) {
            pendingActions.push({
                type: "all",
                eventId
            });
            continue;
        }

        const result = await openRecurringDeleteModal(
            event.title || "予定",
            occurrenceDate || menuDate
        );

        // キャンセルされた予定は変更しない
        if (result === null) continue;

        pendingActions.push({
            type: result,
            eventId,
            occurrenceDate: occurrenceDate || menuDate
        });
    }

    // 選択結果をまとめて反映する
    const deleteAllIds = new Set();

    pendingActions.forEach(action => {
        if (action.type === "all") {
            deleteAllIds.add(action.eventId);
        }
    });

    data.events = data.events
        .filter(event => !deleteAllIds.has(String(event.id)));

    pendingActions.forEach(action => {
        if (action.type !== "one") return;

        const event = data.events.find(
            item => String(item.id) === action.eventId
        );

        if (!event) return;

        if (!Array.isArray(event.excludedOccurrences)) {
            event.excludedOccurrences = [];
        }

        if (!event.excludedOccurrences.includes(action.occurrenceDate)) {
            event.excludedOccurrences.push(action.occurrenceDate);
        }
    });

    if (pendingActions.length > 0) {
        db.save(data);
    }

    closeDeleteSelectModal();

    displayEventList();
    displaySelectedDateEvents();
    renderCalendar();
    displayHomeSchedule();
    displayUpcomingEvents();
}



function openCopySelectModal(){

    const list =
        document.getElementById(
            "copyEventList"
        );

    if(!list) return;


    const data =
        db.load();

    const allEvents =
        data.events || [];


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


    // 選択日の繰り返し予定も取得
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
                occurrenceDate: occurrence.occurrenceDate
            }));

        });


    if(occurrences.length === 0){

        alert("予定がありません");

        return;

    }


    list.innerHTML =

    occurrences.map(e=>`

    <label>

    <input
    type="checkbox"
    value="${e.id}"
    class="copy-check">

    ${getCategoryInfo(e.category)?.icon || "📌"}
    ${e.title}

    </label>

    <br>

    `).join('');


    document.getElementById(
        "copySelectModal"
    ).style.display="block";

}



function closeCopySelectModal(){

    document.getElementById(
        "copySelectModal"
    ).style.display = "none";

}

function copySelectedEvents(){

    const checks =
        document.querySelectorAll(
            ".copy-check:checked"
        );

    if(checks.length===0){

        alert("コピーする予定を選択してください");

        return;

    }

    copyEventId =
        Array.from(checks)
        .map(c=>Number(c.value));

    copyMode = true;

    closeCopySelectModal();

    alert("貼り付け先の日付を選択してください");

}


/* =====================
   カレンダー年月選択
===================== */

function openCalendarDatePicker(){


    const modal =
        document.getElementById(
            "calendarDatePickerModal"
        );

    const yearSelect =
        document.getElementById(
            "calendarYearSelect"
        );

    const monthSelect =
        document.getElementById(
            "calendarMonthSelect"
        );


    if(
        !modal ||
        !yearSelect ||
        !monthSelect
    ){
        return;
    }

    window.I18n.translatePage();


    /* =====================
       年の選択肢を作成
    ===================== */

    const currentYear =
        currentCalendarDate.getFullYear();


    yearSelect.innerHTML = "";


    /*
       現在年の前後10年を選択可能
    */

    for(
        let year = currentYear - 10;
        year <= currentYear + 10;
        year++
    ){

        const option =
            document.createElement("option");

        option.value = year;

        const yearLabel =
            window.I18n.t("calendarYear");

        option.textContent =
            window.I18n.t("calendarYear") === "Year"
                ? `${year}`
                : `${year}${yearLabel}`;
        
        
        yearSelect.appendChild(option);

    }


    /* =====================
       現在の年月を選択状態にする
    ===================== */

    yearSelect.value =
        currentYear;


    /* =====================
       月の選択肢を現在の言語で作成
    ===================== */

    monthSelect.innerHTML = "";

    for (let month = 0; month < 12; month++) {

        const option =
            document.createElement("option");

        option.value = month;

option.textContent =
    window.I18n.t(`month${month + 1}`);

        monthSelect.appendChild(option);

    }





    monthSelect.value =
        currentCalendarDate.getMonth();


    /* =====================
       モーダル表示
    ===================== */

    modal.style.display = "block";

}


/* =====================
   年月選択を閉じる
===================== */

function closeCalendarDatePicker(){

    const modal =
        document.getElementById(
            "calendarDatePickerModal"
        );

    if(!modal){
        return;
    }


    modal.style.display = "none";

}


/* =====================
   選択した年月へ移動
===================== */

function applyCalendarDatePicker(){

    const yearSelect =
        document.getElementById(
            "calendarYearSelect"
        );

    const monthSelect =
        document.getElementById(
            "calendarMonthSelect"
        );


    if(
        !yearSelect ||
        !monthSelect
    ){
        return;
    }


    const year =
        Number(yearSelect.value);


    const month =
        Number(monthSelect.value);


    /* =====================================================
       👶 こどもカレンダーから開いた場合
    ===================================================== */

    if(
        typeof childrenCalendarDatePickerMode !== "undefined" &&
        childrenCalendarDatePickerMode === true
    ){

        childrenCalendarDate =
            new Date(
                year,
                month,
                1
            );


        /* =====================
           モード解除
        ===================== */

        childrenCalendarDatePickerMode = false;


        /* =====================
           モーダルを閉じる
        ===================== */

        closeCalendarDatePicker();


        /* =====================
           子どもカレンダー再描画
        ===================== */

        renderChildrenCalendar();


        return;
    }


    /* =====================================================
       📅 通常カレンダー
       ここから下は従来通り
    ===================================================== */

    currentCalendarDate =
        new Date(
            year,
            month,
            1
        );


    /* =====================
       モーダルを閉じる
    ===================== */

    closeCalendarDatePicker();


    /* =====================
       カレンダー再描画
    ===================== */

    renderCalendar();

}


/* =====================
   初期読み込み
===================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        loadCalendarHTML();

    }
);





/* =====================
   共有対象の予定
===================== */

let eventShareSelectedIds = [];

/* =====================================================
   📤 予定共有画面を開く
===================================================== */

/* =====================================================
   📤 予定共有画面を開く
===================================================== */

function openEventShareScreen(){

    const screen =
        document.getElementById("eventShareScreen");

    if(!screen){
        console.log(
            "eventShareScreen が見つかりません"
        );
        return;
    }


    /* =====================
       📥 取込画面を閉じる
       ※共有と取込を同時表示しない
    ===================== */

    const importScreen =
        document.getElementById(
            "eventImportScreen"
        );

    if(importScreen){

        importScreen.style.display =
            "none";

    }


    /* =====================
       📤 共有画面を表示
    ===================== */

    screen.style.display =
        "block";


    /* =====================
       カレンダーを一時的に非表示
    ===================== */

    const calendar =
        document.getElementById("calendar");

    if(calendar){

        calendar.style.display =
            "none";

    }


    /* =====================
       共有日時
    ===================== */

    updateEventShareDateTime();


    /* =====================
       選択状態をリセット
    ===================== */

    eventShareSelectedIds = [];


    const selectAll =
        document.getElementById(
            "eventShareSelectAll"
        );

    if(selectAll){

        selectAll.checked =
            false;

    }


    /* =====================
       カテゴリ作成
    ===================== */

    updateEventShareCategories();


    /* =====================
       予定一覧表示
    ===================== */

    renderEventShareList();


    /* =====================
       選択件数更新
    ===================== */

    updateEventShareSelectedCount();


    /* =====================
       上部へ
    ===================== */

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });

}


/* =====================================================
   📤 予定共有画面を閉じる
===================================================== */

function closeEventShareScreen(){

    const screen =
        document.getElementById(
            "eventShareScreen"
        );

    if(screen){

        screen.style.display =
            "none";

    }


    const calendar =
        document.getElementById("calendar");

    if(calendar){

        calendar.style.display =
            "";

    }

}


/* =====================================================
   🕒 共有日時
===================================================== */

function updateEventShareDateTime(){

    const dateTime =
        document.getElementById(
            "eventShareDateTime"
        );

    if(!dateTime){
        return;
    }


    const now = new Date();


    const year =
        now.getFullYear();

    const month =
        String(
            now.getMonth() + 1
        ).padStart(2,"0");

    const day =
        String(
            now.getDate()
        ).padStart(2,"0");

    const hour =
        String(
            now.getHours()
        ).padStart(2,"0");

    const minute =
        String(
            now.getMinutes()
        ).padStart(2,"0");


    dateTime.textContent =
        `${year}/${month}/${day} ` +
        `${hour}:${minute}`;

}

/* =====================================================
   📂 共有カテゴリ
===================================================== */

function updateEventShareCategories(){

    const select =
        document.getElementById(
            "eventShareCategory"
        );

    if(!select){
        return;
    }


    const data =
        db.load();

    const categories =
        data.categories || [];


    let html =
        `<option value="all">
            すべてのカテゴリ
        </option>`;


    categories.forEach(category => {

        html += `
            <option value="${escapeEventShareHTML(category.name)}">
                ${category.icon || ""} 
                ${escapeEventShareHTML(category.name)}
            </option>
        `;

    });


    select.innerHTML = html;


    /* =====================
       カテゴリ変更
    ===================== */

    select.onchange = function(){

        eventShareSelectedIds = [];

        const selectAll =
            document.getElementById(
                "eventShareSelectAll"
            );

        if(selectAll){
            selectAll.checked = false;
        }

        renderEventShareList();

        updateEventShareSelectedCount();

    };

}

/* =====================================================
   📅 共有予定一覧
===================================================== */

function renderEventShareList(){

    const list =
        document.getElementById(
            "eventShareEventList"
        );

    if(!list){
        return;
    }


    const data =
        db.load();

    let events =
        data.events || [];


    /* =====================
       📅 共有期間
    ===================== */

    const range =
        getEventShareDateRange();


    /* =====================
       今日以降＋期間内
    ===================== */

    events =
        events.filter(event => {

            if(!event.start){
                return false;
            }

            return isEventInSharePeriod(
                event,
                range
            );

        });


    /* =====================
       📂 カテゴリ絞り込み
    ===================== */

    const categorySelect =
        document.getElementById(
            "eventShareCategory"
        );

    const selectedCategory =
        categorySelect
        ? categorySelect.value
        : "all";


    if(selectedCategory !== "all"){

        events =
            events.filter(
                event =>
                    event.category ===
                    selectedCategory
            );

    }


    /* =====================
       📅 日付順
    ===================== */

    events.sort(
        (a,b) =>
            new Date(a.start) -
            new Date(b.start)
    );


    /* =====================
       📭 予定なし
    ===================== */

    if(events.length === 0){

        list.innerHTML = `
            <div class="event-share-empty" data-i18n="eventShareEmpty">
                📭 指定した期間に共有できる予定がありません
            </div>
        `;

        window.I18n.translatePage();

        updateEventShareSelectedCount();

        return;

    }


    /* =====================
       📋 一覧作成
    ===================== */

    list.innerHTML =
        events.map(event => {

            const checked =
                eventShareSelectedIds
                .includes(event.id)
                ? "checked"
                : "";


            const date =
                formatEventShareDate(
                    event.start
                );


            const category =
                getCategoryInfo(
                    event.category
                );


            const icon =
                category?.icon ||
                "📅";


            return `

                <label
                    class="event-share-event-item"
                    onclick="toggleEventShareDateDisplay(event, ${event.id})"
                >

                    <input
                        type="checkbox"
                        class="event-share-event-checkbox"
                        value="${event.id}"
                        ${checked}
                        onchange="toggleEventShareSelection(${event.id})"
                        onclick="event.stopPropagation()"
                    >

                    <div
                        class="event-share-event-info"
                    >

                        <div
                            class="event-share-event-title"
                        >
                            ${icon}
                            ${escapeEventShareHTML(
                                event.title ||
                                "予定"
                            )}
                        </div>

                        <div
                            class="event-share-event-date"
                        >
                            📅 ${escapeEventShareHTML(date)}
                        </div>

                    </div>

                </label>

            `;

        }).join("");


    /* =====================
       選択件数更新
    ===================== */

    updateEventShareSelectedCount();

}


function toggleEventShareDateDisplay(event, id){

    if(
        event.target.closest(
            ".event-share-event-checkbox"
        )
    ){
        return;
    }


    const item =
        event.currentTarget;


    const date =
        item.querySelector(
            ".event-share-event-date"
        );


    if(!date){
        return;
    }


    date.classList.toggle(
        "event-share-date-expanded"
    );

}



/* =====================================================
   ☑️ 個別選択
===================================================== */

function toggleEventShareSelection(id){

    const index =
        eventShareSelectedIds.indexOf(id);


    if(index === -1){

        eventShareSelectedIds.push(id);

    }else{

        eventShareSelectedIds.splice(
            index,
            1
        );

    }


    /* =====================
       すべて選択の状態更新
    ===================== */

    const selectAll =
        document.getElementById(
            "eventShareSelectAll"
        );

    const checkboxes =
        document.querySelectorAll(
            ".event-share-event-checkbox"
        );


    if(
        selectAll &&
        checkboxes.length > 0
    ){

        selectAll.checked =
            eventShareSelectedIds.length ===
            checkboxes.length;

    }


    updateEventShareSelectedCount();

    updateEventShareSummary();

}

/* =====================================================
   ☑️ すべて選択
===================================================== */

function toggleEventShareSelectAll(){

    const selectAll =
        document.getElementById(
            "eventShareSelectAll"
        );

    const list =
        document.getElementById(
            "eventShareEventList"
        );

    if(
        !selectAll ||
        !list
    ){
        return;
    }


    const checkboxes =
        list.querySelectorAll(
            ".event-share-event-checkbox"
        );


    eventShareSelectedIds = [];


    checkboxes.forEach(
        checkbox => {

            checkbox.checked =
                selectAll.checked;


            if(selectAll.checked){

                eventShareSelectedIds.push(
                    Number(
                        checkbox.value
                    )
                );

            }

        }
    );


    updateEventShareSelectedCount();

    updateEventShareSummary();

}


/* =====================================================
   🗓 共有期間変更
===================================================== */

function changeEventSharePeriod(){

    const periodSelect =
        document.getElementById(
            "eventSharePeriod"
        );

    if(!periodSelect){
        return;
    }


    const period =
        periodSelect.value;


    const customPeriod =
        document.getElementById(
            "eventShareCustomPeriod"
        );


    /* =====================
       期間指定
    ===================== */

    if(customPeriod){

        customPeriod.style.display =
            period === "custom"
            ? "block"
            : "none";

    }


    renderEventShareList();

}

/* =====================================================
   📂 カテゴリ変更
===================================================== */

function changeEventShareCategory(){

    renderEventShareList();

}

/* =====================================================
   📅 共有対象期間取得
===================================================== */

function getEventShareDateRange(){

    const periodSelect =
        document.getElementById(
            "eventSharePeriod"
        );


    const period =
        periodSelect
        ? periodSelect.value
        : "3month";


    const now =
        new Date();


    /* =====================
       今日の開始
    ===================== */

    const start =
        new Date(

            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            0,
            0,
            0,
            0

        );


    /* =====================
       すべて
    ===================== */

    if(period === "all"){

        return {

            start:null,

            end:null

        };

    }


    /* =====================
       期間指定
    ===================== */

    if(period === "custom"){

        const startInput =
            document.getElementById(
                "eventShareStartDate"
            );

        const endInput =
            document.getElementById(
                "eventShareEndDate"
            );


        const startDate =
            startInput?.value
            ? new Date(
                startInput.value +
                "T00:00:00"
            )
            : start;


        const endDate =
            endInput?.value
            ? new Date(
                endInput.value +
                "T23:59:59"
            )
            : null;


        return {

            start:startDate,

            end:endDate

        };

    }


    /* =====================
       ○か月
    ===================== */

    const months = {

        "1month":1,

        "3month":3,

        "6month":6

    };


    if(period === "1year"){

        const end =
            new Date(

                start.getFullYear() + 1,
                start.getMonth(),
                start.getDate(),
                23,
                59,
                59,
                999

            );


        return {

            start:start,

            end:end

        };

    }


    const monthCount =
        months[period] || 3;


    const end =
        new Date(

            start.getFullYear(),
            start.getMonth() +
                monthCount,
            start.getDate(),
            23,
            59,
            59,
            999

        );


    return {

        start:start,

        end:end

    };

}



/* =====================================================
   📅 予定が期間内か確認
===================================================== */

function isEventInSharePeriod(
    event,
    range
){

    if(
        !range.start &&
        !range.end
    ){

        return true;

    }


    const eventDate =
        getEventShareEventDate(event);


    if(!eventDate){

        return false;

    }


    if(
        range.start &&
        eventDate < range.start
    ){

        return false;

    }


    if(
        range.end &&
        eventDate > range.end
    ){

        return false;

    }


    return true;

}

/* =====================================================
   📅 予定の日付取得
===================================================== */

function getEventShareEventDate(event){

    if(!event){
        return null;
    }


    const value =
        event.start ||
        event.date ||
        event.startDate;


    if(!value){
        return null;
    }


    const date =
        new Date(value);


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return null;

    }


    return date;

}

/* =====================================================
   📅 日付表示
===================================================== */

function formatEventShareDate(value){

    const date =
        new Date(value);


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return "";

    }


    const year =
        date.getFullYear();

    const month =
        date.getMonth() + 1;

    const day =
        date.getDate();


    const hour =
        String(
            date.getHours()
        ).padStart(2,"0");

    const minute =
        String(
            date.getMinutes()
        ).padStart(2,"0");


    return (
        `${year}/${month}/${day} ` +
        `${hour}:${minute}`
    );

}

/* =====================================================
   🔢 選択件数
===================================================== */

function updateEventShareSelectedCount(){

    const count =
        eventShareSelectedIds.length;


    const countElement =
        document.getElementById(
            "eventShareSelectedCount"
        );

    if(countElement){

        countElement.textContent =
            `${count}件選択`;

    }


    const exportBtn =
        document.getElementById(
            "eventShareExportBtn"
        );

    if(exportBtn){

        exportBtn.disabled =
            count === 0;

    }


    updateEventShareSummary();

}

/* =====================================================
   📋 共有内容確認
===================================================== */

function updateEventShareSummary(){

    const summary =
        document.getElementById(
            "eventShareSummary"
        );

    if(!summary){
        return;
    }


    const text =
        summary.querySelector(
            ".event-share-summary-text"
        );

    if(!text){
        return;
    }


    if(eventShareSelectedIds.length === 0){

        text.textContent =
            window.I18n.t("eventShareSelectPrompt");

        return;

    }


    const data =
        db.load();


    const selectedEvents =
        (data.events || [])
        .filter(event =>
            eventShareSelectedIds
            .includes(event.id)
        );


    if(selectedEvents.length === 0){

        text.textContent =
            window.I18n.t("eventShareSelectPrompt");

        return;

    }


    const names =
        selectedEvents
        .map(event =>
            event.title ||
            window.I18n.t("eventDefaultTitle")
        );


    text.textContent =
        window.I18n.t("eventShareSummaryCount")
            .replace("{count}", selectedEvents.length) +
        "\n" +
        names.join("、");

}

/* =====================================================
   👥 共有先
   「、」→「,」
===================================================== */

function normalizeEventShareRecipients(){

    const input =
        document.getElementById(
            "eventShareRecipients"
        );


    if(!input){
        return;
    }


    let value =
        input.value;


    /* =====================
       全角読点を半角カンマへ
    ===================== */

    value =
        value.replace(
            /、/g,
            ","
        );


    /* =====================
       全角カンマも変換
    ===================== */

    value =
        value.replace(
            /，/g,
            ","
        );


    /* =====================
       連続カンマを整理
    ===================== */

    value =
        value.replace(
            /,{2,}/g,
            ","
        );


    input.value =
        value;

}

/* =====================================================
   📤 共有実行
===================================================== */

/* =====================================================
   📤 予定共有・エクスポート
===================================================== */

function exportSelectedEventsForShare(){

    /* =====================
       プランチェック
    ===================== */

    const data = db.load();

    const plan =
        PLAN[data.settings?.plan];

    if(!plan){

        alert(
            "プラン情報を確認できません。"
        );

        return;

    }


    /* =====================
       無料プラン
    ===================== */

    if(data.settings?.plan === "free"){

        alert(
            "🔒 予定共有はプレミアム以上で利用できます。"
        );

        return;

    }


    /* =====================
       共有予定チェック
    ===================== */

    if(
        eventShareSelectedIds.length === 0
    ){

        alert(
            "共有する予定を選択してください。"
        );

        return;

    }


    /* =====================
       共有先
    ===================== */

    const recipientInput =
        document.getElementById(
            "eventShareRecipients"
        );

    let recipients =
        recipientInput
        ? recipientInput.value.trim()
        : "";


    if(!recipients){

        alert(
            "共有先を入力してください。"
        );

        if(recipientInput){
            recipientInput.focus();
        }

        return;

    }


    recipients =
        recipients
        .replace(/、/g,",")
        .replace(/，/g,",");


    const recipientList =
        recipients
        .split(",")
        .map(name => name.trim())
        .filter(name => name);


    if(recipientList.length === 0){

        alert(
            "共有先を入力してください。"
        );

        return;

    }


    /* =====================
       発信者
    ===================== */

    const senderInput =
        document.getElementById(
            "eventShareSender"
        );

    const sender =
        senderInput
        ? senderInput.value.trim()
        : "";


    if(!sender){

        alert(
            "発信者名を入力してください。"
        );

        if(senderInput){
            senderInput.focus();
        }

        return;

    }


    /* =====================
       選択予定取得
    ===================== */

    const selectedEvents =
        (data.events || [])
        .filter(event =>
            eventShareSelectedIds
                .includes(event.id)
        );


    if(selectedEvents.length === 0){

        alert(
            "共有する予定がありません。"
        );

        return;

    }


    /* =====================
       共有日時
    ===================== */

    const sharedAt =
        new Date().toISOString();


    /* =================================================
       自分側の予定に共有情報を保存
    ================================================= */

    data.events =
        (data.events || []).map(event => {

            if(
                !eventShareSelectedIds
                    .includes(event.id)
            ){

                return event;

            }


            return {

                ...event,

                shareStatus:
                    "sent",

                shareRecipients:
                    recipientList.join("、"),

                sharedAt:
                    sharedAt

            };

        });


    /* =====================
       DB保存
    ===================== */

    db.save(data);


    /* =====================
       共有データ作成
    ===================== */

    const shareData = {

        type:
            "oshi-app-event-share",

        version:
            1,

        sharedAt:
            sharedAt,

        sender:
            sender,

        recipients:
            recipientList,

        events:
            selectedEvents.map(event => ({

                ...event,

                shareInfo: {

                    sender:
                        sender,

                    recipients:
                        recipientList,

                    sharedAt:
                        sharedAt

                }

            }))

    };


    /* =====================
       JSON作成
    ===================== */

    const json =
        JSON.stringify(
            shareData,
            null,
            2
        );


    const file =
        new File(
            [json],
            "oshi-app-events.json",
            {
                type:
                    "application/json"
            }
        );


    /* =================================================
       スマホ共有
    ================================================= */

    if(navigator.share){

        let canShareFile = false;

        try{

            if(navigator.canShare){

                canShareFile =
                    navigator.canShare({
                        files:[file]
                    });

            }

        }
        catch(error){

            console.log(
                "canShare確認エラー:",
                error
            );

        }


        if(canShareFile){

            navigator.share({

                title:
                    "推し活手帳 予定共有",

                text:
                    `${sender}さんから予定が共有されました。`,

                files:[
                    file
                ]

            })
            .then(() => {

                console.log(
                    "📤 共有成功"
                );


                saveEventShareHistory(
                    recipientList,
                    sender,
                    selectedEvents,
                    sharedAt
                );


                /* =====================
                   1日手帳を更新
                ===================== */

                if(
                    selectedCalendarDate
                ){

                    showPlanner(
                        selectedCalendarDate,
                        false
                    );

                }

            })
            .catch(error => {

                console.log(
                    "📤 共有エラー:",
                    error
                );


                if(
                    error &&
                    error.name === "AbortError"
                ){

                    return;

                }


                downloadEventShareFile(
                    json,
                    recipientList,
                    sender,
                    selectedEvents,
                    sharedAt
                );

            });


            return;

        }

    }


    /* =================================================
       共有非対応
       → ファイル保存
    ================================================= */

    downloadEventShareFile(
        json,
        recipientList,
        sender,
        selectedEvents,
        sharedAt
    );

}

/* =================================================
   📥 予定共有ファイル保存
================================================= */

function downloadEventShareFile(
    json,
    recipientList,
    sender,
    selectedEvents,
    sharedAt
){

    try{

        const blob =
            new Blob(
                [json],
                {
                    type:
                        "application/json"
                }
            );


        const url =
            URL.createObjectURL(blob);


        const a =
            document.createElement("a");


        a.href =
            url;


        a.download =
            "oshi-app-events.json";


        document.body.appendChild(a);


        a.click();


        a.remove();


        setTimeout(() => {

            URL.revokeObjectURL(url);

        },1000);


        /* =====================
           共有履歴保存
        ===================== */

        saveEventShareHistory(
            recipientList,
            sender,
            selectedEvents,
            sharedAt
        );


        alert(
            "📥 共有ファイルを保存しました。\n\n" +
            "保存した「oshi-app-events.json」を\n" +
            "LINEなどで送信してください。"
        );


    }catch(error){

        console.error(
            "📥 ファイル保存エラー:",
            error
        );


        alert(
            "共有ファイルを作成できませんでした。"
        );

    }

}

/* =====================================================
   💾 共有履歴
   ＋ 予定そのものにも共有情報を保存
===================================================== */

function saveEventShareHistory(
    recipients,
    sender,
    events,
    sharedAt
){

    const data =
        db.load();


    /* =====================
       共有履歴
    ===================== */

    if(
        !data.eventShareHistory
    ){

        data.eventShareHistory = [];

    }


    data.eventShareHistory.push({

        id:
            Date.now(),

        sender:
            sender,

        recipients:
            recipients,

        eventIds:
            events.map(
                event => event.id
            ),

        sharedAt:
            sharedAt

    });


    /* =====================
       📤 予定そのものに
       共有情報を保存
    ===================== */

    if(
        Array.isArray(data.events)
    ){

        data.events =
            data.events.map(event => {

                const sharedEvent =
                    events.find(
                        target =>
                            target.id ===
                            event.id
                    );


                if(!sharedEvent){

                    return event;

                }


                return {

                    ...event,

                    shareInfo: {

                        sender:
                            sender,

                        recipients:
                            recipients,

                        sharedAt:
                            sharedAt

                    }

                };

            });

    }


    /* =====================
       保存
    ===================== */

    db.save(data);


    /* =====================
       📅 予定表示を更新
    ===================== */

    renderCalendar();

    displaySelectedDateEvents();

    displayEventList();

}

/* =====================================================
   🔒 HTMLエスケープ
===================================================== */

function escapeEventShareHTML(value){

    return String(value ?? "")
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;")
        .replace(/'/g,"&#039;");

}


/* =====================================================
   📅 共有期間指定の日付変更
===================================================== */

function changeEventShareCustomDate(){

    eventShareSelectedIds = [];


    const selectAll =
        document.getElementById(
            "eventShareSelectAll"
        );

    if(selectAll){

        selectAll.checked = false;

    }


    renderEventShareList();

    updateEventShareSelectedCount();

}





/* =====================================================
   📥 予定取り込み
===================================================== */


/* =====================
   取り込みデータ
===================== */

let eventImportData = null;


/* =====================
   取り込み選択ID
===================== */

let eventImportSelectedIds = [];


/* =====================================================
   📥 取り込み画面を開く
===================================================== */

function openEventImportScreen(){

    const screen =
        document.getElementById(
            "eventImportScreen"
        );

    if(!screen){
        return;
    }


    /* =====================
       📤 共有画面を閉じる
       ※共有と取込を同時表示しない
    ===================== */

    const shareScreen =
        document.getElementById(
            "eventShareScreen"
        );

    if(shareScreen){

        shareScreen.style.display =
            "none";

    }


    /* =====================
       🔒 プラン確認
    ===================== */

    const data =
        db.load();

    const plan =
        PLAN[data.settings?.plan];


    if(!plan){

        alert(
            window.I18n.t("calendarImportPlanUnavailable")
        );

        return;

    }


    const isFree =
        data.settings?.plan === "free";


    /* =====================
       初期化
    ===================== */

    eventImportData = null;

    eventImportSelectedIds = [];


    const fileInput =
        document.getElementById(
            "eventImportFile"
        );

    if(fileInput){

        fileInput.value = "";

    }


    const info =
        document.getElementById(
            "eventImportInfo"
        );

    if(info){

        info.style.display =
            "none";

    }


    const list =
        document.getElementById(
            "eventImportEventList"
        );

    if(list){

        list.innerHTML = "";

    }


    const count =
        document.getElementById(
            "eventImportCount"
        );

    if(count){

        count.textContent = "";

    }


    const button =
        document.getElementById(
            "eventImportExecuteBtn"
        );

    if(button){

        button.disabled = true;

    }


    /* =====================
       🔒 プラン案内
    ===================== */

    const notice =
        document.getElementById(
            "eventImportPlanNotice"
        );


    if(notice){

        if(isFree){

            notice.innerHTML =
                window.I18n.t("calendarImportPremiumNotice");

            notice.style.display =
                "block";

        }else{

            notice.innerHTML = `
                📥 <strong>${plan.name}</strong>
                ${window.I18n.t("calendarImportPlanAvailable")}
            `;

            notice.style.display =
                "block";

        }

    }


    /* =====================
       📂 ファイル選択ボタン
    ===================== */

    const fileLabel =
        document.getElementById(
            "eventImportFileLabel"
        );


    if(fileLabel){

        if(isFree){

            fileLabel.style.opacity =
                "0.5";

            fileLabel.style.pointerEvents =
                "none";

        }else{

            fileLabel.style.opacity =
                "";

            fileLabel.style.pointerEvents =
                "";

        }

    }


    /* =====================
       ファイル入力自体も無効化
    ===================== */

    if(fileInput){

        fileInput.disabled =
            isFree;

    }


    /* =====================
       📥 画面表示
    ===================== */

    screen.style.display =
        "block";


    /* =====================
       カレンダー非表示
    ===================== */

    const calendar =
        document.getElementById(
            "calendar"
        );

    if(calendar){

        calendar.style.display =
            "none";

    }


    /* =====================
       上部へ
    ===================== */

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =====================================================
   📥 取り込み画面を閉じる
===================================================== */

function closeEventImportScreen(){

    const screen =
        document.getElementById(
            "eventImportScreen"
        );

    if(screen){

        screen.style.display =
            "none";

    }


    const calendar =
        document.getElementById(
            "calendar"
        );

    if(calendar){

        calendar.style.display =
            "";

    }

}


/* =====================================================
   📂 JSONファイル読み込み
===================================================== */
function handleEventImportFile(event){

    const file =
        event.target.files?.[0];


    if(!file){

        return;

    }


    const reader =
        new FileReader();


    reader.onload =
        function(){

            try{

                const json =
                    JSON.parse(
                        reader.result
                    );


                validateEventShareData(
                    json
                );


                eventImportData =
                    json;


                eventImportSelectedIds =
                    [];


                renderEventImportInfo();

                renderEventImportList();


            }catch(error){

                console.error(
                    "予定取り込みエラー:",
                    error
                );


                eventImportData =
                    null;


                alert(
                    t("calendarImportFileReadError")
                );

            }

        };


    reader.onerror =
        function(){

            alert(
                t("calendarImportReadError")
            );

        };


    reader.readAsText(
        file,
        "UTF-8"
    );

}


/* =====================================================
   🔒 共有データ確認
===================================================== */
function validateEventShareData(data){

    if(!data){

        throw new Error(
            "データがありません"
        );

    }


    if(
        data.type !==
        "oshi-app-event-share"
    ){

        throw new Error(
            "共有ファイルではありません"
        );

    }


    if(
        !Array.isArray(
            data.events
        )
    ){

        throw new Error(
            "予定データがありません"
        );

    }


    if(
        data.version !== 1
    ){

        throw new Error(
            "対応していない共有ファイルです"
        );

    }

}
/* =====================================================
   📋 共有情報表示
===================================================== */
function renderEventImportInfo(){

    if(!eventImportData){

        return;

    }


    const info =
        document.getElementById(
            "eventImportInfo"
        );


    const sender =
        document.getElementById(
            "eventImportSender"
        );


    const recipients =
        document.getElementById(
            "eventImportRecipients"
        );


    const sharedAt =
        document.getElementById(
            "eventImportSharedAt"
        );


    if(info){

        info.style.display = "block";

    }


    if(sender){

        sender.textContent =
            eventImportData.sender ||
            "不明";

    }


    if(recipients){

        recipients.textContent =
            Array.isArray(
                eventImportData.recipients
            )
            ? eventImportData.recipients.join("、")
            : "不明";

    }


    if(sharedAt){

        sharedAt.textContent =
            formatEventImportDate(
                eventImportData.sharedAt
            );

    }

}
/* =====================================================
   📅 取り込み予定一覧
===================================================== */
function renderEventImportList(){

    const list =
        document.getElementById(
            "eventImportEventList"
        );


    if(!list){

        return;

    }


    if(
        !eventImportData ||
        !Array.isArray(
            eventImportData.events
        )
    ){

        list.innerHTML = "";

        return;

    }


    const data =
        db.load();


    const existingEvents =
        data.events || [];


    /*
    =====================
       選択状態を一度リセット
    =====================
    */

    eventImportSelectedIds = [];


    list.innerHTML =
        eventImportData.events
        .map(event => {

            const duplicate =
                isDuplicateImportedEvent(
                    event,
                    existingEvents
                );


            /*
            =====================
               重複していない予定だけ
               初期選択
            =====================
            */

            const checked =
                !duplicate;


            if(
                checked
            ){

                eventImportSelectedIds.push(
                    event.id
                );

            }


            const icon =
                getCategoryInfo(
                    event.category
                )?.icon ||
                "📅";


            return `

                <label
                    class="event-import-event-item"
                >

                    <input
                        type="checkbox"
                        class="event-import-event-checkbox"
                        value="${event.id}"
                        ${checked ? "checked" : ""}
                        ${duplicate ? "disabled" : ""}
                        onchange="toggleEventImportSelection(${event.id})"
                    >

                    <div
                        class="event-import-event-info"
                    >

                        <div
                            class="event-import-event-title"
                        >
                            ${icon}
                            ${escapeEventShareHTML(
                                event.title ||
                                "予定"
                            )}
                        </div>


                        <div
                            class="event-import-event-date"
                        >
                            📅
                            ${formatEventShareDate(
                                event.start
                            )}
                        </div>


                        ${
                            event.place
                            ? `
                            <div
                                class="event-import-event-place"
                            >
                                📍
                                ${escapeEventShareHTML(
                                    event.place
                                )}
                            </div>
                            `
                            : ""
                        }


                        ${
                            duplicate
                            ? `
                            <div
                                class="event-import-duplicate"
                            >
                                ⚠️ すでに登録されています
                            </div>
                            `
                            : ""
                        }

                    </div>

                </label>

            `;

        })
        .join("");


    updateEventImportCount();

}

/* =====================================================
   ☑️ 取り込み選択
===================================================== */
function toggleEventImportSelection(id){

    const index =
        eventImportSelectedIds
            .indexOf(id);


    if(index === -1){

        eventImportSelectedIds.push(
            id
        );

    }else{

        eventImportSelectedIds.splice(
            index,
            1
        );

    }


    updateEventImportCount();

}

/* =====================================================
   🔢 取り込み件数
===================================================== */
function updateEventImportCount(){

    const count =
        eventImportSelectedIds.length;


    const countElement =
        document.getElementById(
            "eventImportCount"
        );


    if(countElement){

        countElement.textContent =
            `${count}件の予定を取り込みます`;

    }


    const button =
        document.getElementById(
            "eventImportExecuteBtn"
        );


    if(button){

        button.disabled =
            count === 0;

    }

}


/* =====================================================
   🔍 重複チェック
===================================================== */

function isDuplicateImportedEvent(
    importedEvent,
    existingEvents
){

    return existingEvents.some(
        event => {

            if(
                importedEvent.shareInfo &&
                importedEvent.shareInfo.sharedAt &&
                event.shareInfo &&
                event.shareInfo.sharedAt ===
                    importedEvent.shareInfo.sharedAt
            ){

                return (
                    event.title ===
                    importedEvent.title &&
                    event.start ===
                    importedEvent.start
                );

            }


            return (
                event.title ===
                importedEvent.title &&
                event.start ===
                importedEvent.start &&
                event.place ===
                importedEvent.place
            );

        }
    );

}


/* =====================================================
   📥 予定取り込み実行
===================================================== */

function importSelectedEvents(){

    /* =====================
       共有データ確認
    ===================== */

    if(
        !eventImportData ||
        !Array.isArray(
            eventImportData.events
        )
    ){

        alert(
            "取り込む予定がありません。"
        );

        return;

    }


    /* =====================
       プランチェック
    ===================== */

    const data =
        db.load();

    const plan =
        PLAN[data.settings?.plan];


    if(!plan){

        alert(
            "プラン情報を確認できません。"
        );

        return;

    }


    /* =====================
       無料プラン
    ===================== */

    if(
        data.settings?.plan === "free"
    ){

        alert(
            "🔒 予定の取り込みはプレミアム以上で利用できます。"
        );

        return;

    }


    /* =====================
       選択確認
    ===================== */

    if(
        eventImportSelectedIds.length === 0
    ){

        alert(
            "取り込む予定を選択してください。"
        );

        return;

    }


    /* =====================
       events 初期化
    ===================== */

    if(
        !Array.isArray(data.events)
    ){

        data.events = [];

    }


    /* =====================
       選択された予定
    ===================== */

    const selectedEvents =
        eventImportData.events
        .filter(event =>
            eventImportSelectedIds
                .includes(event.id)
        );


    if(selectedEvents.length === 0){

        alert(
            "取り込む予定がありません。"
        );

        return;

    }


    /* =====================
       取り込み前件数
    ===================== */

    const originalSelectedCount =
        selectedEvents.length;


    const currentCount =
        data.events.length;


    const limit =
        plan.eventLimit;


    /* =====================
       残り枠
    ===================== */

    let remain;

    if(limit === Infinity){

        remain = Infinity;

    }else{

        remain =
            Math.max(
                0,
                limit - currentCount
            );

    }


    /* =====================
       上限到達
    ===================== */

    if(remain === 0){

        alert(
            `${plan.name}の予定上限に達しています。\n\n` +
            `現在の予定数：${currentCount}件\n` +
            `上限：${limit}件`
        );

        return;

    }


    /* =====================
       取り込み対象
    ===================== */

    const importTargets =
        remain === Infinity
        ? selectedEvents
        : selectedEvents.slice(
            0,
            remain
        );


    let importedCount = 0;


    /* =====================
       予定取り込み
    ===================== */

    importTargets.forEach(
        importedEvent => {

            /* =====================
               重複確認
            ===================== */

            if(
                isDuplicateImportedEvent(
                    importedEvent,
                    data.events
                )
            ){

                return;

            }


            /* =====================
               受信日時
            ===================== */

            const importedAt =
                new Date().toISOString();


            /* =====================
               発信者
            ===================== */

            const sender =
                eventImportData.sender ||
                importedEvent.shareInfo?.sender ||
                "不明";


            /* =====================
               共有先
            ===================== */

            const recipients =
                Array.isArray(
                    eventImportData.recipients
                )
                ?
                eventImportData.recipients
                :
                (
                    importedEvent.shareInfo?.recipients ||
                    []
                );


            /* =====================
               共有日時
            ===================== */

            const sharedAt =
                eventImportData.sharedAt ||
                importedEvent.shareInfo?.sharedAt ||
                null;


            /* =====================
               新しい予定
            ===================== */

            const newEvent = {

                ...importedEvent,

                /* 新しいID */

                id:
                    Date.now() +
                    Math.random(),


                /* =====================
                   取り込み情報
                ===================== */

                importedFromShare:
                    true,

                importedAt:
                    importedAt,


                /* =====================
                   受信側として保存
                ===================== */

                shareStatus:
                    "received",

                shareSender:
                    sender,

                receivedAt:
                    importedAt,


                /* =====================
                   共有情報
                ===================== */

                shareInfo: {

                    sender:
                        sender,

                    recipients:
                        recipients,

                    sharedAt:
                        sharedAt

                }

            };


            data.events.push(
                newEvent
            );


            importedCount++;

        }
    );


    /* =====================
       重複だけだった
    ===================== */

    if(importedCount === 0){

        alert(
            "選択した予定はすでに登録されています。"
        );

        renderEventImportList();

        return;

    }


    /* =====================
       共有履歴
    ===================== */

    if(
        !data.eventShareImportHistory
    ){

        data.eventShareImportHistory = [];

    }


    const historyImportedAt =
        new Date().toISOString();


    data.eventShareImportHistory.push({

        id:
            Date.now(),

        sender:
            eventImportData.sender ||
            "",

        recipients:
            eventImportData.recipients ||
            [],

        eventIds:
            importTargets.map(
                event => event.id
            ),

        importedCount:
            importedCount,

        importedAt:
            historyImportedAt,

        sharedAt:
            eventImportData.sharedAt ||
            null

    });


    /* =====================
       保存
    ===================== */

    db.save(data);


    /* =====================
       表示更新
    ===================== */

    renderCalendar();

    displayEventList();

    displaySelectedDateEvents();

    displayHomeSchedule();

    displayUpcomingEvents();

    displayCountdown();


    /* =====================
       上限による一部取り込み
    ===================== */

    if(
        importedCount <
        originalSelectedCount
    ){

        alert(
            `上限に達したので、` +
            `${originalSelectedCount}件中` +
            `${importedCount}件しか読み込めませんでした。\n\n` +
            `現在の予定数：${data.events.length}件\n` +
            `上限：${limit}件`
        );


        renderEventImportList();

        updateEventImportCount();

        return;

    }


    /* =====================
       完全取り込み
    ===================== */

    alert(
        `${importedCount}件の予定を取り込みました。`
    );


    closeEventImportScreen();

}

/* =====================================================
   📅 取り込み日時表示
===================================================== */

function formatEventImportDate(value){

    if(!value){

        return "不明";

    }


    const date =
        new Date(value);


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return "不明";

    }


    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    const hour =
        String(
            date.getHours()
        ).padStart(
            2,
            "0"
        );


    const minute =
        String(
            date.getMinutes()
        ).padStart(
            2,
            "0"
        );


    return (
        `${year}/${month}/${day} ` +
        `${hour}:${minute}`
    );

}


function getEventShareInfoHTML(event){

    let html = "";


    /* =====================
       📤 自分が共有した予定
    ===================== */

    if(
        event?.shareInfo &&
        event.shareInfo.sharedAt
    ){

        const recipients =
            Array.isArray(
                event.shareInfo.recipients
            )
            ?
            event.shareInfo.recipients.join("、")
            :
            "";


        html += `

            <div class="planner-share-info">

                <div>
                    📤 共有済み
                </div>

                ${
                    recipients
                    ?
                    `
                    <div>
                        👥 共有先：
                        ${escapeEventShareHTML(
                            recipients
                        )}
                    </div>
                    `
                    :
                    ""
                }

                <div>
                    🕒 共有日時：
                    ${formatEventImportDate(
                        event.shareInfo.sharedAt
                    )}
                </div>

            </div>

        `;

    }


    /* =====================
       📥 相手から取り込んだ予定
    ===================== */

    if(
        event?.importedFromShare &&
        event?.importedAt
    ){

        const sender =
            event.shareInfo?.sender ||
            "不明";


        html += `

            <div class="planner-import-info">

                <div>
                    📥 共有予定を取り込みました
                </div>

                <div>
                    👤 発信者：
                    ${escapeEventShareHTML(
                        sender
                    )}
                </div>

                <div>
                    🕒 受信日時：
                    ${formatEventImportDate(
                        event.importedAt
                    )}
                </div>

            </div>

        `;

    }


    return html;

}


async function openSportsCalendar() {

    const container =
        document.getElementById("calendarContainer");

    if (!container) {
        console.error("calendarContainer がありません");
        return;
    }

    try {

        const response =
            await fetch("./calendar-sports.html");

        if (!response.ok) {
            throw new Error(
                "calendar-sports.html の読み込みに失敗しました"
            );
        }

container.innerHTML =
    await response.text();

loadSportsSettings();
renderSportsCalendar();


    } catch (error) {

        console.error(
            "スポーツカレンダー読み込みエラー:",
            error
        );

    }

}


