import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { IonicVue } from '@ionic/vue'

import { PushNotifications } from "@capacitor/push-notifications";
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

import '@ionic/vue/css/core.css'
import { createPinia } from 'pinia'
const pinia = createPinia()

import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/float-elements.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/text-transformation.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'
import {NetworkService} from "@/lib";

import './theme/variables.css'
import './theme/global.css'

import '@fortawesome/fontawesome-free/css/all.min.css'


import i18n from './i18n'

import { initializeApp } from "firebase/app";


import databaseService from './services/database/index.js'
import { appStore,  useTheme} from "@/lib";

const {initTheme} = useTheme();



// ---------------- Firebase Config ----------------
const firebaseConfig = {
    apiKey: "AIzaSyCBCZiQvtXp9Jedo-iKRAqGEsE0pgsBdDE",
    authDomain: "hisabpos-31f14.firebaseapp.com",
    databaseURL: "https://hisabpos-31f14-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "hisabpos-31f14",
    storageBucket: "hisabpos-31f14.firebasestorage.app",
    messagingSenderId: "1059957346598",
    appId: "1:1059957346598:web:9ba73e9480d559fd4571e7",
    measurementId: "G-GCRWNQWTZ4"
};

// Initialize Firebase
initializeApp(firebaseConfig);


import { store } from './store';

// Vue app
const app = createApp(App);
    app.use(IonicVue, {
        innerHTMLTemplatesEnabled: true  // This is the correct way for Vue
    });
    app.use(router);
    app.use(i18n);
    app.use(pinia);
    app.use(store);

initTheme();


import { vValidate } from "./plugins/validator/v-validate";
app.directive('validate', vValidate);

NetworkService.init()

// Store reference
let storeInstance = null;

// Router ready then database initialize
router.isReady().then(async () => {
    try {
        // Database initialize
        await databaseService.init()
        app.mount('#app')

        // Get store instance
        storeInstance = appStore();

        // Initialize push notifications
        initPushNotifications();

        // Load stored token
        const storedToken = localStorage.getItem('device_token');
        if (storedToken) {
            console.log('📱 Using stored device token:', storedToken);
            sendTokenToBackend(storedToken);
        }

    } catch (error) {
        console.error('❌ App initialization failed:', error)
        app.mount('#app')
    }
})

// ---------------- Push Notification Setup ----------------
const initPushNotifications = async () => {
    // Only initialize on native platforms
    if (!Capacitor.isNativePlatform()) {
        return;
    }

    try {
        // Check permission
        let permission = await PushNotifications.checkPermissions();

        // Request permission if needed
        if (permission.receive === 'prompt' || permission.receive === 'denied') {
            permission = await PushNotifications.requestPermissions();
        }

        // Register if granted
        if (permission.receive === 'granted') {
            console.log('📱 Push permission granted');

            try {
                await PushNotifications.register();
                console.log('✅ Push registration successful');
            } catch (registerError) {
                console.error('❌ Push registration failed:', registerError);
            }
        } else {
            console.log('❌ Notification permission denied');
        }

    } catch (err) {
        console.error("❌ Push permission error:", err);
    }
}


if (Capacitor.isNativePlatform()) {

    PushNotifications.addListener("registration", async (token) => {
        console.log("✅ Device Token Received:", token.value);
    });

    PushNotifications.addListener("registrationError", (error) => {
        console.error("❌ Token registration error:", error);
    });

    PushNotifications.addListener("pushNotificationReceived", async (notification) => {
        console.log("📩 Notification received:", notification);
    });

    PushNotifications.addListener("pushNotificationActionPerformed", async (notification) => {
        console.log("👉 Notification action performed:", notification);
    });

}


// Optional: Listen for native broadcasts
if (Capacitor.isNativePlatform()) {
    window.addEventListener('fcmTokenReceived', (event) => {
        console.log('FCM Token from native:', event.detail);
        const token = event.detail;
        localStorage.setItem('device_token', token);
        sendTokenToBackend(token);
    });

    window.addEventListener('fcmNotificationReceived', (event) => {
        console.log('Notification from native:', event.detail);
    });
}

// Request web notification permission
if (!Capacitor.isNativePlatform() && 'Notification' in window) {
    if (Notification.permission === 'default') {
        Notification.requestPermission();
    }
}