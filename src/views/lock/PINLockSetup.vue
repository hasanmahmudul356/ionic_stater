<template>
  <ion-page>
    <custom-header :title="t('security.set_pin')" />

    <ion-content class="ion-padding custom-content">
      <div class="bg-glow"></div>

      <div class="security-header">
        <div class="icon-box-wrapper">
          <div class="icon-circle">
            <ion-icon :icon="lockClosedOutline" class="main-icon"></ion-icon>
          </div>
          <div class="icon-pulse"></div>
        </div>
        <h1 class="page-title">
          {{ isConfirmStep ? t('security.confirm_pin') : t('security.create_pin') }}
        </h1>
        <p class="page-subtitle">
          {{ isConfirmStep ? t('security.reenter_desc') : t('security.create_desc') }}
        </p>
      </div>

      <div class="pin-input-section">
        <ion-input-otp
            v-model="pinCode"
            length="4"
            shape="round"
            type="password"
            class="custom-otp"
            @ionChange="clearError"
        ></ion-input-otp>

        <div v-if="errorMsg" class="error-container">
          <ion-icon :icon="alertCircleOutline"></ion-icon>
          <span>{{ errorMsg }}</span>
        </div>
      </div>

      <div class="info-stack">
        <div class="info-card-item">
          <div class="info-icon blue">
            <ion-icon :icon="fingerPrintOutline"></ion-icon>
          </div>
          <div class="info-text">
            <h4>{{ t('security.biometric_title') || 'Biometric Lock' }}</h4>
            <p>{{ t('security.biometric_hint') }}</p>
          </div>
        </div>

        <div class="info-card-item">
          <div class="info-icon orange">
            <ion-icon :icon="informationCircleOutline"></ion-icon>
          </div>
          <div class="info-text">
            <h4>{{ t('security.privacy_title') || 'Privacy' }}</h4>
            <p>{{ t('security.pin_hint') }}</p>
          </div>
        </div>
      </div>

      <div class="footer-section">
        <ion-button
            expand="block"
            class="primary-gradient-btn"
            :disabled="pinCode.length < 4"
            @click="handleNextStep"
        >
          {{ isConfirmStep ? t('security.save_pin') : t('security.next') }}
          <ion-icon slot="end" :icon="arrowForwardOutline"></ion-icon>
        </ion-button>

        <ion-button v-if="isConfirmStep" fill="clear" color="medium" class="reset-btn" @click="resetFlow">
          {{ t('security.start_over') }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import {
  IonPage, IonContent, IonIcon, IonButton, IonInputOtp, toastController
} from '@ionic/vue';
import {
  lockClosedOutline,
  fingerPrintOutline,
  informationCircleOutline,
  arrowForwardOutline,
  alertCircleOutline
} from 'ionicons/icons';
import { CustomHeader } from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

const { t } = useLocale();

const pinCode = ref('');
const firstPin = ref('');
const isConfirmStep = ref(false);
const errorMsg = ref('');

const clearError = () => {
  errorMsg.value = '';
};

const handleNextStep = () => {
  if (!isConfirmStep.value) {
    firstPin.value = pinCode.value;
    pinCode.value = '';
    isConfirmStep.value = true;
  } else {
    if (pinCode.value === firstPin.value) {
      completeSetup();
    } else {
      errorMsg.value = t('security.mismatch_error');
      pinCode.value = '';
    }
  }
};

const completeSetup = async () => {
  const toast = await toastController.create({
    message: t('messages.pin_set_success'),
    duration: 2000,
    color: 'success',
    position: 'top',
    cssClass: 'custom-toast'
  });
  await toast.present();
  // router.push('/settings') logic can go here
};

const resetFlow = () => {
  isConfirmStep.value = false;
  pinCode.value = '';
  firstPin.value = '';
  errorMsg.value = '';
};
</script>

<style scoped>
.custom-content { --background: var(--ion-background-color); position: relative; }

/* Background Glow */
.bg-glow {
  position: absolute; top: 0; left: 50%; transform: translateX(-50%);
  width: 200px; height: 200px;
  background: radial-gradient(circle, var(--ion-color-primary-tint) 0%, transparent 70%);
  filter: blur(60px); opacity: 0.1; z-index: 0;
}

/* Header */
.security-header { text-align: center; margin-top: 40px; margin-bottom: 30px; position: relative; z-index: 1; }
.icon-box-wrapper { position: relative; display: inline-flex; justify-content: center; align-items: center; margin-bottom: 20px; }
.icon-circle {
  width: 70px; height: 70px; background: var(--ion-item-background);
  border-radius: 24px; display: flex; align-items: center; justify-content: center;
  box-shadow: var(--shadow-md); border: 1px solid var(--card-border); z-index: 2;
}
.main-icon { font-size: 32px; color: var(--ion-color-primary); }
.icon-pulse {
  position: absolute; width: 70px; height: 70px;
  background: var(--ion-color-primary); border-radius: 24px;
  opacity: 0.2; animation: pulse 2s infinite; z-index: 1;
}

@keyframes pulse {
  0% { transform: scale(1); opacity: 0.2; }
  70% { transform: scale(1.4); opacity: 0; }
  100% { transform: scale(1.4); opacity: 0; }
}

.page-title { font-size: 22px; font-weight: 800; color: var(--ion-text-color); margin: 0; }
.page-subtitle { font-size: 14px; color: var(--stat-label-color); margin-top: 8px; padding: 0 40px; line-height: 1.5; }

/* OTP Input */
.pin-input-section { display: flex; flex-direction: column; align-items: center; margin-bottom: 30px; }
.custom-otp {
  --container-gap: 12px;
  --input-width: 50px;
  --input-height: 60px;
  --border-radius: 14px;
  --background: var(--card-background);
  --border-color: var(--divider-color);
  --border-color-active: var(--ion-color-primary);
  font-size: 24px; font-weight: 700;
}

.error-container {
  display: flex; align-items: center; gap: 6px; margin-top: 15px;
  color: var(--danger-color); font-size: 13px; font-weight: 600;
}

/* Info Cards */
.info-stack { display: flex; flex-direction: column; gap: 12px; margin: 0 10px 40px; }
.info-card-item {
  background: var(--card-background); border: 1px solid var(--card-border);
  border-radius: 18px; padding: 14px; display: flex; align-items: center; gap: 15px;
}
.info-icon { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; }
.info-icon.blue { background: color-mix(in srgb, var(--tag-color-2) 15%, transparent); color: var(--tag-color-2); }
.info-icon.orange { background: color-mix(in srgb, var(--tag-color-3) 15%, transparent); color: var(--tag-color-3); }
.info-text h4 { margin: 0; font-size: 14px; font-weight: 700; color: var(--ion-text-color); }
.info-text p { margin: 2px 0 0; font-size: 12px; color: var(--stat-label-color); }

/* Footer */
.footer-section { padding: 0 10px; }
.primary-gradient-btn {
  --background: linear-gradient(135deg, var(--ion-color-primary), #ff8b5e);
  --border-radius: 16px; height: 54px; font-weight: 700;
  box-shadow: 0 8px 18px var(--fab-shadow);
}
.reset-btn { margin-top: 10px; --color: var(--stat-label-color); font-weight: 600; }
</style>