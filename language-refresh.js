
/* =====================================================
   🌐 言語変更時の画面更新・共通管理
===================================================== */

(function(){

    "use strict";

    let refreshTimer = null;

    /* =====================
       言語変更イベント
    ===================== */

    window.addEventListener(
        "languageChanged",
        function(event){

            clearTimeout(refreshTimer);

            refreshTimer = setTimeout(function(){

                const activePage =
                    document.querySelector(".page.active");

                if(!activePage){
                    return;
                }

                const pageId =
                    activePage.id;

                console.log(
                    "🌐 言語変更:",
                    event.detail?.language,
                    "表示中ページ:",
                    pageId
                );

                /*
                   現在のページを記録する。
                   この段階では再描画しない。
                */

                window.currentLanguagePage =
                    pageId;

            }, 0);

        }
    );

})();
