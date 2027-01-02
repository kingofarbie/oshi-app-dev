/* =====================
   ⭐ ホームお気に入り写真設定
===================== */


/* =====================
   設定読み込み
===================== */

function loadFavoritePhotoSettings(){

    const data = db.load();

    if(!data.settings){
        data.settings = {};
    }

    if(!data.settings.favoritePhoto){

        data.settings.favoritePhoto = {
            count: 3,
            fade: true,
            interval: 7000
        };

        db.save(data);
    }

    const settings =
        data.settings.favoritePhoto;


    /* 表示枚数 */
    const countSelect =
        document.getElementById(
            "favoritePhotoCount"
        );

    if(countSelect){

        countSelect.value =
            String(settings.count ?? 3);

    }


    /* フェイド */
    const fadeBtn =
        document.getElementById(
            "favoritePhotoFadeBtn"
        );

    if(fadeBtn){

        const enabled =
            settings.fade !== false;

        fadeBtn.textContent =
            enabled
            ? I18n.t("settingsFavoritePhotoOn")
            : I18n.t("settingsFavoritePhotoOff");

        fadeBtn.classList.toggle(
            "off",
            !enabled
        );

    }


    /* 表示時間 */
    const intervalSelect =
        document.getElementById(
            "favoritePhotoInterval"
        );

    if(intervalSelect){

        intervalSelect.value =
            String(settings.interval ?? 7000);

    }

}

/* =====================
   表示枚数変更
===================== */

function changeFavoritePhotoCount(){

    const select =
        document.getElementById(
            "favoritePhotoCount"
        );

    if(!select){
        return;
    }


    const data = db.load();

    if(!data.settings){
        data.settings = {};
    }

    if(!data.settings.favoritePhoto){
        data.settings.favoritePhoto = {};
    }


    data.settings.favoritePhoto.count =
        select.value === "all"
        ? "all"
        : Number(select.value);


    db.save(data);


    /* ホーム表示を更新 */
    displayFavoritePhotoCard();

}


/* =====================
   フェイド ON / OFF
===================== */

function toggleFavoritePhotoFade(){

    const data = db.load();

    if(!data.settings){
        data.settings = {};
    }

    if(!data.settings.favoritePhoto){
        data.settings.favoritePhoto = {};
    }


    const current =
        data.settings.favoritePhoto.fade !== false;


    data.settings.favoritePhoto.fade =
        !current;


    db.save(data);


    const btn =
        document.getElementById(
            "favoritePhotoFadeBtn"
        );


    if(btn){

        const enabled =
            data.settings.favoritePhoto.fade;

        btn.textContent =
            enabled
            ? I18n.t("settingsFavoritePhotoOn")
            : I18n.t("settingsFavoritePhotoOff");

        btn.classList.toggle(
            "off",
            !enabled
        );

    }


    /* ホーム表示を更新 */
    displayFavoritePhotoCard();

}


/* =====================
   表示時間変更
===================== */

function changeFavoritePhotoInterval(){

    const select =
        document.getElementById(
            "favoritePhotoInterval"
        );

    if(!select){
        return;
    }


    const data = db.load();

    if(!data.settings){
        data.settings = {};
    }

    if(!data.settings.favoritePhoto){
        data.settings.favoritePhoto = {};
    }


    data.settings.favoritePhoto.interval =
        Number(select.value);


    db.save(data);


    /* ホーム表示を更新 */
    displayFavoritePhotoCard();

}


/* =====================
   設定画面イベント登録
===================== */

function initFavoritePhotoSettings(){

    const countSelect =
        document.getElementById(
            "favoritePhotoCount"
        );

    if(countSelect){

        countSelect.addEventListener(
            "change",
            changeFavoritePhotoCount
        );

    }


    const intervalSelect =
        document.getElementById(
            "favoritePhotoInterval"
        );

    if(intervalSelect){

        intervalSelect.addEventListener(
            "change",
            changeFavoritePhotoInterval
        );

    }


    loadFavoritePhotoSettings();

}





/* =====================
   📖 アプリタイトル
===================== */

function loadAppTitle(){

    const data = db.load();

    const customTitle =
        data.settings?.appTitle || "";

    const titleElement =
        document.getElementById("app-title");

    if(titleElement){

        titleElement.textContent =
            customTitle || I18n.t("appTitle");

        titleElement.style.visibility =
            "visible";

    }

    const input =
        document.getElementById("appTitleInput");

    if(input){

        input.value = customTitle;

    }

}

/* =====================
   📖 アプリタイトル保存
===================== */

function saveAppTitle(){

    const input =
        document.getElementById(
            "appTitleInput"
        );

    if(!input){
        return;
    }

    const title =
        input.value.trim();
    
    const finalTitle = title;

    const data =
        db.load();

    if(!data.settings){

        data.settings = {};

    }

    data.settings.appTitle =
        finalTitle;

    db.save(data);


    /* =====================
       画面上のタイトル更新
    ===================== */

    const titleElement =
        document.getElementById(
            "app-title"
        );

if(titleElement){

    titleElement.textContent =
        finalTitle || I18n.t("appTitle");

}


}


/* =====================
   📖 アプリタイトル初期化
===================== */

function initAppTitle(){

    loadAppTitle();

}



/* =====================================================
   🎨 ページ別背景設定
   ・5ページを個別に設定
   ・5ページへの一括設定
   ・アプリ内データベースへ保存
===================================================== */

const PAGE_BACKGROUND_CLASSES = [
    "available-bg-pastel",
    "available-bg-starry",
    "available-bg-botanical",
    "available-bg-peach",
    "available-bg-aurora"
];

const PAGE_BACKGROUND_SELECTORS = {
    home: "bg-home",
    plannerPage: "bg-planner",
    calendarPage: "bg-calendar",
    oshiPage: "bg-oshi",
    moneyPage: "bg-money"
};

const PAGE_BACKGROUND_NAMES = {
    none: "現在のテーマ背景",
    pastel: "ゆめかわパステル",
    starry: "星空ファンタジー",
    botanical: "ボタニカル",
    peach: "ピーチロマンス",
    aurora: "オーロラ"
};


/* =====================================================
   背景設定データを取得
===================================================== */

async function getPageBackgroundSettings() {

    const data = await db.load();

    if (!data.settings) {
        data.settings = {};
    }

    if (!data.settings.pageBackgrounds) {
        data.settings.pageBackgrounds = {};
    }

    return {
        data,
        backgrounds: data.settings.pageBackgrounds
    };
}


/* =====================================================
   指定ページに背景を反映
===================================================== */

function applyPageBackgroundToElement(pageId, background) {

    const page = document.getElementById(pageId);

    if (!page) return;

    page.classList.remove(...PAGE_BACKGROUND_CLASSES);

    if (
        background &&
        background !== "none" &&
        PAGE_BACKGROUND_CLASSES.includes(
            "available-bg-" + background
        )
    ) {
        page.classList.add("available-bg-" + background);
    }
}


/* =====================================================
   保存済み背景を5ページに反映
===================================================== */

async function loadPageBackgroundSettings() {

    try {

        const { backgrounds } =
            await getPageBackgroundSettings();

        Object.keys(PAGE_BACKGROUND_SELECTORS).forEach(pageId => {

            const background = backgrounds[pageId] || "none";

            applyPageBackgroundToElement(
                pageId,
                background
            );

            const select = document.getElementById(
                PAGE_BACKGROUND_SELECTORS[pageId]
            );

            if (select) {
                select.value = background;
            }
        });

        const allSelect =
            document.getElementById("bg-all");

        if (allSelect) {
            allSelect.value = "";
        }

    } catch (error) {

        console.error(
            "ページ別背景設定の読み込みに失敗しました",
            error
        );

    }
}


/* =====================================================
   個別ページの背景を変更・保存
===================================================== */

async function changePageBackground(pageId, background) {

    if (!PAGE_BACKGROUND_SELECTORS[pageId]) return;

    try {

        const { data, backgrounds } =
            await getPageBackgroundSettings();

        backgrounds[pageId] = background;

        data.settings.pageBackgrounds = backgrounds;

        await db.save(data);

        applyPageBackgroundToElement(
            pageId,
            background
        );

        const message = document.getElementById(
            "pageBackgroundMessage"
        );

        if (message) {

            const pageKeys = {
                home: "settingsPageHome",
                plannerPage: "settingsPagePlanner",
                calendarPage: "settingsPageCalendar",
                oshiPage: "settingsPageOshi",
                moneyPage: "settingsPageMoney",
            };

            const pageName =
                I18n.t(pageKeys[pageId]);

            const backgroundName =
                I18n.t(
                    background === "none"
                    ? "settingsBackgroundCurrentTheme"
                    : {
                        pastel: "settingsBackgroundPastel",
                        starry: "settingsBackgroundStarry",
                        botanical: "settingsBackgroundBotanical",
                        peach: "settingsBackgroundPeach",
                        aurora: "settingsBackgroundAurora",
                    }[background]
                );

            message.textContent =
                I18n.t("settingsBackgroundPageApplySuccess")
                .replace("{page}", pageName)
                .replace("{name}", backgroundName);
        }

    } catch (error) {

        console.error(
            "ページ別背景設定の保存に失敗しました",
            error
        );

        alert(
            I18n.t("settingsBackgroundPageApplyError")
        );
    }
}


/* =====================================================
   5ページに一括設定
===================================================== */

async function applyAllPageBackgrounds() {

    const select = document.getElementById("bg-all");

    if (!select) return;

    const background = select.value;

    if (!PAGE_BACKGROUND_NAMES.hasOwnProperty(background)) {
        alert(
            I18n.t("settingsBackgroundSelectRequired")
        );
        return;
    }

    try {

        const { data, backgrounds } =
            await getPageBackgroundSettings();

        Object.keys(PAGE_BACKGROUND_SELECTORS).forEach(pageId => {

            backgrounds[pageId] = background;

            applyPageBackgroundToElement(
                pageId,
                background
            );

            const pageSelect = document.getElementById(
                PAGE_BACKGROUND_SELECTORS[pageId]
            );

            if (pageSelect) {
                pageSelect.value = background;
            }
        });

        data.settings.pageBackgrounds = backgrounds;

        await db.save(data);

        const message = document.getElementById(
            "pageBackgroundMessage"
        );

        if (message) {

            message.textContent =
                I18n.t("settingsBackgroundApplySuccess")
                .replace(
                    "{name}",
                    PAGE_BACKGROUND_NAMES[background]
                );

        }

    } catch (error) {

        console.error(
            "ページ別背景の一括設定に失敗しました",
            error
        );

        alert(
            I18n.t("settingsBackgroundApplyError")
        );
    }
}




/* =====================
   🗑️ データリセット
   第2段階
===================== */


async function resetOshiAppData(){

    const confirmed = confirm(
        "推し活手帳の保存データを初期状態に戻します。\n\n" +
        "推し・予定・日記・設定などを削除します。\n\n" +
        "ブラウザ内に保存された写真・動画も削除します。\n\n" +
        "スマホ本体の写真・動画は削除しません。\n\n" +
        "本当に実行しますか？"
    );

    if(!confirmed){
        return;
    }

    /* --------------------------------
       ① IndexedDB内の写真・動画を削除
    -------------------------------- */

    try{

        await deleteAllMediaFiles();

    }catch(error){

        console.error(
            "メディア削除エラー:",
            error
        );

        alert(
            "写真・動画データを削除できませんでした。\n\n" +
            "ほかの保存データは削除していません。"
        );

        return;

    }


    /* --------------------------------
       ② localStorageの保存データを削除
    -------------------------------- */

    const deleteKeys = [

        "oshi_app_data",
        "oshi_app_children",
        "oshi_app_children_selected",
        "childrenSelected",
        "theme",
        "oshi_last_page",
        "oshi_last_planner_date",
        "anniversary_color_history",
        "oshi_notification_history",
        "notifiedEvents",
        "favoritePhotoSort",
        "calendarPhotoSort",
        "favoriteMovieSort",
        "calendarMovieSort"

    ];

    const deleted = [];
    const failed = [];

    deleteKeys.forEach(key=>{

        try{

            localStorage.removeItem(key);

            if(localStorage.getItem(key) === null){

                deleted.push(key);

            }else{

                failed.push(key);

            }

        }catch(error){

            failed.push(key);

            console.error(
                "データ削除エラー:",
                key,
                error
            );

        }

    });


    /* --------------------------------
       ③ 結果表示
    -------------------------------- */

    if(failed.length > 0){

        alert(
            "一部のデータを削除できませんでした。\n\n" +
            "削除成功：" + deleted.length + "件\n" +
            "削除失敗：" + failed.length + "件\n\n" +
            "失敗したキー：\n" +
            failed.join("\n")
        );

    }else{

        alert(
            "全データのリセットが完了しました。\n\n" +
            "保存データ：" + deleted.length + "件を削除\n" +
            "ブラウザ内の写真・動画：全件削除\n\n" +
            "スマホ本体の写真・動画は残しています。"
        );

    }

    location.reload();

}
