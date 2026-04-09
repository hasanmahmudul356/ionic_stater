<template>
  <ion-page>
    <!-- Header -->
    <custom-header :title="t('cashbox.title')"/>

    <ion-content class="dashboard-content" :fullscreen="true">
      <!-- Main Content Container -->
      <div class="main-container">
        <!-- Balance Cards Row -->
        <div class="balance-section">
          <ion-card class="balance-card">
            <ion-card-content class="balance-card-content">
              <div class="balance-header">
                <ion-text class="balance-title">{{ $t('cashbox.availableBalance') }}</ion-text>
                <ion-button fill="clear" class="visibility-toggle" @click="toggleVisibility">
                  <ion-icon :icon="visibilityIcon" slot="icon-only"></ion-icon>
                </ion-button>
              </div>

              <div class="balance-amount">
                <ion-text class="currency">{{ $t('common.currency') }}</ion-text>
                <ion-text :class="['amount', { blurred: balanceHidden }]">
                  {{ showValues ? formatNumber(mainCash) : '••••••' }}
                </ion-text>
              </div>
            </ion-card-content>
          </ion-card>

          <div class="quick-stats-container">
            <ion-card class="quick-stat-card income-card">
              <ion-card-content class="stat-card-content">
                <div class="stat-details">
                  <ion-text class="stat-value">{{ showValues ? $t('common.currency') + formatNumber(todayIncome) : $t('common.currency') + '•••' }}</ion-text>
                  <ion-text class="stat-label">{{ $t('cashbox.todayIn') }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>

            <ion-card class="quick-stat-card expense-card">
              <ion-card-content class="stat-card-content">
                <div class="stat-details">
                  <ion-text class="stat-value">{{ showValues ? $t('common.currency') + formatNumber(todayExpense) : $t('common.currency') + '•••' }}</ion-text>
                  <ion-text class="stat-label">{{ $t('cashbox.todayOut') }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </div>
        </div>

        <!-- Cash Box Reconciliation Section -->
        <div class="section-container">
          <ion-card class="cashbox-card">
            <ion-card-content class="cashbox-content">
              <div class="cashbox-header">
                <div class="cashbox-title-section">
                  <ion-text class="cashbox-title">{{ $t('cashbox.reconcile') }}</ion-text>
                  <ion-text class="cashbox-subtitle">{{ $t('cashbox.checkPhysicalCash') }}</ion-text>
                </div>
                <div class="cashbox-status" :class="cashBoxStatusClass">
                  {{ cashBoxStatusText }}
                </div>
              </div>

              <div class="cashbox-summary">
                <div class="cashbox-row">
                  <ion-text class="cashbox-label">{{ $t('cashbox.systemBalance') }}:</ion-text>
                  <ion-text class="cashbox-value">{{ showValues ? $t('common.currency') + formatNumber(mainCash) : $t('common.currency') + '•••' }}</ion-text>
                </div>
                <div class="cashbox-row">
                  <ion-text class="cashbox-label">{{ $t('cashbox.physicalCash') }}:</ion-text>
                  <ion-text class="cashbox-value">{{ showValues ? $t('common.currency') + formatNumber(physicalCash) : $t('common.currency') + '•••' }}</ion-text>
                </div>
                <div class="cashbox-row difference-row" :class="differenceClass">
                  <ion-text class="cashbox-label">{{ $t('cashbox.difference') }}:</ion-text>
                  <ion-text class="cashbox-value">{{ formatNumber(Math.abs(cashBoxDifference)) }}</ion-text>
                </div>
              </div>

              <!-- Reconciliation Actions -->
              <div class="reconcile-actions">
                <ion-button expand="block" class="reconcile-button" @click="openReconcileModal">
                  <ion-icon :icon="calculatorOutline" slot="start"></ion-icon>
                  {{ $t('cashbox.reconcileNow') }}
                </ion-button>
                <ion-button expand="block" fill="clear" class="history-button" @click="router.push('/reconcile_history')">
                  <ion-icon :icon="timeOutline" slot="start"></ion-icon>
                  {{ $t('cashbox.viewHistory') }}
                </ion-button>
              </div>
            </ion-card-content>
          </ion-card>
        </div>

        <!-- Receivables & Payables -->
        <div class="section-container">
          <div class="section-header">
            <ion-text class="section-title">{{ $t('cashbox.balances') }}</ion-text>
          </div>

          <div class="balance-cards-container">
            <ion-card class="balance-type-card receivable-card" button @click="router.push('/receivables')">
              <ion-card-content class="balance-card-content">
                <div class="balance-type-header">
                  <div class="balance-type-info">
                    <ion-text class="balance-type-title">{{ $t('cashbox.receivables') }}</ion-text>
                    <ion-text class="balance-type-subtitle">{{ $t('common.people', { count: 12 }) }}</ion-text>
                  </div>
                  <div class="balance-trend positive">+2%</div>
                </div>
                <div class="balance-type-amount">{{ showValues ? $t('common.currency') + formatNumber(45000) : $t('common.currency') + '•••' }}</div>
              </ion-card-content>
            </ion-card>

            <ion-card class="balance-type-card payable-card" button @click="router.push('/payables')">
              <ion-card-content class="balance-card-content">
                <div class="balance-type-header">
                  <div class="balance-type-info">
                    <ion-text class="balance-type-title">{{ $t('cashbox.payables') }}</ion-text>
                    <ion-text class="balance-type-subtitle">{{ $t('common.people', { count: 8 }) }}</ion-text>
                  </div>
                  <div class="balance-trend negative">-5%</div>
                </div>
                <div class="balance-type-amount">{{ showValues ? $t('common.currency') + formatNumber(23800) : $t('common.currency') + '•••' }}</div>
              </ion-card-content>
            </ion-card>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="section-container">
          <div class="section-header">
            <ion-text class="section-title">{{ $t('cashbox.recentTransactions') }}</ion-text>
          </div>

          <div class="transactions-container">
            <ion-card v-for="transaction in recentTransactions" :key="transaction.id"
                      class="transaction-card" button @click="router.push(`/transaction/${transaction.id}`)">
              <ion-card-content class="transaction-content">
                <div class="transaction-details">
                  <div class="transaction-main">
                    <ion-text class="transaction-title">{{ $t(transaction.titleKey) }}</ion-text>
                    <ion-text class="transaction-amount" :class="transaction.type">
                      {{ transaction.type === 'income' ? '+' : '-' }}{{ $t('common.currency') }}{{ transaction.amount }}
                    </ion-text>
                  </div>
                  <div class="transaction-meta">
                    <ion-text class="transaction-time">{{ transaction.time }}</ion-text>
                    <ion-text class="transaction-status" :class="transaction.color">
                      {{ $t(`cashbox.${transaction.status}`) }}
                    </ion-text>
                  </div>
                </div>
              </ion-card-content>
            </ion-card>
          </div>
        </div>
      </div>

      <!-- Bottom Sheet Modal for Reconciliation -->
      <ion-modal
          :is-open="isReconcileModalOpen"
          @didDismiss="closeReconcileModal"
          :breakpoints="[ 0.8]"
          :initial-breakpoint="0.9"
          class="bottom-sheet-modal"
      >
        <div class="modal-content-wrapper">

          <div class="modal-header">
            <h2 class="modal-title">{{ $t('cashbox.reconcileCash') }}</h2>
            <ion-button fill="clear" @click="closeReconcileModal" class="close-button">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>

          <div class="modal-body">
            <!-- System Balance Display -->
            <div class="balance-info">
              <div class="info-row">
                <span class="info-label">{{ $t('cashbox.systemBalance') }}:</span>
                <span class="info-value">{{ $t('common.currency') }}{{ formatNumber(mainCash) }}</span>
              </div>
            </div>

            <!-- Direct Cash Input -->
            <div class="input-section">
              <my-input
                  type="number"
                  :label="$t('cashbox.physicalCashAmount')"
                  v-model="physicalCashInput"
                  placeholder="0.00"
                  @ion-input="calculateDifference"
              />
            </div>

            <!-- Difference Display -->
            <div v-if="physicalCashInput" class="difference-info" :class="differenceClass">
              <div class="info-row">
                <span class="info-label">{{ $t('cashbox.difference') }}:</span>
                <span class="info-value">{{ formatNumber(Math.abs(cashDifference)) }}</span>
              </div>
              <div class="difference-status" :class="differenceClass">
                {{ differenceStatus }}
              </div>
            </div>

            <!-- Notes Section (Optional) -->
            <div class="notes-section">
              <my-textarea
                  :label="$t('cashbox.notes')"
                  v-model="reconcileNotes"
                  :placeholder="$t('cashbox.notesPlaceholder')"
                  :rows="2"
              />
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="">
            <ion-button expand="block" class="confirm-button" @click="updatePhysicalCash" :disabled="!isValidReconciliation">
              {{ $t('cashbox.updatePhysicalCash') }}
            </ion-button>
            <ion-button expand="block" fill="clear" class="cancel-button" @click="closeReconcileModal">
              {{ $t('common.cancel') }}
            </ion-button>
          </div>

          <my-footer/>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonContent, IonText, IonIcon, IonButton,
  IonCard, IonCardContent, IonModal
} from '@ionic/vue';
import {
  eyeOutline, eyeOffOutline, calculatorOutline, timeOutline,
  closeOutline
} from 'ionicons/icons';
import {CustomHeader, MyInput, MyTextarea} from "@/components";
import MyFooter from "@/components/MyFooter.vue";

const router = useRouter();
const { t, locale } = useI18n();

// State
const balanceHidden = ref(false);
const showValues = ref(true);
const isReconcileModalOpen = ref(false);
const physicalCashInput = ref('');
const reconcileNotes = ref('');

// Cash Box Data
const mainCash = ref(12500);
const physicalCash = ref(12000);

// Computed Properties
const visibilityIcon = computed(() => balanceHidden.value ? eyeOffOutline : eyeOutline);

const todayIncome = computed(() => 4250);
const todayExpense = computed(() => 1850);

const cashBoxDifference = computed(() => {
  return physicalCash.value - mainCash.value;
});

const cashDifference = computed(() => {
  const inputAmount = parseFloat(physicalCashInput.value) || 0;
  return inputAmount - mainCash.value;
});

const differenceStatus = computed(() => {
  const diff = cashDifference.value;
  if (diff === 0) return t('cashbox.matched');
  if (diff > 0) return t('cashbox.surplus', { amount: formatNumber(diff) });
  return t('cashbox.shortage', { amount: formatNumber(Math.abs(diff)) });
});

const cashBoxStatusClass = computed(() => {
  if (cashBoxDifference.value === 0) return 'matched';
  if (cashBoxDifference.value > 0) return 'surplus';
  return 'shortage';
});

const cashBoxStatusText = computed(() => {
  if (cashBoxDifference.value === 0) return t('cashbox.matched');
  if (cashBoxDifference.value > 0) return t('cashbox.surplus', { amount: formatNumber(cashBoxDifference.value) });
  return t('cashbox.shortage', { amount: formatNumber(Math.abs(cashBoxDifference.value)) });
});

const differenceClass = computed(() => {
  const diff = cashDifference.value;
  if (diff === 0) return 'matched';
  if (diff > 0) return 'surplus';
  return 'shortage';
});

const isValidReconciliation = computed(() => {
  return physicalCashInput.value && parseFloat(physicalCashInput.value) >= 0;
});

// Recent Transactions
const recentTransactions = computed(() => [
  {
    id: 1,
    titleKey: 'cashbox.customerSale',
    amount: '12,500',
    time: t('time.minutesAgo', { minutes: 10 }),
    type: 'income',
    status: 'completed',
    color: 'success'
  },
  {
    id: 2,
    titleKey: 'cashbox.supplierPayment',
    amount: '8,500',
    time: t('time.minutesAgo', { minutes: 45 }),
    type: 'expense',
    status: 'completed',
    color: 'success'
  },
  {
    id: 3,
    titleKey: 'cashbox.ownerDeposit',
    amount: '20,000',
    time: t('time.hoursAgo', { hours: 2 }),
    type: 'income',
    status: 'pending',
    color: 'warning'
  },
  {
    id: 4,
    titleKey: 'cashbox.shopExpense',
    amount: '3,500',
    time: t('time.hoursAgo', { hours: 3 }),
    type: 'expense',
    status: 'completed',
    color: 'success'
  }
]);

// Methods
const formatNumber = (num: number | string) => {
  const value = typeof num === 'string' ? parseFloat(num) || 0 : num;
  return value.toLocaleString(locale.value, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

const toggleVisibility = () => {
  balanceHidden.value = !balanceHidden.value;
  showValues.value = !showValues.value;
};

const calculateDifference = () => {
  // This will trigger the computed properties update
  console.log('Input changed:', physicalCashInput.value);
};

// Reconciliation Methods
const openReconcileModal = () => {
  physicalCashInput.value = '';
  reconcileNotes.value = '';
  isReconcileModalOpen.value = true;
};

const closeReconcileModal = () => {
  isReconcileModalOpen.value = false;
};

const updatePhysicalCash = () => {
  const physicalAmount = parseFloat(physicalCashInput.value);
  physicalCash.value = physicalAmount;
  closeReconcileModal();
  // Optional: Show success message
};
</script>

<style scoped>
/* Main Layout */
.main-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Balance Section */
.balance-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.balance-card {
  background: var(--card-background);
  border-radius: 20px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--card-border);
  margin: 0;
}

.balance-card-content {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.balance-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.balance-title {
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.8;
  font-weight: 500;
}

.visibility-toggle {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--button-background);
  border-radius: 50%;
  margin: 0;
  min-height: 36px;
}

.visibility-toggle:hover {
  background: var(--customer-item-hover);
}

.balance-amount {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.currency {
  font-size: 32px;
  font-weight: 600;
  color: var(--ion-color-primary);
}

.amount {
  font-size: 40px;
  font-weight: 700;
  color: var(--ion-text-color);
  font-family: 'JetBrains Mono', monospace;
  letter-spacing: 0.5px;
  transition: all 0.3s ease;
}

.amount.blurred {
  filter: blur(8px);
  letter-spacing: 4px;
}

/* Quick Stats */
.quick-stats-container {
  display: flex;
  gap: 12px;
}

.quick-stat-card {
  flex: 1;
  background: var(--card-background);
  border-radius: 16px;
  border: 1px solid var(--card-border);
  margin: 0;
}

.stat-card-content {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.stat-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--ion-text-color);
  font-family: 'JetBrains Mono', monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stat-label {
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.7;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Cash Box Card */
.section-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.cashbox-card {
  background: var(--card-background);
  border-radius: 16px;
  border: 1px solid var(--card-border);
  margin: 0;
  transition: all 0.2s ease;
}

.cashbox-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--ion-color-primary);
}

.cashbox-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.cashbox-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.cashbox-title-section {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.cashbox-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.cashbox-subtitle {
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.7;
}

.cashbox-status {
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.cashbox-status.matched {
  background: var(--transaction-badge-success);
  color: var(--success-color);
}

.cashbox-status.surplus {
  background: rgba(255, 193, 7, 0.2);
  color: var(--warning-color);
}

.cashbox-status.shortage {
  background: rgba(235, 68, 90, 0.2);
  color: var(--danger-color);
}

.cashbox-summary {
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--card-background);
}

.cashbox-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 0;
}

.cashbox-row:not(:last-child) {
  border-bottom: 1px solid var(--divider-color);
}

.cashbox-row.difference-row {
  padding-top: 12px;
  border-top: 1px solid var(--divider-color);
  margin-top: 4px;
}

.cashbox-label {
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.8;
}

.cashbox-value {
  font-size: 16px;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
}

.cashbox-row.difference-row.matched .cashbox-value {
  color: var(--success-color);
}

.cashbox-row.difference-row.surplus .cashbox-value {
  color: var(--warning-color);
}

.cashbox-row.difference-row.shortage .cashbox-value {
  color: var(--danger-color);
}

/* Reconcile Actions */
.reconcile-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
}

.reconcile-button {
  --border-radius: 12px;
  height: 48px;
  font-size: 14px;
  font-weight: 600;
  margin: 0;
}

.history-button {
  --border-radius: 12px;
  height: 44px;
  font-size: 14px;
  margin: 0;
  --color: var(--ion-color-medium);
}

/* Section Header */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 4px;
}

.section-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--ion-text-color);
}

/* Balance Cards */
.balance-cards-container {
  display: flex;
  gap: 12px;
}

.balance-type-card {
  flex: 1;
  background: var(--card-background);
  border-radius: 16px;
  border: 1px solid var(--card-border);
  margin: 0;
  transition: all 0.2s ease;
}

.balance-type-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.balance-card-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.balance-type-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.balance-type-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
}

.balance-type-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.balance-type-subtitle {
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.7;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.balance-type-amount {
  font-size: 20px;
  font-weight: 700;
  color: var(--ion-text-color);
  font-family: 'JetBrains Mono', monospace;
}

.balance-trend {
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

.balance-trend.positive {
  background: var(--transaction-income-bg);
  color: var(--success-color);
}

.balance-trend.negative {
  background: var(--transaction-expense-bg);
  color: var(--danger-color);
}

/* Transactions */
.transactions-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.transaction-card {
  background: var(--card-background);
  border-radius: 16px;
  border: 1px solid var(--card-border);
  margin: 0;
  transition: all 0.2s ease;
}

.transaction-card:hover {
  background: var(--transaction-hover-bg);
  transform: translateX(2px);
  box-shadow: var(--shadow-md);
}

.transaction-content {
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.transaction-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.transaction-main {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.transaction-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.transaction-amount {
  font-size: 16px;
  font-weight: 600;
  font-family: 'JetBrains Mono', monospace;
  flex-shrink: 0;
}

.transaction-amount.income {
  color: var(--success-color);
}

.transaction-amount.expense {
  color: var(--danger-color);
}

.transaction-meta {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
}

.transaction-time {
  color: var(--ion-text-color);
  opacity: 0.7;
}

.transaction-status {
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
}

.transaction-status.success {
  background: var(--transaction-badge-success);
  color: var(--success-color);
}

.transaction-status.warning {
  background: var(--transaction-badge-pending);
  color: var(--warning-color);
}

/* Bottom Sheet Modal Styles */
.bottom-sheet-modal {
  --border-radius: 20px 20px 0 0;
  --background: var(--card-background);
}

.bottom-sheet-modal::part(content) {
  border-radius: 20px 20px 0 0;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
}

.modal-content-wrapper {
  padding: 16px 20px 24px;
  background: var(--card-background);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0;
}

.close-button {
  --padding-start: 8px;
  --padding-end: 8px;
  margin: 0;
  --color: var(--ion-color-medium);
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.balance-info {
  background: var(--button-background);
  border-radius: 12px;
  padding: 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 16px;
  color: var(--ion-text-color);
  opacity: 0.8;
}

.info-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-color-primary);
  font-family: 'JetBrains Mono', monospace;
}

.input-section {
  margin-top: 4px;
}

.cash-input {
  --padding-start: 16px;
  --padding-end: 16px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
}

.difference-info {
  background: var(--button-background);
  border-radius: 12px;
  padding: 16px;
  border-left: 4px solid;
}

.difference-info.matched {
  border-left-color: var(--success-color);
}

.difference-info.surplus {
  border-left-color: var(--warning-color);
}

.difference-info.shortage {
  border-left-color: var(--danger-color);
}

.difference-info .info-row {
  margin-bottom: 8px;
}

.difference-info .info-value {
  color: var(--ion-text-color);
}

.difference-status {
  font-size: 14px;
  font-weight: 600;
  text-align: center;
  padding: 4px 0;
}

.difference-status.matched {
  color: var(--success-color);
}

.difference-status.surplus {
  color: var(--warning-color);
}

.difference-status.shortage {
  color: var(--danger-color);
}

.notes-section {
  margin-top: 8px;
}

.modal-footer {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.confirm-button {
  --border-radius: 12px;
  height: 50px;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.cancel-button {
  --border-radius: 12px;
  height: 44px;
  font-size: 15px;
  margin: 0;
  --color: var(--ion-color-medium);
}

/* Responsive */
@media (max-width: 360px) {
  .main-container {
    padding: 12px;
  }

  .amount {
    font-size: 32px;
  }

  .balance-type-amount {
    font-size: 24px;
  }

  .quick-stats-container {
    flex-direction: column;
  }

  .balance-cards-container {
    flex-direction: column;
  }
}

@media (min-width: 768px) {
  .main-container {
    max-width: 800px;
    margin: 0 auto;
  }

  .balance-section {
    flex-direction: row;
  }

  .balance-card {
    flex: 2;
  }

  .quick-stats-container {
    flex: 1;
    flex-direction: column;
  }

  .quick-stat-card {
    flex: 1;
  }
}
</style>