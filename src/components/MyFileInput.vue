<template>
  <div class="form-group">
    <!-- Label -->
    <div v-if="label" class="input-label">
      <span>{{ label }}</span>
      <span v-if="required" class="required-star">*</span>
    </div>

    <!-- Image Display Card -->
    <div class="image-section">
      <div
          class="image-card"
          :class="[
            type,
            {
              'clickable': !disabled,
              'disabled': disabled
            }
          ]"
          @click="!disabled ? $emit('click') : null"
      >
        <!-- Image Preview -->
        <div v-if="hasImage && !imageLoadError" class="image-preview">
          <img
              :src="props.path"
              :alt="label || 'Preview'"
              class="preview-image"
              @error="onImageError"
              @load="onImageLoad"
          />

          <!-- Overlay for click action -->
          <div v-if="!disabled" class="image-overlay">
            <div class="overlay-content">
              <ion-icon :icon="icon" class="overlay-icon"></ion-icon>
              <span class="overlay-text">{{ changeText }}</span>
            </div>
          </div>
        </div>

        <!-- Placeholder (No Image) -->
        <div v-else class="image-placeholder" :class="{ 'clickable': !disabled }">
          <div class="placeholder-icon-wrapper">
            <ion-icon :icon="icon" class="placeholder-icon"></ion-icon>
          </div>
          <div class="placeholder-instructions">
            <div class="placeholder-title">{{ uploadTitle }}</div>
            <div class="placeholder-hint">{{ uploadHint }}</div>
          </div>
        </div>

        <!-- Image Error State -->
        <div v-if="imageLoadError && !disabled" class="image-error">
          <ion-icon :icon="alertCircleOutline" class="error-icon"></ion-icon>
          <span class="error-text">Failed to load image</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  IonIcon
} from '@ionic/vue'
import {
  alertCircleOutline,
  imageOutline
} from 'ionicons/icons'
import {
  ref,
  computed
} from 'vue'

// Props
const props = defineProps({
  // Image path (direct URL or path)
  path: { type: String, default: '' },

  // Basic props
  label: { type: String, default: '' },
  required: { type: Boolean, default: false },
  type: { type: String, default: '' },
  icon: { default: imageOutline },

  // Display text props
  uploadTitle: { type: String, default: 'Upload Image' },
  uploadHint: { type: String, default: 'Click to select or drag and drop' },
  changeText: { type: String, default: 'Change Image' },

  // State props
  disabled: { type: Boolean, default: false }
})

// Emits
const emit = defineEmits([
  'click',
  'error'
])

// State
const imageLoadError = ref(false)

// Computed
const hasImage = computed(() => {
  return props.path && typeof props.path === 'string' && props.path.trim() !== ''
})

// Methods
const onImageError = () => {
  console.error('❌ Failed to load image:', props.path)
  imageLoadError.value = true
  emit('error', 'Failed to load image')
}

const onImageLoad = () => {
  imageLoadError.value = false
}

// Expose methods
defineExpose({
  hasImage: () => hasImage.value
})
</script>

<style scoped>
/* Form Group */
.form-group {
  margin-bottom: 20px;
}

/* Input Label */
.input-label {
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--ion-text-color);
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  padding-left: 4px;
}

.required-star {
  color: #eb445a;
  margin-left: 2px;
}

/* Image Section */
.image-section {
  margin-top: 4px;
}

/* Image Card */
.image-card {
  background: var(--ion-background-color);
  border: 2px dashed var(--ion-color-primary);
  border-radius: 12px;
  padding: 24px;
  text-align: center;
  position: relative;
  overflow: hidden;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.image-card.clickable {
  cursor: pointer;
}

.image-card.clickable:hover {
  border-color: var(--ion-color-primary);
  background: color-mix(in srgb, var(--ion-color-primary) 5%, transparent);
}

.image-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

/* Different types */
.image-card.banner {
  min-height: 150px;
}

.image-card.visiting-card {
  min-height: 250px;
}

/* Image Preview */
.image-preview {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: var(--ion-background-color);
  border-radius: 10px;
}

/* Overlay */
.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
  border-radius: 10px;
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.image-card.clickable:hover .image-overlay {
  opacity: 1;
}

.overlay-icon {
  font-size: 32px;
  color: white;
}

.overlay-text {
  color: white;
  font-size: 14px;
  font-weight: 500;
}

/* Placeholder */
.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: 100%;
}

.image-placeholder.clickable {
  cursor: pointer;
}

.placeholder-icon-wrapper {
  width: 64px;
  height: 64px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  display: flex;
  align-items: center;
  justify-content: center;
}

.placeholder-icon {
  font-size: 32px;
  color: var(--ion-color-primary);
}

.placeholder-instructions {
  text-align: center;
}

.placeholder-title {
  color: var(--ion-text-color);
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 4px;
}

.placeholder-hint {
  color: var(--ion-color-medium);
  font-size: 13px;
  line-height: 1.4;
  max-width: 300px;
}

/* Image Error State */
.image-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #eb445a;
}

.error-icon {
  font-size: 32px;
}

.error-text {
  font-size: 13px;
  font-weight: 500;
}
</style>