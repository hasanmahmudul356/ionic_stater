<script setup>
import { appStore } from "@/lib/index.js";
import { IonSpinner } from '@ionic/vue'

const store = appStore();
defineProps({
  loading: { type: Boolean, default: false },
  text: { type: String, default: "Loading..." },
})
</script>

<template>
  <div v-if="store.loading" class="overlay-loader">
    <div class="overlay-content">
      <ion-spinner name="lines" />
      <div class="spinner-text">{{ text }}</div>
    </div>
  </div>
</template>

<style scoped>
/* Overlay Loader */
.overlay-loader {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(15, 23, 42, 0.9);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9998;
  animation: fadeIn 0.3s ease;
}

.overlay-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
  background: rgba(30, 41, 59, 0.95);
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.spinner-text {
  color: #e2e8f0;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: center;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
