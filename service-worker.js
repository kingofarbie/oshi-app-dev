
/* =====================================================
   推し活手帳
   統合 Service Worker
   アプリ更新 ＋ Firebase通知
===================================================== */

// Firebase読み込み
importScripts(
    "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);


// Firebase初期化
const firebaseConfig = {
    apiKey: "AIzaSyAw4krU9eVoUQegnxTCS02G_rKFCT9HlA0",
    authDomain: "oshi-app-737c0.firebaseapp.com",
    projectId: "oshi-app-737c0",
    storageBucket: "oshi-app-737c0.firebasestorage.app",
    messagingSenderId: "545181069543",
    appId: "1:545181069543:web:33809ce86bedd3b28d7242",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();


// =====================================================
// Service Worker更新
// =====================================================

const CACHE_NAME = "oshi-app-v3";


// インストール
self.addEventListener("install", event => {

    self.skipWaiting();

});


// 有効化
self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))

            );

        }).then(() => {

            return self.clients.claim();

        })

    );

});


// =====================================================
// 通常通信
// =====================================================

self.addEventListener("fetch", event => {

    event.respondWith(
        fetch(event.request)
    );

});


// =====================================================
// Firebaseバックグラウンド通知
// =====================================================

messaging.onBackgroundMessage(function(payload) {

    console.log(
        "FCM受信:",
        payload
    );

    const title =
        payload.notification?.title
        || "推し活手帳";

    const body =
        payload.notification?.body
        || "通知テストです🎉";

    self.registration.showNotification(
        title,
        {
            body: body,
            icon: "/icon-192.png",
        }
    );

});


// =====================================================
// 通知タップ
// =====================================================

self.addEventListener("notificationclick", event => {

    event.notification.close();

    event.waitUntil(

        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(clientList => {

            if (clientList.length) {

                return clientList[0].focus();

            }

            return clients.openWindow("./");

        })

    );

});
