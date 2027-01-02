/* =====================
🎂 記念日・誕生日
===================== */

function getAnniversaryDays(){

const data = db.load();

if(!data.anniversaryDays){
    data.anniversaryDays = [];
    db.save(data);
}

return data.anniversaryDays;

}


/* =====================
記念日追加・編集
===================== */

function addAnniversaryDay(){

    const date =
        document.getElementById("anniversary-date")?.value;

    const title =
        document.getElementById("anniversary-title")?.value.trim();

    const type =
        document.getElementById("anniversary-type")?.value || "other";

    const icon =
        document.getElementById("anniversary-icon")?.value || "⭐";

    const color =
        anniversarySelectedColor;

    const memo =
        document.getElementById("anniversary-memo")?.value.trim() || "";

    const yearly =
        document.getElementById("anniversary-yearly")?.checked || false;

    const visible =
        document.getElementById("anniversary-visible")?.checked !== false;


    if(!date){
        alert(I18n.t("settingsAnniversaryDateRequired"));
        return;

    }

    if(!title){
        alert(I18n.t("settingsAnniversaryTitleRequired"));
        return;

    }


    const data =
        db.load();


    if(!data.anniversaryDays){

        data.anniversaryDays = [];

    }


    /*
       編集モード
    */

    if(window.editingAnniversaryId){

        const item =
            data.anniversaryDays.find(
                m =>
                    m.id ===
                    window.editingAnniversaryId
            );


        if(item){

            item.date = date;
            item.title = title;
            item.type = type;
            item.icon = icon;
            item.color = color;
            item.memo = memo;
            item.yearly = yearly;
            item.visible = visible;


            db.save(data);

            window.editingAnniversaryId =
                null;


            clearAnniversaryForm();

            const button =
                document.querySelector(
                    ".anniversary-add-button"
                );

            if(button){

                button.textContent = I18n.t("settingsAnniversaryAddButton");
            }


            renderAnniversaryList();

            return;

        }

    }


    /*
       新規登録
    */

    const item = {

        id:
            Date.now() +
            Math.random(),

        date,

        title,

        type,

        icon,

        color,

        memo,

        yearly,

        visible,

        position: {

            x:null,
            y:null

        },

        size: {

            scale:1

        }

    };


    data.anniversaryDays.push(item);


    db.save(data);


    clearAnniversaryForm();

    renderAnniversaryList();

}


/* =====================
記念日一覧
===================== */

function renderAnniversaryList(){

const box =
    document.getElementById(
        "anniversary-list"
    );

if(!box) return;


const list =
    getAnniversaryDays()
    .sort(
        (a,b)=>
            a.date.localeCompare(b.date)
    );


if(list.length === 0){

    box.innerHTML = `
    <div class="anniversary-empty">
        ${I18n.t("settingsAnniversaryEmpty")}
    </div>
    `;

    return;

}


box.innerHTML =
    list.map(item => `

    <div
        class="anniversary-list-item
        ${item.visible ? "" : "anniversary-hidden"}"
    >

        <div
            class="anniversary-list-icon"
            style="background:${item.color};"
        >
            ${item.icon}
        </div>


        <div class="anniversary-list-info">

            <strong>
                ${item.title}
            </strong>

            <span>
                ${item.date}
            </span>

            ${
                item.yearly
                ?
                `<small>${I18n.t("settingsAnniversaryYearly")}</small>`
                :
                ""
            }

        </div>


<div class="anniversary-list-actions">

    <button
        onclick="editAnniversaryDay(${item.id})"
        title="${I18n.t("settingsAnniversaryEdit")}"
    >
        ✏️
    </button>

    <button
        onclick="toggleAnniversaryVisibility(${item.id})"
        title="${I18n.t("settingsAnniversaryVisibility")}"
    >
        ${item.visible ? "👁" : "🙈"}
    </button>

    <button
        onclick="deleteAnniversaryDay(${item.id})"
        title="${I18n.t("settingsAnniversaryDelete")}"
    >
        🗑️
    </button>

</div>



    </div>

    `)
    .join("");

}


/* =====================
表示 / 非表示
===================== */

function toggleAnniversaryVisibility(id){

const data =
    db.load();

const item =
    data.anniversaryDays?.find(
        m => m.id === id
    );

if(!item) return;


item.visible =
    !item.visible;


db.save(data);

renderAnniversaryList();

}

/* =====================
削除
===================== */

function deleteAnniversaryDay(id){

const data = db.load();

const item =
    data.anniversaryDays.find(
        x => x.id === id
    );

if(!item) return;


const message =
    I18n.t("settingsAnniversaryDeleteConfirm")
    .replace("{title}", item.title);


if(!confirm(message)) return;


data.anniversaryDays =
    data.anniversaryDays.filter(
        x => x.id !== id
    );


db.save(data);

renderAnniversaryList();

}

/* =====================
   記念日編集
===================== */

function editAnniversaryDay(id){

    const data =
        db.load();

    const item =
        data.anniversaryDays?.find(
            m => m.id === id
        );

    if(!item) return;


    const date =
        document.getElementById("anniversary-date");

    const title =
        document.getElementById("anniversary-title");

    const type =
        document.getElementById("anniversary-type");

    const icon =
        document.getElementById("anniversary-icon");

    const memo =
        document.getElementById("anniversary-memo");

    const yearly =
        document.getElementById("anniversary-yearly");

    const visible =
        document.getElementById("anniversary-visible");


    if(date){
        date.value = item.date || "";
    }

    if(title){
        title.value = item.title || "";
    }

    if(type){
        type.value = item.type || "other";
    }

    if(icon){
        icon.value = item.icon || "⭐";
    }

    if(memo){
        memo.value = item.memo || "";
    }

    if(yearly){
        yearly.checked =
            item.yearly === true;
    }

    if(visible){
        visible.checked =
            item.visible !== false;
    }


    /*
       登録時と同じ色をセット
    */

    if(item.color){

        initAnniversaryColorSelector(
            item.color
        );

    }


    /*
       編集対象を記憶
    */

    window.editingAnniversaryId =
        id;


    /*
       ページ上部へ移動
    */

    window.scrollTo({
        top:0,
        behavior:"smooth"
    });


    /*
       登録ボタンの表示を変更
    */

    const button =
        document.querySelector(
            ".anniversary-add-button"
        );

    if(button){

        button.textContent =
            I18n.t("settingsAnniversarySaveButton");

    }

}

/* =====================
入力クリア
===================== */

function clearAnniversaryForm(){

const ids = [

    "anniversary-date",
    "anniversary-title",
    "anniversary-icon",
    "anniversary-memo"

];


ids.forEach(id => {

    const el =
        document.getElementById(id);

    if(el){

        el.value = "";

    }

});


const yearly =
    document.getElementById(
        "anniversary-yearly"
    );

if(yearly){

    yearly.checked = false;

}


const visible =
    document.getElementById(
        "anniversary-visible"
    );

if(visible){

    visible.checked = true;

}

}

/* =====================
記念日・誕生日ページを開く
===================== */


function openAnniversaryPage(){

    const page =
        document.getElementById("anniversaryPage");

    if(!page){
        console.error("anniversaryPage が見つかりません");
        return;
    }

    /* 他のページを閉じて記念日画面を表示 */
    document
        .querySelectorAll(".page")
        .forEach(item => {
            item.classList.remove("active");
            item.style.display = "";
        });

    page.classList.add("active");

    localStorage.setItem(
        "oshi_last_page",
        "anniversaryPage"
    );

    /* 右上を × にして、設定を閉じる動作を維持 */
    setHomeMenuButton("close");

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    renderAnniversaryList();
}



function closeAnniversaryPage() {

/* 記念日画面を閉じる */
const anniversaryPage =
    document.getElementById("anniversaryPage");

if (anniversaryPage) {
    anniversaryPage.classList.remove("active");
    anniversaryPage.style.display = "";
}

/* 設定画面へ戻る */
const settingsPage =
    document.getElementById("settingsPage");

if (settingsPage) {
    settingsPage.classList.add("active");
}

/* 右上のボタンを × に戻す */
setHomeMenuButton("close");

}


/* =====================
   🎨 記念日 色選択
===================== */

const ANNIVERSARY_COLOR_HISTORY_KEY =
    "anniversary_color_history";


const ANNIVERSARY_COLORS = [

    /* 淡い色 */
    {
        color:"#ffd6e3",
        nameKey:"settingsAnniversaryColorLightPink",
    },
    {
        color:"#ffd9c2",
        nameKey:"settingsAnniversaryColorLightOrange",
    },
    {
        color:"#fff0b8",
        nameKey:"settingsAnniversaryColorLightYellow",
    },
    {
        color:"#d8f3dc",
        nameKey:"settingsAnniversaryColorLightGreen",
    },
    {
        color:"#cfe8ff",
        nameKey:"settingsAnniversaryColorLightBlue",
    },
    {
        color:"#ddd0ff",
        nameKey:"settingsAnniversaryColorLightPurple",
    },
    {
        color:"#ffd6f2",
        nameKey:"settingsAnniversaryColorLightPinkPurple",
    },
    {
        color:"#d8f5f5",
        nameKey:"settingsAnniversaryColorLightCyan",
    },


    /* 標準 */
    {
        color:"#ff9fbd",
        nameKey:"settingsAnniversaryColorPink",
    },
    {
        color:"#ffb36b",
        nameKey:"settingsAnniversaryColorOrange",
    },
    {
        color:"#f5d76e",
        nameKey:"settingsAnniversaryColorYellow",
    },
    {
        color:"#72d39a",
        nameKey:"settingsAnniversaryColorGreen",
    },
    {
        color:"#69aefc",
        nameKey:"settingsAnniversaryColorBlue",
    },
    {
        color:"#a98af5",
        nameKey:"settingsAnniversaryColorPurple",
    },
    {
        color:"#ec8ac4",
        nameKey:"settingsAnniversaryColorRose",
    },
    {
        color:"#65caca",
        nameKey:"settingsAnniversaryColorTurquoise",
    },


    /* 濃い色 */
    {
        color:"#e85d85",
        nameKey:"settingsAnniversaryColorDarkPink",
    },
    {
        color:"#ed7d31",
        nameKey:"settingsAnniversaryColorDarkOrange",
    },
    {
        color:"#d4b72c",
        nameKey:"settingsAnniversaryColorDarkYellow",
    },
    {
        color:"#42a96b",
        nameKey:"settingsAnniversaryColorDarkGreen",
    },
    {
        color:"#397fd3",
        nameKey:"settingsAnniversaryColorDarkBlue",
    },
    {
        color:"#7655c7",
        nameKey:"settingsAnniversaryColorDarkPurple",
    },
    {
        color:"#c65391",
        nameKey:"settingsAnniversaryColorDarkRose",
    },
    {
        color:"#329999",
        nameKey:"settingsAnniversaryColorDarkTurquoise",
    },


    /* モノトーン・ブラウン */
    {
        color:"#d8b29a",
        nameKey:"settingsAnniversaryColorBeige",
    },
    {
        color:"#a97858",
        nameKey:"settingsAnniversaryColorBrown",
    },
    {
        color:"#8f8f8f",
        nameKey:"settingsAnniversaryColorGray",
    },
    {
        color:"#555555",
        nameKey:"settingsAnniversaryColorDarkGray",
    },
    {
        color:"#ffffff",
        nameKey:"settingsAnniversaryColorWhite",
    },
    {
        color:"#222222",
        nameKey:"settingsAnniversaryColorBlack",
    },
    {
        color:"#f3d6c8",
        nameKey:"settingsAnniversaryColorSalmon",
    },
    {
        color:"#c9b8a5",
        nameKey:"settingsAnniversaryColorGreige",
    },

];

let anniversarySelectedColor =
    "#ffb3cc";


/* =====================
   色名取得
===================== */

function getAnniversaryColorName(color){

    const found =
        ANNIVERSARY_COLORS.find(
            item =>
                item.color.toLowerCase()
                === color.toLowerCase()
        );

    return found
        ? I18n.t(found.nameKey)
        : I18n.t("settingsAnniversaryColorCustom");

}

/* =====================
   履歴取得
===================== */

function getAnniversaryColorHistory(){

    try{

        const data =
            localStorage.getItem(
                ANNIVERSARY_COLOR_HISTORY_KEY
            );

        if(!data){

            return [];

        }

        const parsed =
            JSON.parse(data);

        return Array.isArray(parsed)
            ? parsed
            : [];

    }catch(error){

        console.error(
            "色履歴読み込みエラー",
            error
        );

        return [];

    }

}


/* =====================
   履歴保存
===================== */

function saveAnniversaryColorHistory(color){

    let history =
        getAnniversaryColorHistory();


    history =
        history.filter(
            item =>
                item.toLowerCase()
                !== color.toLowerCase()
        );


    history.unshift(color);


    history =
        history.slice(0,8);


    localStorage.setItem(
        ANNIVERSARY_COLOR_HISTORY_KEY,
        JSON.stringify(history)
    );

}


/* =====================
   色選択パネル表示
===================== */

function toggleAnniversaryColorPicker(){

    const picker =
        document.getElementById(
            "anniversaryColorPicker"
        );

    if(!picker){

        return;

    }


    const isHidden =
        picker.style.display === "none"
        || picker.style.display === "";


    if(isHidden){

        renderAnniversaryColorPicker();

        picker.style.display =
            "block";

    }else{

        picker.style.display =
            "none";

    }

}


/* =====================
   色選択UI生成
===================== */

function renderAnniversaryColorPicker(){

    const matrix =
        document.getElementById(
            "anniversaryColorMatrix"
        );

    const recent =
        document.getElementById(
            "anniversaryRecentColors"
        );


    if(!matrix || !recent){

        return;

    }


    matrix.innerHTML = "";
    recent.innerHTML = "";


    /* =====================
       最近使った色
    ===================== */

    const history =
        getAnniversaryColorHistory();


    history.forEach(color => {

        const button =
            document.createElement("button");


        button.type =
            "button";


        button.className =
            "anniversary-recent-choice";


        button.style.background =
            color;


        if(
            color.toLowerCase()
            === anniversarySelectedColor.toLowerCase()
        ){

            button.classList.add(
                "selected"
            );

        }


        button.title =
            getAnniversaryColorName(color);


        button.onclick =
            function(){

                selectAnniversaryColor(color);

            };


        recent.appendChild(button);

    });


    /* =====================
       カラーマトリックス
    ===================== */

    ANNIVERSARY_COLORS.forEach(item => {

        const button =
            document.createElement("button");


        button.type =
            "button";


        button.className =
            "anniversary-color-choice";


        button.style.background =
            item.color;


        button.title = 
            I18n.t(item.nameKey);


        if(
            item.color.toLowerCase()
            === anniversarySelectedColor.toLowerCase()
        ){

            button.classList.add(
                "selected"
            );

        }


        button.onclick =
            function(){

                selectAnniversaryColor(
                    item.color
                );

            };


        matrix.appendChild(button);

    });

}


/* =====================
   色を選択
===================== */

function selectAnniversaryColor(color){

    anniversarySelectedColor =
        color;



    const preview =
        document.getElementById(
            "anniversaryColorPreview"
        );


    if(preview){

        preview.style.background =
            color;

    }


    const name =
        document.getElementById(
            "anniversaryColorName"
        );


    if(name){

        name.textContent =
            getAnniversaryColorName(color);

    }


    saveAnniversaryColorHistory(
        color
    );


    renderAnniversaryColorPicker();


    /*
       選択後は閉じる
    */

    const picker =
        document.getElementById(
            "anniversaryColorPicker"
        );


    if(picker){

        picker.style.display =
            "none";

    }

}


/* =====================
   初期化
===================== */

function initAnniversaryColorSelector(
    initialColor
){

    if(initialColor){

        anniversarySelectedColor =
            initialColor;

    }


    const preview =
        document.getElementById(
            "anniversaryColorPreview"
        );


    const name =
        document.getElementById(
            "anniversaryColorName"
        );


    if(preview){

        preview.style.background =
            anniversarySelectedColor;

    }


    if(name){

        name.textContent =
            getAnniversaryColorName(
                anniversarySelectedColor
            );

    }

}

/* =====================
   言語切り替え時の色名更新
===================== */

window.addEventListener("languageChanged", function(){

    initAnniversaryColorSelector(
        anniversarySelectedColor
    );

    const picker =
        document.getElementById(
            "anniversaryColorPicker"
        );

    if(
        picker &&
        picker.style.display !== "none"
    ){
        renderAnniversaryColorPicker();
    }

});