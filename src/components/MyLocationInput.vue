<template>
  <div class="form-group">
    <div class="input-field">
      <div class="input-with-icons has-prefix-icon has-suffix">

        <div class="prefix-icon">
          <ion-icon :icon="locationOutline" />
        </div>

        <input type="hidden" :name="name + '_lat'" :value="latitude">
        <input type="hidden" :name="name + '_long'" :value="longitude">

        <ion-input
            class="custom-input"
            ref="inputRef"
            :model-value="modelValue"
            @ionInput="onInput"
            @ionBlur="onBlur"
            label-placement="floating"
            fill="outline"
            :label="labelText"
            :placeholder="placeholderText"
            :disabled="disabled || isLocating"
            :class="{ 'has-error': hasError, 'touched': isTouched }"
            readonly
        />

        <div class="suffix-container">
          <button
              @click="handlePickLocation"
              :disabled="disabled || isLocating"
              class="custom-suffix-button primary"
              :class="{ 'loading': isLocating }"
              type="button"
          >
            <ion-spinner v-if="isLocating" name="crescent" class="button-spinner" />
            <template v-else>
              <ion-icon :icon="mapOutline" class="button-icon" />
              <span class="button-label">{{ buttonText }}</span>
            </template>
          </button>
        </div>
      </div>

      <div v-if="latitude" class="coords-display">
        📍 {{ t('geolocation.coordinates') }}: {{ latitude.slice(0, 8) }}, {{ longitude.slice(0, 8) }}
      </div>

      <div v-if="showError" class="error-message">
        <ion-icon :icon="alertCircleOutline" />
        <span>{{ internalError || error }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed} from 'vue'
import { IonInput, IonIcon, IonSpinner, alertController } from '@ionic/vue'
import { locationOutline, mapOutline, alertCircleOutline } from 'ionicons/icons'
import { Geolocation } from '@capacitor/geolocation'
import { useLocale } from '@/lib'

interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  name?: string
  error?: string
  disabled?: boolean
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  required: false
})

const { t } = useLocale()

// Computed properties for translated text
const labelText = computed(() => props.label || t('geolocation.location'))
const placeholderText = computed(() => props.placeholder || t('geolocation.selectFromMap'))
const buttonText = computed(() => latitude.value ? t('geolocation.update') : t('geolocation.getLocation'))

const emit = defineEmits(['update:modelValue', 'update:latitude', 'update:longitude', 'error'])

// Geolocation functionality directly in component
const isLocating = ref(false)
const geoError = ref('')
const coords = ref({ latitude: '', longitude: '' })

// Component states
const isTouched = ref(false)
const internalError = ref('')
const latitude = ref('')
const longitude = ref('')

// Permission denied alert
const showPermissionAlert = async () => {
  const alert = await alertController.create({
    header: t('geolocation.permissionRequired'),
    message: t('geolocation.permissionMessage'),
    buttons: [
      {
        text: t('common.cancel'),
        role: 'cancel'
      },
      {
        text: t('geolocation.openSettings'),
        handler: () => {
          // Open device settings if available
          if (window.capacitor && window.capacitor.Plugins && window.capacitor.Plugins.App) {
            window.capacitor.Plugins.App.openSettings();
          }
        }
      }
    ],
  });
  await alert.present();
};

// Geolocation function
const pickLocation = async () => {
  isLocating.value = true;
  geoError.value = '';

  try {
    // 1. Check current permissions
    let permission = await Geolocation.checkPermissions();

    // 2. If permission not granted or needs prompting
    if (permission.location !== 'granted') {
      permission = await Geolocation.requestPermissions();
    }

    // 3. If user denied permission
    if (permission.location !== 'granted') {
      await showPermissionAlert();
      throw new Error(t('geolocation.permissionDenied'));
    }

    // 4. Get high accuracy location
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000
    });

    coords.value = {
      latitude: position.coords.latitude.toString(),
      longitude: position.coords.longitude.toString()
    };

    return coords.value;

  } catch (error: any) {
    geoError.value = error.message;
    console.error("Location Error:", error);

    // General error message
    let errorMessage = t('geolocation.locationError');

    // Specific error messages
    if (error.message.includes('permission') || error.message.includes('Permission')) {
      errorMessage = t('geolocation.permissionDenied');
    } else if (error.message.includes('timeout') || error.message.includes('Timeout')) {
      errorMessage = t('geolocation.timeoutError');
    } else if (error.message.includes('unavailable') || error.message.includes('Unavailable')) {
      errorMessage = t('geolocation.unavailableError');
    }

    throw new Error(errorMessage);
  } finally {
    isLocating.value = false;
  }
};

// Error Handling logic
const hasError = computed(() => !!props.error || !!internalError.value)
const showError = computed(() => hasError.value && isTouched.value)

const handlePickLocation = async () => {
  isTouched.value = true
  internalError.value = ''

  try {
    const loc = await pickLocation()
    latitude.value = loc.latitude
    longitude.value = loc.longitude

    const displayValue = `${loc.latitude}, ${loc.longitude}`

    // Emit values to parent
    emit('update:modelValue', displayValue)
    emit('update:latitude', loc.latitude)
    emit('update:longitude', loc.longitude)
    emit('error', '')

  } catch (err: any) {
    internalError.value = err.message || t('geolocation.locationError')
    emit('error', internalError.value)
  }
}

const onInput = (ev: any) => {
  emit('update:modelValue', ev.target.value)
}

const onBlur = () => {
  isTouched.value = true
}

// Optional: Watch for props changes
// const stopWatch = watch(() => props.modelValue, (newVal) => {
//   if (!newVal) {
//     latitude.value = ''
//     longitude.value = ''
//   }
// })

// onUnmounted(() => {
//   stopWatch()
// })
</script>

<style scoped>
.form-group {
  margin-bottom: var(--space-xl);
}

.input-with-icons {
  position: relative;
  display: flex;
  align-items: center;
}

.prefix-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  color: var(--ion-color-primary);
  pointer-events: none;
}

:deep(ion-input) {
  --padding-start: 48px !important;
  --padding-end: 110px !important;
}

.suffix-container {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 20;
}

.custom-suffix-button {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  border: none;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ion-color-primary);
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 36px;
}

.custom-suffix-button:hover:not(:disabled) {
  background: rgba(var(--ion-color-primary-rgb), 0.2);
}

.custom-suffix-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.coords-display {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin-top: 4px;
  padding-left: 5px;
  font-family: monospace;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--ion-color-danger);
  font-size: 13px;
  margin-top: 6px;
}

.button-spinner {
  width: 16px;
  height: 16px;
}

.has-error {
  --border-color: var(--ion-color-danger) !important;
}

.custom-input {
  --border-color: var(--ion-color-primary);
  --border-radius: 12px;
  --color: var(--ion-text-color);
  width: 100%;
}
</style>