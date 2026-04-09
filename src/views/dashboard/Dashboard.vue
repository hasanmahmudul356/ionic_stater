<script setup>
import {ref} from 'vue';
import {useRouter} from 'vue-router';

const router = useRouter();
import {
  IonContent, IonGrid, IonRow, IonCol, IonIcon, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonAvatar, IonLabel,  IonFabButton, IonFab,IonPage,onIonViewWillEnter} from '@ionic/vue';
import {cashOutline, receiptOutline, businessOutline, pricetag, cloudUploadOutline, chatbubbleOutline, ellipsisHorizontalOutline} from 'ionicons/icons';
import {cubeOutline, documentTextOutline, notificationsOutline, qrCodeOutline} from 'ionicons/icons';
import TabHeader from "@/components/TabHeader.vue";
import { useLocale} from "@/lib/index.js";


const tabHeaderRef = ref(null)


const {t} = useLocale();


const features = ref([
  {
    id: 1,
    key: 'multi_business',
    icon: businessOutline,
    color: '#4CAF50',
    label: t('multi_business')
  },
  {id: 2, key: 'products', icon: cubeOutline, color: '#F44336', label: t('stock_account')},
  {
    id: 3,
    key: 'business_notes',
    icon: documentTextOutline,
    color: '#FF9800',
    label: t('business_notes')
  },
  {id: 4, key: 'group_mail', icon: notificationsOutline, color: '#4CAF50', label: t('group_mail')},
]);

const onTransactionClick = (type) => {
  console.log('Transaction clicked:', type);
};

const onFeatureClick = (key) => {
  console.log('Feature clicked:', key);
  router.push(`/${key}`);
};


onIonViewWillEnter(() => {
  // ১️ fetchShops call
  tabHeaderRef.value?.fetchShops?.()

  // ২️⃣ loadBusinesses call
  tabHeaderRef.value?.shopModalRef?.loadBusinesses?.()
})

</script>

<template>
  <ion-page class="main_page">
    <!-- Header with ref and event listeners -->
    <tab-header
        :unreadCount="5"
        ref="tabHeaderRef"


    />
<!--    helpRoute="/help"-->
<!--    :showInbox="true"-->
<!--    :showHelp="true"-->
<!--    @shop-selected="onShopSelected"-->

    <ion-content :fullscreen="true">
      <!-- Summary Section -->
      <ion-card class="summary-section" :lines="'none'">
        <ion-card-header class="summary-card-header">
          <ion-card-title class="section-title">{{ t('total_summary') }}</ion-card-title>
        </ion-card-header>
        <ion-card-content class="summary-card-content">
          <ion-grid>
            <ion-row class="ion-justify-content-center">
              <ion-col size="4">
                <div class="summary-item">
                  <div class="summary-amount red">৮৯০</div>
                  <div class="summary-label">{{ t('payable') }}</div>
                </div>
              </ion-col>
              <ion-col size="4">
                <div class="summary-item">
                  <div class="summary-amount green">৮০</div>
                  <div class="summary-label">{{ t('receivable') }}</div>
                </div>
              </ion-col>
              <ion-col size="4">
                <div class="summary-item">
                  <div class="summary-amount red">৮৯০</div>
                  <div class="summary-label">{{ t('balance') }}</div>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>



      <!-- Today's Summary -->
      <ion-card class="summary-section-today" :lines="'none'">
        <ion-card-header class="summary-today-header">
          <ion-card-title class="section-title">{{ t('today_summary') }}</ion-card-title>
        </ion-card-header>
        <ion-card-content class="summary-today-content">
          <ion-grid>
            <ion-row class="ion-justify-content-center">
              <ion-col size="3">
                <div class="summary-item-today">
                  <div class="summary-amount-today warning">৮৯০</div>
                  <div class="summary-label-today">{{ t('total_sales') }}</div>
                </div>
              </ion-col>
              <ion-col size="3">
                <div class="summary-item-today">
                  <div class="summary-amount-today green">৮০</div>
                  <div class="summary-label-today">{{ t('total_cash') }}</div>
                </div>
              </ion-col>
              <ion-col size="3">
                <div class="summary-item-today">
                  <div class="summary-amount-today green">৮৯০</div>
                  <div class="summary-label-today">{{ t('total_received') }}</div>
                </div>
              </ion-col>
              <ion-col size="3">
                <div class="summary-item-today">
                  <div class="summary-amount-today warning">৮৯০</div>
                  <div class="summary-label-today">{{ t('total_paid') }}</div>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>
      <!-- Feature Grid -->
      <ion-card class="summary-section">
        <ion-card-content>
          <ion-row>
            <ion-col size="3" v-for="feature in features" :key="feature.id">
              <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature.key)">
                <div class="feature-content">
                  <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                  <div class="feature-label">{{ feature.label }}</div>
                </div>
              </ion-button>
            </ion-col>
          </ion-row>
        </ion-card-content>
      </ion-card>

      <!-- Transactions Section -->
      <ion-card class="customer-section" :lines="'none'">
        <ion-card-header class="customer-card-header">
          <ion-card-title class="section-title">{{ t('transactions') }}</ion-card-title>
        </ion-card-header>
        <ion-card-content class="customer-card-content">
          <!-- Cash Sales -->
          <ion-item button class="customer-item" :lines="'none'" @click="onTransactionClick('cash_sales')">
            <ion-avatar slot="start" class="customer-avatar" style="background-color: #4CAF50;">
              <ion-icon :icon="cashOutline" class="transaction-type-icon"></ion-icon>
            </ion-avatar>
            <ion-label class="customer-label">
              <h2 class="customer-name">{{ t('cash_sales') }}</h2>
            </ion-label>
            <div slot="end" class="customer-amount-container">
              <span class="customer-amount amount-green">৳৫,০০০.০০</span>
            </div>
          </ion-item>

          <!-- Cash Purchases -->
          <ion-item button class="customer-item" :lines="'none'" @click="onTransactionClick('cash_purchases')">
            <ion-avatar slot="start" class="customer-avatar" style="background-color: #F44336;">
              <ion-icon :icon="cashOutline" class="transaction-type-icon"></ion-icon>
            </ion-avatar>
            <ion-label class="customer-label">
              <h2 class="customer-name">{{ t('cash_purchases') }}</h2>
            </ion-label>
            <div slot="end" class="customer-amount-container">
              <span class="customer-amount amount-red">৳২,০০০.০০</span>
            </div>
          </ion-item>

          <!-- Expenses -->
          <ion-item button class="customer-item" :lines="'none'" @click="onTransactionClick('expenses')">
            <ion-avatar slot="start" class="customer-avatar" style="background-color: #FF9800;">
              <ion-icon :icon="receiptOutline" class="transaction-type-icon"></ion-icon>
            </ion-avatar>
            <ion-label class="customer-label">
              <h2 class="customer-name">{{ t('expenses') }}</h2>
            </ion-label>
            <div slot="end" class="customer-amount-container">
              <span class="customer-amount amount-red">৳১,৫০০.০০</span>
            </div>
          </ion-item>

          <!-- Owner Given -->
          <ion-item button class="customer-item" :lines="'none'" @click="onTransactionClick('owner_given')">
            <ion-avatar slot="start" class="customer-avatar" style="background-color: #2196F3;">
              <ion-icon :icon="businessOutline" class="transaction-type-icon"></ion-icon>
            </ion-avatar>
            <ion-label class="customer-label">
              <h2 class="customer-name">{{ t('owner_given') }}</h2>
            </ion-label>
            <div slot="end" class="customer-amount-container">
              <span class="customer-amount amount-green">৳১০,০০০.০০</span>
            </div>
          </ion-item>

          <!-- Owner Taken -->
          <ion-item button class="customer-item" :lines="'none'" @click="onTransactionClick('owner_taken')">
            <ion-avatar slot="start" class="customer-avatar" style="background-color: #9C27B0;">
              <ion-icon :icon="businessOutline" class="transaction-type-icon"></ion-icon>
            </ion-avatar>
            <ion-label class="customer-label">
              <h2 class="customer-name">{{ t('owner_taken') }}</h2>
            </ion-label>
            <div slot="end" class="customer-amount-container">
              <span class="customer-amount amount-red">৳৫,০০০.০০</span>
            </div>
          </ion-item>
        </ion-card-content>
      </ion-card>

      <ion-fab horizontal="end" vertical="bottom" slot="fixed">
        <ion-fab-button href="/products">
          <ion-icon :icon="pricetag"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<style scoped>
/* Your existing styles remain the same */
ion-content {
  --background: var(--ion-background-color);
  font-family: 'Segoe UI', 'Noto Sans Bengali', sans-serif;
  color: var(--ion-text-color);
}

/* Summary Cards */
ion-card.summary-section,
ion-card.summary-section-today,
ion-card.customer-section {
  --background: var(--card-background);
  border-radius: 16px;
  box-shadow: 0 2px 12px var(--shadow-color);
  margin: 10px;
  border: none;
}

ion-card.summary-section-today {
  margin-top: 0;
}

/* Remove all borders from card headers and contents */
.summary-card-header,
.summary-today-header,
.customer-card-header {
  padding: 16px 16px 8px 16px;
  border-bottom: none !important;
}

.summary-card-content,
.summary-today-content,
.customer-card-content {
  padding: 0 0 0 0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0;
}

/* Summary Items */
.summary-item,
.summary-item-today {
  text-align: center;
  padding: 8px 0;
}

.summary-amount {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
}

.summary-amount.red {
  color: #e74c3c;
}

.summary-amount.green {
  color: #27ae60;
}

.summary-label {
  font-size: 13px;
  color: var(--ion-text-color);
  opacity: 0.8;
}

.summary-amount-today {
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 4px;
}

.summary-amount-today.warning {
  color: #f39c12;
}

.summary-amount-today.green {
  color: #27ae60;
}

.summary-label-today {
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.8;
}

/* Feature Grid */
.feature-item {
  --color: var(--ion-text-color);
  height: 80px;
  border: 1px solid var(--border-color);
  background-color: var(--card-background);
  border-radius: 15px;
  padding: 0;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1),
  0 8px 12px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.3s ease;
}

.feature-item:hover {
  box-shadow: 0 8px 12px rgba(0, 0, 0, 0.15),
  0 12px 20px rgba(0, 0, 0, 0.12);
}

.feature-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.feature-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.feature-label {
  font-size: 12px;
  font-weight: 500;
  text-align: center;
  line-height: 1.2;
}

/* Customer Section - Completely Borderless */
.customer-item {
  --background: var(--card-background);
  --inner-border-width: 0;
  --border-width: 0;
  --inner-padding-end: 0;
  --padding-start: 10px;
  --padding-end: 10px;
  --min-height: 64px;
  margin: 0;
  border: none !important;
}

/* Remove all borders from ion-item */
.customer-item::part(native) {
  border: none !important;
  border-width: 0 !important;
  border-style: none !important;
  border-color: transparent !important;
}

/* Remove focus/hover borders */
.customer-item.ion-focused::part(native),
.customer-item.ion-activated::part(native) {
  border: none !important;
  outline: none !important;
}

.customer-avatar {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
}

.transaction-type-icon {
  font-size: 20px;
  color: white;
}

.customer-label {
  margin: 0;
}

.customer-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0;
}

.customer-amount-container {
  display: flex;
  align-items: center;
}

.customer-amount {
  font-size: 16px;
  font-weight: 600;
  font-family: 'Segoe UI', monospace;
}

.amount-green {
  color: #27ae60;
}

.amount-red {
  color: #e74c3c;
}

/* Responsive adjustments */
@media (max-height: 700px) {
  .feature-item {
    height: 80px;
  }

  .summary-amount {
    font-size: 24px;
  }

  .summary-amount-today {
    font-size: 18px;
  }
}

@media (max-width: 360px) {
  .feature-label {
    font-size: 11px;
  }

  .summary-amount-today {
    font-size: 16px;
  }
}
</style>