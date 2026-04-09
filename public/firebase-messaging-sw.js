// importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js');
// importScripts('https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js');
//
// firebase.initializeApp({
//     apiKey: "AIzaSyCBCZiQvtXp9Jedo-iKRAqGEsE0pgsBdDE",
//     authDomain: "hisabpos-31f14.firebaseapp.com",
//     databaseURL: "https://hisabpos-31f14-default-rtdb.asia-southeast1.firebasedatabase.app",
//     projectId: "hisabpos-31f14",
//     storageBucket: "hisabpos-31f14.firebasestorage.app",
//     messagingSenderId: "1059957346598",
//     appId: "1:1059957346598:web:9ba73e9480d559fd4571e7",
//     measurementId: "G-GCRWNQWTZ4"
// });
//
// const messaging = firebase.messaging();
//
// messaging.onBackgroundMessage((payload) => {
//     console.log('[firebase-messaging-sw.js] Received background message:', payload);
//
//     const notificationTitle = payload.notification?.title || 'HisabPOS';
//     const notificationOptions = {
//         body: payload.notification?.body || '',
//         icon: '/assets/icon/icon.png',
//         data: payload.data || {}
//     };
//
//     self.registration.showNotification(notificationTitle, notificationOptions);
// });