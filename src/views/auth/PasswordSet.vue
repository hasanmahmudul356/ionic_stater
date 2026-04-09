<template>
  <ion-page>
    <!-- Main Content -->
    <ion-header class="ion-no-border" >
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="goBack" class="back-button" :disabled="store.loading || submissionLoading">
            <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="page-title">{{ $t('auth.setPassword') }}</ion-title>
        <ion-buttons slot="end">
          <ion-button
              @click="toggleLanguage"
              class="language-button"
              :disabled="store.loading || submissionLoading"
          >
            <span class="language-text">{{ currentLanguage === 'en' ? 'EN' : 'BN' }}</span>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :fullscreen="true">
      <div class="container">
        <!-- Welcome Section -->
        <div class="welcome-section">
          <div class="logo-wrapper">
            <div class="logo-circle">
              <ion-icon :icon="shieldCheckmarkOutline" class="logo-icon"></ion-icon>
            </div>
          </div>

          <h1 class="welcome-title">{{ $t('auth.secureYourAccount') }}</h1>
          <p class="welcome-subtitle">{{ $t('auth.passwordSetupDesc') }}</p>
        </div>

        <!-- Password Setup Form -->
        <div class="form-container">
          <form class="password-form" @submit.prevent="handleSubmit">
            <!-- Password Field -->
            <div class="form-field">
              <div class="field-label">
                <label class="form-label">{{ $t('auth.password') }}</label>
                <span class="required-asterisk">*</span>
              </div>

              <div class="input-wrapper" :class="{
                'has-error': errors.password,
                'item-has-focus': focusedField === 'password',
                'strength-weak': passwordStrength === 1,
                'strength-fair': passwordStrength === 2,
                'strength-good': passwordStrength === 3,
                'strength-strong': passwordStrength === 4
              }">
                <ion-icon :icon="lockClosedOutline" class="input-icon"></ion-icon>
                <ion-input
                    v-model="formData.password"
                    :type="showPassword ? 'text' : 'password'"
                    :placeholder="$t('auth.enterPassword')"
                    @ionFocus="focusedField = 'password'"
                    @ionBlur="focusedField = ''"
                    @ionInput="checkPasswordStrength"
                    class="custom-input"
                    :disabled="store.loading || submissionLoading"
                ></ion-input>
                <ion-button
                    @click="togglePasswordVisibility"
                    fill="clear"
                    class="visibility-toggle"
                    :disabled="store.loading || submissionLoading"
                >
                  <ion-icon :icon="showPassword ? eyeOffOutline : eyeOutline"></ion-icon>
                </ion-button>
              </div>

              <div v-if="errors.password" class="error-message">
                <ion-icon :icon="alertCircleOutline"></ion-icon>
                <span>{{ errors.password }}</span>
              </div>
            </div>

            <!-- Password Strength Indicator -->
            <div v-if="formData.password" class="password-strength-indicator">
              <div class="strength-header">
                <span class="strength-label">{{ $t('auth.passwordStrength') }}:</span>
                <span class="strength-text" :class="strengthTextClass">{{ passwordStrengthText }}</span>
              </div>

              <div class="strength-meter">
                <div class="strength-segments">
                  <div class="segment" :class="getStrengthSegmentClass(1)"></div>
                  <div class="segment" :class="getStrengthSegmentClass(2)"></div>
                  <div class="segment" :class="getStrengthSegmentClass(3)"></div>
                  <div class="segment" :class="getStrengthSegmentClass(4)"></div>
                </div>
              </div>
            </div>

            <!-- Password Requirements -->
            <div v-if="formData.password" class="password-requirements">
              <h4 class="requirements-title">{{ $t('auth.passwordRequirements') }}:</h4>
              <ul class="requirements-list">
                <li :class="{ 'met': hasMinLength }">
                  <ion-icon :icon="hasMinLength ? checkmarkCircle : closeCircle" class="requirement-icon"></ion-icon>
                  {{ $t('auth.minLength') }}
                </li>
                <li :class="{ 'met': hasUppercase }">
                  <ion-icon :icon="hasUppercase ? checkmarkCircle : closeCircle" class="requirement-icon"></ion-icon>
                  {{ $t('auth.uppercaseLetter') }}
                </li>
                <li :class="{ 'met': hasLowercase }">
                  <ion-icon :icon="hasLowercase ? checkmarkCircle : closeCircle" class="requirement-icon"></ion-icon>
                  {{ $t('auth.lowercaseLetter') }}
                </li>
                <li :class="{ 'met': hasNumber }">
                  <ion-icon :icon="hasNumber ? checkmarkCircle : closeCircle" class="requirement-icon"></ion-icon>
                  {{ $t('auth.numberRequired') }}
                </li>
                <li :class="{ 'met': hasSpecialChar }">
                  <ion-icon :icon="hasSpecialChar ? checkmarkCircle : closeCircle" class="requirement-icon"></ion-icon>
                  {{ $t('auth.specialChar') }}
                </li>
              </ul>
            </div>

            <!-- Confirm Password Field -->
            <div class="form-field">
              <div class="field-label">
                <label class="form-label">{{ $t('auth.confirm_password') }}</label>
                <span class="required-asterisk">*</span>
              </div>

              <div class="input-wrapper" :class="{
                'has-error': errors.confirm_password,
                'item-has-focus': focusedField === 'confirm_password'
              }">
                <ion-icon :icon="lockClosedOutline" class="input-icon"></ion-icon>
                <ion-input
                    v-model="formData.confirm_password"
                    :type="showConfirmPassword ? 'text' : 'password'"
                    :placeholder="$t('auth.confirm_passwordPlaceholder')"
                    @ionFocus="focusedField = 'confirm_password'"
                    @ionBlur="focusedField = ''"
                    @ionInput="clearError('confirm_password')"
                    class="custom-input"
                    :disabled="store.loading || submissionLoading"
                ></ion-input>
                <ion-button
                    @click="toggleConfirmPasswordVisibility"
                    fill="clear"
                    class="visibility-toggle"
                    :disabled="store.loading || submissionLoading"
                >
                  <ion-icon :icon="showConfirmPassword ? eyeOffOutline : eyeOutline"></ion-icon>
                </ion-button>
              </div>

              <div v-if="errors.confirm_password" class="error-message">
                <ion-icon :icon="alertCircleOutline"></ion-icon>
                <span>{{ errors.confirm_password }}</span>
              </div>
            </div>

            <!-- Security Tips -->
            <div class="security-tips">
              <div class="tips-header">
                <ion-icon :icon="shieldCheckmarkOutline" class="tips-icon"></ion-icon>
                <h4 class="tips-title">{{ $t('auth.securityTips') }}</h4>
              </div>

              <ul class="tips-list">
                <li>
                  <ion-icon :icon="checkmarkCircleOutline" class="tip-icon"></ion-icon>
                  <span>{{ $t('auth.tipUniquePassword') }}</span>
                </li>
                <li>
                  <ion-icon :icon="checkmarkCircleOutline" class="tip-icon"></ion-icon>
                  <span>{{ $t('auth.tipChangeRegularly') }}</span>
                </li>
                <li>
                  <ion-icon :icon="checkmarkCircleOutline" class="tip-icon"></ion-icon>
                  <span>{{ $t('auth.tipNoPersonalInfo') }}</span>
                </li>
              </ul>
            </div>

            <!-- Action Button -->
            <ion-button
                expand="block"
                type="submit"
                :disabled="store.loading || !isFormValid || submissionLoading"
                class="submit-button"
            >
              <span class="btn-content">
                <span>{{ submissionLoading ? $t('auth.settingPassword') : $t('auth.setPassword') }}</span>
                <ion-spinner v-if="submissionLoading" name="crescent" class="btn-spinner"></ion-spinner>
                <ion-icon v-else :icon="arrowForwardOutline" class="btn-icon"></ion-icon>
              </span>
            </ion-button>

            <!-- Skip Option -->
            <div class="skip-option">
              <ion-button fill="clear" @click="skipSetup" :disabled="store.loading || submissionLoading">
                {{ $t('auth.skipForNow') }}
              </ion-button>
            </div>
          </form>
        </div>
      </div>
    </ion-content>

  </ion-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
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
  IonSpinner,
  IonToast
} from '@ionic/vue';
import {
  arrowBack,
  arrowForwardOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  alertCircleOutline,
  shieldCheckmarkOutline,
  checkmarkCircleOutline,
  checkmarkCircle,
  closeCircle
} from 'ionicons/icons';
import { Preferences } from '@capacitor/preferences';

import {useFunction ,useAlert, appStore} from "@/lib";

const {httpReq} = useFunction()
const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();
const store = appStore()

// State
const fullPageLoading = ref(true);
const loadingProgress = ref(0);
const submissionLoading = ref(false);

const showPassword = ref(false);
const showConfirmPassword = ref(false);
const currentLanguage = ref('bn');
const focusedField = ref('');

// Password strength states
const passwordStrength = ref(0);
const passwordStrengthText = ref('');
const hasMinLength = ref(false);
const hasUppercase = ref(false);
const hasLowercase = ref(false);
const hasNumber = ref(false);
const hasSpecialChar = ref(false);
const {toastAlert } = useAlert()

// Form Data
const formData = reactive({
  password: '',
  confirm_password: ''
});

// Errors
const errors = reactive({
  password: '',
  confirm_password: ''
});

// Watch for language changes
watch(currentLanguage, (newLang) => {
  locale.value = newLang;
  document.documentElement.lang = newLang;
});

// Computed
const isFormValid = computed(() => {
  return formData.password.trim() &&
      formData.confirm_password.trim() &&
      !errors.password &&
      !errors.confirm_password &&
      passwordStrength.value >= 2; // At least fair strength
});

const strengthTextClass = computed(() => {
  if (passwordStrength.value === 0) return '';
  if (passwordStrength.value === 1) return 'weak-text';
  if (passwordStrength.value === 2) return 'fair-text';
  if (passwordStrength.value === 3) return 'good-text';
  return 'strong-text';
});

// Methods
const simulateInitialLoading = () => {
  const progressInterval = setInterval(() => {
    if (loadingProgress.value < 90) {
      loadingProgress.value += 10;
    }
  }, 200);

  setTimeout(() => {
    loadingProgress.value = 100;
    clearInterval(progressInterval);

    setTimeout(() => {
      fullPageLoading.value = false;
    }, 300);
  }, 1500);
};

const goBack = () => {
  if (store.loading || submissionLoading.value) return;
  router.back();
};

const toggleLanguage = async () => {
  if (store.loading || submissionLoading.value) return;

  try {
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

const togglePasswordVisibility = () => {
  if (store.loading || submissionLoading.value) return;
  showPassword.value = !showPassword.value;
};

const toggleConfirmPasswordVisibility = () => {
  if (store.loading || submissionLoading.value) return;
  showConfirmPassword.value = !showConfirmPassword.value;
};

const clearError = (field: string) => {
  errors[field] = '';
};

const validateForm = () => {
  let isValid = true;

  // Reset errors
  errors.password = '';
  errors.confirm_password = '';

  // Validate password
  if (!formData.password.trim()) {
    errors.password = t('auth.requiredField');
    isValid = false;
  } else if (formData.password.length < 8) {
    errors.password = t('auth.passwordTooShort');
    isValid = false;
  } else if (!/[A-Z]/.test(formData.password)) {
    errors.password = t('auth.passwordNoUppercase');
    isValid = false;
  } else if (!/[a-z]/.test(formData.password)) {
    errors.password = t('auth.passwordNoLowercase');
    isValid = false;
  } else if (!/[0-9]/.test(formData.password)) {
    errors.password = t('auth.passwordNoNumber');
    isValid = false;
  } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(formData.password)) {
    errors.password = t('auth.passwordNoSpecialChar');
    isValid = false;
  }

  // Validate confirm password
  if (!formData.confirm_password.trim()) {
    errors.confirm_password = t('auth.requiredField');
    isValid = false;
  } else if (formData.password !== formData.confirm_password) {
    errors.confirm_password = t('auth.passwordsDontMatch');
    isValid = false;
  }

  return isValid;
};

const checkPasswordStrength = () => {
  const password = formData.password;

  // Reset all checks
  hasMinLength.value = password.length >= 8;
  hasUppercase.value = /[A-Z]/.test(password);
  hasLowercase.value = /[a-z]/.test(password);
  hasNumber.value = /[0-9]/.test(password);
  hasSpecialChar.value = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  // Calculate strength
  let strength = 0;
  if (hasMinLength.value) strength++;
  if (hasUppercase.value) strength++;
  if (hasLowercase.value) strength++;
  if (hasNumber.value) strength++;
  if (hasSpecialChar.value) strength++;

  // Normalize to 4 levels (1-4)
  passwordStrength.value = Math.min(4, Math.max(1, Math.ceil(strength / 1.25)));

  // Set strength text
  if (password.length === 0) {
    passwordStrengthText.value = '';
    passwordStrength.value = 0;
  } else if (passwordStrength.value === 1) {
    passwordStrengthText.value = t('auth.weak');
  } else if (passwordStrength.value === 2) {
    passwordStrengthText.value = t('auth.fair');
  } else if (passwordStrength.value === 3) {
    passwordStrengthText.value = t('auth.good');
  } else {
    passwordStrengthText.value = t('auth.strong');
  }

  // Clear error when typing
  if (password.length > 0) {
    errors.password = '';
  }
};

const getStrengthSegmentClass = (segmentNumber: number) => {
  if (passwordStrength.value === 0) return 'empty';

  if (passwordStrength.value === 1) {
    return segmentNumber === 1 ? 'weak' : 'empty';
  } else if (passwordStrength.value === 2) {
    return segmentNumber <= 2 ? 'fair' : 'empty';
  } else if (passwordStrength.value === 3) {
    return segmentNumber <= 3 ? 'good' : 'empty';
  } else {
    return 'strong';
  }
};

const handleSubmit = async () => {
  if (!validateForm()) return;

  submissionLoading.value = true;
  store.loading = true;

  try {
    // API call to set password
    const response = await httpReq({
      url: '/auth/set-password',
      method: 'POST',
      data: {
        password: formData.password,
        confirm_password: formData.confirm_password,
        email: route.query.email?.toString()
      }
    });

    if (parseInt(response.status) === 2000) {
      toastAlert('success', t('auth.passwordSetSuccess'),)

      // Delay for better UX
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);
    } else {
      const errorMessage = currentLanguage.value === 'en'
          ? response?.message?.en || response?.message || t('auth.passwordSetError')
          : response?.message?.bn || response?.message || t('auth.passwordSetError');

      toastAlert('error', errorMessage);
    }
  } catch (error) {
    console.error('Password set error:', error);
    toastAlert('error', t('auth.passwordSetError'));
  } finally {
    store.loading = false;
    submissionLoading.value = false;
  }
};

const skipSetup = async () => {
  if (store.loading || submissionLoading.value) return;

  toastAlert('info',t('auth.skipConfirmation'))

  // Add delay for better UX
  await new Promise(resolve => setTimeout(resolve, 1500));

  router.push('/dashboard');
};

// Lifecycle
onMounted(async () => {
  try {
    // Load language from Capacitor Preferences
    const { value } = await Preferences.get({ key: 'language' });

    if (value && (value === 'bn' || value === 'en')) {
      currentLanguage.value = value;
      locale.value = value;
    } else {
      // Use language from URL if available, otherwise default to Bengali
      if (route.query.lang && (route.query.lang === 'bn' || route.query.lang === 'en')) {
        currentLanguage.value = route.query.lang as string;
        locale.value = route.query.lang as string;
      }

      // Save default language
      await Preferences.set({
        key: 'language',
        value: currentLanguage.value
      });
    }

    document.documentElement.lang = currentLanguage.value;

  } catch (error) {
    console.error('Error loading language:', error);
    currentLanguage.value = 'bn';
    locale.value = 'bn';
    document.documentElement.lang = 'bn';
  }

  // Simulate initial loading
  simulateInitialLoading();
});
</script>


<style scoped>
/* ========== LOADER STYLES ========== */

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
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 3px solid rgba(102, 126, 234, 0.3);
  position: relative;
  z-index: 2;
}

.loader-icon ion-icon {
  font-size: 48px;
  color: #667eea;
}

.loader-ring {
  position: absolute;
  top: -10px;
  left: -10px;
  right: -10px;
  bottom: -10px;
  border: 3px solid transparent;
  border-top-color: #667eea;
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
  border-bottom-color: #764ba2;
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
  background: linear-gradient(90deg, #667eea, #764ba2);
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
  background: #667eea;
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
  background: rgba(30, 41, 59, 0.95);
  border-radius: 20px;
  padding: 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(148, 163, 184, 0.2);
}

.spinner-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.5rem;
}

.spinner-ring {
  width: 80px;
  height: 80px;
  position: relative;
}

.spinner-ring-inner {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border: 4px solid transparent;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.spinner-text {
  color: #e2e8f0;
  font-size: 1.1rem;
  font-weight: 600;
  text-align: center;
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

/* ========== MAIN CONTENT STYLES ========== */

ion-content {
  --background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
  font-family: 'Inter', 'Noto Sans Bengali', -apple-system, sans-serif;
}

/* Bangla font support */
:lang(bn) {
  font-family: 'Noto Sans Bengali', 'Inter', sans-serif;
}

.container {
  min-height: 100%;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Header */
ion-toolbar {
  --background: transparent;
  --color: #e2e8f0;
  --border-color: transparent;
}

.page-title {
  font-weight: 600;
  font-size: 1.2rem;
  text-align: center;
  color: #e2e8f0;
  letter-spacing: 0.3px;
}

.back-button {
  --color: #94a3b8;
  --background: rgba(148, 163, 184, 0.1);
  --border-radius: 12px;
  width: 40px;
  height: 40px;
}

.language-button {
  --color: #94a3b8;
  --background: rgba(148, 163, 184, 0.1);
  --border-radius: 12px;
  font-weight: 500;
  height: 36px;
  --padding-start: 12px;
  --padding-end: 12px;
}

.language-text {
  font-size: 0.875rem;
  font-weight: 600;
  margin-right: 6px;
}

/* Welcome Section */
.welcome-section {
  text-align: center;
  margin-bottom: 2.5rem;
  padding-top: 1rem;
}

.logo-wrapper {
  margin-bottom: 1.5rem;
}

.logo-circle {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 10px 25px rgba(102, 126, 234, 0.3);
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.logo-icon {
  font-size: 36px;
  color: white;
}

.welcome-title {
  color: #e2e8f0;
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 0.75rem;
  background: linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.welcome-subtitle {
  color: #94a3b8;
  font-size: 1rem;
  line-height: 1.5;
  max-width: 400px;
  margin: 0 auto;
}

/* Form Container */
.form-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.password-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

/* Form Fields */
.form-field {
  margin-bottom: 0.5rem;
}

.field-label {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.form-label {
  color: #e2e8f0;
  font-size: 0.95rem;
  font-weight: 600;
}

.required-asterisk {
  color: #f87171;
  font-size: 1.2rem;
}

.input-wrapper {
  display: flex;
  align-items: center;
  border-radius: 16px;
  padding: 0 20px;
  border: 2px solid #334155;
  background: rgba(30, 41, 59, 0.7);
  backdrop-filter: blur(10px);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-height: 60px;
  position: relative;
}

.input-wrapper.has-error {
  border-color: #f87171;
  background: rgba(248, 113, 113, 0.05);
}

.input-wrapper.item-has-focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  background: rgba(30, 41, 59, 0.9);
}

/* Password strength border colors */
.input-wrapper.strength-weak.item-has-focus {
  border-color: #f87171;
  box-shadow: 0 0 0 3px rgba(248, 113, 113, 0.1);
}

.input-wrapper.strength-fair.item-has-focus {
  border-color: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
}

.input-wrapper.strength-good.item-has-focus {
  border-color: #10b981;
  box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.input-wrapper.strength-strong.item-has-focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.input-icon {
  color: #667eea;
  font-size: 22px;
  margin-right: 12px;
  opacity: 0.8;
  transition: all 0.3s ease;
}

.input-wrapper.item-has-focus .input-icon {
  opacity: 1;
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

.custom-input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.visibility-toggle {
  --padding-start: 8px;
  --padding-end: 8px;
  --color: #718096;
  margin: 0;
}

.visibility-toggle:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.visibility-toggle:hover:not(:disabled) {
  --color: #667eea;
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
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Password Strength Indicator */
.password-strength-indicator {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 1rem;
  margin-top: 0.5rem;
  animation: fadeIn 0.5s ease;
}

.strength-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.strength-label {
  color: #94a3b8;
  font-size: 0.9rem;
  font-weight: 500;
}

.strength-text {
  font-size: 0.85rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
}

.weak-text {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.fair-text {
  color: #f59e0b;
  background: rgba(245, 158, 11, 0.1);
}

.good-text {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.strong-text {
  color: #3b82f6;
  background: rgba(59, 130, 246, 0.1);
}

.strength-meter {
  width: 100%;
}

.strength-segments {
  display: flex;
  gap: 4px;
  height: 6px;
}

.segment {
  flex: 1;
  border-radius: 3px;
  background: #475569;
  transition: all 0.3s ease;
}

.segment.empty {
  background: #475569;
}

.segment.weak {
  background: linear-gradient(90deg, #f87171, #ef4444);
}

.segment.fair {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.segment.good {
  background: linear-gradient(90deg, #10b981, #059669);
}

.segment.strong {
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
}

/* Password Requirements */
.password-requirements {
  background: rgba(30, 41, 59, 0.5);
  border-radius: 12px;
  padding: 1.25rem;
  animation: fadeIn 0.5s ease;
}

.requirements-title {
  color: #e2e8f0;
  font-size: 0.95rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.requirements-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.requirements-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #94a3b8;
  font-size: 0.85rem;
  transition: color 0.3s ease;
}

.requirements-list li.met {
  color: #10b981;
}

.requirement-icon {
  font-size: 16px;
  flex-shrink: 0;
}

.requirements-list li.met .requirement-icon {
  color: #10b981;
}

.requirements-list li:not(.met) .requirement-icon {
  color: #f87171;
}

/* Security Tips */
.security-tips {
  background: linear-gradient(135deg, rgba(30, 41, 59, 0.7), rgba(15, 23, 42, 0.7));
  border: 1px solid #334155;
  border-radius: 16px;
  padding: 1.5rem;
  animation: fadeIn 0.5s ease;
}

.tips-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 1.25rem;
}

.tips-icon {
  font-size: 24px;
  color: #60a5fa;
}

.tips-title {
  color: #e2e8f0;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
}

.tips-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.tips-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.4;
}

.tip-icon {
  color: #60a5fa;
  font-size: 18px;
  flex-shrink: 0;
  margin-top: 2px;
}

/* Submit Button */
.submit-button {
  --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  --border-radius: 16px;
  --padding-top: 18px;
  --padding-bottom: 18px;
  --box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
  margin-top: 1rem;
  position: relative;
  overflow: hidden;
  font-weight: 600;
  font-size: 16px;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.submit-button:disabled {
  --background: #334155;
  --color: #64748b;
  --box-shadow: none;
  opacity: 0.7;
  cursor: not-allowed;
  transform: none !important;
}

.submit-button:not(:disabled):hover {
  transform: translateY(-2px);
  --box-shadow: 0 12px 30px rgba(102, 126, 234, 0.4);
}

.submit-button:not(:disabled):active {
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

.submit-button:not(:disabled):hover .btn-icon {
  transform: translateX(4px);
}

/* Skip Option */
.skip-option {
  text-align: center;
  margin-top: 1rem;
}

.skip-option ion-button {
  --color: #94a3b8;
  font-size: 14px;
  font-weight: 500;
  text-transform: none;
}

.skip-option ion-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.skip-option ion-button:hover:not(:disabled) {
  --color: #667eea;
}


/* Responsive Design */
@media (max-width: 768px) {
  .welcome-title {
    font-size: 1.5rem;
  }

  .logo-circle {
    width: 70px;
    height: 70px;
  }

  .logo-icon {
    font-size: 32px;
  }

  .welcome-subtitle {
    font-size: 0.9rem;
  }

  .input-wrapper {
    min-height: 56px;
    padding: 0 16px;
  }

  .input-icon {
    font-size: 20px;
  }

  /* Loader Responsive */
  .full-page-loader .loader-content {
    padding: 1.5rem;
  }

  .loader-icon-wrapper {
    width: 100px;
    height: 100px;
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

@media (max-width: 480px) {
  .welcome-title {
    font-size: 1.3rem;
  }

  .logo-circle {
    width: 60px;
    height: 60px;
  }

  .logo-icon {
    font-size: 28px;
  }

  .form-label {
    font-size: 0.9rem;
  }

  .custom-input {
    font-size: 15px;
  }

  .password-requirements,
  .security-tips,
  .password-strength-indicator {
    padding: 1rem;
  }

  .loader-title {
    font-size: 1.25rem;
  }

  .loader-subtitle {
    font-size: 0.9rem;
  }
}

/* Accessibility Improvements */
.custom-input:focus-visible,
.submit-button:focus-visible,
.language-button:focus-visible,
.visibility-toggle:focus-visible {
  outline: 2px solid #667eea;
  outline-offset: 2px;
}

/* Dark Mode Enhancements */
@media (prefers-color-scheme: dark) {
  .full-page-loader {
    background: linear-gradient(135deg, #0a0e1a 0%, #141a29 100%);
  }

  .overlay-content {
    background: rgba(20, 26, 41, 0.98);
  }
}

/* Print Styles */
@media print {
  .full-page-loader,
  .overlay-loader {
    display: none !important;
  }
}
</style>
