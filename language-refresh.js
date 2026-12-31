
/* =====================================================
   🌐 言語変更時の画面更新・共通管理
===================================================== */

(function(){

    "use strict";

    let refreshTimer = null;

    window.addEventListener(
        "languageChanged",
        function(){

            clearTimeout(refreshTimer);

            refreshTimer = setTimeout(function(){

                const activePage =
                    document.querySelector(".page.active");

                if(!activePage) return;

                const pageId = activePage.id;

                console.log(
                    "🌐 言語変更・画面更新:",
                    I18n.getLanguage(),
                    pageId
                );

                /* =====================
                   ホーム
                ===================== */

                if(pageId === "home"){

                    if(typeof displayHomeSchedule === "function"){
                        displayHomeSchedule();
                    }

                    if(typeof displayUpcomingEvents === "function"){
                        displayUpcomingEvents();
                    }

                    if(typeof displayFavoritePhotoCard === "function"){
                        displayFavoritePhotoCard();
                    }

                    if(typeof favoritePhotoUpdateHomeCount === "function"){
                        favoritePhotoUpdateHomeCount();
                    }

                    if(typeof displayCountdown === "function"){
                        displayCountdown();
                    }
                }

                /* =====================
                   カレンダー
                ===================== */

                else if(pageId === "calendarPage"){

                    if(typeof loadCalendarHTML === "function"){
                        loadCalendarHTML();
                    }
                }

                /* =====================
                   1日手帳
                ===================== */

                else if(pageId === "plannerPage"){

                    const today = new Date();

                    const todayString =
                        `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

                    const plannerDate =
                        localStorage.getItem("oshi_last_planner_date")
                        || todayString;

                    if(typeof showPlanner === "function"){
                        showPlanner(plannerDate, false);
                    }
                }

                /* =====================
                   推し
                ===================== */

                else if(pageId === "oshiPage"){

                    if(typeof loadOshiPage === "function"){
                        loadOshiPage();
                    }
                }

                /* =====================
                   写真
                ===================== */

                else if(pageId === "favoritePhotoPage"){

                    if(typeof favoritePhotoRender === "function"){
                        favoritePhotoRender();
                    }
                }

                /* =====================
                   お金
                ===================== */

                else if(pageId === "moneyPage"){

                    if(typeof loadMoneyPage === "function"){
                        loadMoneyPage();
                    }
                }

                window.currentLanguagePage = pageId;

            }, 0);

        }
    );

})();
