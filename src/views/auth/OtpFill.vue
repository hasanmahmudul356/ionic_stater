<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-button @click="goBack" class="back-button">
            <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="page-title">{{ $t('auth.verifyOTP') }}</ion-title>
        <ion-buttons slot="end">
          <ion-button
              @click="toggleLanguage"
              class="lang-button"
              :disabled="verifying || resending"
          >
            <ion-icon :icon="languageOutline" slot="icon-only"></ion-icon>
            <span class="lang-text">{{ currentLanguage === 'en' ? 'EN' : 'বাংলা' }}</span>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :fullscreen="true">
      <div class="container">
        <!-- Overlay Loader (for OTP verification) -->
        <div v-if="verifying" class="overlay-loader">
          <div class="overlay-content">
            <div class="spinner-container">
              <div class="spinner-ring">
                <div class="spinner-ring-inner"></div>
              </div>
              <div class="spinner-text">{{ $t('auth.verifyingCode') }}</div>
            </div>
          </div>
        </div>

        <!-- Overlay Loader for Resend -->
        <div v-if="resending" class="overlay-loader">
          <div class="overlay-content">
            <div class="spinner-container">
              <div class="spinner-ring resend-spinner">
                <div class="spinner-ring-inner"></div>
              </div>
              <div class="spinner-text">{{ $t('auth.sendingNewCode') }}</div>
            </div>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="error-container">
          <ion-icon :icon="alertCircleOutline" class="error-icon"></ion-icon>
          <h3 class="error-title">{{ $t('common.error') }}</h3>
          <p class="error-message">{{ error }}</p>
          <ion-button
              @click="retryLoading"
              expand="block"
              class="retry-btn"
              :disabled="verifying || resending"
          >
            {{ $t('common.retry') }}
          </ion-button>
        </div>

        <!-- Main Content -->
        <div v-else class="content-wrapper">
          <!-- Header Section -->
          <div class="header-section">
            <div class="icon-wrapper">
              <ion-icon :icon="lockClosedOutline" class="verification-icon"></ion-icon>
            </div>
            <h1 class="title">{{ $t('auth.enterVerificationCode') }}</h1>
            <p class="subtitle">
              {{ $t('auth.otpSentTo') }}
              <span class="contact-info">{{ maskedEmail || maskedPhone }}</span>
            </p>
          </div>

          <!-- OTP Input Section -->
          <div class="otp-section">
            <div class="otp-input-container">
              <div v-for="index in 6" :key="index" class="otp-digit-wrapper">
                <input
                    :ref="`otpInput${index}`"
                    v-model="otpDigits[index - 1]"
                    @input="handleOtpInput(index, $event)"
                    @keydown="handleOtpKeydown(index, $event)"
                    @paste="handlePaste"
                    @focus="handleFocus(index)"
                    class="otp-digit-input"
                    :class="{ 'filled': otpDigits[index - 1] }"
                    type="text"
                    inputmode="numeric"
                    pattern="[0-9]*"
                    maxlength="1"
                    :autofocus="index === 1"
                    :disabled="verifying || resending"
                />
              </div>
            </div>

            <!-- Error Message -->
            <div v-if="otpError" class="otp-error">
              <ion-icon :icon="closeCircleOutline"></ion-icon>
              <span>{{ otpError }}</span>
            </div>

            <!-- Timer Section -->
            <div class="timer-section">
              <div v-if="timer > 0" class="timer-active">
                <ion-icon :icon="timeOutline" class="timer-icon"></ion-icon>
                <span class="timer-text">
                  {{ $t('auth.codeExpiresIn') }}
                  <span class="timer-value">{{ formattedTime }}</span>
                </span>
              </div>
              <div v-else class="timer-expired">
                <ion-icon :icon="warningOutline" class="expired-icon"></ion-icon>
                <span class="expired-text">{{ $t('auth.codeExpired') }}</span>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="actions-section">
            <ion-button
                expand="block"
                @click="verifyOtp"
                :disabled="!isOtpComplete || verifying || resending"
                class="verify-btn"
            >
              <span class="btn-content">
                <span>{{ verifying ? $t('auth.verifying') : $t('auth.verifyAndContinue') }}</span>
                <ion-spinner v-if="verifying" name="crescent" class="verify-spinner"></ion-spinner>
                <ion-icon v-else :icon="checkmarkCircleOutline" class="verify-icon"></ion-icon>
              </span>
            </ion-button>

            <div class="secondary-actions">
              <ion-button
                  fill="clear"
                  @click="resendOtp"
                  :disabled="resending || verifying || timer > 0"
                  class="resend-btn"
              >
                <span class="resend-content">
                  <ion-icon :icon="refreshOutline" class="resend-icon"></ion-icon>
                  <span>
                    {{ resending ? $t('auth.resending') : $t('auth.resendCode') }}
                    <span v-if="timer > 0" class="resend-timer">({{ formattedTime }})</span>
                  </span>
                </span>
              </ion-button>

              <ion-button
                  fill="clear"
                  @click="useDifferentMethod"
                  :disabled="verifying || resending"
                  class="change-method-btn"
              >
                <ion-icon :icon="swapHorizontalOutline" slot="start"></ion-icon>
                {{ $t('auth.useDifferentMethod') }}
              </ion-button>
            </div>
          </div>

          <!-- Help Section -->
          <div class="help-section">
            <div class="help-card">
              <ion-icon :icon="informationCircleOutline" class="help-icon"></ion-icon>
              <div class="help-content">
                <h4 class="help-title">{{ $t('auth.didNotReceiveCode') }}</h4>
                <p class="help-text">
                  {{ $t('auth.checkSpamFolder') }}
                  {{ $t('auth.ensureCorrectContact') }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent,
  IonIcon,
  IonSpinner
} from '@ionic/vue';
import {
  arrowBack,
  lockClosedOutline,
  timeOutline,
  warningOutline,
  refreshOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  informationCircleOutline,
  languageOutline,
  alertCircleOutline,
  swapHorizontalOutline
} from 'ionicons/icons';

import { Preferences } from '@capacitor/preferences';
import {useFunction,useAlert} from "@/lib";

const {httpReq} = useFunction()
const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();

// URL Parameters
const email = ref(route.query.email?.toString() || '');
const purpose = ref(route.query.purpose?.toString() || '');
const phone = ref(route.query.phone?.toString() || '');
const lang = ref(route.query.lang?.toString() || 'bn'); // Default to Bangla

const {toastAlert} = useAlert()
// State
const currentLanguage = ref(lang.value);
const otpDigits = ref<string[]>(Array(6).fill(''));
const otpError = ref('');
const timer = ref(300); // 5 minutes in seconds
const interval = ref<NodeJS.Timeout | null>(null);
const loading = ref(true);
const error = ref('');
const verifying = ref(false);
const resending = ref(false);

// Watch for language changes
watch(currentLanguage, (newLang) => {
  locale.value = newLang;
  document.documentElement.lang = newLang;
  updateUrlLanguage();
});

// Masked contact info for display
const maskedEmail = computed(() => {
  if (!email.value) return '';
  const [name, domain] = email.value.split('@');
  if (name.length <= 3) return email.value;
  return `${name.substring(0, 3)}***@${domain}`;
});

const maskedPhone = computed(() => {
  if (!phone.value) return '';
  const lastFour = phone.value.slice(-4);
  return `+880***${lastFour}`;
});

// Format time as MM:SS
const formattedTime = computed(() => {
  const minutes = Math.floor(timer.value / 60);
  const seconds = timer.value % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

// Check if OTP is complete
const isOtpComplete = computed(() => {
  return otpDigits.value.every(digit => digit !== '') && otpDigits.value.join('').length === 6;
});

// Initialize OTP timer
const startTimer = () => {
  if (interval.value) clearInterval(interval.value);

  interval.value = setInterval(() => {
    if (timer.value > 0) {
      timer.value--;
    } else {
      if (interval.value) clearInterval(interval.value);
    }
  }, 1000);
};

// Handle OTP input
const handleOtpInput = (index: number, event: Event) => {
  const input = event.target as HTMLInputElement;
  const value = input.value;

  // Only allow numbers
  if (!/^\d*$/.test(value)) {
    input.value = '';
    otpDigits.value[index - 1] = '';
    return;
  }

  // Take only the last character if multiple entered
  const digit = value.slice(-1);
  otpDigits.value[index - 1] = digit;

  // Clear error
  otpError.value = '';

  // Auto-focus next input
  if (digit && index < 6) {
    nextTick(() => {
      const nextInput = document.querySelector(`.otp-digit-wrapper:nth-child(${index + 1}) input`) as HTMLInputElement;
      if (nextInput) nextInput.focus();
    });
  }

  // Auto-submit if last digit entered
  if (index === 6 && digit && isOtpComplete.value) {
    setTimeout(() => verifyOtp(), 300);
  }
};

// Handle keyboard navigation
const handleOtpKeydown = (index: number, event: KeyboardEvent) => {
  if (event.key === 'Backspace' || event.key === 'Delete') {
    event.preventDefault();
    // If current input is empty, go to previous
    if (!otpDigits.value[index - 1] && index > 1) {
      otpDigits.value[index - 1] = '';
      const prevInput = document.querySelector(`.otp-digit-wrapper:nth-child(${index - 1}) input`) as HTMLInputElement;
      if (prevInput) {
        prevInput.focus();
        prevInput.select();
      }
    } else {
      // Clear current input
      otpDigits.value[index - 1] = '';
    }
    otpError.value = '';
  } else if (event.key === 'ArrowLeft' && index > 1) {
    event.preventDefault();
    const prevInput = document.querySelector(`.otp-digit-wrapper:nth-child(${index - 1}) input`) as HTMLInputElement;
    if (prevInput) prevInput.focus();
  } else if (event.key === 'ArrowRight' && index < 6) {
    event.preventDefault();
    const nextInput = document.querySelector(`.otp-digit-wrapper:nth-child(${index + 1}) input`) as HTMLInputElement;
    if (nextInput) nextInput.focus();
  }
};

// Handle paste
const handlePaste = (event: ClipboardEvent) => {
  event.preventDefault();
  const pasteData = event.clipboardData?.getData('text') || '';
  const numbers = pasteData.replace(/\D/g, '').slice(0, 6);

  for (let i = 0; i < Math.min(6, numbers.length); i++) {
    otpDigits.value[i] = numbers[i];
  }

  // Clear error
  otpError.value = '';

  // Focus on last filled input
  const lastFilledIndex = numbers.length >= 6 ? 6 : numbers.length;
  if (lastFilledIndex > 0) {
    nextTick(() => {
      const input = document.querySelector(`.otp-digit-wrapper:nth-child(${lastFilledIndex}) input`) as HTMLInputElement;
      if (input) input.focus();
    });
  }

  // Auto-submit if complete
  if (numbers.length === 6) {
    setTimeout(() => verifyOtp(), 300);
  }
};

// Handle focus
const handleFocus = (index: number) => {
  const input = document.querySelector(`.otp-digit-wrapper:nth-child(${index}) input`) as HTMLInputElement;
  if (input) input.select();
};

// Toggle language
const toggleLanguage = async () => {
  if (verifying.value || resending.value) return;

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

// Update URL with current language
const updateUrlLanguage = () => {
  const query = { ...route.query, lang: currentLanguage.value };
  router.replace({ query });
};

// Go back
const goBack = () => {
  router.back();
};

// Verify OTP
const verifyOtp = async () => {
  if (!isOtpComplete.value) {
    otpError.value = t('auth.otpRequired');
    return;
  }

  const otp = otpDigits.value.join('');
  verifying.value = true;
  otpError.value = '';

  try {
    const response = await httpReq({
      url: '/auth/verify-otp',
      method: 'POST',
      data: {
        email: email.value,
        otp: otp,
        lang: currentLanguage.value,
        purpose: purpose.value,
      }
    });

    if (parseInt(response.status) === 2000) {
      // Show success message
     await toastAlert('success',t('auth.verificationSuccess'))

      // Navigate to password set page
      router.push({
        name: 'PasswordSet',
        query: {
          email: email.value,
          lang: currentLanguage.value
        }
      });
    } else {
      // Handle error response
      otpError.value = currentLanguage.value === 'bn'
          ? response?.message?.bn || response?.message || t('auth.invalidOtp')
          : response?.message?.en || response?.message || t('auth.invalidOtp');
      shakeOtpInputs();
    }
  } catch (err: any) {
    console.error('Verification error:', err);

    if (err.response?.status === 410) {
      otpError.value = t('auth.otpExpired');
      timer.value = 0;
    } else if (err.response?.data?.message) {
      otpError.value = err.response.data.message;
    } else {
      otpError.value = t('auth.networkError');
    }

    shakeOtpInputs();
  } finally {
    verifying.value = false;
  }
};

// Resend OTP
const resendOtp = async () => {
  if (resending.value || timer.value > 0 || verifying.value) return;

  resending.value = true;

  try {
    const payload: any = {
      lang: currentLanguage.value,
      purpose: purpose.value || 'verification'
    };

    if (email.value) payload.email = email.value;
    if (phone.value) payload.phone = phone.value;

    const response = await httpReq({
      url: '/auth/sent_otp',
      method: 'POST',
      data: payload
    });

    if (parseInt(response.status) === 2000) {
      // Reset OTP fields
      otpDigits.value = Array(6).fill('');
      otpError.value = '';

      // Reset and start timer
      timer.value = 300; // 5 minutes
      startTimer();

      // Focus on first input
      nextTick(() => {
        const firstInput = document.querySelector('.otp-digit-wrapper:nth-child(1) input') as HTMLInputElement;
        if (firstInput) firstInput.focus();
      });

      // Show success message
      toastAlert('success', t('auth.resendSuccess'));
    } else {
     await toastAlert('success', response.message || t('auth.networkError'));
    }
  } catch (err: any) {
    console.error('Resend error:', err);
   await toastAlert('success', err.response?.data?.message || t('auth.networkError'));
  } finally {
    resending.value = false;
  }
};

// Use different verification method
const useDifferentMethod = () => {
  if (verifying.value || resending.value) return;

  router.push({
    path: '/auth/signup',
    query: { lang: currentLanguage.value }
  });
};

// Retry loading
const retryLoading = () => {
  if (verifying.value || resending.value) return;

  loading.value = true;
  error.value = '';
  loadPageData();
};

// Shake animation for OTP inputs on error
const shakeOtpInputs = () => {
  const inputs = document.querySelectorAll('.otp-digit-input');
  inputs.forEach(input => {
    input.classList.add('shake-animation');
    setTimeout(() => {
      input.classList.remove('shake-animation');
    }, 500);
  });
};

// Load page data
const loadPageData = async () => {
  try {
    // Validate that we have either email or phone
    if (!email.value && !phone.value) {
      error.value = t('auth.contactInfoRequired');
      loading.value = false;
      return;
    }

    // Load language from Capacitor Preferences
    try {
      const { value } = await Preferences.get({ key: 'language' });

      if (value && (value === 'bn' || value === 'en')) {
        currentLanguage.value = value;
        locale.value = value;
        document.documentElement.lang = value;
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
    } catch (prefError) {
      console.error('Error loading language preference:', prefError);
    }

    // Start timer
    startTimer();

    // Small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    loading.value = false;
  } catch (err) {
    console.error('Load error:', err);
    error.value = t('auth.networkError');
    loading.value = false;
  }
};

// Lifecycle hooks
onMounted(() => {
  loadPageData();
});

onUnmounted(() => {
  if (interval.value) {
    clearInterval(interval.value);
  }
});
</script>


<style scoped>
ion-content {
  --background: #0f172a;
  background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
  font-family: 'Inter', 'Noto Sans Bengali', -apple-system, sans-serif;
  position: relative;
}

/* Bangla font support */
:lang(bn) {
  font-family: 'Noto Sans Bengali', 'Inter', sans-serif;
}

.container {
  max-width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  padding: 1rem;
  position: relative;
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
  border-top-color: #8b5cf6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.resend-spinner .spinner-ring-inner {
  border-top-color: #60a5fa;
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

/* Header */
ion-toolbar {
  --background: transparent;
  --color: #e2e8f0;
  --border-color: transparent;
}

.page-title {
  font-weight: 600;
  font-size: 1.25rem;
  text-align: center;
  color: #e2e8f0;
  letter-spacing: 0.5px;
}

.back-button {
  --color: #94a3b8;
  width: 44px;
  height: 44px;
}

.lang-button {
  --color: #94a3b8;
  font-weight: 500;
}

.lang-text {
  font-size: 0.875rem;
  margin-left: 4px;
  font-weight: 600;
}

/* Error State */
.error-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  gap: 1rem;
  text-align: center;
  padding: 2rem;
}

.error-icon {
  font-size: 64px;
  color: #f87171;
  margin-bottom: 1rem;
}

.error-title {
  color: #e2e8f0;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.error-message {
  color: #94a3b8;
  font-size: 1rem;
  line-height: 1.5;
  margin-bottom: 2rem;
}

.retry-btn {
  --background: #8b5cf6;
  --color: white;
  --border-radius: 12px;
  max-width: 200px;
}

/* Main Content */
.content-wrapper {
  animation: slideUp 0.5s ease;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Header Section */
.header-section {
  text-align: center;
  margin-bottom: 3rem;
}

.icon-wrapper {
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(99, 102, 241, 0.2) 100%);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1.5rem;
  border: 2px solid rgba(139, 92, 246, 0.3);
}

.verification-icon {
  font-size: 40px;
  color: #8b5cf6;
}

.title {
  color: #e2e8f0;
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  line-height: 1.3;
}

.subtitle {
  color: #94a3b8;
  font-size: 1rem;
  line-height: 1.5;
}

.contact-info {
  color: #8b5cf6;
  font-weight: 600;
  display: block;
  margin-top: 0.5rem;
  font-size: 1.1rem;
}

/* OTP Section */
.otp-section {
  margin-bottom: 3rem;
}

.otp-input-container {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 1.5rem;
}

.otp-digit-wrapper {
  width: 60px;
  height: 70px;
}

.otp-digit-input {
  width: 100%;
  height: 100%;
  background: rgba(30, 41, 59, 0.7);
  border: 2px solid #334155;
  border-radius: 12px;
  color: #e2e8f0;
  font-size: 28px;
  font-weight: 700;
  text-align: center;
  outline: none;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-family: 'Courier New', monospace;
}

.otp-digit-input:focus {
  border-color: #8b5cf6;
  box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
  background: rgba(30, 41, 59, 0.9);
}

.otp-digit-input.filled {
  border-color: #6366f1;
  background: rgba(30, 41, 59, 0.9);
}

.otp-digit-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.otp-error {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #f87171;
  font-size: 0.9rem;
  font-weight: 500;
  margin-top: 1rem;
  text-align: center;
  animation: slideDown 0.3s ease;
}

.timer-section {
  text-align: center;
  margin-top: 2rem;
}

.timer-active {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #94a3b8;
}

.timer-icon {
  font-size: 20px;
  color: #60a5fa;
}

.timer-text {
  font-size: 0.95rem;
}

.timer-value {
  color: #60a5fa;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timer-expired {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #f87171;
}

.expired-icon {
  font-size: 20px;
}

.expired-text {
  font-size: 0.95rem;
  font-weight: 500;
}

/* Actions Section */
.actions-section {
  margin-bottom: 2rem;
}

.verify-btn {
  --background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%);
  --color: white;
  --border-radius: 16px;
  --padding-top: 18px;
  --padding-bottom: 18px;
  --box-shadow: 0 8px 25px rgba(99, 102, 241, 0.3);
  margin-bottom: 1.5rem;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.3s ease;
}

.verify-btn:disabled {
  --background: #334155;
  --color: #64748b;
  --box-shadow: none;
  opacity: 0.7;
}

.verify-btn:not(:disabled):hover {
  transform: translateY(-2px);
  --box-shadow: 0 12px 30px rgba(99, 102, 241, 0.4);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.verify-spinner {
  width: 20px;
  height: 20px;
  color: white;
}

.verify-icon {
  font-size: 20px;
}

.secondary-actions {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}

.resend-btn {
  --color: #60a5fa;
  font-size: 0.95rem;
  font-weight: 500;
}

.resend-btn:disabled {
  --color: #64748b;
  opacity: 0.6;
}

.resend-content {
  display: flex;
  align-items: center;
  gap: 8px;
}

.resend-icon {
  font-size: 18px;
}

.resend-timer {
  color: #94a3b8;
  font-size: 0.9rem;
}

.change-method-btn {
  --color: #94a3b8;
  font-size: 0.9rem;
}

/* Help Section */
.help-section {
  margin-top: 2rem;
}

.help-card {
  background: rgba(30, 41, 59, 0.5);
  border: 1px solid #334155;
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  gap: 1rem;
  align-items: flex-start;
}

.help-icon {
  font-size: 24px;
  color: #60a5fa;
  margin-top: 2px;
  flex-shrink: 0;
}

.help-content {
  flex: 1;
}

.help-title {
  color: #e2e8f0;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
}

.help-text {
  color: #94a3b8;
  font-size: 0.9rem;
  line-height: 1.5;
}

/* Additional Animations */
@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
  20%, 40%, 60%, 80% { transform: translateX(5px); }
}

.shake-animation {
  animation: shake 0.5s ease-in-out;
}

/* Responsive Design */
@media (max-width: 640px) {
  .container {
    padding: 0.75rem;
  }

  .otp-digit-wrapper {
    width: 50px;
    height: 60px;
  }

  .otp-digit-input {
    font-size: 24px;
  }

  .title {
    font-size: 1.5rem;
  }

  .subtitle {
    font-size: 0.95rem;
  }

  .icon-wrapper {
    width: 70px;
    height: 70px;
  }

  .verification-icon {
    font-size: 35px;
  }

  .lang-button {
    display: none;
  }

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
  .otp-digit-wrapper {
    width: 45px;
    height: 55px;
  }

  .otp-digit-input {
    font-size: 22px;
  }

  .otp-input-container {
    gap: 8px;
  }

  .title {
    font-size: 1.35rem;
  }

  .contact-info {
    font-size: 1rem;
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
  .full-page-loader {
    background: linear-gradient(135deg, #0a0e1a 0%, #141a29 100%);
  }

  .overlay-content {
    background: rgba(20, 26, 41, 0.98);
  }

  .help-card {
    background: rgba(20, 26, 41, 0.6);
  }
}

/* Accessibility Improvements */
.otp-digit-input:focus-visible {
  outline: 2px solid #8b5cf6;
  outline-offset: 2px;
}

.verify-btn:focus-visible,
.resend-btn:focus-visible,
.change-method-btn:focus-visible {
  outline: 2px solid #8b5cf6;
  outline-offset: 2px;
}

/* Print Styles */
@media print {
  .full-page-loader,
  .overlay-loader,
  .error-container {
    display: none !important;
  }
}
</style>