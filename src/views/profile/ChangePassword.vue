<template>
  <ion-page>
    <custom-header :title="t('password_change.title')"/>

    <ion-content class="ion-padding">
      <div class="header-info">
        <h3>{{ t('password_change.header_title') }}</h3>
        <p>{{ t('password_change.header_desc') }}</p>
      </div>

      <!-- Current Password -->
      <div class="input-container">
        <my-input
            :label="t('password_change.current_pass')"
            :type="showCurrent ? 'text' : 'password'"
            v-model="passwords.current"
            :placeholder="t('password_change.placeholder')"
            :suffixButton="true"
            :suffix-icon="showCurrent ? eyeOffOutline : eyeOutline"
            @suffix-click="showCurrent = !showCurrent"
        />
      </div>

      <!-- Forgot password -->
      <div class="forgot-container">
        <ion-text class="forgot-link" @click="handleForgotPassword">
          {{ t('password_change.forgot_pass') }}
        </ion-text>
      </div>

      <!-- New Password -->
      <div class="input-container mt-15">
        <my-input
            :label="t('password_change.new_pass')"
            :type="showNew ? 'text' : 'password'"
            v-model="passwords.new"
            :placeholder="t('password_change.placeholder')"
            :suffixButton="true"
            :suffix-icon="showNew ? eyeOffOutline : eyeOutline"
            @suffix-click="showNew = !showNew"
        />
      </div>

      <!-- Confirm Password -->
      <div class="input-container">
        <my-input
            :label="t('password_change.confirm_pass')"
            :type="showConfirm ? 'text' : 'password'"
            v-model="passwords.confirm"
            :placeholder="t('password_change.placeholder')"
            :suffixButton="true"
            :suffix-icon="showConfirm ? eyeOffOutline : eyeOutline"
            @suffix-click="showConfirm = !showConfirm"
        />
      </div>

      <!-- Password Requirements -->
      <div class="requirement-box">
        <p :class="{ valid: passwords.new.length >= 8 }">
          {{ t('password_change.req_length') }}
        </p>
        <p
            :class="{
        valid:
          passwords.new === passwords.confirm && passwords.new !== ''
      }"
        >
          {{ t('password_change.req_match') }}
        </p>
      </div>

      <ion-button expand="block" class="primary-btn" @click="handleUpdate">
        {{ t('password_change.save_btn') }}
      </ion-button>
    </ion-content>

  </ion-page>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonContent, IonInput, IonButton, IonIcon, IonText, toastController
} from '@ionic/vue';
import { eyeOutline, eyeOffOutline } from 'ionicons/icons';
import {CustomHeader, MyInput} from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

const { t } = useLocale();
const router = useRouter();

const passwords = reactive({
  current: '',
  new: '',
  confirm: ''
});

const showCurrent = ref(false);
const showNew = ref(false);
const showConfirm = ref(false);

const handleForgotPassword = () => {
  router.push('/forgot-password');
};

const handleUpdate = async () => {
  if (passwords.new !== passwords.confirm) {
    showToast(t('messages.pass_mismatch'), 'danger');
    return;
  }
  if (passwords.new.length < 8) {
    showToast(t('messages.pass_short'), 'warning');
    return;
  }

  const toast = await toastController.create({
    message: t('messages.pass_success'),
    duration: 2000,
    color: 'success',
    position: 'top'
  });
  await toast.present();
  router.back();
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
.header-info { margin-bottom: 24px; }
.header-info h3 { font-weight: 700; font-size: 22px; color: var(--ion-text-color); margin-bottom: 8px; }
.header-info p { color: var(--stat-label-color); font-size: 15px; line-height: 1.5; }

.input-container { position: relative; margin-bottom: 24px; }
.mt-15 { margin-top: 15px; }

.input-label {
  position: absolute;
  top: -10px;
  left: 12px;
  background: var(--ion-background-color);
  padding: 0 5px;
  font-size: 12px;
  color: var(--ion-color-primary);
  z-index: 10;
  font-weight: 500;
}

.password-field { position: relative; display: flex; align-items: center; }
.custom-input { --border-color: var(--ion-color-primary); --border-radius: 12px; --color: var(--ion-text-color); width: 100%; }
.eye-icon { position: absolute; right: 15px; z-index: 100; font-size: 20px; color: var(--icon-color); cursor: pointer; }

.forgot-container { text-align: right; margin-top: -15px; margin-bottom: 15px; }
.forgot-link { font-size: 14px; font-weight: 600; color: var(--ion-color-primary); cursor: pointer; }

.requirement-box { margin-bottom: 24px; }
.requirement-box p { font-size: 13px; color: var(--stat-label-color); margin: 6px 0; transition: color 0.3s ease; }
.requirement-box p.valid { color: var(--ion-color-success, #2dd36f); font-weight: 600; }

.primary-btn {
  --background: var(--ion-color-primary);
  --color: var(--ion-color-primary-contrast);
  --border-radius: 12px;
  height: 54px;
  font-weight: 700;
  font-size: 16px;
}
</style>