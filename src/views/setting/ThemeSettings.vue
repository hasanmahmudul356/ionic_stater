<template>
  <ion-page>
    <custom-header :title="t('theme.title')"/>

    <ion-content class="theme-page">
      <div class="page-content">
        <!-- Current Theme -->
        <div class="current-theme-section">
          <div class="current-theme-label">{{ t('theme.current_theme') }}</div>
          <div class="current-theme-box" :class="currentTheme">
            <div class="theme-icon">
              <ion-icon v-if="currentTheme === 'dark'" :icon="moon"></ion-icon>
              <ion-icon v-else-if="currentTheme === 'light'" :icon="sunny"></ion-icon>
              <ion-icon v-else :icon="desktop"></ion-icon>
            </div>
            <div class="theme-info">
              <div class="theme-name">{{ getThemeName(currentTheme) }}</div>
              <div class="theme-status">{{ t('theme.active') }}</div>
            </div>
          </div>
        </div>

        <!-- Theme Options -->
        <div class="theme-options-section">
          <div class="section-title">{{ t('theme.select_theme') }}</div>

          <div class="theme-options">
            <!-- Light Theme -->
            <div
                class="theme-option-card"
                :class="{ 'selected': currentTheme === 'light' }"
                @click="applyTheme('light')"
            >
              <div class="theme-icon-wrapper">
                <ion-icon :icon="sunny"></ion-icon>
              </div>
              <div class="theme-details">
                <div class="theme-title">{{ t('theme.light') }}</div>
                <div class="theme-description">{{ t('theme.light_description') }}</div>
              </div>
              <div class="radio">
                <div class="radio-outer" :class="{ 'selected': currentTheme === 'light' }">
                  <div class="radio-inner" v-if="currentTheme === 'light'"></div>
                </div>
              </div>
            </div>

            <!-- Dark Theme -->
            <div
                class="theme-option-card"
                :class="{ 'selected': currentTheme === 'dark' }"
                @click="applyTheme('dark')"
            >
              <div class="theme-icon-wrapper">
                <ion-icon :icon="moon"></ion-icon>
              </div>
              <div class="theme-details">
                <div class="theme-title">{{ t('theme.dark') }}</div>
                <div class="theme-description">{{ t('theme.dark_description') }}</div>
              </div>
              <div class="radio">
                <div class="radio-outer" :class="{ 'selected': currentTheme === 'dark' }">
                  <div class="radio-inner" v-if="currentTheme === 'dark'"></div>
                </div>
              </div>
            </div>

            <!-- System Theme -->
            <div
                class="theme-option-card"
                :class="{ 'selected': themeMode === 'system' }"
                @click="applyTheme('system')"
            >
              <div class="theme-icon-wrapper">
                <ion-icon :icon="desktop"></ion-icon>
              </div>
              <div class="theme-details">
                <div class="theme-title">{{ t('theme.system') }}</div>
                <div class="theme-description">{{ t('theme.system_description') }}</div>
              </div>
              <div class="radio">
                <div class="radio-outer" :class="{ 'selected': themeMode === 'system' }">
                  <div class="radio-inner" v-if="themeMode === 'system'"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import {
  IonPage, IonContent, IonIcon
} from '@ionic/vue';
import { sunny, moon, desktop } from 'ionicons/icons';
import { useTheme } from '@/lib/useTheme';
import { useI18n } from 'vue-i18n';
import CustomHeader from "@/components/CustomHeader.vue";

const { t } = useI18n();
const { themeMode, setTheme, effectiveTheme } = useTheme();

const currentTheme = ref('');

const getThemeName = (theme) => {
  const names = {
    'light': t('theme.light_theme'),
    'dark': t('theme.dark_theme'),
    'system': t('theme.system_default')
  };
  return names[theme] || theme;
};

const loadCurrentTheme = async () => {
  await new Promise(resolve => setTimeout(resolve, 50));
  currentTheme.value = effectiveTheme.value;
};

const applyTheme = (theme) => {
  setTheme(theme);
  currentTheme.value = effectiveTheme.value;

  window.dispatchEvent(new CustomEvent('theme-changed', {
    detail: { theme: theme }
  }));
};

onMounted(() => {
  loadCurrentTheme();
});
</script>

<style scoped>
.theme-page {
  --background: var(--ion-background-color);
}

.page-content {
  padding: 20px;
  max-width: 500px;
  margin: 0 auto;
}

/* Current Theme */
.current-theme-section {
  margin-bottom: 32px;
}

.current-theme-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-color-medium);
  margin-bottom: 8px;
}

.current-theme-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--card-background);
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
}

.current-theme-box.light {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.05);
}

.current-theme-box.dark {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.05);
}

.current-theme-box.system {
  border-color: var(--ion-color-medium);
}

.theme-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-input-bg);
  border-radius: var(--radius-md);
}

.theme-icon ion-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.theme-info {
  flex: 1;
}

.theme-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.theme-status {
  font-size: 14px;
  color: var(--ion-color-success);
  font-weight: 500;
}

/* Theme Options */
.theme-options-section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin-bottom: 16px;
}

.theme-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.theme-option-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--card-background);
  border: 2px solid var(--border-color);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all 0.3s ease;
}

.theme-option-card:hover {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.05);
}

.theme-option-card.selected {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.08);
}

.theme-icon-wrapper {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--ion-input-bg);
  border-radius: var(--radius-md);
}

.theme-icon-wrapper ion-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.theme-details {
  flex: 1;
}

.theme-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.theme-description {
  font-size: 14px;
  color: var(--ion-color-medium);
}

/* Radio */
.radio {
  width: 24px;
  height: 24px;
}

.radio-outer {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid var(--ion-color-medium);
  display: flex;
  align-items: center;
  justify-content: center;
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

/* Responsive */
@media (min-width: 768px) {
  .page-content {
    padding: 40px 20px;
  }
}
</style>