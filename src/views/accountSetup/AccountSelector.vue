<template>
  <ion-page>
    <ion-header class="ion-no-border custom-header">
      <ion-toolbar class="header-toolbar">
        <ion-buttons slot="start">
          <ion-button @click="goBack" class="back-button">
            <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
        <ion-title class="page-title">{{ $t('selectAccount.title') }}</ion-title>

        <!-- Language button in header right side -->
        <ion-buttons slot="end">
          <ion-button @click="toggleLanguage" class="lang-button" :disabled="isLoading">
            <ion-label slot="start" class="lang-icon">{{currentLanguage === 'en' ? 'EN' : 'BN'}}</ion-label>
            <span class="lang-text">{{ currentLanguage === 'en' ? 'English' : 'বাংলা' }}</span>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :fullscreen="true">
      <!-- Overlay Loader -->
      <loader
          :loading="isLoading"
          :text="$t('selectAccount.processing')"
      />

      <div class="select-account-container">

        <div class="account-selection">
          <div class="selection-header">
            <ion-text>
              <h2 class="selection-title">{{ $t('selectAccount.chooseAccountType') }}</h2>
              <p class="selection-subtitle">{{ $t('selectAccount.selectOption') }}</p>
            </ion-text>
          </div>

          <div class="account-options">
            <!-- Personal Account Card -->
            <div
                class="account-card"
                :class="{ 'selected': selectedAccount === 'personal', 'hover-effect': !isLoading }"
                @click="selectAccount('personal')"
                :disabled="isLoading"
            >
              <div class="card-content">
                <div class="card-icon-wrapper">
                  <ion-icon :icon="personOutline" class="card-icon"></ion-icon>
                </div>
                <div class="card-text">
                  <h3 class="card-title">{{ $t('selectAccount.personalAccount') }}</h3>
                  <p class="card-description">{{ $t('selectAccount.personalDescription') }}</p>
                </div>
                <div class="selection-indicator">
                  <div class="selection-circle" :class="{ 'selected': selectedAccount === 'personal' }">
                    <ion-icon v-if="selectedAccount === 'personal'" :icon="checkmarkCircle" class="check-icon"></ion-icon>
                  </div>
                </div>
              </div>
            </div>

            <!-- Business Account Card -->
            <div
                class="account-card business"
                :class="{ 'selected': selectedAccount === 'business', 'hover-effect': !isLoading }"
                @click="selectAccount('business')"
                :disabled="isLoading"
            >
              <div class="card-content">
                <div class="card-icon-wrapper business">
                  <ion-icon :icon="businessOutline" class="card-icon"></ion-icon>
                </div>
                <div class="card-text">
                  <h3 class="card-title">{{ $t('selectAccount.businessAccount') }}</h3>
                  <p class="card-description">{{ $t('selectAccount.businessDescription') }}</p>
                </div>
                <div class="selection-indicator">
                  <div class="selection-circle business" :class="{ 'selected': selectedAccount === 'business' }">
                    <ion-icon v-if="selectedAccount === 'business'" :icon="checkmarkCircle" class="check-icon"></ion-icon>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="error-message">
            <ion-icon :icon="alertCircleOutline"></ion-icon>
            <span>{{ error }}</span>
          </div>

          <!-- Continue Button -->
          <ion-button
              expand="block"
              @click="handleContinue"
              :disabled="!selectedAccount || isLoading"
              class="continue-btn"
              :strong="true"
          >
            <span class="btn-content">
              <span>{{ isLoading ? $t('selectAccount.processing') : $t('selectAccount.continue') }}</span>
              <ion-spinner v-if="isLoading" name="crescent" class="btn-spinner"></ion-spinner>
              <ion-icon v-else :icon="arrowForwardOutline" class="btn-icon"></ion-icon>
            </span>
          </ion-button>

          <!-- Help Text -->
          <div class="help-section">
            <ion-text color="medium">
              <p class="help-text">
                {{ $t('selectAccount.notSure') }}
                <a href="#" class="help-link" @click.prevent="showAccountHelp">{{ $t('selectAccount.learnMore') }}</a>
              </p>
            </ion-text>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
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
  IonIcon,
  IonText,
  IonSpinner
} from '@ionic/vue';
import {
  arrowBack,
  arrowForwardOutline,
  personOutline,
  businessOutline,
  peopleCircleOutline,
  checkmarkCircleOutline,
  checkmarkCircle,
  alertCircleOutline,
  starOutline
} from 'ionicons/icons';
import Loader from "@/components/Loader.vue";

const router = useRouter();
const { t, locale } = useI18n();

const selectedAccount = ref<string>('');
const currentLanguage = ref('bn');
const isLoading = ref(false);
const error = ref('');

onMounted(async () => {
  try {
    // Load language from Capacitor Preferences
    const { Preferences } = await import('@capacitor/preferences');
    const { value } = await Preferences.get({ key: 'language' });

    if (value && (value === 'bn' || value === 'en')) {
      currentLanguage.value = value;
      locale.value = value;
    } else {
      currentLanguage.value = 'bn';
      locale.value = 'bn';
    }

    document.documentElement.lang = currentLanguage.value;

  } catch (error) {
    console.error('Error loading language:', error);
    currentLanguage.value = 'bn';
    locale.value = 'bn';
    document.documentElement.lang = 'bn';
  }
});

watch(currentLanguage, (newLang) => {
  locale.value = newLang;
  document.documentElement.lang = newLang;
});

const toggleLanguage = async () => {
  if (isLoading.value) return;

  try {
    const { Preferences } = await import('@capacitor/preferences');
    const newLang = currentLanguage.value === 'en' ? 'bn' : 'en';

    currentLanguage.value = newLang;

    await Preferences.set({
      key: 'language',
      value: newLang
    });

  } catch (error) {
    console.error('Error saving language preference:', error);
    currentLanguage.value = currentLanguage.value === 'en' ? 'bn' : 'en';
  }
};

const goBack = () => {
  router.back();
};

const selectAccount = (type: string) => {
  if (isLoading.value) return;
  selectedAccount.value = type;
  error.value = '';
};

const showAccountHelp = () => {
  // Implement help modal or navigation to help page
  console.log('Show account help');
};

const handleContinue = async () => {
  if (!selectedAccount.value) {
    error.value = t('selectAccount.selectAccountError');
    return;
  }

  isLoading.value = true;
  error.value = '';

  try {
    // Save account type preference
    const { Preferences } = await import('@capacitor/preferences');
    await Preferences.set({
      key: 'accountType',
      value: selectedAccount.value
    });

    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800));

    // Navigate based on account type
    if (selectedAccount.value === 'personal') {
      // Redirect to personal dashboard
      router.push('/dashboard');
    } else {
      // Redirect to business setup page
      router.push('/business_setup');
    }

  } catch (error) {
    console.error('Error processing account selection:', error);
    error.value = t('selectAccount.somethingWentWrong');
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
/* Bangla font support */
:lang(bn) {
  font-family: var(--font-family);
}

/* ========== HEADER STYLES ========== */
.custom-header {
  --background: var(--header-background);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--divider-color);
  box-shadow: 0 2px 10px var(--shadow-color);
}

.header-toolbar {
  --background: transparent;
  --color: var(--header-text);
  --border-color: transparent;
  --min-height: 64px;
  padding: 0 var(--space-md);
}

.page-title {
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-xl);
  text-align: center;
  color: var(--header-text);
  letter-spacing: 0.5px;
  position: absolute;
  left: 0;
  right: 0;
  margin: 0 auto;
  width: fit-content;
}

.back-button {
  --color: var(--icon-color);
  --background: var(--button-background);
  --border-radius: var(--radius-lg);
  margin-left: var(--space-xs);
  width: 44px;
  height: 44px;
  --padding-start: 0;
  --padding-end: 0;
  transition: all var(--transition-medium) var(--animation-easing-default);
}

.back-button:hover {
  --color: var(--header-text);
  --background: color-mix(in srgb, var(--button-background) 80%, transparent);
  transform: translateX(-2px);
}

/* Language button in header */
.lang-button {
  --color: var(--header-text);
  --background: var(--button-background);
  --border-radius: var(--radius-lg);
  --padding-start: var(--space-md);
  --padding-end: var(--space-md);
  --padding-top: var(--space-sm);
  --padding-bottom: var(--space-sm);
  height: 40px;
  margin-right: var(--space-sm);
  font-weight: var(--font-weight-medium);
  text-transform: none;
  font-size: var(--font-size-sm);
  transition: all var(--transition-medium) var(--animation-easing-default);
  border: 1px solid var(--divider-color);
}

.lang-button:hover:not(:disabled) {
  --color: var(--action-primary);
  --background: color-mix(in srgb, var(--action-primary) 10%, transparent);
  border-color: var(--action-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.lang-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.lang-button:active:not(:disabled) {
  transform: translateY(0);
}

.lang-icon {
  font-size: var(--font-size-lg);
  margin-right: var(--space-xs);
  font-weight: var(--font-weight-bold);
  background: linear-gradient(135deg, var(--action-primary), var(--ion-color-primary-shade));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.lang-text {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.3px;
}

/* ========== MAIN CONTENT STYLES ========== */
ion-content {
  --background: var(--ion-background-color);
  background: var(--ion-background-color);
  font-family: var(--font-family);
  position: relative;
}

.select-account-container {
  max-width: 90%;
  margin: 0 auto;
  padding-top: var(--space-xl);
  animation: slideUp var(--animation-duration-medium) var(--animation-easing-default);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(var(--space-lg));
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Account Selection */
.account-selection {
  max-width: 800px;
  margin: 0 auto;
}

.selection-header {
  text-align: center;
  margin-bottom: var(--space-xxl);
}

.selection-title {
  color: var(--ion-text-color);
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  margin: 0 0 var(--space-sm) 0;
}

.selection-subtitle {
  color: var(--icon-color);
  font-size: var(--font-size-lg);
  margin: 0;
  font-weight: var(--font-weight-regular);
}

/* Account Options */
.account-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-lg);
  margin-bottom: var(--space-xxl);
}

@media (max-width: 768px) {
  .account-options {
    grid-template-columns: 1fr;
    gap: var(--space-md);
  }
}

.account-card {
  background: var(--card-background);
  backdrop-filter: blur(10px);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  border: 2px solid var(--card-border);
  transition: all var(--transition-medium) var(--animation-easing-default);
  cursor: pointer;
  position: relative;
  overflow: hidden;
  box-shadow: var(--shadow-md);
}

.account-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--action-primary), var(--ion-color-primary-tint));
  opacity: 0;
  transition: opacity var(--transition-medium) ease;
}

.account-card.hover-effect:hover {
  transform: translateY(-4px);
  border-color: var(--action-primary);
  box-shadow: var(--shadow-lg);
}

.account-card.hover-effect:hover::before {
  opacity: 1;
}

.account-card.selected {
  border-color: var(--action-primary);
  background: color-mix(in srgb, var(--card-background) 90%, var(--action-primary));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--action-primary) 20%, transparent);
}

.account-card.selected::before {
  opacity: 1;
}

.account-card:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.account-card.business {
  position: relative;
}

.account-card.business::after {
  content: 'PRO';
  position: absolute;
  top: 12px;
  right: 12px;
  background: linear-gradient(135deg, var(--warning-color), color-mix(in srgb, var(--warning-color) 80%, black));
  color: white;
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-bold);
  padding: 4px 12px;
  border-radius: 20px;
  letter-spacing: 0.5px;
}

/* Card Content */
.card-content {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.card-icon-wrapper {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--action-primary), var(--ion-color-primary-shade));
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon-wrapper.business {
  background: linear-gradient(135deg, var(--warning-color), color-mix(in srgb, var(--warning-color) 80%, black));
}

.card-icon {
  font-size: 28px;
  color: white;
}

.card-text {
  flex: 1;
}

.card-title {
  color: var(--ion-text-color);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  margin: 0 0 var(--space-xs) 0;
}

.card-description {
  color: var(--icon-color);
  font-size: var(--font-size-md);
  margin: 0;
  line-height: 1.5;
}

.selection-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
}

.selection-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid var(--divider-color);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-medium) ease;
}

.selection-circle.business {
  border-color: var(--warning-color);
}

.selection-circle.selected {
  background: var(--action-primary);
  border-color: var(--action-primary);
}

.selection-circle.business.selected {
  background: var(--warning-color);
  border-color: var(--warning-color);
}

.check-icon {
  font-size: 18px;
  color: white;
}

/* Error Message */
.error-message {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  color: var(--danger-color);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  margin: var(--space-md) 0;
  padding: var(--space-md) var(--space-lg);
  background: color-mix(in srgb, var(--danger-color) 10%, transparent);
  border-radius: var(--radius-md);
  border: 1px solid color-mix(in srgb, var(--danger-color) 20%, transparent);
  animation: slideDown var(--animation-duration-fast) var(--animation-easing-default);
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(calc(-1 * var(--space-sm)));
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Continue Button */
.continue-btn {
  --background: linear-gradient(135deg, var(--action-primary), var(--ion-color-primary-tint));
  --color: var(--ion-color-primary-contrast);
  --border-radius: var(--radius-xl);
  --padding-top: var(--space-lg);
  --padding-bottom: var(--space-lg);
  --box-shadow: var(--shadow-md);
  margin: var(--space-xxl) 0 var(--space-xl) 0;
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-lg);
  letter-spacing: 0.5px;
  transition: all var(--transition-medium) var(--animation-easing-default);
}

.continue-btn:disabled {
  --background: var(--divider-color);
  --color: var(--icon-color);
  --box-shadow: none;
  transform: none !important;
  opacity: 0.7;
  cursor: not-allowed;
}

.continue-btn:not(:disabled):hover {
  transform: translateY(-2px);
  --box-shadow: var(--shadow-lg);
}

.continue-btn:not(:disabled):active {
  transform: translateY(0);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
}

.btn-spinner {
  width: 20px;
  height: 20px;
  color: white;
}

.btn-icon {
  font-size: 20px;
  transition: transform var(--transition-medium) ease;
}

.continue-btn:not(:disabled):hover .btn-icon {
  transform: translateX(4px);
}

/* Help Section */
.help-section {
  text-align: center;
  margin-top: var(--space-lg);
}

.help-text {
  color: var(--icon-color);
  font-size: var(--font-size-sm);
  margin: 0;
  line-height: 1.5;
}

.help-link {
  color: var(--action-primary);
  text-decoration: none;
  font-weight: var(--font-weight-semibold);
  transition: color var(--transition-fast) ease;
}

.help-link:hover {
  color: var(--ion-color-primary-tint);
  text-decoration: underline;
}

/* ========== RESPONSIVE DESIGN ========== */
@media (max-width: 768px) {
  .header-toolbar {
    padding: 0 var(--space-sm);
  }

  .page-title {
    font-size: var(--font-size-lg);
    max-width: 180px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .lang-button .lang-text {
    display: none;
  }

  .lang-button {
    --padding-start: var(--space-sm);
    --padding-end: var(--space-sm);
    width: 44px;
  }

  .lang-icon {
    margin-right: 0;
  }

  .select-account-container {
    max-width: 95%;
    padding-top: var(--space-lg);
  }

  .selection-title {
    font-size: var(--font-size-xxl);
  }

  .selection-subtitle {
    font-size: var(--font-size-md);
  }

  .card-content {
    gap: var(--space-md);
  }

  .card-icon-wrapper {
    width: 50px;
    height: 50px;
  }

  .card-icon {
    font-size: 24px;
  }

  .card-title {
    font-size: var(--font-size-lg);
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: var(--font-size-md);
    max-width: 150px;
  }

  .back-button {
    width: 40px;
    height: 40px;
  }

  .lang-button {
    margin-right: var(--space-xs);
  }

  .account-card {
    padding: var(--space-lg);
  }

  .card-content {
    gap: var(--space-sm);
  }

  .card-icon-wrapper {
    width: 45px;
    height: 45px;
    border-radius: var(--radius-md);
  }

  .card-icon {
    font-size: 22px;
  }

  .selection-title {
    font-size: var(--font-size-xl);
  }

  .selection-subtitle {
    font-size: var(--font-size-md);
  }
}

/* ========== ACCESSIBILITY IMPROVEMENTS ========== */
.account-card:focus-visible,
.continue-btn:focus-visible,
.lang-button:focus-visible,
.back-button:focus-visible {
  outline: 2px solid var(--action-primary);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--action-primary) 30%, transparent);
}
</style>