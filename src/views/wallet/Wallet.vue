<template>
  <ion-page>
    <ion-header class="custom-header">
      <ion-toolbar class="header-toolbar">
        <ion-grid class="header-content">
          <ion-row class="ion-align-items-center ion-justify-content-between">
            <!-- Left: Shop Selector -->
            <ion-col size="auto">
              <ion-button fill="clear" class="shop-selector" @click="openShopModal">
                <ion-icon :icon="chevronDown" slot="end"></ion-icon>
                <ion-label class="shop-name">Z Shop</ion-label>
              </ion-button>
            </ion-col>

            <!-- Right: Icons with Badge -->
            <ion-col size="auto">
              <ion-row class="header-right-section ion-align-items-center">
                <ion-col size="auto">
                  <ion-button fill="clear" class="icon-button" @click="onInboxClick">
                    <ion-icon :icon="mailOutline" class="header-icon"></ion-icon>
                    <ion-badge color="danger" class="notification-badge" v-if="unreadCount > 0">{{ unreadCount }}</ion-badge>
                  </ion-button>
                </ion-col>
                <ion-col size="auto">
                  <ion-button fill="clear" class="icon-button" @click="onHelpClick">
                    <ion-icon :icon="helpCircleOutline" class="header-icon"></ion-icon>
                  </ion-button>
                </ion-col>
              </ion-row>
            </ion-col>
          </ion-row>
        </ion-grid>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding" :fullscreen="true">
      <!-- Quick Actions Grid -->
      <ion-grid class="actions-grid">
        <ion-row>
          <ion-col size="3" class="action-col" v-for="action in quickActions" :key="action.id">
            <div class="action-item" @click="handleAction(action.id)">
              <div class="action-icon-circle" :style="{ background: action.color }">
                <ion-icon :icon="action.icon" />
              </div>
              <div class="action-label">{{ $t(`wallet.actions.${action.id}`) }}</div>
            </div>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Transaction Shortcut Strip -->
      <div class="transaction-strip">
        <div class="strip-item">
          <div class="strip-label">{{ $t('wallet.todayIn') }}</div>
          <div class="strip-amount income">+৳ 4,250</div>
        </div>
        <div class="divider"></div>
        <div class="strip-item">
          <div class="strip-label">{{ $t('wallet.todayOut') }}</div>
          <div class="strip-amount expense">-৳ 1,850</div>
        </div>
        <div class="divider"></div>
        <div class="strip-item">
          <div class="strip-label">{{ $t('wallet.balance') }}</div>
          <div class="strip-amount balance">৳ 12,500</div>
        </div>
      </div>

      <!-- Recent Transactions -->
      <div class="transactions-section">
        <div class="section-header">
          <h2>{{ $t('wallet.recentTransactions') }}</h2>
          <ion-button @click="router.push('/wallet_history')" fill="clear" size="small" class="view-all-btn">
            {{ $t('wallet.viewAll') }}
            <ion-icon :icon="chevronForwardOutline" slot="end" />
          </ion-button>
        </div>

        <ion-list class="transaction-list" lines="none">
          <ion-item
              v-for="transaction in recentTransactions"
              :key="transaction.id"
              class="transaction-item"
              @click="viewTransaction(transaction.id)"
          >
            <div class="item-content">
              <div class="transaction-icon" :style="{ background: transaction.iconColor }">
                <ion-icon :icon="transaction.icon" />
              </div>
              <div class="transaction-details">
                <div class="transaction-title">{{ $t(`wallet.transactions.${transaction.id}`) }}</div>
                <div class="transaction-meta">
                  <span class="transaction-date">{{ $t(`wallet.${transaction.date}`) }}</span>
                  <span class="transaction-time">{{ transaction.time }}</span>
                </div>
              </div>
              <div class="transaction-amount" :class="transaction.type">
                {{ transaction.type === 'income' ? '+' : '-' }}৳ {{ transaction.amount }}
              </div>
            </div>
          </ion-item>
        </ion-list>
      </div>
    </ion-content>

<!--    &lt;!&ndash; Floating Action Button &ndash;&gt;-->
<!--    <ion-fab vertical="bottom" horizontal="end" slot="fixed">-->
<!--      <ion-fab-button class="main-fab" @click="newTransaction">-->
<!--        <ion-icon :icon="addOutline" />-->
<!--      </ion-fab-button>-->
<!--    </ion-fab>-->
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonItem,
  IonIcon,
  IonButton,
  IonList,
  IonBadge,
  IonFab,
  IonFabButton, IonLabel
} from '@ionic/vue';
import {
  eyeOutline,
  eyeOffOutline,
  addOutline,
  walletOutline,
  sendOutline,
  cashOutline,
  documentTextOutline,
  chevronForwardOutline,
  phonePortraitOutline,
  storefrontOutline,
  personOutline,
  cardOutline,
  chevronDown, helpCircleOutline, mailOutline
} from 'ionicons/icons';
import router from "@/router/index.js";

const balanceHidden = ref(false);

const quickActions = [
  { id: 1, label: 'Add Money', icon: walletOutline, color: 'var(--ion-color-primary)' },
  { id: 2, label: 'Send Money', icon: sendOutline, color: 'var(--success-color)' },
  { id: 3, label: 'Cash Out', icon: cashOutline, color: 'var(--info-color)' },
  { id: 4, label: 'Statement', icon: documentTextOutline, color: 'var(--warning-color)' }
];

const recentTransactions = [
  {
    id: 1,
    title: 'Mobile Recharge',
    date: 'today',
    time: '10:30 AM',
    amount: '500.00',
    type: 'expense',
    icon: phonePortraitOutline,
    iconColor: 'var(--tag-color-5)'
  },
  {
    id: 2,
    title: 'Store Payment Received',
    date: 'today',
    time: '09:15 AM',
    amount: '4,250.00',
    type: 'income',
    icon: storefrontOutline,
    iconColor: 'var(--success-color)'
  },
  {
    id: 3,
    title: 'Money Sent to Rahim',
    date: 'yesterday',
    time: '08:45 PM',
    amount: '2,000.00',
    type: 'expense',
    icon: personOutline,
    iconColor: 'var(--info-color)'
  },
  {
    id: 4,
    title: 'Card Payment',
    date: 'yesterday',
    time: '03:20 PM',
    amount: '1,350.00',
    type: 'expense',
    icon: cardOutline,
    iconColor: 'var(--warning-color)'
  }
];

const handleAction = (actionId) => {
  console.log('Action clicked:', actionId);
};

const viewTransaction = (transactionId) => {
  console.log('View transaction:', transactionId);
};


</script>

<style scoped>


/* Header Styles */
.header-toolbar {
  --background: var(--header-background);
  --color: white;
  --border-width: 0;
  --border-color: transparent;
  /*min-height: 88px;*/
  /*border-radius: 0 0 20px 20px;*/
}

/*.header-content {*/
/*    height: 88px;*/
/*}*/

/* Shop Selector Styles */
.shop-selector {
  --padding-start: 10px;
  --padding-end: 10px;
  --border-radius: 20px;
  --background: var(--card-background);
  --color: var(--ion-text-color);
  margin: 0;
  height: 30px;
}

.shop-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--ion-text-color);
  letter-spacing: 0.3px;
}

/* Right Section Styles */
.header-right-section {
  margin: 0;
  padding: 0;
}

.icon-button {
  --padding-start: 8px;
  --padding-end: 8px;
  --border-radius: 12px;
  --color: white;
  margin: 0;
  height: 44px;
  width: 44px;
  position: relative;
}

.header-icon {
  font-size: 22px;
}

/* Notification Badge */
.notification-badge {
  position: absolute;
  top: -2px;
  right: -2px;
  font-size: 10px;
  font-weight: 600;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--header-background);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(231, 76, 60, 0.4);
  }
  70% {
    box-shadow: 0 0 0 6px rgba(231, 76, 60, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(231, 76, 60, 0);
  }
}
/* Quick Actions Grid */
.actions-grid {
  padding: var(--space-lg) 0;
}

.action-col {
  display: flex;
  justify-content: center;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  width: 100%;
  cursor: pointer;
}

.action-icon-circle {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
  transition: all var(--transition-fast) var(--animation-easing-default);
}

.action-icon-circle:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.action-icon-circle:active {
  transform: scale(0.95);
}

.action-icon-circle ion-icon {
  font-size: var(--font-size-xxl);
  color: white;
}

.action-label {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  text-align: center;
  line-height: 1.2;
}

/* Transaction Strip */
.transaction-strip {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: var(--space-lg) 0;
  margin: var(--space-sm) 0 var(--space-xl);
  display: flex;
  justify-content: space-around;
  align-items: center;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--card-border);
}

.strip-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  flex: 1;
}

.strip-label {
  font-size: var(--font-size-sm);
  color: var(--icon-color);
  font-weight: var(--font-weight-medium);
}

.strip-amount {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
}

.strip-amount.income {
  color: var(--success-color);
}

.strip-amount.expense {
  color: var(--danger-color);
}

.strip-amount.balance {
  color: var(--ion-text-color);
}

.divider {
  width: 1px;
  height: 30px;
  background: linear-gradient(to bottom, transparent, var(--divider-color), transparent);
}

/* Recent Transactions */
.transactions-section {
  background: var(--card-background);
  border-radius: var(--radius-xl) ;
  padding: var(--space-lg) var(--space-md);
  box-shadow: var(--shadow-lg);
  border-top: 1px solid var(--card-border);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.section-header h2 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

.view-all-btn {
  --color: var(--ion-color-primary);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
}

.transaction-list {
  background: transparent;
}

.transaction-item {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
  --min-height: 70px;
  margin-bottom: var(--space-md);
}

.transaction-item:last-child {
  margin-bottom: 0;
}

.item-content {
  display: flex;
  align-items: center;
  width: 100%;
  background: var(--input-background);
  border-radius: var(--radius-lg);
  padding: var(--space-md) var(--space-lg);
  border: 1px solid var(--card-border);
  transition: all var(--transition-fast) var(--animation-easing-default);
  cursor: pointer;
}

.item-content:hover {
  background: var(--transaction-hover-bg);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.item-content:active {
  transform: scale(0.99);
}

.transaction-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--space-lg);
  flex-shrink: 0;
}

.transaction-icon ion-icon {
  font-size: var(--font-size-xl);
  color: white;
}

.transaction-details {
  flex: 1;
}

.transaction-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  margin-bottom: var(--space-xs);
}

.transaction-meta {
  display: flex;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--icon-color);
}

.transaction-amount {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin-left: auto;
}

.transaction-amount.income {
  color: var(--success-color);
}

.transaction-amount.expense {
  color: var(--danger-color);
}

/* Floating Action Button */
.main-fab {
  --background: var(--ion-color-primary);
  --background-activated: color-mix(in srgb, var(--ion-color-primary) 80%, black);
  --background-hover: color-mix(in srgb, var(--ion-color-primary) 90%, white);
  --box-shadow: var(--shadow-lg);
  --border-radius: var(--radius-full);
  width: 56px;
  height: 56px;
  margin-bottom: var(--space-xl);
  margin-right: var(--space-lg);
}

.main-fab ion-icon {
  font-size: var(--font-size-xxl);
}

/* Dark theme specific adjustments */
@media (prefers-color-scheme: dark) {
  .wallet-card::before {
    background: radial-gradient(circle, rgba(255,255,255,0.05) 1%, transparent 1%);
  }

  .active-badge {
    --background: rgba(255, 255, 255, 0.15);
  }

  .transaction-strip {
    background: var(--stat-background);
  }
}

/* Light theme specific adjustments */
:root[theme="light"] .wallet-card,
.light .wallet-card {
  background: linear-gradient(145deg, var(--ion-color-primary) 0%, color-mix(in srgb, var(--ion-color-primary) 80%, white) 100%);
}

:root[theme="light"] .active-badge,
.light .active-badge {
  --background: rgba(0, 0, 0, 0.1);
  --color: white;
}

/* Responsive adjustments */
@media (max-width: 375px) {
  .action-icon-circle {
    width: 50px;
    height: 50px;
  }

  .action-icon-circle ion-icon {
    font-size: var(--font-size-xl);
  }

  .action-label {
    font-size: var(--font-size-xs);
  }

  .transaction-strip {
    padding: var(--space-md) 0;
  }

  .strip-amount {
    font-size: var(--font-size-md);
  }
}
</style>