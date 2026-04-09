<template>
  <ion-page class="features-page">
    <!-- Header -->
    <custom-header :title="t('features.title')"/>

    <ion-content :fullscreen="true">
      <!-- All Features Card (like dashboard) -->
      <ion-card>
        <ion-card-content>
          <!-- Sales Features Row -->
          <div class="features-section">
            <h3 class="section-title">
              <ion-icon :icon="cashOutline" color="primary"></ion-icon>
              {{ t('features.categories.sales') }}
            </h3>
            <ion-row>
              <ion-col size="4" v-for="feature in salesFeatures" :key="feature.id">
                <div class="feature-container">
                  <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature)">
                    <div class="feature-content">
                      <div class="icon-container">
                        <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                      </div>
                      <div class="feature-label">{{ feature.name }}</div>
                    </div>
                  </ion-button>
                </div>
              </ion-col>
            </ion-row>
          </div>

        </ion-card-content>
      </ion-card>
      <ion-card>
        <ion-card-content>
          <!-- Inventory Features Row -->
          <div class="features-section">
            <h3 class="section-title">
              <ion-icon :icon="cubeOutline" color="success"></ion-icon>
              {{ t('features.categories.inventory') }}
            </h3>
            <ion-row>
              <ion-col size="4" v-for="feature in inventoryFeatures" :key="feature.id">
                <div class="feature-container">
                  <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature)">
                    <div class="feature-content">
                      <div class="icon-container">
                        <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                      </div>
                      <div class="feature-label">{{ feature.name }}</div>
                    </div>
                  </ion-button>
                </div>
              </ion-col>
            </ion-row>
          </div>
        </ion-card-content>
      </ion-card>
      <ion-card>
        <ion-card-content>
          <!-- Customer Features Row -->
          <div class="features-section">
            <h3 class="section-title">
              <ion-icon :icon="personOutline" color="warning"></ion-icon>
              {{ t('features.categories.customers') }}
            </h3>
            <ion-row>
              <ion-col size="4" v-for="feature in customerFeatures" :key="feature.id">
                <div class="feature-container">
                  <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature)">
                    <div class="feature-content">
                      <div class="icon-container">
                        <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                      </div>
                      <div class="feature-label">{{ feature.name }}</div>
                    </div>
                  </ion-button>
                </div>
              </ion-col>
            </ion-row>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-card id="reports">
        <ion-card-content>
          <!-- Report Features Row -->
          <div class="features-section">
            <h3 class="section-title">
              <ion-icon :icon="statsChartOutline" color="danger"></ion-icon>
              {{ t('features.categories.reports') }}
            </h3>
            <ion-row>
              <ion-col size="4" v-for="feature in reportFeatures" :key="feature.id">
                <div class="feature-container">
                  <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature)">
                    <div class="feature-content">
                      <div class="icon-container">
                        <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                      </div>
                      <div class="feature-label">{{ feature.name }}</div>
                    </div>
                  </ion-button>
                </div>
              </ion-col>
            </ion-row>
          </div>
        </ion-card-content>
      </ion-card>

      <ion-card>
        <ion-card-content>
          <!-- Business Features Row -->
          <div class="features-section">
            <h3 class="section-title">
              <ion-icon :icon="businessOutline" color="tertiary"></ion-icon>
              {{ t('features.categories.business') }}
            </h3>
            <ion-row>
              <ion-col size="4" v-for="feature in businessFeatures" :key="feature.id">
                <div class="feature-container">
                  <ion-button fill="clear" expand="block" class="feature-item" @click="onFeatureClick(feature)">
                    <div class="feature-content">
                      <div class="icon-container">
                        <ion-icon :icon="feature.icon" class="feature-icon" :style="{ color: feature.color }"></ion-icon>
                      </div>
                      <div class="feature-label">{{ feature.name }}</div>
                    </div>
                  </ion-button>
                </div>
              </ion-col>
            </ion-row>
          </div>
        </ion-card-content>
      </ion-card>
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
  IonCard,
  IonCardContent,
  IonButton,
  IonIcon,
  IonRow,
  IonCol,
  IonText,
  IonButtons,
  IonBackButton
} from '@ionic/vue';
import {
  // Sales
  cashOutline,
  receiptOutline,
  pricetag,
  barcodeOutline,
  cardOutline,
  refreshCircleOutline,
  cartOutline,
  printOutline,

  // Inventory
  cubeOutline,
  listOutline,
  alertCircleOutline,
  archiveOutline,
  businessOutline as inventoryBusinessOutline,
  swapHorizontalOutline,

  // Customers
  personOutline,
  peopleOutline,
  cardOutline as cardCustomerOutline,
  giftOutline,
  chatbubbleOutline,
  mailOutline,
  starOutline,

  // Reports
  statsChartOutline,
  analyticsOutline,
  trendingUpOutline,
  documentTextOutline,
  pieChartOutline,
  calendarOutline,
  barChartOutline,

  // Business
  businessOutline,
  settingsOutline,
  cloudUploadOutline,
  notificationsOutline,
  qrCodeOutline,
  chatbubbleEllipsesOutline,
  ellipsisHorizontalOutline,
  cogOutline,

  // Quick Actions
  flashOutline,
  speedometerOutline
} from 'ionicons/icons';
import CustomHeader from "@/components/CustomHeader.vue";

const { t } = useI18n();
const router = useRouter();

// Sales Features (8 items for 2 rows)
const salesFeatures = ref([
  { id: 1, name: t('features.sales.quick_sale'), icon: cashOutline, color: '#4CAF50', route: '/products' },
  { id: 2, name: t('features.sales.barcode'), icon: barcodeOutline, color: '#4CAF50', route: '/barcode-scan' },
  { id: 3, name: t('features.sales.invoice'), icon: receiptOutline, color: '#4CAF50', route: '/invoices' },
  { id: 4, name: t('features.sales.payments'), icon: cardOutline, color: '#4CAF50', route: '/payments' },
  { id: 5, name: t('features.sales.returns'), icon: refreshCircleOutline, color: '#4CAF50', route: '/returns' },
  { id: 6, name: t('features.sales.discounts'), icon: pricetag, color: '#4CAF50', route: '/discounts' },
  { id: 7, name: t('features.sales.pos'), icon: cartOutline, color: '#4CAF50', route: '/pos' },
  { id: 8, name: t('features.sales.print'), icon: printOutline, color: '#4CAF50', route: '/print-receipt' }
]);

// Inventory Features (8 items for 2 rows)
const inventoryFeatures = ref([
  { id: 1, name: t('features.inventory.stock'), icon: cubeOutline, color: '#F44336', route: '/stock' },
  { id: 2, name: t('features.inventory.manage'), icon: listOutline, color: '#F44336', route: '/inventory' },
  { id: 3, name: t('features.inventory.alerts'), icon: alertCircleOutline, color: '#F44336', route: '/stock-alerts' },
  { id: 4, name: t('features.inventory.categories'), icon: archiveOutline, color: '#F44336', route: '/categories' },
  { id: 5, name: t('features.inventory.transfer'), icon: swapHorizontalOutline, color: '#F44336', route: '/stock-transfer' },
  { id: 6, name: t('features.inventory.damage'), icon: alertCircleOutline, color: '#F44336', route: '/damage-stock' },
  { id: 7, name: t('features.inventory.suppliers'), icon: inventoryBusinessOutline, color: '#F44336', route: '/suppliers' },
  { id: 8, name: t('features.inventory.purchase'), icon: receiptOutline, color: '#F44336', route: '/purchase' }
]);

// Customer Features (8 items for 2 rows)
const customerFeatures = ref([
  { id: 1, name: t('features.customers.manage'), icon: peopleOutline, color: '#FF9800', route: '/customers' },
  { id: 2, name: t('features.customers.add'), icon: personOutline, color: '#FF9800', route: '/add-customer' },
  { id: 3, name: t('features.customers.loyalty'), icon: cardCustomerOutline, color: '#FF9800', route: '/loyalty' },
  { id: 4, name: t('features.customers.credit'), icon: cashOutline, color: '#FF9800', route: '/credit-customers' },
  { id: 5, name: t('features.customers.sms'), icon: chatbubbleOutline, color: '#FF9800', route: '/customer-sms' },
  { id: 6, name: t('features.customers.rewards'), icon: giftOutline, color: '#FF9800', route: '/rewards' },
  { id: 7, name: t('features.customers.groups'), icon: peopleOutline, color: '#FF9800', route: '/customer-groups' },
  { id: 8, name: t('features.customers.history'), icon: receiptOutline, color: '#FF9800', route: '/customer-history' }
]);

// Report Features (8 items for 2 rows)
const reportFeatures = ref([
  { id: 1, name: t('features.reports.sales'), icon: statsChartOutline, color: '#2196F3', route: '/sales-report' },
  { id: 2, name: t('features.reports.profit'), icon: trendingUpOutline, color: '#2196F3', route: '/profit-report' },
  { id: 3, name: t('features.reports.inventory'), icon: analyticsOutline, color: '#2196F3', route: '/inventory-report' },
  { id: 4, name: t('features.reports.customer'), icon: personOutline, color: '#2196F3', route: '/customer-report' },
  { id: 5, name: t('features.reports.expenses'), icon: receiptOutline, color: '#2196F3', route: '/expense-report' },
  { id: 6, name: t('features.reports.tax'), icon: documentTextOutline, color: '#2196F3', route: '/tax-report' },
  { id: 7, name: t('features.reports.daily'), icon: calendarOutline, color: '#2196F3', route: '/daily-report' },
  { id: 8, name: t('features.reports.monthly'), icon: barChartOutline, color: '#2196F3', route: '/monthly-report' }
]);

// Business Features (8 items for 2 rows)
const businessFeatures = ref([
  { id: 1, name: t('features.business.multi_shop'), icon: businessOutline, color: '#9C27B0', route: '/multi-business' },
  { id: 2, name: t('features.business.stock_account'), icon: cubeOutline, color: '#9C27B0', route: '/stock-account' },
  { id: 3, name: t('features.business.notes'), icon: documentTextOutline, color: '#9C27B0', route: '/business-notes' },
  { id: 4, name: t('features.business.group_mail'), icon: mailOutline, color: '#9C27B0', route: '/group-mail' },
  { id: 5, name: t('features.business.super_qr'), icon: qrCodeOutline, color: '#9C27B0', route: '/super-qr' },
  { id: 6, name: t('features.business.data_backup'), icon: cloudUploadOutline, color: '#9C27B0', route: '/data-backup' },
  { id: 7, name: t('features.business.messages'), icon: chatbubbleEllipsesOutline, color: '#9C27B0', route: '/messages' },
  { id: 8, name: t('features.business.settings'), icon: settingsOutline, color: '#9C27B0', route: '/settings' }
]);

// Navigation functions
const onFeatureClick = (feature) => {
  console.log('Feature clicked:', feature.name);
  router.push(feature.route);
};

const goToSell = () => {
  router.push('/products');
};

const goToDashboard = () => {
  router.push('/dashboard');
};
</script>

<style scoped>
.features-page {
  --background: var(--ion-background-color, #f5f7fa);
}

/* Main Features Card - BIGGER */
ion-card {
  --background: var(--card-background);
  border-radius: 10px;
  box-shadow: 0 4px 20px var(--shadow-color);
  margin: 16px;
  border: none;
}

.features-card ion-card-content {
  padding: 24px 20px;
}

/* Features Section */
.features-section {
  margin-bottom: 32px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 24px;
}

.features-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
}

.section-title ion-icon {
  font-size: 22px;
}

/* Feature Container */
.feature-container {
  padding: 4px;
}

/* Feature Items - BIGGER with fixed layout */
.feature-item {
  --color: var(--ion-text-color);
  --padding-start: 0;
  --padding-end: 0;
  --padding-top: 0;
  --padding-bottom: 0;
  --box-shadow: none;
  --background: transparent;
  height: 100px;
  width: 100%;
  margin: 0;
  border: 1.5px solid var(--border-color);
  background-color: var(--card-background);
  border-radius: 18px;
  padding: 0;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08),
  0 10px 20px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  overflow: hidden;
}

.feature-item:hover {
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.12),
  0 16px 32px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
  border-color: var(--ion-color-primary);
}

.feature-item:active {
  transform: translateY(-2px);
  transition: transform 0.1s ease;
}

.feature-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

/* Icon Container - Fixed position */
.icon-container {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-bottom: 4px;
}

.feature-icon {
  font-size: 29px;
  display: block;
  line-height: 1;
}

/* Feature Label - Better text handling */
.feature-label {
  font-size: 13px;
  font-weight: 600;
  text-align: center;
  color: var(--ion-text-color);
  line-height: 1.3;
  max-height: 2.8em;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
  hyphens: auto;
  width: 100%;
  padding: 0 2px;
  min-height: 2.8em;
}

/* Quick Actions */
.quick-action-btn {
  --border-radius: 14px;
  height: 54px;
  margin: 0;
  font-weight: 600;
  font-size: 14px;
}

.quick-action-btn ion-icon {
  font-size: 1.3rem;
}

/* Footer */
.footer-section {
  text-align: center;
  padding: 20px 16px;
  margin-top: 8px;
}

.footer-section p {
  font-size: 0.9rem;
  opacity: 0.7;
  color: var(--ion-text-color);
}

/* Responsive adjustments */
@media (max-height: 700px) {
  .feature-item {
    height: 90px;
  }

  .icon-container {
    width: 45px;
    height: 45px;
  }

  .feature-icon {
    font-size: 28px;
  }

  .feature-label {
    font-size: 12px;
    min-height: 2.6em;
  }
}

@media (max-width: 360px) {
  .feature-item {
    height: 85px;
  }

  .icon-container {
    width: 40px;
    height: 40px;
  }

  .feature-icon {
    font-size: 26px;
  }

  .feature-label {
    font-size: 11px;
    min-height: 2.4em;
  }

  .section-title {
    font-size: 16px;
  }

  .features-card {
    margin: 12px;
    border-radius: 18px;
  }

  .features-card ion-card-content {
    padding: 20px 16px;
  }
}

/* Tablet/Desktop adjustments - BIGGER */
@media (min-width: 768px) {
  .features-card {
    max-width: 1000px;
    margin: 24px auto;
    border-radius: 24px;
    min-height: auto;
  }

  .features-card ion-card-content {
    padding: 32px 28px;
  }

  .feature-item {
    height: 120px;
    border-radius: 20px;
  }

  .icon-container {
    width: 60px;
    height: 60px;
  }

  .feature-icon {
    font-size: 38px;
  }

  .feature-label {
    font-size: 14px;
    min-height: 3em;
    -webkit-line-clamp: 3;
  }

  .section-title {
    font-size: 20px;
    margin-bottom: 24px;
  }

  .section-title ion-icon {
    font-size: 24px;
  }

  .features-section {
    margin-bottom: 40px;
    padding-bottom: 32px;
  }

  .feature-content {
    padding: 16px 12px;
    gap: 16px;
  }
}

/* For very long labels */
.feature-label-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 2.8em;
}

/* Ensure icons never hide */
ion-col[size="4"] {
  position: relative;
  min-height: 110px;
}

/* Fix for Ionic button overflow */
ion-button::part(native) {
  overflow: visible !important;
}
</style>