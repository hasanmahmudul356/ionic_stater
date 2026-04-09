<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="router.back()" class="back-button">
            <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="page-title">{{ $t('auth.signUp') }}</ion-title>

        <!-- Language button in header right side -->
        <ion-buttons slot="end">
          <ion-button @click="toggleLanguage" class="lang-button" :disabled="googleLoading || facebookLoading">
            <ion-label slot="start" class="lang-icon">{{currentLanguage === 'en' ? 'EN' : 'BN'}}</ion-label>
            <span class="lang-text">{{ currentLanguage === 'en' ? 'English' : 'বাংলা' }}</span>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :fullscreen="true">

      <div class="form-container">

        <div class="header-section">
          <div class="logo-section">
            <ion-text>
              <h1 class="brand-name">HisabPOS</h1>
            </ion-text>
            <p class="tagline">{{ $t('auth.tagline') }}</p>
          </div>
        </div>

        <div class="social-buttons">
          <ion-button
              class="social-button google"
              expand="block"
              shape="round"
              @click="googleLogin"
              :disabled="store.loading || googleLoading"
          >
            <ion-icon :icon="logoGoogle" slot="start"></ion-icon>
            {{ $t('auth.continueWithGoogle') }}
            <ion-spinner v-if="googleLoading" name="crescent" class="social-spinner"></ion-spinner>
          </ion-button>
          <ion-button
              class="social-button facebook"
              expand="block"
              shape="round"
              @click="signUpWithFacebook"
              :disabled="store.loading || facebookLoading"
          >
            <ion-icon :icon="logoFacebook" slot="start"></ion-icon>
            {{ $t('auth.continueWithFacebook') }}
            <ion-spinner v-if="facebookLoading" name="crescent" class="social-spinner"></ion-spinner>
          </ion-button>
        </div>

        <div class="divider">
          <span class="divider-line"></span>
          <span class="divider-text">{{ $t('auth.orContinueWith') }}</span>
          <span class="divider-line"></span>
        </div>

        <form class="register-form" @submit.prevent="handleContinue">
          <div class="input-group">
            <div class="input-field">
              <div class="form-item-wrapper"
                   :class="{ 'ion-invalid': errors.email, 'item-has-focus': focusedField === 'email', 'item-filled': formData.email }">
                <ion-icon :icon="mailOutline" class="input-icon"></ion-icon>
                <ion-input
                    v-model="formData.email"
                    type="email"
                    :placeholder="$t('auth.enterEmailOrPhone')"
                    @ionFocus="focusedField = 'email'"
                    @ionBlur="focusedField = ''; validateEmail()"
                    @ionInput="clearError('email'); validateEmailInput()"
                    class="custom-input"
                    inputmode="email"
                    :disabled="store.loading || googleLoading || facebookLoading"
                ></ion-input>
                <ion-spinner v-if="emailChecking" name="crescent" class="email-spinner"></ion-spinner>
              </div>
              <div v-if="errors.email" class="error-message">
                <ion-icon :icon="alertCircleOutline"></ion-icon>
                <span>{{ errors.email }}</span>
              </div>
            </div>
          </div>

          <div class="terms-section">
            <ion-checkbox
                v-model="acceptedTerms"
                class="terms-checkbox"
                :disabled="store.loading || googleLoading || facebookLoading"
            ></ion-checkbox>
            <ion-text color="medium" >
              <p class="terms-text">
                {{ $t('auth.iAgreeTo') }}
                <a href="#" class="terms-link">{{ $t('auth.termsOfService') }}</a>
                {{ $t('auth.and') }}
                <a href="#" class="terms-link">{{ $t('auth.privacyPolicy') }}</a>
              </p>
            </ion-text>
          </div>

          <ion-button
              expand="block"
              type="submit"
              :disabled="!isFormValid || !acceptedTerms || store.loading || googleLoading || facebookLoading"
              class="continue-btn"
              :strong="true"
          >
            <span class="btn-content">
              <span>{{ store.loading ? $t('auth.sending') : $t('auth.continue') }}</span>
              <ion-spinner v-if="store.loading" name="crescent" class="btn-spinner"></ion-spinner>
              <ion-icon v-else :icon="arrowForwardOutline" class="btn-icon"></ion-icon>
            </span>
          </ion-button>

          <div class="login-section">
            <ion-text color="medium">
              <p class="login-text">{{ $t('auth.alreadyHaveAccount') }}</p>
            </ion-text>
            <ion-button
                fill="clear"
                router-link="/auth/login"
                class="login-btn"
                :disabled="store.loading || googleLoading || facebookLoading"
            >
              <span>{{ $t('auth.signIn') }}</span>
            </ion-button>
          </div>
        </form>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonInput,
  IonIcon,
  IonText,
  IonCheckbox,
  IonSpinner,
  IonLabel
} from '@ionic/vue';
import {
  arrowBack,
  arrowForwardOutline,
  logoGoogle,
  logoFacebook,
  mailOutline,
  alertCircleOutline
} from 'ionicons/icons';
import { useFunction,appStore,useFirebase } from "@/lib";

const router = useRouter();
const { t, locale } = useI18n();

const {httpReq} = useFunction()
const {googleLogin} = useFirebase()

const store = appStore()
const formData = reactive({
  email: '',
  purpose: 'registration'
});

const currentLanguage = ref('bn');
const focusedField = ref('');
const acceptedTerms = ref(false);
const googleLoading = ref(false);
const facebookLoading = ref(false);
const emailChecking = ref(false);
const emailCheckTimeout = ref<NodeJS.Timeout | null>(null);

const errors = reactive({
  email: ''
});

// Initialize language from Capacitor Preferences
onMounted(async () => {
  try {
    // Load language from Capacitor Preferences
    const { Preferences } = await import('@capacitor/preferences');
    const { value } = await Preferences.get({ key: 'language' });

    if (value && (value === 'bn' || value === 'en')) {
      currentLanguage.value = value;
      locale.value = value;
    } else {
      // Default to Bengali
      currentLanguage.value = 'bn';
      locale.value = 'bn';
      await Preferences.set({
        key: 'language',
        value: 'bn'
      });
    }

    document.documentElement.lang = currentLanguage.value;


  } catch (error) {
    console.error('Error loading language:', error);
    currentLanguage.value = 'bn';
    locale.value = 'bn';
    document.documentElement.lang = 'bn';
  }
});

// Watch for language changes
watch(currentLanguage, (newLang) => {
  locale.value = newLang;
  document.documentElement.lang = newLang;
});

const toggleLanguage = async () => {
  if (store.loading || googleLoading.value || facebookLoading.value) return;

  try {
    const { Preferences } = await import('@capacitor/preferences');
    const newLang = currentLanguage.value === 'en' ? 'bn' : 'en';

    currentLanguage.value = newLang;

    // Save to Capacitor Preferences
    await Preferences.set({
      key: 'language',
      value: newLang
    });

  } catch (error) {
    console.error('Error saving language preference:', error);
    // Fallback to toggle without saving
    currentLanguage.value = currentLanguage.value === 'en' ? 'bn' : 'en';
  }
};

const clearError = (field: string) => {
  errors[field] = '';
};

// Check if input is valid email
const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate email on blur
const validateEmail = () => {
  const value = formData.email.trim();

  if (value === '') {
    errors.email = t('auth.enterValidEmail');
    return false;
  }

  if (!isValidEmail(value)) {
    errors.email = t('auth.enterValidEmail');
    return false;
  }

  errors.email = '';
  return true;
};

// Debounced email validation for real-time checking
const validateEmailInput = () => {
  if (emailCheckTimeout.value) {
    clearTimeout(emailCheckTimeout.value);
  }

  const value = formData.email.trim();

  if (value === '' || !isValidEmail(value)) {
    emailChecking.value = false;
    return;
  }

  emailChecking.value = true;

  emailCheckTimeout.value = setTimeout(async () => {
    try {
      // Here you can add API call to check if email exists
      // For now, just validate format
      if (isValidEmail(value)) {
        errors.email = '';
      }
    } catch (error) {
      console.error('Email check error:', error);
    } finally {
      emailChecking.value = false;
    }
  }, 800);
};

const isFormValid = computed(() => {
  const value = formData.email.trim();
  return value !== '' && isValidEmail(value);
});

const validateForm = () => {
  const value = formData.email.trim();

  if (value === '') {
    errors.email = t('auth.enterValidEmail');
    return false;
  }

  if (!isValidEmail(value)) {
    errors.email = t('auth.enterValidEmail');
    return false;
  }

  if (!acceptedTerms.value) {
    errors.email = t('auth.acceptTerms');
    return false;
  }

  return true;
};

const signUpWithGoogle = async () => {
  if (store.loading || googleLoading.value) return;

  googleLoading.value = true;

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log('Google sign up successful');
    // Add your Google sign up logic here

  } catch (error) {
    console.error('Google sign up error:', error);
    errors.email = t('auth.somethingWentWrong');
  } finally {
    googleLoading.value = false;
  }
};

const signUpWithFacebook = async () => {
  if (store.loading || facebookLoading.value) return;

  facebookLoading.value = true;

  try {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    console.log('Facebook sign up successful');
    // Add your Facebook sign up logic here

  } catch (error) {
    console.error('Facebook sign up error:', error);
    errors.email = t('auth.somethingWentWrong');
  } finally {
    facebookLoading.value = false;
  }
};

const handleContinue = async () => {
  if (!validateForm()) return;

  const value = formData.email.trim();
  store.loading = true;
  errors.email = '';

  try {
    // Send OTP to email
    const response = await httpReq({
      url: '/auth/sent_otp',
      method: 'POST',
      data: {
        email: value,
        purpose: 'registration'
      }
    });

    if (parseInt(response.status) === 2000) {
      // Add small delay for better UX
      await new Promise(resolve => setTimeout(resolve, 800));

      router.push({
        name: 'verifyOtp',
        query: {
          email: value,
          lang: currentLanguage.value,
          purpose: 'registration'
        }
      });
    } else {
      errors.email = response.message || t('auth.somethingWentWrong');
    }
  } catch (error) {
    console.error('Error sending OTP:', error);
    errors.email = t('auth.networkError');
  } finally {
    store.loading = false;
  }
};
</script>



<style scoped>
ion-content {
  font-family: 'Inter', 'Noto Sans Bengali', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --background: #0f172a;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
  position: relative;
}

/* Bangla font support */
:lang(bn) {
  font-family: 'Noto Sans Bengali', 'Inter', sans-serif;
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

.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.logo-section {
  margin-bottom: 2rem;
}

.logo-wrapper {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
  animation: float 3s ease-in-out infinite;
}
.page-title {
  font-weight: 600;
  font-size: 1.25rem;
  text-align: center;
  color: #e2e8f0;
  letter-spacing: 0.5px;
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: fit-content;
}

.app-logo {
  font-size: 40px;
  color: white;
}

.brand-name {
  color: white;
  font-size: 36px;
  font-weight: 800;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  background: linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.tagline {
  color: #94a3b8;
  font-size: 14px;
  margin: 0;
  font-weight: 400;
  letter-spacing: 0.3px;
}

.back-button {
  --color: #94a3b8;
  --border-radius: 12px;
  margin-left: 8px;
  width: 44px;
  height: 44px;
  --padding-start: 0;
  --padding-end: 0;
}

.back-button:hover {
  --color: #e2e8f0;
}

/* Language button in header */
.lang-button {
  --color: #94a3b8;
  --border-radius: 12px;
  --padding-start: 12px;
  --padding-end: 12px;
  --padding-top: 8px;
  --padding-bottom: 8px;
  height: 40px;
  margin-right: 8px;
  font-weight: 500;
  text-transform: none;
  font-size: 0.875rem;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.lang-button:hover {
  --color: #e2e8f0;
  transform: translateY(-1px);
}

.lang-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.lang-button:active {
  transform: translateY(0);
}

.lang-icon {
  font-size: 18px;
  margin-right: 6px;
  opacity: 0.8;
}

.lang-button:hover .lang-icon {
  opacity: 1;
}

.lang-text {
  font-size: 0.875rem;
  font-weight: 600;
  letter-spacing: 0.3px;
}

/* Responsive adjustments for language button */
@media (max-width: 640px) {
  .lang-button .lang-text {
    display: none;
  }

  .lang-button {
    --padding-start: 8px;
    --padding-end: 8px;
    width: 44px;
  }

  .lang-icon {
    margin-right: 0;
    font-size: 20px;
  }
}

@media (max-width: 480px) {
  .lang-button {
    margin-right: 4px;
  }
}


@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}


.social-buttons {
  margin-bottom: 2rem;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.social-button {
  --border-radius: 12px;
  --padding-top: 1rem;
  --padding-bottom: 1rem;
  height: 50px;
  font-weight: 500;
  text-transform: none;
  --box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.social-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.social-button.google {
  --background: #1e293b;
  --color: #e2e8f0;
}

.social-button.google:hover:not(:disabled) {
  --background: #334155;
  transform: translateY(-1px);
  --box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.social-button.facebook {
  --background: #1e293b;
  --color: #e2e8f0;
}

.social-button.facebook:hover:not(:disabled) {
  --background: #334155;
  transform: translateY(-1px);
  --box-shadow: 0 6px 16px rgba(0, 0, 0, 0.3);
}

.social-button ion-icon {
  font-size: 1.2rem;
  margin-right: 0.5rem;
}

.social-spinner {
  position: absolute;
  right: 16px;
  width: 20px;
  height: 20px;
  color: #94a3b8;
}

.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 2rem 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, #475569, transparent);
}

.divider-text {
  color: #94a3b8;
  font-size: 0.9rem;
  padding: 0 1rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.register-form {
  width: 100%;
}

.input-group {
  margin-bottom: 1.5rem;
}

.input-field {
  margin-bottom: 1.5rem;
}

.form-item-wrapper {
  display: flex;
  align-items: center;
  border-radius: 16px;
  padding: 0 20px;
  border: 1.5px solid #334155;
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-height: 60px;
  position: relative;
}

.form-item-wrapper.ion-invalid {
  border-color: #f87171;
  background: rgba(248, 113, 113, 0.05);
}

.form-item-wrapper.item-has-focus {
  border-color: #8b5cf6;
  background: rgba(30, 41, 59, 0.9);
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
}

.form-item-wrapper.item-filled {
  border-color: #6366f1;
}

.input-icon {
  color: #94a3b8;
  font-size: 22px;
  margin-right: 12px;
  opacity: 0.8;
  transition: all 0.3s ease;
}

.form-item-wrapper.item-has-focus .input-icon {
  color: #8b5cf6;
  opacity: 1;
}

.form-item-wrapper.item-filled .input-icon {
  color: #6366f1;
}

.custom-input {
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --color: #e2e8f0;
  --placeholder-color: #64748b;
  font-size: 16px;
  font-weight: 500;
  flex: 1;
  letter-spacing: 0.3px;
}

.custom-input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.email-spinner {
  position: absolute;
  right: 16px;
  width: 20px;
  height: 20px;
  color: #8b5cf6;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #f87171;
  font-size: 13px;
  font-weight: 500;
  margin: 8px 0 0 20px;
  animation: slideDown 0.3s ease;
}

.error-message ion-icon {
  font-size: 16px;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.terms-section {
  display: flex;
  gap: 12px;
  margin-bottom: 2rem;
  padding: 0 8px;
}

.terms-checkbox {
  --size: 20px;
  --checkbox-background-checked: #8b5cf6;
  --border-color-checked: #8b5cf6;
  --border-color: #475569;
  margin-top: 2px;
}

.terms-checkbox:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.terms-text {
  color: #94a3b8;
  font-size: 14px;
  line-height: 1.5;
  margin: 3px 0 0 0;
  flex: 1;
}

.terms-link {
  color: #8b5cf6;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s ease;
}

.terms-link:hover {
  color: #a78bfa;
  text-decoration: underline;
}

.continue-btn {
  --background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
  --color: white;
  --border-radius: 16px;
  --padding-top: 18px;
  --padding-bottom: 18px;
  --box-shadow: 0 8px 25px rgba(99, 102, 241, 0.3);
  margin: 0 0 32px 0;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.continue-btn:disabled {
  --background: #334155;
  --color: #64748b;
  --box-shadow: none;
  transform: none !important;
  opacity: 0.7;
  cursor: not-allowed;
}

.continue-btn:not(:disabled):hover {
  transform: translateY(-2px);
  --box-shadow: 0 12px 30px rgba(99, 102, 241, 0.4);
}

.continue-btn:not(:disabled):active {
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

.btn-icon {
  font-size: 20px;
  transition: transform 0.3s ease;
}

.continue-btn:not(:disabled):hover .btn-icon {
  transform: translateX(4px);
}

.login-section {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 1.5rem;
  gap: 8px;
}

.login-text {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
}

.login-btn {
  --padding-start: 0;
  --padding-end: 0;
  --color: #8b5cf6;
  font-size: 14px;
  font-weight: 600;
  text-transform: none;
  --background-hover: transparent;
  display: flex;
  align-items: center;
  gap: 4px;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-btn:hover:not(:disabled) {
  --color: #a78bfa;
}

.login-btn ion-icon {
  font-size: 18px;
  margin-left: 4px;
}

/* Responsive Design */
@media (max-width: 768px) {
  .form-container {
    max-width: 95%;
    padding-top: 1rem;
  }

  .brand-name {
    font-size: 32px;
  }

  .logo-wrapper {
    width: 70px;
    height: 70px;
  }

  .app-logo {
    font-size: 35px;
  }

  .page-title {
    font-size: 1.1rem;
  }


  .loader-icon ion-icon {
    font-size: 40px;
  }

  .overlay-content {
    padding: 2rem;
    margin: 1rem;
  }

  .spinner-ring {
    width: 60px;
    height: 60px;
  }
}

@media (max-width: 640px) {
  .social-buttons {
    gap: 10px;
  }

}

@media (max-width: 480px) {
  .brand-name {
    font-size: 28px;
  }

  .logo-wrapper {
    width: 60px;
    height: 60px;
  }

  .app-logo {
    font-size: 30px;
  }

  .login-section {
    display: flex;
    gap: 5px;
    text-align: center;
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

  .page-title {
    font-size: 1rem;
    max-width: 120px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .loader-title {
    font-size: 1.25rem;
  }

  .loader-subtitle {
    font-size: 0.9rem;
  }
}

/* Dark Mode Enhancements */
@media (prefers-color-scheme: dark) {

  .overlay-content {
    background: rgba(20, 26, 41, 0.98);
  }
}

/* Accessibility Improvements */
.custom-input:focus-visible,
.continue-btn:focus-visible,
.social-button:focus-visible,
.lang-button:focus-visible {
  outline: 2px solid #8b5cf6;
  outline-offset: 2px;
}


</style>
