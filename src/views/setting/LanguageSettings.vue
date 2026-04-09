<template>
  <ion-page>
    <custom-header :title="t('language.language_settings')"/>

    <ion-content class="simple-language-page">
      <div class="page-container">
        <!-- Current Language -->
        <div class="section">
          <div class="section-title">
            <ion-icon :icon="globe" color="primary"></ion-icon>
            <span>{{ t('language.current_language') }}</span>
          </div>

          <div class="current-language-box">
            <div class="flag-display">
              {{ currentLocale === 'bn' ? '🇧🇩' : '🇺🇸' }}
            </div>
            <div class="language-info">
              <h3>{{ currentLocale === 'bn' ? 'বাংলা' : 'English' }}</h3>
              <p>{{ getLanguageDisplay() }}</p>
            </div>
            <div class="active-badge">
              <span>{{ t('common.active') }}</span>
            </div>
          </div>
        </div>

        <!-- Select Language -->
        <div class="section">
          <div class="section-title">
            <ion-icon :icon="language" color="primary"></ion-icon>
            <span>{{ t('language.select_language') }}</span>
          </div>

          <div class="language-options">
            <!-- বাংলা -->
            <div
                class="language-card"
                :class="{ 'selected': currentLocale === 'bn' }"
                @click="applyLanguage('bn')"
            >
              <div class="card-content">
                <div class="flag">
                  🇧🇩
                </div>
                <div class="details">
                  <h4>{{ LL('Bangla', 'বাংলা') }}</h4>
                  <p>{{ LL('Bangla interface', 'বাংলা ইন্টারফেস') }}</p>
                </div>
                <div class="radio">
                  <div class="radio-outer" :class="{ 'selected': currentLocale === 'bn' }">
                    <div class="radio-inner" v-if="currentLocale === 'bn'"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- English -->
            <div
                class="language-card"
                :class="{ 'selected': currentLocale === 'en' }"
                @click="applyLanguage('en')"
            >
              <div class="card-content">
                <div class="flag">
                  🇺🇸
                </div>
                <div class="details">
                  <h4>{{ LL('English', 'ইংরেজি') }}</h4>
                  <p>{{ LL('English interface', 'ইংরেজি ইন্টারফেস') }}</p>
                </div>
                <div class="radio">
                  <div class="radio-outer" :class="{ 'selected': currentLocale === 'en' }">
                    <div class="radio-inner" v-if="currentLocale === 'en'"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Action Button -->
        <div class="quick-actions">
          <ion-button
              expand="block"
              fill="outline"
              @click="toggleAndApply"
              class="toggle-btn"
          >
            <ion-icon :icon="swapHorizontal" slot="start"></ion-icon>
            {{ LL('Switch Language', 'ভাষা পরিবর্তন করুন') }}
          </ion-button>
        </div>
      </div>
    </ion-content>

  </ion-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon,
  IonToast
} from '@ionic/vue'
import {
  globe,
  language,
  swapHorizontal
} from 'ionicons/icons'
import CustomHeader from "@/components/CustomHeader.vue";
import {useAlert, useLocale} from '@/lib'

const {
  currentLocale,
  LL,
  getCurrentLanguage,
  getLanguageDisplay,
  setLanguage,
  loadSavedLanguage,
  t
} = useLocale()

const {toastAlert} = useAlert()
const isProcessing = ref(false)

// Load saved language on mount
onMounted(async () => {
  await loadSavedLanguage()
  console.log('Language page loaded:', getCurrentLanguage())
})

const applyLanguage = async (langCode) => {
  // If already in processing or same language, return
  if (isProcessing.value || langCode === await getCurrentLanguage()) return

  isProcessing.value = true

  try {
    // Apply the language immediately
    const success = await setLanguage(langCode)

    if (success) {
      toastAlert('success', LL( 'ভাষা পরিবর্তন করা হয়েছে'
          , 'Language changed successfully'))
      // Show toast in the new language
      setTimeout(() => {
        isProcessing.value = false
      }, 500)
    } else {
     toastAlert('error',LL(
         'Failed to change language',
         'ভাষা পরিবর্তন করতে ব্যর্থ হয়েছে'
     ))
      isProcessing.value = false
    }
  } catch (error) {
    console.error('Error applying language:', error)
   toastAlert('error', LL(
       'An error occurred',
       'একটি ত্রুটি ঘটেছে'
   ))
    isProcessing.value = false
  }
}

const toggleAndApply = async () => {
  // Toggle between bn and en
  const newLang = await getCurrentLanguage() === 'bn' ? 'en' : 'bn'
  await applyLanguage(newLang)
}
</script>

<style scoped>
/* Page Styles */
.simple-language-page {
  --background: var(--ion-background-color);
}

.page-container {
  padding: 20px;
  max-width: 500px;
  margin: 0 auto;
}

/* Section */
.section {
  margin-bottom: 32px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
  color: var(--ion-text-color);
  font-size: 16px;
  font-weight: 600;
}

.section-title ion-icon {
  font-size: 20px;
}

/* Current Language Box */
.current-language-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: var(--card-background);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
}

.flag-display {
  font-size: 32px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-input-bg);
  border-radius: var(--radius-md);
  border: 1px solid var(--ion-input-border);
}

.language-info {
  flex: 1;
}

.language-info h3 {
  margin: 0 0 4px 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.language-info p {
  margin: 0;
  font-size: 14px;
  color: var(--ion-color-medium);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.active-badge {
  padding: 6px 12px;
  background: rgba(var(--ion-color-success-rgb), 0.1);
  color: var(--ion-color-success);
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
  border: 1px solid rgba(var(--ion-color-success-rgb), 0.2);
}

/* Language Cards */
.language-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.language-card {
  background: var(--card-background);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.language-card:hover {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.05);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.language-card.selected {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.language-card:active {
  transform: translateY(0);
}

.card-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.flag {
  font-size: 24px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-input-bg);
  border-radius: var(--radius-md);
  border: 1px solid var(--ion-input-border);
}

.details {
  flex: 1;
}

.details h4 {
  margin: 0 0 4px 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.details p {
  margin: 0;
  font-size: 14px;
  color: var(--ion-color-medium);
}

/* Radio */
.radio {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-outer {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--ion-color-medium);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.radio-outer.selected {
  border-color: var(--ion-color-primary);
}

.radio-inner {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--ion-color-primary);
  animation: scaleIn 0.3s ease;
}

@keyframes scaleIn {
  from { transform: scale(0); }
  to { transform: scale(1); }
}

/* Quick Actions */
.quick-actions {
  margin: 24px 0;
}

.toggle-btn {
  --border-radius: var(--radius-md);
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
  height: 44px;
  font-weight: 500;
}

.toggle-btn:hover {
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
}

/* Responsive */
@media (min-width: 768px) {
  .page-container {
    padding: 40px 20px;
  }
}

/* Animation for language change */
.language-card {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.language-card.selected {
  animation: pulse-selected 2s infinite;
}

@keyframes pulse-selected {
  0%, 100% {
    box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.1);
  }
  50% {
    box-shadow: 0 4px 20px rgba(var(--ion-color-primary-rgb), 0.2);
  }
}

/* Processing state */
.language-card.processing {
  opacity: 0.7;
  cursor: not-allowed;
}

.language-card.processing::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.5);
  border-radius: var(--radius-lg);
}

/* RTL Support */
[dir="rtl"] .card-content {
  flex-direction: row-reverse;
}

[dir="rtl"] .language-info {
  text-align: right;
}

[dir="rtl"] .details {
  text-align: right;
}
</style>