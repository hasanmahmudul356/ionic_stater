<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="router.back()" class="back-button">
            <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="page-title">{{ t('signUp') }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="toggleLanguage" class="language-switch-button">
            <span class="language-text">{{ currentLanguage.toUpperCase() }}</span>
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
          </div>
        </div>

        <div class="social-buttons">
          <ion-button class="social-button google" expand="block" shape="round" @click="signUpWithGoogle">
            <ion-icon :icon="logoGoogle" slot="start"></ion-icon>
            {{ t('continueWithGoogle') }}
          </ion-button>
        </div>

        <div class="divider">
          <span class="divider-line"></span>
          <span class="divider-text">{{ t('orSignUpWith') }}</span>
          <span class="divider-line"></span>
        </div>

        <form class="register-form" @submit.prevent="handleContinue">
          <div class="input-group">
            <div class="input-field">
              <ion-label>{{ t('emailOrPhone') }}</ion-label>
              <div class="form-item-wrapper"
                   :class="{ 'ion-invalid': errors.email, 'item-has-focus': focusedField === 'email' }">
                <ion-icon :icon="mailOutline" class="input-icon"></ion-icon>
                <ion-input v-model="formData.email" type="text" :placeholder="t('enterEmailOrPhone')"
                           @ionFocus="focusedField = 'email'" @ionBlur="focusedField = ''" @ionInput="clearError('email')"
                           class="custom-input"></ion-input>
              </div>
              <div v-if="errors.email" class="error-message">
                <ion-icon :icon="alertCircleOutline"></ion-icon>
                <span>{{ errors.email }}</span>
              </div>
            </div>
          </div>

          <ion-button expand="block" type="submit" :disabled="loading || !isFormValid" class="register-btn">
            <ion-spinner name="crescent" v-if="loading"></ion-spinner>
            <span v-else class="btn-content">
              <span>{{ t('continue') }}</span>
              <ion-icon :icon="arrowForwardOutline" class="btn-icon"></ion-icon>
            </span>
          </ion-button>

          <div class="login-section">
            <ion-text color="medium">
              <p class="login-text">{{ t('alreadyHaveAccount') }}</p>
            </ion-text>
            <ion-button fill="clear" router-link="/auth/login" class="login-btn">
              <span>{{ t('signIn') }}</span>
            </ion-button>
          </div>
        </form>

        <ion-footer class="footer-section">
          <!--          <ion-toolbar class="transparent-toolbar">-->
          <!--            <div class="ion-text-center">-->
          <!--              <p class="copyright">© 2024 HisabPOS. All rights reserved.</p>-->
          <!--            </div>-->
          <!--          </ion-toolbar>-->
        </ion-footer>
      </div>
    </ion-content>

    <ion-toast :is-open="showToast" :message="toastMessage" :duration="2000" :color="toastColor" position="bottom"
               :buttons="toastButtons" @didDismiss="showToast = false"></ion-toast>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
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
  IonSpinner,
  IonToast,
  IonFooter,
  IonText
} from '@ionic/vue';
import {
  arrowBack,
  arrowForwardOutline,
  logoGoogle,
  mailOutline,
  alertCircleOutline,
  closeOutline
} from 'ionicons/icons';
const router = useRouter();

const formData = reactive({
  email: ''
});

const loading = ref(false);
const showToast = ref(false);
const toastMessage = ref('');
const toastColor = ref('success');
const currentLanguage = ref('en');
const focusedField = ref('');

const errors = reactive({
  email: ''
});

const toastButtons = [
  {
    text: 'Close',
    role: 'cancel',
    icon: closeOutline
  }
];

// Translation dictionary
const translations = {
  en: {
    signUp: 'Sign Up',
    continueWithGoogle: 'Continue with Google',
    orSignUpWith: 'or sign up with',
    emailOrPhone: 'Email or Phone Number',
    enterEmailOrPhone: 'Enter email or phone number',
    continue: 'Continue',
    alreadyHaveAccount: 'Already have an account?',
    signIn: 'Sign In'
  },
  bn: {
    signUp: 'সাইন আপ',
    continueWithGoogle: 'Google দিয়ে চালিয়ে যান',
    orSignUpWith: 'অথবা এখানে সাইন আপ করুন',
    emailOrPhone: 'ইমেইল বা ফোন নাম্বার',
    enterEmailOrPhone: 'ইমেইল বা ফোন নাম্বার দিন',
    continue: 'চালিয়ে যান',
    alreadyHaveAccount: 'ইতিমধ্যে একটি অ্যাকাউন্ট আছে?',
    signIn: 'সাইন ইন'
  }
};

// Translation function
const t = (key: string) => {
  return translations[currentLanguage.value][key] || key;
};

const clearError = (field: string) => {
  errors[field] = '';
};

const isValidEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const isValidPhone = (phone: string) => {
  const phoneRegex = /^[\+]?[0-9\s\-\(\)]+$/;
  const cleanedPhone = phone.replace(/\s/g, '');
  return phoneRegex.test(cleanedPhone) && cleanedPhone.length >= 10;
};

const validateForm = () => {
  let isValid = true;
  errors.email = '';

  const value = formData.email.trim();

  if (!value) {
    errors.email = 'Please enter your email or phone number';
    isValid = false;
  } else if (!isValidEmail(value) && !isValidPhone(value)) {
    errors.email = 'Please enter a valid email or phone number';
    isValid = false;
  }

  return isValid;
};

const isFormValid = computed(() => {
  const value = formData.email.trim();
  return value !== '' && (isValidEmail(value) || isValidPhone(value));
});

const toggleLanguage = () => {
  currentLanguage.value = currentLanguage.value === 'en' ? 'bn' : 'en';
};

const signUpWithGoogle = () => {
  showToastNotification('Google registration coming soon!', 'warning');
};

const showToastNotification = (message: string, color: string) => {
  toastMessage.value = message;
  toastColor.value = color;
  showToast.value = true;
};

const handleContinue = async () => {
  if (!validateForm()) return;

  loading.value = true;

  try {
    const value = formData.email.trim();

    if (isValidEmail(value)) {
      // Navigate to OTP verification page for email
      await router.push({
        name: 'verifyOtp',
        params: { email: value }
      });
    } else if (isValidPhone(value)) {
      // Navigate to phone verification page
      await router.push({
        path: '/auth/verify-phone',
        query: { phone: value }
      });
    }
  } catch (error) {
    console.error('Navigation error:', error);
    showToastNotification('An error occurred. Please try again.', 'danger');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  console.log('Signup page mounted');
});
</script>

<style scoped>
ion-content {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.form-container {
  max-width: 80%;
  margin: 0 auto;
  padding-top: 1rem;
}

ion-toolbar {
  --background: transparent;
  --color: white;
}

.page-title {
  font-weight: 600;
  font-size: 1.25rem;
  text-align: center;
  color: white;
}

.back-button {
  --color: white;
  --background: transparent;
  margin-left: 8px;
}

.language-switch-button {
  --background: rgba(33, 150, 243, 0.1);
  --background-hover: rgba(33, 150, 243, 0.2);
  --border-radius: 20px;
  --padding-start: 12px;
  --padding-end: 12px;
  --color: #2196f3;
  height: 36px;
  margin-right: 8px;
}

.language-switch-button .language-text {
  font-weight: 600;
  font-size: 0.85rem;
}

.header-section {
  text-align: center;
  margin-bottom: 2.5rem;
}

.logo-section {
  margin-bottom: 1.5rem;
}

.brand-name {
  color: white;
  font-size: 36px;
  font-weight: 800;
  background: linear-gradient(135deg, #667eea, #f093fb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0 0 8px 0;
  letter-spacing: -0.5px;
  filter: drop-shadow(0 0 20px rgba(102, 126, 234, 0.3));
}

.social-buttons {
  margin-bottom: 2rem;
}

.social-button.google {
  --color: white;
  --border-radius: 12px;
  --padding-top: 1rem;
  --padding-bottom: 1rem;
  height: 50px;
  font-weight: 500;
  text-transform: none;
  backdrop-filter: blur(10px);
}

.social-button ion-icon {
  font-size: 1.2rem;
  margin-right: 0.5rem;
}

.divider {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 1rem 0;
}

.divider-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
}

.divider-text {
  color: #9e9e9e;
  font-size: 0.9rem;
  padding: 0 1rem;
  font-weight: 500;
}

.register-form {
  width: 100%;
}

.input-group {
  margin-bottom: 2.5rem;
}

.input-field {
  margin-bottom: 1.5rem;
}

.input-field ion-label {
  color: #9e9e9e;
  font-size: 0.95rem;
  font-weight: 500;
  margin-bottom: 8px;
  display: block;
}

.form-item-wrapper {
  display: flex;
  align-items: center;
  border-radius: 16px;
  padding: 0 20px;
  border: 2px solid rgba(102, 126, 234, 0.2);
  background: rgba(45, 45, 45, 0.5);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-height: 60px;
  position: relative;
}

.form-item-wrapper.ion-invalid {
  border-color: #ef4444;
  background: rgba(50, 20, 20, 0.5);
}

.form-item-wrapper.item-has-focus {
  border-color: #667eea;
  box-shadow: 0 0 20px rgba(102, 126, 234, 0.3);
}

.input-icon {
  color: #667eea;
  font-size: 22px;
  margin-right: 12px;
  transition: transform 0.3s ease;
}

.form-item-wrapper.item-has-focus .input-icon {
  transform: scale(1.1);
}

.custom-input {
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --color: #f7fafc;
  --placeholder-color: #718096;
  --placeholder-opacity: 0.8;
  font-size: 16px;
  font-weight: 500;
  flex: 1;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #ef4444;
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

.register-btn {
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --background-hover: linear-gradient(135deg, #5a6fd8 0%, #6b4190 100%);
  --background-activated: linear-gradient(135deg, #4a5cc7 0%, #5c367e 100%);
  --border-radius: 16px;
  --padding-top: 18px;
  --padding-bottom: 18px;
  --box-shadow: 0 10px 30px rgba(102, 126, 234, 0.5), 0 0 40px rgba(102, 126, 234, 0.2);
  margin: 0 0 32px 0;
  position: relative;
  overflow: hidden;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.register-btn:disabled {
  --background: rgba(30, 136, 229, 0.5);
  opacity: 0.7;
}

.register-btn:hover {
  transform: translateY(-3px);
  --box-shadow: 0 15px 40px rgba(102, 126, 234, 0.6), 0 0 50px rgba(102, 126, 234, 0.3);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-icon {
  font-size: 20px;
  transition: transform 0.3s ease;
}

.register-btn:hover .btn-icon {
  transform: translateX(4px);
}

.login-section {
  text-align: center;
  justify-content: center;
  align-items: center;
  display: flex;
}

.login-text {
  font-size: 12px;
  color: #a0aec0;
  font-weight: 500;
}

.login-btn {
  --padding-start: 0;
  --padding-end: 0;
  --color: #667eea;
  font-size: 15px;
  font-weight: 700;
  text-transform: none;
  transition: all 0.3s ease;
  margin-left: 10px;
}

.login-btn:hover {
  --color: #f093fb;
}

.footer-section {
  background: transparent;
  margin-top: 2rem;
}

ion-toast {
  --border-radius: 16px;
  --box-shadow: 0 12px 40px rgba(0, 0, 0, 0.5);
  --background: rgba(30, 30, 45, 0.95);
  --color: #f7fafc;
  backdrop-filter: blur(30px);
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

  .login-section {
    display: flex;
    gap: 3px;
  }

  .login-btn {
    margin-left: 0;
  }
}

/* RTL support for Bengali */
:root[dir="rtl"] .header-section,
:root[dir="rtl"] .divider-text,
:root[dir="rtl"] .login-section {
  text-align: right;
}

:root[dir="rtl"] .language-switch-button .language-text {
  margin-right: 0;
  margin-left: 6px;
}

:root[dir="rtl"] .input-icon {
  margin-right: 0;
  margin-left: 12px;
}
</style>