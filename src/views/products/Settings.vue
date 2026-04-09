<template>
  <ion-page>
    <custom-header :title="t('stock.settings.title')" />

    <ion-content class="oneui-content">
      <div class="oneui-container">
        <!-- Settings Sections -->
        <div class="settings-sections">
          <!-- Stock Settings -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="settingsOutline" class="section-icon"></ion-icon>
              <h3>{{ t('stock.settings.products') }}</h3>
            </div>
            <div class="section-items">
              <!-- Manage Categories -->
              <div class="settings-item" @click="router.push('/products/categories')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="albumsOutline"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('stock.settings.manageCategory') }}</h4>
                  <p>{{ t('stock.settings.manageCategoryDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <!-- Manage Units -->
              <div class="settings-item" @click="router.push('/products/units')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="cubeOutline"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('stock.settings.manageUnit') }}</h4>
                  <p>{{ t('stock.settings.manageUnitDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonContent,
  IonIcon,
} from '@ionic/vue';

import {
  settingsOutline,
  albumsOutline,
  cubeOutline,
  diamondOutline,
  chevronForward,
} from 'ionicons/icons';

import { CustomHeader } from "@/components/index.js";

const { t } = useI18n();
const router = useRouter();

// Example reactive states
const isPro = ref(true);
const subscriptionStatus = ref('PRO');
</script>


<style scoped>

.oneui-header ion-toolbar {
  --background: transparent;
  --color: var(--header-text);
  --border-width: 0;
}

/* Content */
.oneui-content {
  --background: var(--ion-background-color);
  --padding-top: 0;
}

.oneui-container {
  padding: var(--space-lg);
  max-width: 800px;
  margin-bottom: 25px;
}



.action-icon-wrapper ion-icon {
  font-size: 24px;
}


/* Settings Sections */
.settings-sections {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.settings-section {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
}
.section-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
}

.section-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.section-header h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.section-items {
  padding: 8px 0;
}

.settings-item {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: var(--space-lg) var(--space-xl);
  cursor: pointer;
  transition: background-color var(--transition-fast);
  position: relative;
  min-height: 68px;
}

.settings-item::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: var(--space-xl);
  right: var(--space-xl);
  height: 1px;
  background: var(--divider-color);
}

.settings-item:last-child::after {
  display: none;
}

.settings-item:hover {
  background-color: var(--customer-item-hover);
}

.item-icon-wrapper {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  background: var(--button-background);
  display: flex;
  align-items: center;
  justify-content: center;
}

.item-icon-wrapper ion-icon {
  font-size: 20px;
  color: var(--icon-color);
}

.item-content {
  flex: 1;
}

.item-content h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  margin: 0 0 4px;
}

.item-content p {
  font-size: var(--font-size-sm);
  color: var(--medium-color);
  margin: 0;
}

.badge-wrapper {
  margin-top: 4px;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  background: color-mix(in srgb, var(--success-color) 20%, transparent);
  color: var(--success-color);
}

.status-badge.pro {
  background: color-mix(in srgb, var(--warning-color) 20%, transparent);
  color: var(--warning-color);
}

.item-chevron {
  color: var(--medium-color);
  font-size: 18px;
}

</style>