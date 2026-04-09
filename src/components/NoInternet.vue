<template>
  <div class="no-internet-wrapper">
    <div class="content-container">

      <div class="icon-section">
        <div class="pulse-base">
          <svg class="wifi-off-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M1 1l22 22M16.72 11.06A10.94 10.94 0 0119 12.55M5 12.55a10.94 10.94 0 015.17-2.39M10.71 5.05A16 16 0 0122.58 9M1.42 9a15.91 15.91 0 014.7-2.88M8.53 16.11a6 6 0 016.95 0M12 20h.01" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
      </div>

      <div class="text-section">
        <h2 class="title">{{t('common.no_internet')}}</h2>
        <p class="description">
          {{t('common.no_internet_description')}}
        </p>
      </div>

      <button
          class="retry-button"
          @click="handleRetry"
          :disabled="isLoading"
      >
        <div v-if="isLoading" class="spinner"></div>
        <span v-else>{{t('common.try_again')}}</span>
      </button>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import {useLocale} from "@/lib/index.js";

const emit = defineEmits(['retry']);
const isLoading = ref(false);
const {t} = useLocale()

const handleRetry = () => {
  isLoading.value = true;
  // Simulating a network check delay
  setTimeout(() => {
    emit('retry');
    isLoading.value = false;
  }, 1500);
};
</script>

<style scoped>
/* Container using your --ion-background-color */
.no-internet-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100%;
  width: 100%;
  background-color: var(--ion-background-color);
  padding: var(--space-xl);
  font-family: var(--font-family);
  box-sizing: border-box;
  margin-top: env(safe-area-inset-top);
}

.content-container {
  max-width: 340px;
  width: 100%;
  text-align: center;
  animation: fadeIn var(--transition-medium) ease-in;
}

/* Icon Section with Pulse Effect */
.icon-section {
  margin-bottom: var(--space-xxl);
  display: flex;
  justify-content: center;
}

.pulse-base {
  position: relative;
  width: 100px;
  height: 100px;
  background: var(--ion-item-background);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--danger-color);
  border: 1px solid var(--ion-border-color);
}

.pulse-base::after {
  content: '';
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: var(--radius-full);
  border: 2px solid var(--danger-color);
  animation: ripple 2s infinite;
  opacity: 0;
}

.wifi-off-icon {
  width: 48px;
  height: 48px;
}

/* Typography using your text variables */
.title {
  color: var(--ion-text-color);
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  margin-bottom: var(--space-sm);
}

.description {
  color: var(--empty-text-color);
  font-size: var(--font-size-md);
  line-height: 1.5;
  margin-bottom: var(--space-xl);
}


/* Retry Button using Primary Colors */
.retry-button {
  width: 100%;
  height: 52px;
  background-color: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
  border: none;
  border-radius: var(--radius-lg);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
}

.retry-button:active {
  transform: scale(0.98);
  opacity: 0.9;
}

.retry-button:disabled {
  background-color: var(--gray-medium);
  cursor: not-allowed;
}

/* Spinner */
.spinner {
  width: 24px;
  height: 24px;
  border: 3px solid rgba(255, 255, 255, 0.2);
  border-top-color: var(--ion-color-primary-contrast);
  border-radius: var(--radius-full);
  animation: spin 0.8s linear infinite;
}

/* Animations */
@keyframes ripple {
  0% { transform: scale(1); opacity: 0.4; }
  100% { transform: scale(1.6); opacity: 0; }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>