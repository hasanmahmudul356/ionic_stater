import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jcfhr.app',
  appName: 'JCF HR',
  webDir: 'dist',

  server: {
    androidScheme: 'https',
    cleartext: true,
    hostname: 'jcfhr.local',
    iosScheme: 'ionic',
  },

  plugins: {
    App: {
      urlSchemes: ['jcfhrapp'],
      deepLinkUrl: 'jcfhr://',
      restrictedAPI: false,
    },

    Preferences: {},

    Network: {
      networkStatus: true,
    },

    // Modern & best barcode solution
    BarcodeScanning: {
      enableGoogleBarcodeScanner: true,
      iosCameraPermission: "Camera access is required to scan barcodes",
      enableAutoZoom: true,
      enableMultipleBarcodes: false,
      enableBarcodePreview: true,
    },

    CapacitorSQLite: {
      iosDatabaseLocation: 'Library/CapacitorDatabase',
      iosIsEncryption: false,
      androidIsEncryption: false,
      electronIsEncryption: false,
    },

    Camera: {
      androidMaxWidth: 1024,
      androidMaxHeight: 1024,
      quality: 90,
      allowEditing: false,
      resultType: 'uri',
      saveToGallery: false,
      correctOrientation: true,
      presentationStyle: 'fullscreen',
      cameraPermissionExplanation:
          "Camera access is required to scan QR codes and barcodes for inventory management",
      photosPermissionExplanation:
          "Photo library access is required to save and load product images",
    },

    Filesystem: {},

    Browser: {
      toolbarColor: "#3880ff",
      showTitle: true,
    },

    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: "rgba(0,0,0,0.93)",
      androidScaleType: "CENTER_CROP",
      showSpinner: true,
      splashFullScreen: true,
      splashImmersive: true,
    },
    Keyboard: {
      resize: 'body', // <-- important
      resizeOnFullScreen: true
    },

    // StatusBar: {
    //   overlaysWebView: false,
    //   hide: false,
    // },

    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#488AFF",
    },

    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },

    Clipboard: {},

    Share: {},

    Toast: {
      duration: 3000,
      position: 'bottom',
    },

    Device: {},
  },

  android: {

    allowMixedContent: true,
    webContentsDebuggingEnabled: true,
    useLegacyBridge: false,

    compileSdkVersion: 34,
    minSdkVersion: 26,
    targetSdkVersion: 34,

    includePlugins: [
      '@capacitor/app',
      '@capacitor/camera',
      '@capacitor/filesystem',
      '@capacitor/preferences',
      '@capacitor/network',
      '@capacitor/splash-screen',
      '@capacitor/status-bar',
      '@capacitor/keyboard',
      '@capacitor/toast',
      '@capacitor/device',
      '@capacitor/share',
      '@capacitor/clipboard',
      '@capacitor/local-notifications',
      '@capacitor-community/sqlite',
      '@capacitor/push-notifications',
      '@capacitor/browser',
      '@capacitor/dialog',
      '@capacitor/geolocation',
      '@capacitor/barcode-scanner',
      '@capacitor-mlkit/barcode-scanning',
      '@capacitor/haptics',
      'zprinter',   // <-- Custom plugin
      'zscheduler', // <-- Custom plugin
      'ztoast',     // <-- Custom plugin
    ],
  },

  ios: {
    scheme: 'JCF HR',
    contentInset: 'automatic',
    scrollEnabled: true,
    preferredContentMode: 'mobile',
    deploymentTarget: '13.0',

    includePlugins: [
      '@capacitor/app',
      '@capacitor/camera',
      '@capacitor/filesystem',
      '@capacitor/preferences',
      '@capacitor/network',
      '@capacitor/splash-screen',
      '@capacitor/status-bar',
      '@capacitor/keyboard',
      '@capacitor/toast',
      '@capacitor/device',
      '@capacitor/share',
      '@capacitor/clipboard',
      '@capacitor/local-notifications',
      '@capacitor-community/sqlite',
      '@capacitor/push-notifications',
      '@capacitor/browser',
      '@capacitor/dialog',
      '@capacitor/geolocation',
      '@capacitor/barcode-scanner',
      '@capacitor-mlkit/barcode-scanning',
      '@capacitor/haptics',
      'zprinter',   // <-- Custom plugin
      'zscheduler', // <-- Custom plugin
      'ztoast',     // <-- Custom plugin
    ],
  },

  app: {
    buildDate: new Date().toISOString(),
    version: '1.0.0',
    buildNumber: '1',
  },
};

export default config;
