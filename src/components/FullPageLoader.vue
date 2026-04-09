<script setup>
import { storefrontOutline } from "ionicons/icons";
import { IonIcon } from "@ionic/vue";

defineProps({
  fullPageLoading: {
    type: Boolean,
    default: false
  }
});
</script>


<template>
  <div v-if="fullPageLoading" class="full-page-loader">
    <div class="loader-content">
      <div class="loader-icon-wrapper">
        <div class="loader-icon">
          <ion-icon :icon="storefrontOutline"></ion-icon>
        </div>
        <div class="loader-ring"></div>
        <div class="loader-ring-2"></div>
      </div>

<!--      <h2 class="loader-title">{{ t('preparingSignUp') }}</h2>-->
<!--      <p class="loader-subtitle">{{ t('justAMoment') }}</p>-->

<!--      <div class="loader-progress">-->
<!--        <div class="loader-progress-bar" :style="{ width: `${loadingProgress}%` }"></div>-->
<!--      </div>-->

      <div class="loading-dots">
        <span class="dot dot-1"></span>
        <span class="dot dot-2"></span>
        <span class="dot dot-3"></span>
      </div>
    </div>
  </div>
</template>

<style scoped>

/* Full Page Loader */
.full-page-loader {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}

.loader-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  max-width: 400px;
  width: 90%;
  text-align: center;
  padding: 2rem;
}

.loader-icon-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  margin-bottom: 2rem;
}

.loader-icon {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid rgba(139, 92, 246, 0.3);
  position: relative;
  z-index: 2;
}

.loader-icon ion-icon {
  font-size: 48px;
  color: #8b5cf6;
}

.loader-ring {
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  border: 3px solid transparent;
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1.5s linear infinite;
  z-index: 1;
}

.loader-ring-2 {
  position: absolute;
  top: -20px;
  left: -20px;
  right: -20px;
  bottom: -20px;
  border: 3px solid transparent;
  border-bottom-color: #6366f1;
  border-radius: 50%;
  animation: spin 2s linear infinite reverse;
}

.loader-title {
  color: #e2e8f0;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  animation: pulse 2s infinite;
}

.loader-subtitle {
  color: #94a3b8;
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 2rem;
}

.loader-progress {
  width: 100%;
  height: 6px;
  background: rgba(148, 163, 184, 0.2);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 2rem;
}

.loader-progress-bar {
  height: 100%;
  background: linear-gradient(90deg, #8b5cf6, #6366f1);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.loading-dots {
  display: flex;
  gap: 8px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #8b5cf6;
  animation: bounce 1.4s infinite ease-in-out both;
}

.dot-1 {
  animation-delay: -0.32s;
}

.dot-2 {
  animation-delay: -0.16s;
}

.dot-3 {
  animation-delay: 0s;
}

/* Animations */
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>