<template>
  <ion-page>
    <!-- Loading Overlay -->
    <div v-if="loading" class="loading-overlay">
      <ion-spinner name="lines" color="primary"></ion-spinner>
    </div>
    <!-- Expose nothing else in UI, parent handles preview -->
  </ion-page>
</template>

<script setup>
import {onMounted, ref, watch} from 'vue'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { actionSheetController,IonPage,IonSpinner } from '@ionic/vue'
import { cameraOutline, imageOutline, trashOutline, closeCircleOutline } from 'ionicons/icons'

import { useFunction } from "@/lib/useFunction.js"
import { useAlert } from "@/lib/useAlert.js"
import {useLocale, appStore} from "@/lib/index.js"

// Props
const props = defineProps({
  path: { type: String, default: null },
  saveLocally: { type: Boolean, default: true },
})



// Get locale value from useLocale
const { LL } = useLocale()
const store = appStore()


const emit = defineEmits(['image-selected', 'image-removed'])

const { httpReq } = useFunction()
const { toastAlert ,showAlert } = useAlert()

const loading = ref(false)
const currentImagePath = ref(props.path)


watch(
    () => props.path,
    (newPath) => {
      currentImagePath.value = newPath
    },
    { immediate: true }
)
/**
 * Open ActionSheet to select/capture/remove image
 */
const selectImage = async () => {
  if (!store.isOnline) {
    return showAlert(
        LL('Oops!', 'দুঃখিত!'),
        LL('No internet connection. Please check your connection and try again.', 'ইন্টারনেট সংযোগ নেই। অনুগ্রহ করে সংযোগ চেক করুন এবং পুনরায় চেষ্টা করুন।')
    )
  }

  const actionSheet = await actionSheetController.create({
    header: LL('Select Image', 'ছবি নির্বাচন করুন'),
    buttons: [
      {
        text: LL('Take with Camera', 'ক্যামেরা দিয়ে তুলুন'),
        icon: cameraOutline,
        handler: async () => { await captureImage(CameraSource.Camera) },
        cssClass: 'btn-blue',
      },
      {
        text: LL('Choose from Gallery', 'গ্যালারী থেকে নির্বাচন করুন'),
        icon: imageOutline,
        handler: async () => { await captureImage(CameraSource.Photos) },
        cssClass: 'btn-orange',
      },
      {
        text: LL('Remove Image', 'ছবি মুছুন'),
        role: 'destructive',
        icon: trashOutline,
        handler: async () => { await removeImage() },
        cssClass: 'btn-red',
      },
      {
        text: LL('Cancel', 'বাতিল করুন'),
        role: 'cancel',
        icon: closeCircleOutline,
        cssClass: 'btn-cancel'
      },
    ],
    cssClass: 'vibrant-action-sheet',
  })

  await actionSheet.present()
  await actionSheet.onDidDismiss()
}

/**
 * Capture image from camera or gallery
 */
const captureImage = async (source) => {
  try {
    loading.value = true

    const image = await Camera.getPhoto({
      quality: 80,
      allowEditing: true,
      resultType: CameraResultType.Base64,
      source,
    })

    // Remove previous image
    await removeOldImage()

    // Convert base64 to blob
    const base64Response = await fetch(`data:image/jpeg;base64,${image.base64String}`)
    const blob = await base64Response.blob()

    // Upload to server
    const serverPath = await uploadToServer(blob)
    if (!serverPath) {
      // toastAlert('error', LL('Upload failed', 'আপলোড ব্যর্থ হয়েছে'))
      return
    }

    if(props.saveLocally){
      // Save to local storage
      await saveToLocal(blob, serverPath)
    }

    // Update current path and emit event
    currentImagePath.value = serverPath
    emit('image-selected', serverPath)

    // toastAlert('success', LL('Image uploaded successfully', 'ছবি সফলভাবে আপলোড হয়েছে'))
  } catch (error) {
    console.error('Error capturing image:', error)
    if (error.message !== 'User cancelled photos app') {
      toastAlert('error', LL('Failed to process image', 'ছবি প্রক্রিয়াকরণ ব্যর্থ হয়েছে'))
    }
  } finally {
    loading.value = false
  }
}

/**
 * Upload image to server
 */
const uploadToServer = async (blob) => {
  try {
    const timestamp = new Date().getTime()
    const randomId = Math.random().toString(36).substring(2, 9)
    const fileName = `photo_${timestamp}_${randomId}.jpg`

    const formData = new FormData()
    formData.append('file', blob, fileName)

    const res = await httpReq({
      url: 'mobil/file-upload',
      method: 'POST',
      data: formData,
    })

    if (!res || parseInt(res.status) !== 2000) {
      // toastAlert('error', LL('Upload failed', 'আপলোড ব্যর্থ হয়েছে') + ': ' + (res?.message || ''))
      return null
    }

    return res.result
  } catch (error) {
    console.error('Upload error:', error)
    toastAlert('error', LL('Upload failed', 'আপলোড ব্যর্থ হয়েছে') + ': ' + error.message)
    return null
  }
}

/**
 * Save image to local storage
 */
const saveToLocal = async (blob, relativePath) => {
  try {
    const base64 = await blobToBase64(blob)

    await Filesystem.writeFile({
      path: relativePath,
      data: base64.split(',')[1],
      directory: Directory.Data,
      recursive: true,
    })

    console.log('Image saved locally:', relativePath)
  } catch (error) {
    console.error('Error saving to local:', error)
  }
}

/**
 * Remove image
 */
const removeImage = async () => {
  if (!currentImagePath.value) {
    emit('image-removed', false);
    return false;
  }

  try {
    loading.value = true;

    const success = await removeOldImage();

    if (!success) {
      emit('image-removed', false);
      return false;
    }

    currentImagePath.value = null;

    emit('image-removed', true);
    return true;

  } catch (e) {
    emit('image-removed', false);
    return false;
  } finally {
    loading.value = false;
  }
};



/**
 * Remove old image (local + server)
 */
const removeOldImage = async () => {
  if (!currentImagePath.value) return false;

  try {
    const fileName = currentImagePath.value.split('/').pop();

    const res = await httpReq({
      url: 'mobil/file-remove',
      method: 'POST',
      data: { file_name: fileName },
    });

    if (!res || parseInt(res.status) !== 2000) {
      emit('image-removed' ,false);
      return false;
    }

    // server OK → now local
    try {
      await Filesystem.deleteFile({
        path: currentImagePath.value,
        directory: Directory.Data,
      });
    } catch (error) {
      emit('image-removed' ,false);
      console.error(error);
    }

    return true;
  } catch (e) {
    console.error(e);
    return false;
  }
};



/**
 * Helper: blob to base64
 */
const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}
// Expose methods to parent
defineExpose({ selectImage, removeImage, currentImagePath })
</script>

<style>
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.vibrant-action-sheet .action-sheet-container {
  background: var(--ion-item-background) !important;
  border-radius: 28px 28px 0 0 !important;
}

.vibrant-action-sheet .action-sheet-title {
  color: var(--ion-text-color) !important;
  font-weight: 800 !important;
  font-size: 16px !important;
  padding:  20px 0 10px 15px !important;
}

.vibrant-action-sheet .action-sheet-button-inner {
  justify-content: flex-start !important;
  gap: 12px;
}

.vibrant-action-sheet .btn-blue {
  color: #3880ff !important;
  font-weight: 600 !important;
}
.vibrant-action-sheet .btn-blue ion-icon {
  color: #3880ff !important;
}

.vibrant-action-sheet .btn-orange {
  color: #ff9500 !important;
  font-weight: 600 !important;
}
.vibrant-action-sheet .btn-orange ion-icon {
  color: #ff9500 !important;
}

.vibrant-action-sheet .btn-red,
.vibrant-action-sheet .action-sheet-button.role-destructive {
  color: #eb445a !important;
  font-weight: 600 !important;
}
.vibrant-action-sheet .btn-red ion-icon {
  color: #eb445a !important;
}

.vibrant-action-sheet .btn-cancel {
  color: var(--ion-text-color) !important;
  font-weight: 700 !important;
  opacity: 0.8;
}
</style>

