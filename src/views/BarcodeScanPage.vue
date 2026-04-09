<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Barcode Scanner</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-button expand="block" color="secondary" @click="startScan">
        Start Scan
      </ion-button>

      <ion-card v-if="scanResult">
        <ion-card-header>
          <ion-card-title>Scan Result</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          {{ scanResult }}
        </ion-card-content>
      </ion-card>

      <p v-if="error" class="error">{{ error }}</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const scanResult = ref('');
const error = ref('');

// Dynamic import to avoid Vite issues
let BarcodeScanner: any;
const loadPlugin = async () => {
  BarcodeScanner = (await import('@capacitor/barcode-scanner')).BarcodeScanner;
};

const startScan = async () => {
  try {
    if (!BarcodeScanner) await loadPlugin();

    // Request permission first
    const permission = await BarcodeScanner.checkPermission({ force: true });
    if (permission.granted === false) {
      error.value = 'Camera permission denied!';
      return;
    }

    // Start scanning
    await BarcodeScanner.hideBackground(); // Optional: transparent background
    const result = await BarcodeScanner.startScan();
    await BarcodeScanner.showBackground(); // Restore background

    if (result?.hasContent) {
      scanResult.value = result.content;
    } else {
      scanResult.value = 'No barcode found';
    }
  } catch (err) {
    console.error(err);
    error.value = 'Scan failed';
  }
};
</script>

<style scoped>
.error {
  color: red;
  margin-top: 10px;
}
</style>
