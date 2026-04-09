<template>
  <ion-page>
    <custom-header :title="t('settings.title')" />

    <ion-content class="oneui-content">
      <div class="oneui-container">
        <!-- Profile Card -->
        <div class="oneui-profile-card">
          <div class="profile-avatar-section">
            <div class="avatar-wrapper">
              <img class="profile-avatar" :src="users ? LFA(users?.image) :'/empty-profile.png'"/>
<!--              <div class="profile-avatar" :style="{ background: 'linear-gradient(135deg, var(&#45;&#45;ion-color-primary) 0%, var(&#45;&#45;ion-color-primary-shade) 100%)' }">-->
<!--                {{ userInitials }}-->
<!--              </div>-->
              <div class="pro-badge" v-if="isPro">
                <ion-icon :icon="star"></ion-icon>
                <span>PRO</span>
              </div>
            </div>
            <div class="profile-info">
              <h2 class="profile-name">{{ users?.name }}</h2>
              <p class="profile-email">{{ users?.email }}</p>
              <p class="profile-business">{{ businesses?.name }}</p>
            </div>
          </div>
        </div>

        <!-- Quick Actions Grid -->
        <div class="quick-actions-grid">
          <div class="section-title">{{ t('settings.quickActions') }}</div>
          <div class="actions-container">
            <div
                v-for="action in quickActions"
                :key="action.id"
                class="action-item"
                @click="handleQuickAction(action.id)"
            >
              <div class="action-icon-wrapper" :style="{ background: action.bgColor }">
                <ion-icon :icon="action.icon" :style="{ color: action.color }"></ion-icon>
              </div>
              <span class="action-label">{{ t(`quickActions.${action.id}`) }}</span>
            </div>
          </div>
        </div>

        <!-- Settings Sections -->
        <div class="settings-sections">
          <!-- Account -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="personCircle" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.account') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item" @click="router.push('/profile')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="personOutline"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.account.profile') }}</h4>
                  <p>{{ t('settings.account.profileDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <business-select-modal :is-open="showBusinessModal" @close="showBusinessModal = false"/>

              <div class="settings-item" @click="showBusinessModal = !showBusinessModal">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="business"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.account.business') }}</h4>
                  <p>{{ t('settings.account.businessDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="router.push('/subscriptions')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="diamond"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.account.subscription') }}</h4>
                  <div class="badge-wrapper">
                    <span class="status-badge" :class="{ 'pro': isPro }">
                      {{ subscriptionStatus }}
                    </span>
                  </div>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- App Customization -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="colorPalette" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.customization') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item" @click="router.push('/settings/theme')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="effectiveTheme === 'dark' ? moon : sunny"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.app.theme') }}</h4>
                  <p>{{ effectiveTheme === 'dark' ? t('theme.dark') : t('theme.light') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="router.push('/settings/language')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="language"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.app.language') }}</h4>
                  <p>{{ currentLanguage }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- App Settings -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="settingsOutline" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.app') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="notifications"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.app.notifications') }}</h4>
                  <p>{{ t('settings.app.notificationsDesc') }}</p>
                </div>
                <ion-toggle
                    :checked="notificationsEnabled"
                    @ionChange="toggleNotifications"
                ></ion-toggle>
              </div>

              <div class="settings-item">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="cloudUpload"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.app.autoBackup') }}</h4>
                  <p>{{ t('settings.app.autoBackupDesc') }}</p>
                </div>
                <ion-toggle
                    :checked="autoBackupEnabled"
                    @ionChange="toggleAutoBackup"
                ></ion-toggle>
              </div>

              <div class="settings-item" @click="openSyncSettings">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="sync"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.app.sync') }}</h4>
                  <p>{{ syncStatus }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- Business -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="storefront" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.business') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item" @click="openCurrencySettings">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="cash"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.business.currency') }}</h4>
                  <p>{{ currencyInfo }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="openTaxSettings">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="receipt"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.business.tax') }}</h4>
                  <p>{{ t('settings.business.taxDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="openInvoiceSettings">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="documentText"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.business.invoice') }}</h4>
                  <p>{{ t('settings.business.invoiceDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- Security -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="shieldCheckmark" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.security') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item" @click="router.push('/pin_lock')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="lockClosed"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.security.pin') }}</h4>
                  <p>{{ pinStatus }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="openBiometricSettings">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="fingerPrint"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.security.biometric') }}</h4>
                  <p>{{ biometricStatus }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- Support -->
          <div class="settings-section">
            <div class="section-header">
              <ion-icon :icon="helpCircle" class="section-icon"></ion-icon>
              <h3>{{ t('settings.sections.support') }}</h3>
            </div>
            <div class="section-items">
              <div class="settings-item" @click="router.push('/help_support')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="helpBuoy"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.support.help') }}</h4>
                  <p>{{ t('settings.support.helpDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>

              <div class="settings-item" @click="router.push('/about')">
                <div class="item-icon-wrapper">
                  <ion-icon :icon="informationCircle"></ion-icon>
                </div>
                <div class="item-content">
                  <h4>{{ t('settings.support.about') }}</h4>
                  <p>{{ t('settings.support.aboutDesc') }}</p>
                </div>
                <ion-icon :icon="chevronForward" class="item-chevron"></ion-icon>
              </div>
            </div>
          </div>

          <!-- Version & Logout -->
          <div class="bottom-section">
            <div class="version-info">
              <div class="app-logo">
                <ion-icon :icon="logoGoogle"></ion-icon>
              </div>
              <div class="version-details">
                <h4>Hisab POS</h4>
                <p>{{ t('settings.version.version', { version: appVersion }) }}</p>
                <div v-if="updateAvailable" class="update-available">
                  <ion-icon :icon="arrowUpCircle"></ion-icon>
                  <span>{{ t('settings.version.updateAvailable') }}</span>
                </div>
              </div>
              <ion-button
                  v-if="updateAvailable"
                  @click="updateApp"
                  fill="outline"
                  size="small"
                  class="update-btn"
              >
                {{ t('settings.version.update') }}
              </ion-button>
              <ion-button
                  v-else
                  @click="checkForUpdates"
                  fill="clear"
                  size="small"
                  class="check-btn"
              >
                {{ t('settings.version.check') }}
              </ion-button>
            </div>

            <ion-button
                expand="block"
                fill="outline"
                color="danger"
                @click="confirmLogout"
                class="logout-btn"
            >
              <ion-icon :icon="logOut" slot="start"></ion-icon>
              {{ t('settings.logout') }}
            </ion-button>
          </div>
        </div>
      </div>

    </ion-content>

    <!-- Loading -->
    <ion-loading
        :is-open="loading"
        :message="t('common.loading')"
        spinner="crescent"
    ></ion-loading>

    <!-- Toast -->
    <ion-toast
        :is-open="showToast"
        :message="toastMessage"
        :duration="2000"
        @didDismiss="showToast = false"
        position="bottom"
    ></ion-toast>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter, useRoute } from 'vue-router';
import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon,
  IonToggle,
  IonLoading,
  IonToast, onIonViewWillEnter,
} from '@ionic/vue';

// Import Ionicons
import {
  personCircle,
  personOutline,
  business,
  diamond,
  colorPalette,
  moon,
  sunny,
  language,
  notifications,
  cloudUpload,
  sync,
  cash,
  receipt,
  documentText,
  storefront,
  shieldCheckmark,
  lockClosed,
  fingerPrint,
  helpCircle,
  helpBuoy,
  informationCircle,
  logOut,
  arrowUpCircle,
  logoGoogle,
  star,
  chevronForward,
  settingsOutline,
} from 'ionicons/icons';
import {CustomHeader} from "@/components/index.js";
import {useTheme, useLocale, useFunction} from "@/lib/index.js";
import BusinessSelectModal from "@/components/BusinessSelectModal.vue";

const { t } = useI18n();
const router = useRouter();

// Use theme and locale
const { effectiveTheme } = useTheme();
const { getCurrentLanguage } = useLocale();
const {getUser ,getBusinesses ,LFA} = useFunction();

// Reactive state
const loading = ref(false);
const showToast = ref(false);
const toastMessage = ref('');
const notificationsEnabled = ref(JSON.parse(localStorage.getItem('notifications') || 'true'));
const autoBackupEnabled = ref(JSON.parse(localStorage.getItem('autoBackup') || 'true'));
const updateAvailable = ref(false);
const appVersion = ref('2.5.1');

// User data
const isPro = ref(true);
const currency = ref('BDT');
const syncStatus = ref('সিঙ্ক করা হয়েছে');
const pinStatus = ref('সক্রিয়');
const biometricStatus = ref('ফিংগারপ্রিন্ট সক্রিয়');
const subscriptionStatus = ref(t('settings.account.proActive'));


const showBusinessModal = ref(false)
const users = ref([])
const businesses = ref([])



const getU = async ()=>{
   users.value= await getUser()
}
const getB = async ()=>{
  businesses.value = await getBusinesses()
}

const currentLanguage = computed(() => {
  return getCurrentLanguage() || 'বাংলা';
});

const currencyInfo = computed(() => `${currency.value} (${t('settings.business.currencyDefault')})`);

// Quick actions with theme-based colors
const quickActions = computed(() => {
  const isDark = effectiveTheme.value === 'dark';
  return [
    {
      id: 'backup',
      icon: 'cloud-upload-outline',
      color: 'var(--success-color)',
      bgColor: `color-mix(in srgb, var(--success-color) ${isDark ? '20%' : '10%'}, transparent)`
    },
    {
      id: 'sync',
      icon: 'sync-outline',
      color: 'var(--info-color)',
      bgColor: `color-mix(in srgb, var(--info-color) ${isDark ? '20%' : '10%'}, transparent)`
    },
    {
      id: 'print',
      icon: 'print-outline',
      color: 'var(--medium-color)',
      bgColor: `color-mix(in srgb, var(--medium-color) ${isDark ? '20%' : '10%'}, transparent)`
    },
    {
      id: 'help',
      icon: 'help-circle-outline',
      color: 'var(--primary-color)',
      bgColor: `color-mix(in srgb, var(--primary-color) ${isDark ? '20%' : '10%'}, transparent)`
    }
  ];
});

// Methods
const handleQuickAction = (actionId) => {
  const actions = {
    backup: () => openBackupRestore(),
    sync: () => openSyncSettings(),
    print: () => openPrintSettings(),
    help: () => openHelpCenter()
  };
  actions[actionId]?.();
};

const toggleNotifications = (event) => {
  notificationsEnabled.value = event.detail.checked;
  localStorage.setItem('notifications', JSON.stringify(notificationsEnabled.value));
  showToastMessage(
      notificationsEnabled.value
          ? t('settings.notificationsEnabled')
          : t('settings.notificationsDisabled')
  );
};

const toggleAutoBackup = (event) => {
  autoBackupEnabled.value = event.detail.checked;
  localStorage.setItem('autoBackup', JSON.stringify(autoBackupEnabled.value));
  showToastMessage(
      autoBackupEnabled.value
          ? t('settings.autoBackupEnabled')
          : t('settings.autoBackupDisabled')
  );
};



const openSyncSettings = () => {
  router.push('/settings/sync');
};

const openCurrencySettings = () => {
  router.push('/settings/currency');
};

const openTaxSettings = () => {
  router.push('/settings/tax');
};

const openInvoiceSettings = () => {
  router.push('/settings/invoice');
};

const openPrintSettings = () => {
  router.push('/printer_connect');
};

const openBackupRestore = () => {
  router.push('/settings/backup');
};


const openBiometricSettings = () => {
  router.push('/settings/biometric');
};

const openHelpCenter = () => {
  router.push('/help');
};


const checkForUpdates = async () => {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
    updateAvailable.value = true;
    showToastMessage(t('settings.updateChecked'));
  }, 1500);
};

const updateApp = () => {
  showToastMessage(t('settings.updating'));
};

const confirmLogout = () => {
  if (confirm(t('settings.logoutConfirm'))) {
    localStorage.clear();
    router.push('/login');
  }
};

const showToastMessage = (message) => {
  toastMessage.value = message;
  showToast.value = true;
};

onIonViewWillEnter(async () => {
  await getU();
  await getB();
});
</script>

<style scoped>
/* One UI 8.1 Styles with CSS Variables */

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

/* Profile Card */
.oneui-profile-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  margin-bottom: var(--space-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
}

.profile-avatar-section {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.avatar-wrapper {
  position: relative;
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary-contrast);
  box-shadow: var(--shadow-md);
}

.pro-badge {
  position: absolute;
  bottom: -6px;
  right: -6px;
  background: linear-gradient(135deg, var(--warning-color) 0%, var(--warning-color) 100%);
  color: var(--ion-text-color);
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-semibold);
  display: flex;
  align-items: center;
  gap: 2px;
  box-shadow: var(--shadow-sm);
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 4px;
  line-height: 1.2;
}

.profile-email {
  font-size: var(--font-size-md);
  color: var(--medium-color);
  margin: 0 0 2px;
}

.profile-business {
  font-size: var(--font-size-md);
  color: var(--ion-color-primary);
  font-weight: var(--font-weight-medium);
  margin: 0;
}

/* Quick Actions Grid */
.quick-actions-grid {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  margin-bottom: var(--space-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
}

.section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin-bottom: var(--space-lg);
  letter-spacing: -0.3px;
}

.actions-container {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-lg);
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
  cursor: pointer;
  padding: var(--space-md) 0;
  border-radius: var(--radius-lg);
  transition: all var(--transition-fast) var(--animation-easing-default);
}

.action-item:hover {
  background-color: var(--customer-item-hover);
}

.action-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.action-icon-wrapper ion-icon {
  font-size: 24px;
}

.action-label {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  text-align: center;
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

.oneui-toggle {
  --handle-width: 24px;
  --handle-height: 24px;
  --handle-border-radius: var(--radius-full);
  --handle-box-shadow: var(--shadow-sm);
  --background: var(--button-background);
  --background-checked: var(--ion-color-primary);
  --handle-background: var(--ion-color-primary-contrast);
  --handle-background-checked: var(--ion-color-primary-contrast);
  --handle-spacing: 2px;
  width: 52px;
  height: 28px;
}

/* Bottom Section */
.bottom-section {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  margin-top: var(--space-lg);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
}

.version-info {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  margin-bottom: var(--space-lg);
}

.app-logo {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  background: linear-gradient(135deg, var(--ion-color-primary) 0%, var(--ion-color-primary-shade) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-logo ion-icon {
  font-size: 32px;
  color: var(--ion-color-primary-contrast);
}

.version-details {
  flex: 1;
}

.version-details h4 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 4px;
}

.version-details p {
  font-size: var(--font-size-md);
  color: var(--medium-color);
  margin: 0 0 8px;
}

.update-available {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-size-sm);
  color: var(--success-color);
  font-weight: var(--font-weight-medium);
}

.update-btn {
  --border-color: var(--success-color);
  --color: var(--success-color);
  --border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
}

.check-btn {
  --color: var(--ion-color-primary);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
}

.logout-btn {
  --border-radius: var(--radius-lg);
  --border-color: var(--danger-color);
  --color: var(--danger-color);
  --border-width: 1px;
  height: 48px;
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-md);
}

/* Responsive */
@media (min-width: 768px) {
  .oneui-container {
    padding: var(--space-xl);
  }

  .actions-container {
    grid-template-columns: repeat(8, 1fr);
  }

  .quick-actions-grid,
  .settings-section {
    max-width: 600px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
  }
}

/* Animations */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.oneui-profile-card,
.quick-actions-grid,
.settings-section {
  animation: fadeInUp var(--animation-duration-medium) var(--animation-easing-default);
}

.settings-section:nth-child(1) { animation-delay: 0.1s; }
.settings-section:nth-child(2) { animation-delay: 0.15s; }
.settings-section:nth-child(3) { animation-delay: 0.2s; }
.settings-section:nth-child(4) { animation-delay: 0.25s; }
.settings-section:nth-child(5) { animation-delay: 0.3s; }
.settings-section:nth-child(6) { animation-delay: 0.35s; }
.bottom-section { animation-delay: 0.4s; }

/* High Contrast Support */
@media (prefers-contrast: high) {
  .settings-item::after {
    background: var(--ion-text-color);
    opacity: 0.3;
  }
}
</style>