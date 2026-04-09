<template>
  <ion-page>
    <custom-header :title="t('forgot_pass.title')"/>

    <ion-content class="ion-padding">

      <div v-if="step === 1">
        <div class="header-info">
          <h3>{{ t('forgot_pass.step1_title') }}</h3>
          <p>{{ t('forgot_pass.step1_desc') }}</p>
        </div>

        <div class="input-container">
          <my-input
              :label="t('forgot_pass.email_label')"
              type="email"
              v-model="email"
              placeholder="example@mail.com"
          />
        </div>

        <ion-button expand="block" class="primary-btn" @click="sendOtp">
          {{ t('forgot_pass.send_code') }}
        </ion-button>
      </div>

      <div v-if="step === 2">
        <div class="header-info">
          <h3>{{ t('forgot_pass.step2_title') }}</h3>
          <p>{{ t('forgot_pass.step2_desc', { email: email }) }}</p>
        </div>

        <div class="otp-wrapper">
          <ion-input-otp
              v-model="otpCode"
              shape="round"
              length="6"
              class="custom-otp-input"
          ></ion-input-otp>
        </div>

        <div class="resend-container">
          <p>{{ t('forgot_pass.resend_text') }} <span class="resend-link" @click="sendOtp">{{ t('forgot_pass.resend_link') }}</span></p>
        </div>

        <ion-button expand="block" class="primary-btn" @click="verifyOtp">
          {{ t('forgot_pass.verify_btn') }}
        </ion-button>

        <p class="change-email" @click="step = 1">{{ t('forgot_pass.change_email') }}</p>
      </div>

      <div v-if="step === 3">
        <div class="header-info">
          <h3>{{ t('forgot_pass.step3_title') }}</h3>
          <p>{{ t('forgot_pass.step3_desc') }}</p>
        </div>

        <div class="input-container">
          <my-input
              :label="t('forgot_pass.new_pass_label')"
              :type="showPass ? 'text' : 'password'"
              v-model="newPassword"
              placeholder="********"
              :suffixButton="true"
              :suffix-icon="showPass ? eyeOffOutline : eyeOutline"
              @suffix-click="togglePassword"
          />
        </div>

        <div class="input-container">
          <my-input
              :label="t('forgot_pass.confirm_pass_label')"
              :type="showPass ? 'text' : 'password'"
              v-model="confirmPassword"
              placeholder="********"
          />
        </div>

        <ion-button expand="block" class="primary-btn" @click="resetPassword">
          {{ t('forgot_pass.reset_btn') }}
        </ion-button>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonContent, IonButton,
  toastController, IonInputOtp
} from '@ionic/vue';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import { CustomHeader, MyInput } from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

const { t } = useLocale();
const router = useRouter();
const step = ref(1);

const email = ref('');
const otpCode = ref('');
const newPassword = ref('');
const confirmPassword = ref('');
const showPass = ref(false);

const sendOtp = () => {
  if (email.value.includes('@')) {
    showToast(t('messages.otp_sent'), 'success');
    step.value = 2;
  } else {
    showToast(t('messages.invalid_email'), 'danger');
  }
};

const verifyOtp = () => {
  if (otpCode.value && otpCode.value.length >= 4) {
    showToast(t('messages.otp_verified'), 'success');
    step.value = 3;
  } else {
    showToast(t('messages.invalid_otp'), 'danger');
  }
};

const togglePassword = () => {
  showPass.value = !showPass.value;
}

const resetPassword = async () => {
  if (newPassword.value === confirmPassword.value && newPassword.value.length >= 8) {
    showToast(t('messages.pass_success'), 'success');
    setTimeout(() => router.push('/login'), 1500);
  } else {
    showToast(t('messages.pass_mismatch'), 'warning');
  }
};

const showToast = async (msg, color) => {
  const toast = await toastController.create({
    message: msg,
    duration: 2000,
    color: color,
    position: 'top'
  });
  await toast.present();
};
</script>

<style scoped>
.header-info { margin-bottom: 30px; margin-top: 10px; }
.header-info h3 { font-weight: 700; font-size: 24px; color: var(--ion-text-color); margin-bottom: 10px; }
.header-info p { color: var(--stat-label-color); font-size: 15px; line-height: 1.5; }

.otp-wrapper { display: flex; justify-content: center; margin-bottom: 30px; }
.custom-otp-input {
  --container-gap: 10px;
  --input-width: 45px;
  --input-height: 50px;
  --border-radius: 12px;
  --border-color: var(--ion-border-color);
  --border-color-active: var(--ion-color-primary);
  font-size: 22px;
  font-weight: bold;
}

.input-container { margin-bottom: 25px; }

.resend-container { margin-bottom: 20px; text-align: center; }
.resend-link { color: var(--ion-color-primary); font-weight: 700; cursor: pointer; }
.change-email { text-align: center; margin-top: 15px; font-size: 14px; color: var(--ion-color-medium); text-decoration: underline; cursor: pointer; }

.primary-btn {
  --background: var(--ion-color-primary);
  --color: var(--ion-color-primary-contrast);
  --border-radius: 12px;
  height: 54px;
  font-weight: 700;
  margin-top: 10px;
}
</style>