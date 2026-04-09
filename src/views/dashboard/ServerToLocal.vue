<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Server Image Save Demo</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-button expand="block" @click="handleDownload">
        Download & Save Image
      </ion-button>

      <div v-if="localPreview" class="image-preview">
        <p><strong>Local Image Preview</strong></p>
        <img :src="localPreview" />
      </div>

      <div v-if="store.loading" class="loading-overlay">
        <ion-spinner name="lines" color="primary" />
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue'
import { IonPage, IonSpinner } from '@ionic/vue'

// ✅ existing function import
import {useFile, useFunction, appStore} from '@/lib'
const store = appStore()
const localPreview = ref(null)

// 🔥 Server relative path
const serverPath = 'storage/user_file/1770304893_6984b57d5b657.jpg'

const {downloadFileFormServer} = useFile()
const {getLocalFileUri}=useFunction()
// ---------------- HANDLER ----------------
const handleDownload = async () => {
  try {
    store.loading = true

    // 🔥 Just use existing function
    await downloadFileFormServer(serverPath)


    localPreview.value = await getLocalFileUri(serverPath)
    console.log('preview url',localPreview.value)

  } catch (error) {
    console.error('Download failed:', error)
  } finally {
    store.loading = false
  }
}
</script>

<style>
.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}

.image-preview img {
  width: 100%;
  margin-top: 12px;
  border-radius: 12px;
}
</style>
