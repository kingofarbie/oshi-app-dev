// =====================
// アプリ更新管理
// =====================

const APP_VERSION = "v1.10";


// =====================
// 更新モーダル表示
// =====================

function openUpdateModal() {

    document.getElementById("updateModal").style.display = "flex";

}


// =====================
// 更新モーダル閉じる
// =====================

function closeUpdateModal() {

    document.getElementById("updateModal").style.display = "none";

}


// =====================
// 更新実行
// =====================


async function startUpdate() {

    closeUpdateModal();

    try {

        if ("serviceWorker" in navigator) {

            const registration =
                await navigator.serviceWorker.getRegistration("./");

            if (registration) {

                // 最新のService Workerを確認
                await registration.update();

                // インストール中の更新を待つ
                const worker =
                    registration.installing ||
                    registration.waiting;

                if (worker) {

                    await new Promise(resolve => {

                        if (worker.state === "activated" ||
                            worker.state === "redundant") {

                            resolve();
                            return;

                        }

                        worker.addEventListener(
                            "statechange",
                            function() {

                                if (
                                    worker.state === "activated" ||
                                    worker.state === "redundant"
                                ) {

                                    resolve();

                                }

                            }
                        );

                    });

                }

            }

        }

    } catch(e) {

        console.error(
            "アプリ更新エラー:",
            e
        );

    }

    // アプリを再読み込み
    location.reload();

}




// =====================
// 最新版チェック
// =====================

async function checkLatestVersion(showModal = false) {

    try {

        const res = await fetch(
            "version.json?time=" + Date.now()
        );

        const data = await res.json();


        // 設定画面表示

        const version =
            document.getElementById("appVersion");


        if(version){

            if(data.version === APP_VERSION){

                version.innerHTML =
                    I18n.t("settingsAppVersionCurrent") +
                    APP_VERSION +
                    "<br>" +
                    I18n.t("settingsAppVersionUpToDate");

            }else{

                version.innerHTML =
                    I18n.t("settingsAppVersionCurrent") +
                    APP_VERSION +
                    "<br>" +
                    I18n.t("settingsAppVersionLatest") +
                    data.version;

            }

        }


        // 更新確認ボタンから呼ばれた場合

        if(showModal){

            openUpdateModal();

            const message =
                document.getElementById("updateMessage");

            const button =
                document.getElementById("updateButton");


            if(data.version !== APP_VERSION){

                message.innerHTML =
                    I18n.t("settingsAppVersionAvailable") +
                    "<br><br>" +
                    I18n.t("settingsAppVersionCurrent") +
                    APP_VERSION +
                    "<br>" +
                    I18n.t("settingsAppVersionLatest") +
                    data.version;

                button.style.display =
                    "block";

            }else{

                message.innerHTML =
                    I18n.t("settingsAppVersionUpToDate");

                button.style.display =
                    "none";

            }

        }

    } catch(e) {

        const version =
            document.getElementById("appVersion");

        if(version){

            version.innerHTML =
                I18n.t("settingsAppVersionCurrent") +
                APP_VERSION +
                "<br>" +
                I18n.t("settingsAppVersionCheckFailed");

        }

    }

}

// =====================
// 起動時チェック
// =====================

document.addEventListener(
"DOMContentLoaded",
()=>{

    checkLatestVersion();


});