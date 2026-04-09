<script setup lang="ts">
import {reactive, onMounted, ref} from 'vue';
import { useRouter } from 'vue-router';
import {IonPage,  IonHeader,  IonToolbar,  IonTitle,  IonButtons,  IonButton,  IonContent,  IonInput,  IonIcon,  IonItem,  IonCheckbox,  IonLabel,  IonSpinner,  IonText} from '@ionic/vue';

import { Preferences } from '@capacitor/preferences';
import {Loader} from "@/components";
import {useI18n} from "vue-i18n";
import {useStore} from 'vuex';
const store = useStore();

import {useBase, useAlert, useHttp, useValidator, appStore, useTheme} from "@/lib";
const {httpReq, toastAlert, validate, reset, loadConfigurations, httpRequest} = {
  ...useBase(),
  ...useHttp(),
  ...useAlert(),
  ...useValidator(),
  ...appStore().useGetters('httpRequest'),
  ...useTheme()
}

const {t} = useI18n();


const router = useRouter();

const loginData = reactive({
  email: '3385',
  password: '123456',
  remember: false
});

const handleLogin = async () => {
  try {

    const isValid = await validate();

    if (isValid){
      const response = await httpReq({
        url: '/admin/login',
        method: 'POST',
        data: loginData,
      });

      if (parseInt(response.status) === 2000) {
        toastAlert('success', 'Successfully logged in', null, 500);

        const access_token = response?.result?.access_token;
        const user = response?.result?.user;

        store.commit('user', user);
        store.commit('access_token', access_token);

        loadConfigurations(response);

        await router.push('/dashboard');
      }else{
        toastAlert('error', response.result);
      }

    }

  } catch (error: any) {
    console.log(error)
  }
};

const logo = ref(null);
const appInfo = async () => {
  try {

    const response = await httpReq({
      url: '/admin/app_info',
      method: 'POST',
      data: loginData,
      loader:false
    });

    if (parseInt(response.status) === 2000) {
      logo.value = response.result;
    }

  } catch (error: any) {
    console.log(error)
  }
};

onMounted(async () => {
  appInfo()
  const { value: rememberMe } = await Preferences.get({ key: 'remember_me' });
  if (rememberMe === 'true') {
    loginData.remember = true;
  }
});
</script>
<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
<!--        <ion-title class="page-title">{{ t('login.title') }}</ion-title>-->
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :fullscreen="true">
      <!-- Overlay Loader for Login -->
      <loader :text="t('signingIn')"/>

      <div class="form-container">
        <div class="header-section">
          <div class="logo-section">
            <ion-text>
              <img v-if="logo" :src="logo" alt="Logo" class="app-logo" />
            </ion-text>
          </div>
        </div>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="input-group">
            <div class="input-field">
              <ion-label>{{ t('pin_number') }}</ion-label>
              <div class="form-item-wrapper">
                <ion-input name="email" v-validate="'required|numeric'" type="text" :placeholder="t('enterEmail')" class="custom-input" v-model="loginData.email">
                </ion-input>
              </div>
            </div>

            <div class="input-field">
              <ion-label>{{ t('password') }}</ion-label>
              <div class="form-item-wrapper">
                <ion-input v-validate="'required'" v-model="loginData.password" :placeholder="t('enterPassword')" class="custom-input" name="password"></ion-input>
              </div>
            </div>
          </div>

          <div class="form-options">
            <ion-item lines="none">
              <ion-checkbox slot="start" v-model="loginData.remember">{{ t('rememberMe') }}</ion-checkbox>
            </ion-item>

            <ion-button type="button" fill="clear" size="small" class="forgot-btn">
              {{ t('forgotPassword') }}
            </ion-button>
          </div>
          <ion-button expand="block" type="submit"  class="login-btn">
            <span class="btn-content">
              <span>{{ t('signIn') }}</span>
              <ion-spinner v-if="httpRequest" name="crescent" class="btn-spinner"></ion-spinner>
            </span>
          </ion-button>
          <div class="signup-section">
            <ion-text color="medium">
              <p class="signup-text">{{ t('noAccount') }}</p>
            </ion-text>
            <ion-button fill="clear" router-link="/auth/signup" class="signup-btn">
              <span>{{ t('signUp') }}</span>
            </ion-button>
          </div>
        </form>

      </div>
    </ion-content>
  </ion-page>
</template>

<style scoped>
ion-content {
  font-family: 'Inter', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  //--background: #0f172a;
  //background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
  position: relative;
}

/* ========== MAIN CONTENT STYLES ========== */

.form-container {
  max-width: 90%;
  margin: 0 auto;
  padding-top: 2rem;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

ion-toolbar {
  --background: transparent;
  --color: #e2e8f0;
  --border-color: transparent;
  --min-height: 64px;
}

.language-switch-button .language-text {
  font-weight: 600;
  font-size: 0.85rem;
  margin-right: 6px;
}

.header-section {
  text-align: center;
  margin-bottom: 2.5rem;
}

.logo-section {
  margin-bottom: 1.5rem;
}


@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.brand-name {
  //color: white;
  font-size: 36px;
  font-weight: 800;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
  //text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  //background: linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%);
  //-webkit-background-clip: text;
  //-webkit-text-fill-color: transparent;
  //background-clip: text;
}
.login-form {
  width: 100%;
}
.forgot-btn {
  --padding-start: 0;
  --padding-end: 0;
  --color: #667eea;
  font-size: 14px;
  font-weight: 600;
  text-transform: none;
  transition: all 0.3s ease;
}

.forgot-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.forgot-btn:hover:not(:disabled) {
  --color: #764ba2;
  transform: translateX(2px);
}

.login-btn {
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --border-radius: 16px;
  --padding-top: 18px;
  --padding-bottom: 18px;
  --box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  margin: 0 0 32px 0;
  position: relative;
  overflow: hidden;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-btn:disabled {
  --background: #334155;
  --color: #64748b;
  --box-shadow: none;
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.login-btn:not(:disabled):hover {
  transform: translateY(-2px);
  --box-shadow: 0 12px 30px rgba(102, 126, 234, 0.4);
}

.login-btn:not(:disabled):active {
  transform: translateY(0);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-spinner {
  width: 20px;
  height: 20px;
  color: white;
}

.login-btn:not(:disabled):hover .btn-icon {
  transform: translateX(4px);
}

.signup-section {
  text-align: center;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
}

.signup-text {
  font-size: 14px;
  color: #a0aec0;
  margin: 0 0 12px 0;
  font-weight: 500;
}

.signup-btn {
  --padding-start: 0;
  --padding-end: 0;
  --color: #667eea;
  font-size: 15px;
  font-weight: 700;
  text-transform: none;
  transition: all 0.3s ease;
  margin: 0 0 10px 10px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.signup-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.signup-btn:hover:not(:disabled) {
  --color: #f093fb;
}

ion-toast {
  --border-radius: 12px;
  --background: rgba(30, 41, 59, 0.95);
  --color: #f7fafc;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(102, 126, 234, 0.2);
}

ion-toast::part(message) {
  font-weight: 600;
  font-size: 15px;
}

ion-toast::part(button) {
  color: #667eea;
  font-weight: 700;
}

/* Responsive Design */
@media (max-width: 768px) {
  .form-container {
    max-width: 90%;
  }

  .brand-name {
    font-size: 30px;
  }


}

@media (max-width: 480px) {
  .form-container {
    max-width: 95%;
  }

  .brand-name {
    font-size: 26px;
  }

  .login-btn {
    margin-left: 0;
  }

  .form-item-wrapper {
    min-height: 56px;
    padding: 0 16px;
  }

  .input-icon {
    font-size: 20px;
    margin-right: 10px;
  }

}

/* Accessibility Improvements */
.custom-input:focus-visible,
.login-btn:focus-visible{
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Print Styles */
@media print {
  .full-page-loader,
  .overlay-loader {
    display: none !important;
  }
}
.app-logo {
  height: 89px;
  object-fit: contain;
  padding: 5px;
  border: 1px solid #ddd;
  border-radius: 10px;
  background: #f1f0f0;
}
</style>