<template>
  <ion-page>
    <!-- Header -->
    <custom-header :title="$t('backup.title') "/>

    <ion-content class="backup-content" :fullscreen="true">
      <!-- Backup Status -->
      <div class="status-section">
        <div class="status-card">
          <div class="status-header">
            <ion-icon :icon="cloudDoneOutline" class="status-icon"></ion-icon>
            <h2 class="status-title">{{ $t('backup.statusTitle') }}</h2>
          </div>

          <ion-list lines="none" class="status-list">
            <ion-item class="status-item">
              <ion-icon :icon="timeOutline" slot="start" class="item-icon"></ion-icon>
              <ion-label>
                <div class="item-label">{{ $t('backup.lastBackup') }}</div>
                <div class="item-value">{{ lastBackupTime }}</div>
              </ion-label>
            </ion-item>

            <ion-item class="status-item">
              <ion-icon :icon="folderOutline" slot="start" class="item-icon"></ion-icon>
              <ion-label>
                <div class="item-label">{{ $t('backup.backupSize') }}</div>
                <div class="item-value">{{ backupSize }} MB</div>
              </ion-label>
            </ion-item>

            <ion-item class="status-item">
              <ion-icon :icon="locationOutline" slot="start" class="item-icon"></ion-icon>
              <ion-label>
                <div class="item-label">{{ $t('backup.location') }}</div>
                <div class="item-value">{{ backupLocation }}</div>
              </ion-label>
            </ion-item>
          </ion-list>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="actions-section">
        <div class="action-buttons">
          <ion-button
              expand="block"
              class="backup-btn"
              @click="startBackup"
              :disabled="isBackingUp"
          >
            <ion-icon :icon="cloudUploadOutline" slot="start"></ion-icon>
            {{ $t('backup.backupNow') }}
          </ion-button>

          <ion-button
              expand="block"
              fill="outline"
              class="restore-btn"
              @click="openRestoreDialog"
          >
            <ion-icon :icon="cloudDownloadOutline" slot="start"></ion-icon>
            {{ $t('backup.restoreBackup') }}
          </ion-button>
        </div>
      </div>

      <!-- Auto Backup Settings -->
      <div class="settings-section">
        <div class="settings-card">
          <div class="settings-header">
            <ion-icon :icon="settingsOutline" class="settings-icon"></ion-icon>
            <h2 class="settings-title">{{ $t('backup.autoBackup') }}</h2>
          </div>

          <ion-list lines="none" class="settings-list">
            <ion-item class="setting-item">
              <ion-icon :icon="syncOutline" slot="start" class="setting-icon"></ion-icon>
              <ion-label>
                <div class="setting-label">{{ $t('backup.enableAutoBackup') }}</div>
                <div class="setting-description">{{ $t('backup.autoBackupDesc') }}</div>
              </ion-label>
              <ion-toggle
                  :checked="autoBackupEnabled"
                  @ionChange="toggleAutoBackup"
                  color="primary"
              ></ion-toggle>
            </ion-item>

            <ion-item class="setting-item" :disabled="!autoBackupEnabled">
              <ion-icon :icon="wifiOutline" slot="start" class="setting-icon"></ion-icon>
              <ion-label>
                <div class="setting-label">{{ $t('backup.wifiOnly') }}</div>
                <div class="setting-description">{{ $t('backup.wifiOnlyDesc') }}</div>
              </ion-label>
              <ion-toggle
                  :checked="wifiOnly"
                  @ionChange="toggleWifiOnly"
                  :disabled="!autoBackupEnabled"
                  color="primary"
              ></ion-toggle>
            </ion-item>

            <ion-item class="setting-item" :disabled="!autoBackupEnabled">
              <ion-icon :icon="calendarOutline" slot="start" class="setting-icon"></ion-icon>
              <ion-label>
                <div class="setting-label">{{ $t('backup.frequency') }}</div>
              </ion-label>
              <ion-button
                  fill="clear"
                  @click="openFrequencySelect"
                  :disabled="!autoBackupEnabled"
              >
                <span class="frequency-value">{{ selectedFrequency }}</span>
                <ion-icon :icon="chevronDownOutline" slot="end"></ion-icon>
              </ion-button>
            </ion-item>
          </ion-list>
        </div>
      </div>

      <!-- Backup Progress -->
      <div class="progress-section" v-if="isBackingUp">
        <div class="progress-card">
          <div class="progress-header">
            <ion-icon :icon="cloudUploadOutline" class="progress-icon"></ion-icon>
            <h3 class="progress-title">{{ $t('backup.backingUp') }}</h3>
          </div>

          <div class="progress-content">
            <ion-progress-bar
                :value="backupProgress"
                class="progress-bar"
                color="primary"
            ></ion-progress-bar>

            <div class="progress-info">
              <span class="progress-percent">{{ Math.round(backupProgress * 100) }}%</span>
              <span class="progress-status">{{ backupStatusText }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Security Note -->
      <div class="security-section">
        <div class="security-card">
          <div class="security-header">
            <ion-icon :icon="lockClosedOutline" class="security-icon"></ion-icon>
            <h3 class="security-title">{{ $t('backup.security') }}</h3>
          </div>

          <div class="security-content">
            <p class="security-text">{{ $t('backup.securityMessage') }}</p>
          </div>
        </div>
      </div>

      <!-- Backup History -->
      <div class="history-section" v-if="backupHistory.length > 0">
        <div class="section-header">
          <h3 class="section-title">{{ $t('backup.recentBackups') }}</h3>
        </div>

        <ion-list lines="none"  class="backup-history-list">
          <ion-item
              v-for="backup in backupHistory"
              :key="backup.id"
              class="backup-history-item"
              button
              @click="viewBackupDetails(backup)"
          >
            <ion-icon
                :icon="backup.type === 'auto' ? syncOutline : cloudUploadOutline"
                slot="start"
                class="history-icon"
                :class="backup.type"
            ></ion-icon>

            <ion-label>
              <div class="history-date">{{ formatDate(backup.date) }}</div>
              <div class="history-meta">
                <span class="history-size">{{ backup.size }} MB</span>
                <span class="history-type">{{ backup.type === 'auto' ? $t('backup.auto') : $t('backup.manual') }}</span>
              </div>
            </ion-label>

            <ion-icon
                :icon="checkmarkCircleOutline"
                slot="end"
                color="success"
                v-if="backup.status === 'completed'"
            ></ion-icon>
            <ion-badge
                slot="end"
                color="warning"
                v-else-if="backup.status === 'failed'"
            >
              {{ $t('backup.failed') }}
            </ion-badge>
          </ion-item>
        </ion-list>
      </div>

      <!-- Empty History State -->
      <div class="empty-history" v-else>
        <ion-icon :icon="timeOutline" class="empty-icon"></ion-icon>
        <p class="empty-text">{{ $t('backup.noHistory') }}</p>
      </div>

      <!-- Floating Action Button -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button @click="startBackup" :disabled="isBackingUp">
          <ion-icon :icon="isBackingUp ? syncOutline : cloudUploadOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonPage,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonButton,
  IonToggle,
  IonProgressBar,
  IonFab,
  IonFabButton,
  IonBadge
} from '@ionic/vue';
import {
  cloudDoneOutline,
  cloudUploadOutline,
  cloudDownloadOutline,
  timeOutline,
  folderOutline,
  locationOutline,
  settingsOutline,
  syncOutline,
  wifiOutline,
  calendarOutline,
  lockClosedOutline,
  chevronDownOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';
import CustomHeader from "@/components/CustomHeader.vue";

const { t, locale } = useI18n();

// State
const isBackingUp = ref(false);
const backupProgress = ref(0);
const autoBackupEnabled = ref(true);
const wifiOnly = ref(true);
const selectedFrequency = ref(t('backup.daily'));
const lastBackupTime = ref('2024-12-28 14:30');
const backupSize = ref('12.4');
const backupLocation = ref(t('backup.cloud'));
const currentLanguage = ref(locale.value);

// Data
const backupHistory = ref([
  {
    id: 1,
    date: '2024-12-28T14:30:00',
    size: '12.4',
    type: 'auto',
    status: 'completed'
  },
  {
    id: 2,
    date: '2024-12-27T10:15:00',
    size: '12.2',
    type: 'manual',
    status: 'completed'
  },
  {
    id: 3,
    date: '2024-12-26T02:00:00',
    size: '12.1',
    type: 'auto',
    status: 'completed'
  },
  {
    id: 4,
    date: '2024-12-25T18:45:00',
    size: '12.0',
    type: 'manual',
    status: 'failed'
  }
]);


const backupStatusText = computed(() => {
  if (backupProgress.value < 0.3) return t('backup.preparing');
  if (backupProgress.value < 0.6) return t('backup.uploading');
  if (backupProgress.value < 0.9) return t('backup.encrypting');
  return t('backup.finalizing');
});

const startBackup = () => {
  if (isBackingUp.value) return;

  isBackingUp.value = true;
  backupProgress.value = 0;

  const interval = setInterval(() => {
    backupProgress.value += 0.05;

    if (backupProgress.value >= 1) {
      clearInterval(interval);
      setTimeout(() => {
        isBackingUp.value = false;
        backupProgress.value = 0;

        // Add to history
        backupHistory.value.unshift({
          id: Date.now(),
          date: new Date().toISOString(),
          size: (Math.random() * 0.5 + 12).toFixed(1),
          type: 'manual',
          status: 'completed'
        });

        // Update last backup time
        lastBackupTime.value = new Date().toLocaleString(currentLanguage.value, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        console.log(t('backup.completed'));
      }, 500);
    }
  }, 300);
};

const openRestoreDialog = () => {
  console.log('Open restore dialog');
  console.log(t('backup.restorePrompt'));
};

const toggleAutoBackup = (event: any) => {
  autoBackupEnabled.value = event.detail.checked;
  console.log(t('backup.autoBackup') + ':', autoBackupEnabled.value);
};

const toggleWifiOnly = (event: any) => {
  wifiOnly.value = event.detail.checked;
  console.log(t('backup.wifiOnly') + ':', wifiOnly.value);
};

const openFrequencySelect = () => {
  console.log('Open frequency select');
  // In a real app, this would open a modal or action sheet
  const frequencies = [t('backup.daily'), t('backup.weekly'), t('backup.monthly')];
  const currentIndex = frequencies.indexOf(selectedFrequency.value);
  const nextIndex = (currentIndex + 1) % frequencies.length;
  selectedFrequency.value = frequencies[nextIndex];
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(currentLanguage.value, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

const viewBackupDetails = (backup: any) => {
  console.log('View backup details:', backup);
  console.log(t('backup.viewingBackup'));
};

// Initialize
onMounted(() => {
  const savedLanguage = localStorage.getItem('language');
  if (savedLanguage) {
    locale.value = savedLanguage;
    currentLanguage.value = savedLanguage;
  }

  // Format initial backup time
  const date = new Date(lastBackupTime.value);
  lastBackupTime.value = date.toLocaleString(currentLanguage.value, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
});
</script>

<style scoped>

/* Status Section */
.status-section {
  padding: var(--space-xl) var(--space-lg) var(--space-lg);
}

.status-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
}

.status-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.status-icon {
  font-size: 32px;
  color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  width: 56px;
  height: 56px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.status-list {
  background: transparent;
}

.status-item {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
  --min-height: 56px;
  border-bottom: 1px solid var(--divider-color);
}

.status-item:last-child {
  border-bottom: none;
}

.item-icon {
  font-size: 20px;
  color: var(--icon-color);
  margin-right: var(--space-md);
}

.item-label {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.7;
  margin-bottom: 2px;
  font-weight: var(--font-weight-medium);
}

.item-value {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  font-family: 'JetBrains Mono', var(--font-family);
}

/* Actions Section */
.actions-section {
  padding: 0 var(--space-lg) var(--space-xl);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.backup-btn {
  --border-radius: var(--radius-lg);
  --background: var(--ion-color-primary);
  --background-activated: var(--ion-color-primary-shade);
  --background-hover: var(--ion-color-primary-tint);
  height: 56px;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  text-transform: none;
  letter-spacing: 0;
}

.backup-btn:disabled {
  opacity: 0.7;
}

.restore-btn {
  --border-radius: var(--radius-lg);
  --border-color: var(--card-border);
  --color: var(--ion-text-color);
  --color-activated: var(--ion-text-color);
  --background: var(--button-background);
  --background-activated: var(--customer-item-hover);
  height: 56px;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  text-transform: none;
  letter-spacing: 0;
}

/* Settings Section */
.settings-section {
  padding: 0 var(--space-lg) var(--space-xl);
}

.settings-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--card-border);
}

.settings-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.settings-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.settings-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.settings-list {
  background: transparent;
}

.setting-item {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
  --min-height: 68px;
  border-bottom: 1px solid var(--divider-color);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item[disabled] {
  opacity: 0.5;
}

.setting-icon {
  font-size: 20px;
  color: var(--icon-color);
  margin-right: var(--space-md);
}

.setting-label {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.setting-description {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.7;
  line-height: 1.4;
}

.frequency-value {
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  font-weight: var(--font-weight-medium);
  padding: 0 var(--space-sm);
}

/* Progress Section */
.progress-section {
  padding: 0 var(--space-lg) var(--space-xl);
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.progress-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--card-border);
  border-left: 4px solid var(--ion-color-primary);
}

.progress-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
}

.progress-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

.progress-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.progress-content {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.progress-bar {
  height: 8px;
  border-radius: var(--radius-full);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.progress-percent {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary);
  font-family: 'JetBrains Mono', var(--font-family);
}

.progress-status {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.8;
  font-weight: var(--font-weight-medium);
}

/* Security Section */
.security-section {
  padding: 0 var(--space-lg) var(--space-xl);
}

.security-card {
  background: linear-gradient(135deg, rgba(var(--info-color-rgb, 33, 150, 243), 0.1) 0%, rgba(var(--info-color-rgb, 33, 150, 243), 0.05) 100%);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  border: 1px solid rgba(var(--info-color-rgb, 33, 150, 243), 0.2);
}

.security-header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-md);
}

.security-icon {
  font-size: 24px;
  color: var(--info-color);
}

.security-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.security-content {
  padding-left: 40px;
}

.security-text {
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  line-height: 1.5;
  margin: 0;
  opacity: 0.9;
}

/* History Section */
.history-section {
  padding: 0 var(--space-lg) var(--space-xl);
}

.section-header {
  margin-bottom: var(--space-md);
}

.section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}


.backup-history-list{
  --background: var(--card-background);
  --border-radius: var(--radius-lg);
}
.backup-history-item {
  --background: var(--card-background);
  --border-radius: var(--radius-lg);
  --inner-padding-end: var(--space-md);
  --padding-start: var(--space-md);
  --min-height: 64px;
  margin-bottom: var(--space-sm);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-sm);
  transition: var(--transition-fast);
}


.history-icon {
  font-size: 20px;
  margin-right: var(--space-md);
}

.history-icon.auto {
  color: var(--success-color);
}

.history-icon.manual {
  color: var(--ion-color-primary);
}

.history-date {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.history-meta {
  display: flex;
  gap: var(--space-lg);
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.7;
}

/* Empty History */
.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-xxl) var(--space-lg);
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

.empty-text {
  font-size: var(--font-size-lg);
  color: var(--empty-text-color);
  margin: 0;
  font-weight: var(--font-weight-medium);
}

/* FAB */
ion-fab-button {
  --background: var(--fab-background);
  --background-activated: var(--fab-hover);
  --background-hover: var(--fab-hover);
  --box-shadow: var(--shadow-lg);
  margin: 0 var(--space-lg) var(--space-xl) 0;
  width: 56px;
  height: 56px;
}

ion-fab-button ion-icon {
  font-size: 24px;
}

/* Responsive */
@media (max-width: 360px) {
  .page-title {
    font-size: var(--font-size-xxl);
  }

  .status-card,
  .settings-card,
  .progress-card,
  .security-card {
    padding: var(--space-lg);
  }
}

@media (max-height: 700px) {
  .backup-header ion-toolbar {
    min-height: 120px;
  }

  .status-section {
    margin-top: -30px;
  }
}

/* Dark mode adjustments */
@media (prefers-color-scheme: dark) {
  .security-card {
    background: linear-gradient(135deg, rgba(var(--info-color-rgb, 33, 150, 243), 0.15) 0%, rgba(var(--info-color-rgb, 33, 150, 243), 0.08) 100%);
  }

  .restore-btn {
    --background: rgba(255, 255, 255, 0.05);
  }
}
</style>