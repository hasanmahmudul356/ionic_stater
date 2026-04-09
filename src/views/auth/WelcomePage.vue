<!-- WelcomePage.vue -->
<template>
  <ion-page>
    <ion-content class="welcome-content" :fullscreen="true">
      <div class="welcome-container">
        <div class="logo-container">
          <div class="logo-circle">
            <ion-icon :icon="wallet" class="wallet-icon"></ion-icon>
          </div>
          <h1 class="app-title">HisabPOS</h1>
          <p class="tagline">Your finance, simplified</p>
        </div>

        <div class="bottom-section">
          <ion-button
              class="primary-button"
              expand="block"
              shape="round"
              @click="router.push('/auth/signup')"
          >
            Get Started
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/vue';
import { wallet } from 'ionicons/icons';

const router = useRouter();
</script>

<style scoped>
.welcome-content {
  --background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.welcome-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 2rem 1.5rem 3rem;
}

.logo-container {
  text-align: center;
  margin-top: 4rem;
}

.logo-circle {
  width: 120px;
  height: 120px;
  margin: 0 auto 1.5rem;
  background: linear-gradient(135deg, #4cc9f0 0%, #4361ee 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 30px rgba(67, 97, 238, 0.3);
}

.wallet-icon {
  font-size: 64px;
  color: white;
}

.app-title {
  color: white;
  font-size: 2.5rem;
  font-weight: 700;
  margin: 0 0 0.5rem;
  letter-spacing: -0.5px;
}

.tagline {
  color: #8a8aa3;
  font-size: 1rem;
  margin: 0;
  font-weight: 400;
}

.bottom-section {
  width: 100%;
}

.primary-button {
  --background: linear-gradient(135deg, #4361ee 0%, #3a0ca3 100%);
  --background-hover: linear-gradient(135deg, #4cc9f0 0%, #4361ee 100%);
  --border-radius: 12px;
  --padding-top: 1.25rem;
  --padding-bottom: 1.25rem;
  font-weight: 600;
  font-size: 1.1rem;
  height: 56px;
  margin-top: 1rem;
}
</style>