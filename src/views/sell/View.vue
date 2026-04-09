<template>
  <ion-page>
    <custom-header :title="t('sales.title')" />

    <ion-content class="ion-padding" :scroll-y="true" scroll-events="true">
      <!-- Premium stats cards -->
      <div class="stats-grid">
        <!-- Today's Sales Card -->
        <div class="stat-card primary" @click="viewTodaySales">
          <div class="card-bg-pattern"></div>
          <div class="stat-header">
            <span class="stat-label">{{ t('sales.todaySales') }}</span>
            <ion-icon :icon="todayOutline" class="stat-icon"></ion-icon>
          </div>
          <h2 class="stat-value">{{currency}} {{ formatNumber(todaySales) }}</h2>
          <div class="stat-trend positive">
            <ion-icon :icon="trendingUpOutline"></ion-icon>
            <span>+{{ todayTrend }}% vs yesterday</span>
          </div>
        </div>

        <!-- Weekly Sales Card -->
        <div class="stat-card success" @click="viewWeeklySales">
          <div class="card-bg-pattern"></div>
          <div class="stat-header">
            <span class="stat-label">{{ t('sales.weeklySales') }}</span>
            <ion-icon :icon="calendarOutline" class="stat-icon"></ion-icon>
          </div>
          <h2 class="stat-value">{{currency}} {{ formatNumber(weeklySales) }}</h2>
          <div class="stat-trend">
            <span>{{ t('sales.thisWeek') }}</span>
          </div>
        </div>

        <!-- Monthly Sales Card -->
        <div class="stat-card info" @click="viewMonthlySales">
          <div class="card-bg-pattern"></div>
          <div class="stat-header">
            <span class="stat-label">{{ t('sales.monthlySales') }}</span>
            <ion-icon :icon="barChartOutline" class="stat-icon"></ion-icon>
          </div>
          <h2 class="stat-value">{{currency}} {{ formatNumber(monthlySales) }}</h2>
          <div class="stat-trend">
            <span>{{ t('sales.thisMonth') }}</span>
          </div>
        </div>

        <!-- Total Transactions Card -->
        <div class="stat-card warning" @click="viewAllTransactions">
          <div class="card-bg-pattern"></div>
          <div class="stat-header">
            <span class="stat-label">{{ t('sales.transactions') }}</span>
            <ion-icon :icon="receiptOutline" class="stat-icon"></ion-icon>
          </div>
          <h2 class="stat-value">{{ totalTransactions }}</h2>
          <div class="stat-trend">
            <span>{{ t('sales.completed') }}</span>
          </div>
        </div>
      </div>

      <!-- Search Bar -->
      <div class="search-bar">
        <ion-icon :icon="searchOutline" class="search-icon"></ion-icon>
        <input
            type="text"
            :placeholder="t('common.search')"
            v-model="searchQuery"
            @input="debouncedSearch"
        />
        <ion-icon
            v-if="searchQuery"
            :icon="closeOutline"
            class="clear-icon"
            @click="clearSearch"
        ></ion-icon>
        <ion-button fill="clear" class="filter-btn" @click="openFilters">
          <ion-icon :icon="optionsOutline"></ion-icon>
        </ion-button>
      </div>

      <!-- Date Filter Tabs -->
      <div class="filter-tabs">
        <button
            v-for="period in datePeriods"
            :key="period.value"
            class="tab-btn"
            :class="{ active: selectedPeriod === period.value }"
            @click="changePeriod(period.value)"
        >
          {{ t(`sales.periods.${period.value}`) }}
        </button>
      </div>

      <!-- Sales List Header -->
      <div class="list-header">
        <h6 class="list-title">
          {{ t('sales.recentSales') }}
          <span class="item-count">{{ filteredSalesCount }}</span>
        </h6>
        <button class="sort-btn" @click="toggleSort">
          <ion-icon :icon="swapVerticalOutline"></ion-icon>
          {{ sortDirection === 'desc' ? t('sales.newestFirst') : t('sales.oldestFirst') }}
        </button>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="loading-state">
        <ion-spinner name="crescent"></ion-spinner>
        <p>{{ t('common.loading') }}</p>
      </div>

      <!-- Sales List -->
      <div v-else-if="displayedSales.length > 0" class="sales-list">
        <div
            v-for="sale in displayedSales"
            :key="sale.uid"
            class="sale-item"
            @click="viewSaleDetails(sale)"
        >
          <div class="sale-header">
            <div class="customer-info">
              <div class="avatar-box" :style="{ background: getAvatarColor(sale.customer_uid) }">
                {{ getInitials(sale.customer_name) }}
              </div>
              <div class="customer-details">
                <span class="customer-name">{{ sale.customer_name || t('sales.walkInCustomer') }}</span>
                <span class="invoice-no">
                  <ion-icon :icon="receiptOutline"></ion-icon>
                  INV-{{ sale.uid?.slice(-6) }}
                </span>
              </div>
            </div>
            <div class="sale-status">
              <span class="status-badge" :class="getStatusClass(sale.sale_status)">
                {{ t(`sales.status.${sale.sale_status}`) }}
              </span>
            </div>
          </div>

          <div class="sale-details">
            <div class="detail-item">
              <ion-icon :icon="timeOutline"></ion-icon>
              <span>{{ formatDate(sale.sale_date || sale.created_at) }}</span>
            </div>
            <div class="detail-item" v-if="sale.items_count">
              <ion-icon :icon="cubeOutline"></ion-icon>
              <span>{{ sale.items_count }} {{ t('sales.items') }}</span>
            </div>
          </div>

          <div class="sale-footer">
            <div class="amount-info">
              <span class="total-label">{{ t('sales.total') }}:</span>
              <span class="total-amount">{{currency}} {{ formatNumber(sale.total_price) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading" class="empty-state">
        <ion-icon :icon="cartOutline"></ion-icon>
        <h4>{{ t('sales.noSales') }}</h4>
        <p>{{ t('sales.startSelling') }}</p>
        <ion-button expand="block" class="start-selling-btn" @click="newSale">
          {{ t('sales.createFirstSale') }}
        </ion-button>
      </div>

      <!-- Infinite Scroll -->
      <ion-infinite-scroll
          v-if="!isLoading && hasMoreSales"
          @ionInfinite="loadMoreSales"
          threshold="100px"
      >
        <ion-infinite-scroll-content
            :loading-text="$t('common.loadingMore')"
            :loading-spinner="'crescent'"
        ></ion-infinite-scroll-content>
      </ion-infinite-scroll>

      <!-- Loading More Indicator -->
      <div v-if="isLoadingMore" class="loading-more">
        <ion-spinner name="crescent"></ion-spinner>
        <p>{{ $t('common.loading') }}</p>
      </div>

      <!-- End of List Message -->
      <div v-if="!isLoading && !hasMoreSales && displayedSales.length > 0" class="end-message">
        <p>{{ $t('common.endOfList') }}</p>
      </div>

      <!-- Bottom Status -->
      <div class="bottom-status">
        <div class="status-indicator">
          <span class="dot" :class="{ syncing: isSyncing }"></span>
          <span>{{ isSyncing ? t('common.syncing') : t('sales.updated') }}</span>
        </div>
        <span class="update-time">{{ t('sales.lastUpdated', { time: lastUpdated }) }}</span>
      </div>

      <my-footer />

      <!-- Sale Details Modal -->
      <ion-modal
          :is-open="isDetailsModalOpen"
          @didDismiss="closeDetailsModal"
          class="full-page-modal"
      >
        <div class="modal-content full-page">
          <!-- Fixed Header with print/download buttons -->
          <div class="modal-header sticky-header safe-area-top">
            <ion-button fill="clear" class="back-btn" @click="closeDetailsModal">
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </ion-button>
            <div class="modal-title-info">
              <h2 class="modal-title">{{ t('sales.invoiceDetails') }}</h2>
              <p class="modal-subtitle">INV-{{ selectedSale?.uid?.slice(-6) }}</p>
            </div>
            <div class="header-actions">
              <ion-button fill="clear" class="action-btn" @click="printSingleSale(selectedSale)">
                <ion-icon :icon="printOutline"></ion-icon>
              </ion-button>
              <ion-button fill="clear" class="action-btn" @click="downloadSingleSale(selectedSale)">
                <ion-icon :icon="downloadOutline"></ion-icon>
              </ion-button>
            </div>
          </div>

          <!-- Scrollable Content -->
          <div class="modal-body" ref="modalBody">
            <!-- Invoice Header -->
            <div class="invoice-header">
              <div class="business-info">
                <h3>{{ businessName }}</h3>
                <p>{{ businessAddress }}</p>
                <p>{{ businessPhone }}</p>
              </div>
              <div class="invoice-meta">
                <div class="meta-item">
                  <span class="label">{{ t('sales.invoiceDate') }}:</span>
                  <span class="value">{{ formatDate(selectedSale?.sale_date || selectedSale?.created_at, 'full') }}</span>
                </div>
                <div class="meta-item" v-if="selectedSale?.sale_status">
                  <span class="label">{{ t('sales.saleStatus') }}:</span>
                  <span class="value">
                    <span class="status-badge" :class="selectedSale?.sale_status">
                      {{ t(`sales.status.${selectedSale?.sale_status}`) }}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <!-- Customer Info -->
            <div class="customer-section">
              <h4>{{ t('sales.customerDetails') }}</h4>
              <div class="customer-card">
                <div class="customer-avatar" :style="{ background: getAvatarColor(selectedSale?.customer_uid) }">
                  {{ getInitials(selectedSale?.customer_name) }}
                </div>
                <div class="customer-details">
                  <div class="customer-name">{{ selectedSale?.customer_name || t('sales.walkInCustomer') }}</div>
                  <div class="customer-contact" v-if="selectedSale?.customer_phone">
                    <ion-icon :icon="callOutline"></ion-icon>
                    {{ selectedSale.customer_phone }}
                  </div>
                  <div class="customer-contact" v-if="selectedSale?.customer_email">
                    <ion-icon :icon="mailOutline"></ion-icon>
                    {{ selectedSale.customer_email }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Items List -->
            <div class="items-section">
              <h4>{{ t('sales.items') }}</h4>
              <div class="items-list">
                <div v-for="(item, index) in saleItems" :key="index" class="item-row">
                  <div class="item-info">
                    <span class="item-name">{{ item.name }}</span>
<!--                    <span class="item-sku" v-if="item.sku">SKU: {{ item.sku }}</span>-->
                  </div>
                  <div class="item-details">
                    <span class="item-qty">{{ item.quantity }} x {{currency}} {{ formatNumber(item.unit_price) }}</span>
                    <span class="item-total">{{currency}} {{ formatNumber(item.quantity * item.unit_price) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Summary -->
            <div class="summary-section">
              <div class="summary-row">
                <span>{{ t('sales.subtotal') }}</span>
                <span>{{currency}} {{ formatNumber(selectedSale?.total_price) }}</span>
              </div>
              <div class="summary-row" v-if="selectedSale?.discount">
                <span>{{ t('sales.discount') }}</span>
                <span class="discount">- {{currency}} {{ formatNumber(selectedSale.discount) }}</span>
              </div>
              <div class="summary-row" v-if="selectedSale?.tax">
                <span>{{ t('sales.tax') }}</span>
                <span>+ {{currency}} {{ formatNumber(selectedSale.tax) }}</span>
              </div>
              <div class="summary-row" v-if="selectedSale?.vat">
                <span>{{ t('sales.vat') }}</span>
                <span>+ {{currency}} {{ formatNumber(selectedSale.vat) }}</span>
              </div>
              <div class="summary-row total">
                <span>{{ t('sales.total') }}</span>
                <span class="total-amount">{{currency}} {{ formatNumber(selectedSale?.total_price) }}</span>
              </div>
            </div>

            <!-- Payment Info -->
            <div class="payment-section" v-if="selectedSale?.payments?.length">
              <h4>{{ t('sales.paymentHistory') }}</h4>
              <div class="payment-list">
                <div v-for="payment in selectedSale.payments" :key="payment.uid" class="payment-item">
                  <div class="payment-left">
                    <span class="payment-method" :class="payment.payment_by">
                      {{ t(`sales.paymentMethods.${payment.payment_by}`) }}
                    </span>
                    <span class="payment-date">{{ formatDate(payment.payment_date) }}</span>
                  </div>
                  <span class="payment-amount">{{currency}} {{ formatNumber(payment.payment_amount) }}</span>
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div class="notes-section" v-if="selectedSale?.notes">
              <h4>{{ t('sales.notes') }}</h4>
              <p class="notes-text">{{ selectedSale.notes }}</p>
            </div>
          </div>
        </div>
      </ion-modal>

      <!-- Filter Modal -->
      <ion-modal
          :is-open="isFilterModalOpen"
          @didDismiss="closeFilterModal"
          :initial-breakpoint="0.6"
          :breakpoints="[0, 0.6]"
          class="modal-bg"
      >
        <div class="modal-content">
          <div class="drag-bar"></div>

          <div class="modal-header">
            <h3 class="modal-title">{{ t('sales.filterSales') }}</h3>
            <ion-button fill="clear" class="close-btn" @click="closeFilterModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>

          <div class="ion-padding">
            <!-- Status Filter -->
            <div class="filter-section">
              <label class="filter-label">{{ t('sales.status.title') }}</label>
              <div class="filter-options">
                <button
                    v-for="status in saleStatuses"
                    :key="status.value"
                    class="option-btn"
                    :class="{ active: selectedStatus === status.value }"
                    @click="selectedStatus = status.value"
                >
                  {{ t(`sales.status.${status.value}`) }}
                </button>
              </div>
            </div>

            <!-- Payment Status Filter -->
            <div class="filter-section">
              <label class="filter-label">{{ t('sales.paymentStatus') }}</label>
              <div class="filter-options">
                <button
                    v-for="status in paymentStatuses"
                    :key="status.value"
                    class="option-btn"
                    :class="{ active: selectedPaymentStatus === status.value }"
                    @click="selectedPaymentStatus = status.value"
                >
                  {{ t(`sales.payment.${status.value}`) }}
                </button>
              </div>
            </div>

            <!-- Date Range -->
            <div class="filter-section">
              <label class="filter-label">{{ t('sales.dateRange') }}</label>
              <div class="date-inputs">
                <input
                    type="date"
                    v-model="dateFrom"
                    class="date-input"
                    :placeholder="t('sales.from')"
                />
                <input
                    type="date"
                    v-model="dateTo"
                    class="date-input"
                    :placeholder="t('sales.to')"
                />
              </div>
            </div>
          </div>

          <div class="modal-footer safe-area-bottom">
            <div class="footer-content">
              <ion-button fill="clear" class="reset-btn" @click="resetFilters">
                {{ t('common.reset') }}
              </ion-button>
              <ion-button class="apply-btn" @click="applyFilters">
                {{ t('common.apply') }}
              </ion-button>
            </div>
          </div>
        </div>
      </ion-modal>
    </ion-content>

    <!-- Floating Action Button -->
    <ion-fab vertical="bottom" horizontal="end" slot="fixed">
      <ion-fab-button class="main-fab" @click="newSale">
        <ion-icon :icon="add"></ion-icon>
      </ion-fab-button>
    </ion-fab>
  </ion-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import {
  IonPage, IonContent, IonButton, IonIcon, IonModal,
  IonSpinner, IonFab, IonFabButton, onIonViewWillEnter,
  IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';
import {
  addOutline,
  searchOutline,
  closeOutline,
  optionsOutline,
  swapVerticalOutline,
  trendingUpOutline,
  todayOutline,
  calendarOutline,
  barChartOutline,
  receiptOutline,
  addCircleOutline,
  scanOutline,
  documentTextOutline,
  personAddOutline,
  timeOutline,
  cubeOutline,
  walletOutline,
  printOutline,
  downloadOutline,
  ellipsisHorizontalOutline,
  cartOutline,
  chevronDownOutline,
  arrowBackOutline,
  callOutline,
  mailOutline,
  add
} from 'ionicons/icons';
import { debounce } from 'lodash-es';
import { format } from 'date-fns';
import { bn } from 'date-fns/locale';
import { saveAs } from 'file-saver';

import qb from "@/services/index.js";
import { CustomHeader } from "@/components/index.js";
import MyFooter from "@/components/MyFooter.vue";
import {useFunction, useLocale} from "@/lib/index.js";
import router from "@/router/index.js";

const { getUserUid, getBusinessUid,getCurrency } = useFunction();
const { t } = useLocale();

// State
const isLoading = ref(false);
const isLoadingMore = ref(false);
const isSyncing = ref(false);
const isDetailsModalOpen = ref(false);
const isFilterModalOpen = ref(false);
const searchQuery = ref('');
const selectedPeriod = ref('today');
const sortDirection = ref('desc');
const selectedSale = ref(null);
const saleItems = ref([]);
const businessName = ref('');
const businessAddress = ref('');
const businessPhone = ref('');
const lastUpdated = ref('');

const currency = ref('');

// Infinite Scroll Pagination
const currentDisplayCount = ref(15); // Start with 15 sales
const itemsPerLoad = ref(15); // Load 15 more each time
const hasMoreSales = ref(true);

// Stats
const todaySales = ref(0);
const todayTrend = ref(12.5);
const weeklySales = ref(0);
const monthlySales = ref(0);
const totalTransactions = ref(0);

// Sales data
const sales = ref([]);

// Computed for filtered sales
const filteredSales = computed(() => {
  let filtered = [...sales.value];

  // Apply search
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(sale =>
        sale.customer_name?.toLowerCase().includes(query) ||
        sale.uid?.toLowerCase().includes(query)
    );
  }

  // Apply period filter
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  switch(selectedPeriod.value) {
    case 'today':
      filtered = filtered.filter(sale => new Date(sale.sale_date || sale.created_at) >= today);
      break;
    case 'week':
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);
      filtered = filtered.filter(sale => new Date(sale.sale_date || sale.created_at) >= weekAgo);
      break;
    case 'month':
      const monthAgo = new Date(today);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      filtered = filtered.filter(sale => new Date(sale.sale_date || sale.created_at) >= monthAgo);
      break;
  }

  // Apply filters
  if (selectedStatus.value !== 'all') {
    filtered = filtered.filter(sale => sale.sale_status === selectedStatus.value);
  }

  if (selectedPaymentStatus.value !== 'all') {
    filtered = filtered.filter(sale => sale.payment_status === selectedPaymentStatus.value);
  }

  if (dateFrom.value) {
    const fromDate = new Date(dateFrom.value);
    filtered = filtered.filter(sale => new Date(sale.sale_date || sale.created_at) >= fromDate);
  }

  if (dateTo.value) {
    const toDate = new Date(dateTo.value);
    toDate.setHours(23, 59, 59);
    filtered = filtered.filter(sale => new Date(sale.sale_date || sale.created_at) <= toDate);
  }

  // Apply sorting
  filtered.sort((a, b) => {
    const dateA = new Date(a.sale_date || a.created_at);
    const dateB = new Date(b.sale_date || b.created_at);
    return sortDirection.value === 'desc' ? dateB - dateA : dateA - dateB;
  });

  return filtered;
});

const filteredSalesCount = computed(() => filteredSales.value.length);

// Displayed sales for infinite scroll
const displayedSales = computed(() => {
  return filteredSales.value.slice(0, currentDisplayCount.value);
});

// Filter states
const selectedStatus = ref('all');
const selectedPaymentStatus = ref('all');
const dateFrom = ref('');
const dateTo = ref('');

// Date periods
const datePeriods = [
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'all', label: 'All Time' }
];

const saleStatuses = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'complete', label: 'Complete' },
  { value: 'credit', label: 'Credit' }
];

const paymentStatuses = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'partial', label: 'Partial' },
  { value: 'unpaid', label: 'Unpaid' }
];

// ========== INFINITE SCROLL FUNCTIONS ==========
const resetInfiniteScroll = () => {
  currentDisplayCount.value = itemsPerLoad.value;
  hasMoreSales.value = filteredSales.value.length > itemsPerLoad.value;
};

const loadMoreSales = async (event) => {
  if (isLoadingMore.value) return;

  isLoadingMore.value = true;

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const newCount = currentDisplayCount.value + itemsPerLoad.value;

  if (newCount >= filteredSales.value.length) {
    currentDisplayCount.value = filteredSales.value.length;
    hasMoreSales.value = false;
  } else {
    currentDisplayCount.value = newCount;
    hasMoreSales.value = true;
  }

  isLoadingMore.value = false;

  if (event && event.target) {
    event.target.complete();

    // Disable infinite scroll if no more items
    if (!hasMoreSales.value) {
      event.target.disabled = true;
    }
  }
};

// ========== METHODS ==========
const formatNumber = (num) => {
  if (!num && num !== 0) return '0';
  const number = typeof num === 'string' ? parseFloat(num) : num;
  return number.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
};

const formatDate = (dateString, format_type = 'short') => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (format_type === 'full') {
      return format(date, 'PPP', { locale: bn });
    }
    return format(date, 'PP', { locale: bn });
  } catch (e) {
    return dateString;
  }
};

const getInitials = (name) => {
  if (!name) return 'W';
  return name.charAt(0).toUpperCase();
};

const getAvatarColor = (id) => {
  const colors = [
    'var(--tag-color-1)', 'var(--tag-color-2)', 'var(--tag-color-3)',
    'var(--tag-color-4)', 'var(--tag-color-5)', 'var(--tag-color-6)'
  ];
  if (!id) return colors[0];
  const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const getStatusClass = (status) => {
  const classes = {
    draft: 'warning',
    complete: 'success',
    credit: 'info',
    paid: 'success',
    partial: 'warning',
    unpaid: 'danger'
  };
  return classes[status] || '';
};

const loadSales = async () => {
  if (isLoading.value) return;

  isLoading.value = true;
  isSyncing.value = true;

  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    const salesData = await qb.table('sales')
        .where('user_uid', u_uid)
        .where('business_uid', b_uid)
        .orderBy('created_at', 'desc')
        .limit(100) // Load initial 100 sales
        .get();

    const customerUids = [...new Set(salesData.map(s => s.customer_uid).filter(Boolean))];

    const customers = customerUids.length > 0
        ? await qb.table('customers').whereIn('uid', customerUids).get()
        : [];

    const customerMap = new Map(customers.map(c => [c.uid, c]));

    const saleUids = salesData.map(s => s.uid);

    const payments = await qb.table('credit_payments')
        .whereIn('sale_uid', saleUids)
        .get();

    const paymentMap = new Map();
    payments.forEach(p => {
      if (!paymentMap.has(p.sale_uid)) {
        paymentMap.set(p.sale_uid, []);
      }
      paymentMap.get(p.sale_uid).push(p);
    });

    const enrichedSales = salesData.map(sale => {
      const customer = customerMap.get(sale.customer_uid);
      const salePayments = paymentMap.get(sale.uid) || [];

      const totalPaid = salePayments.reduce((sum, p) => sum + parseFloat(p.payment_amount), 0);
      const totalPrice = parseFloat(sale.total_price);
      let paymentStatus = 'unpaid';

      if (totalPaid >= totalPrice) {
        paymentStatus = 'paid';
      } else if (totalPaid > 0) {
        paymentStatus = 'partial';
      }

      let items = [];
      try {
        items = typeof sale.items === 'string' ? JSON.parse(sale.items) : (sale.items || []);
      } catch (e) {
        items = [];
      }

      return {
        ...sale,
        customer_name: customer?.name,
        customer_phone: customer?.phone,
        customer_email: customer?.email,
        items_count: items.length,
        payment_status: paymentStatus,
        payments: salePayments,
        items: items
      };
    });

    sales.value = enrichedSales;
    calculateStats(enrichedSales);

    const business = await qb.table('business')
        .where('uid', b_uid)
        .first();

    if (business) {
      businessName.value = business.name || '';
      businessAddress.value = business.address || '';
      businessPhone.value = business.phone || '';
    }

    lastUpdated.value = format(new Date(), 'HH:mm');

    // Reset infinite scroll after loading
    resetInfiniteScroll();

  } catch (error) {
    console.error('Error loading sales:', error);
  } finally {
    isLoading.value = false;
    isSyncing.value = false;
  }
};

const calculateStats = (salesData) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date(today);
  monthAgo.setMonth(monthAgo.getMonth() - 1);

  let todayTotal = 0;
  let weekTotal = 0;
  let monthTotal = 0;
  let yesterdayTotal = 0;

  salesData.forEach(sale => {
    const saleDate = new Date(sale.sale_date || sale.created_at);
    const amount = parseFloat(sale.total_price) || 0;

    if (saleDate >= today) {
      todayTotal += amount;
    } else if (saleDate >= new Date(today.getTime() - 86400000) && saleDate < today) {
      yesterdayTotal += amount;
    }

    if (saleDate >= weekAgo) {
      weekTotal += amount;
    }

    if (saleDate >= monthAgo) {
      monthTotal += amount;
    }
  });

  todaySales.value = todayTotal;
  weeklySales.value = weekTotal;
  monthlySales.value = monthTotal;
  totalTransactions.value = salesData.length;

  if (yesterdayTotal > 0) {
    todayTrend.value = ((todayTotal - yesterdayTotal) / yesterdayTotal * 100).toFixed(1);
  } else {
    todayTrend.value = todayTotal > 0 ? '100' : '0';
  }
};

const loadSaleItems = async (saleUid) => {
  try {
    const sale = sales.value.find(s => s.uid === saleUid);
    if (sale && sale.items) {
      saleItems.value = sale.items;
    }
  } catch (error) {
    console.error('Error loading sale items:', error);
  }
};

// Print / Download individual invoice
const generateInvoiceHTML = (sale, items) => {
  const date = formatDate(sale.sale_date || sale.created_at, 'full');

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Invoice ${sale.uid.slice(-6)}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; }
        .invoice { max-width: 800px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 30px; }
        .business-name { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
        .invoice-title { font-size: 20px; color: #666; margin-bottom: 20px; }
        .info-section { display: flex; justify-content: space-between; margin-bottom: 30px; }
        .info-box { flex: 1; }
        .info-label { font-weight: bold; color: #666; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        th { background: #f5f5f5; padding: 10px; text-align: left; }
        td { padding: 10px; border-bottom: 1px solid #ddd; }
        .text-right { text-align: right; }
        .summary { width: 300px; margin-left: auto; }
        .summary-row { display: flex; justify-content: space-between; padding: 5px 0; }
        .total { font-weight: bold; font-size: 18px; border-top: 2px solid #000; padding-top: 10px; }
        .footer { margin-top: 50px; text-align: center; color: #666; }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <div class="business-name">${businessName.value}</div>
          <div>${businessAddress.value}</div>
          <div>${businessPhone.value}</div>
          <div class="invoice-title">Invoice #${sale.uid.slice(-6)}</div>
        </div>

        <div class="info-section">
          <div class="info-box">
            <div class="info-label">Invoice Date:</div>
            <div>${date}</div>
            ${sale.credit_due_date ? `
              <div class="info-label" style="margin-top: 10px;">Due Date:</div>
              <div>${formatDate(sale.credit_due_date, 'full')}</div>
            ` : ''}
          </div>
          <div class="info-box">
            <div class="info-label">Customer:</div>
            <div>${sale.customer_name || 'Walk-in Customer'}</div>
            ${sale.customer_phone ? `<div>${sale.customer_phone}</div>` : ''}
            ${sale.customer_email ? `<div>${sale.customer_email}</div>` : ''}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Quantity</th>
              <th>Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>{{currency}} ${formatNumber(item.price)}</td>
                <td class="text-right">{{currency}} ${formatNumber(item.quantity * item.price)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="summary">
          <div class="summary-row">
            <span>Subtotal:</span>
            <span>{{currency}} ${formatNumber(sale.total_price)}</span>
          </div>
          ${sale.discount ? `
            <div class="summary-row">
              <span>Discount:</span>
              <span>- {{currency}} ${formatNumber(sale.discount)}</span>
            </div>
          ` : ''}
          ${sale.tax ? `
            <div class="summary-row">
              <span>Tax:</span>
              <span>+ {{currency}} ${formatNumber(sale.tax)}</span>
            </div>
          ` : ''}
          ${sale.vat ? `
            <div class="summary-row">
              <span>VAT:</span>
              <span>+ {{currency}} ${formatNumber(sale.vat)}</span>
            </div>
          ` : ''}
          <div class="summary-row total">
            <span>Total:</span>
            <span>{{currency}} ${formatNumber(sale.total_price)}</span>
          </div>
        </div>

        <div class="footer">
          <p>Thank you for your business!</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const printSingleSale = (sale) => {
  if (!sale) return;
  const items = sale.items || [];
  const html = generateInvoiceHTML(sale, items);
  const printWindow = window.open('', '_blank');
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
};

const downloadSingleSale = (sale) => {
  if (!sale) return;
  const items = sale.items || [];
  const html = generateInvoiceHTML(sale, items);
  const blob = new Blob([html], { type: 'text/html' });
  saveAs(blob, `invoice_${sale.uid.slice(-6)}.html`);
};

// Event handlers
const debouncedSearch = debounce(() => {}, 300);

const clearSearch = () => {
  searchQuery.value = '';
};

const changePeriod = (period) => {
  selectedPeriod.value = period;
};

const toggleSort = () => {
  sortDirection.value = sortDirection.value === 'desc' ? 'asc' : 'desc';
};

const openFilters = () => {
  isFilterModalOpen.value = true;
};

const closeFilterModal = () => {
  isFilterModalOpen.value = false;
};

const resetFilters = () => {
  selectedStatus.value = 'all';
  selectedPaymentStatus.value = 'all';
  dateFrom.value = '';
  dateTo.value = '';
};

const applyFilters = () => {
  closeFilterModal();
};

const viewSaleDetails = async (sale) => {
  selectedSale.value = sale;
  await loadSaleItems(sale.uid);
  isDetailsModalOpen.value = true;
};

const closeDetailsModal = () => {
  isDetailsModalOpen.value = false;
  selectedSale.value = null;
  saleItems.value = [];
};

// Action handlers
const newSale = () => {
  router.push('/sell_create')
};

const viewTodaySales = () => {
  selectedPeriod.value = 'today';
};

const viewWeeklySales = () => {
  selectedPeriod.value = 'week';
};

const viewMonthlySales = () => {
  selectedPeriod.value = 'month';
};

const viewAllTransactions = () => {
  selectedPeriod.value = 'all';
};

// Watch for filter changes to reset infinite scroll
watch([searchQuery, selectedPeriod, sortDirection, selectedStatus, selectedPaymentStatus, dateFrom, dateTo], () => {
  resetInfiniteScroll();
}, { deep: true });

// Lifecycle
onIonViewWillEnter(async () => {
  await loadSales();
   currency.value = await getCurrency()
});
</script>

<style scoped>
/* Add new styles for infinite scroll */
.loading-more {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  gap: 12px;
  color: var(--ion-color-medium);
}

.loading-more ion-spinner {
  width: 32px;
  height: 32px;
}

.end-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  color: var(--ion-color-medium);
  font-size: 14px;
  text-align: center;
  border-top: 1px solid var(--divider-color);
  margin-top: 16px;
}

/* Rest of your existing styles remain the same */
.report-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.report-btn {
  --color: var(--ion-color-primary);
  --border-radius: var(--radius-md);
  font-size: var(--font-size-sm);
  margin: 0;
}

.report-btn:hover {
  --background: var(--filter-background);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.stat-card {
  background: var(--ion-card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  position: relative;
  overflow: hidden;
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-sm);
  cursor: pointer;
  transition: transform 0.2s;
}

.stat-card:active {
  transform: scale(0.98);
}

.stat-card.primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.stat-card.success {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
  color: white;
}

.stat-card.info {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.stat-card.warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.card-bg-pattern {
  position: absolute;
  top: -20px;
  right: -20px;
  width: 120px;
  height: 120px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 50%;
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
  position: relative;
}

.stat-label {
  font-size: var(--font-size-xs);
  opacity: 0.9;
}

.stat-icon {
  font-size: var(--font-size-xl);
}

.stat-value {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  margin: var(--space-sm) 0;
  position: relative;
}

.stat-trend {
  font-size: var(--font-size-xs);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  opacity: 0.9;
}

.stat-trend.positive {
  color: var(--success-color);
}

/* Search Bar */
.search-bar {
  background: var(--search-background);
  border: 1px solid var(--search-border);
  border-radius: var(--radius-lg);
  padding: var(--space-sm) var(--space-md);
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
}

.search-icon {
  color: var(--search-placeholder);
  font-size: var(--font-size-lg);
}

.search-bar input {
  flex: 1;
  background: transparent;
  border: none;
  font-size: var(--font-size-md);
  color: var(--search-text);
  outline: none;
}

.search-bar input::placeholder {
  color: var(--search-placeholder);
}

.clear-icon {
  color: var(--search-placeholder);
  font-size: var(--font-size-lg);
  cursor: pointer;
}

.filter-btn {
  --color: var(--ion-color-primary);
  margin: 0;
}

/* Filter Tabs */
.filter-tabs {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-lg);
  overflow-x: auto;
  padding-bottom: var(--space-xs);
  scrollbar-width: none;
}

.filter-tabs::-webkit-scrollbar {
  display: none;
}

.tab-btn {
  background: var(--filter-background);
  border: 1px solid var(--ion-border-color);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--filter-text);
  white-space: nowrap;
  transition: all 0.2s;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--ion-color-primary);
  border-color: var(--ion-color-primary);
  color: white;
}

/* List Header */
.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.list-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.item-count {
  background: var(--filter-background);
  padding: 2px var(--space-sm);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: normal;
}

.sort-btn {
  background: transparent;
  border: 1px solid var(--card-border);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  color: var(--filter-text);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  cursor: pointer;
}

/* Loading State */
.loading-state {
  text-align: center;
  padding: var(--space-xxl);
  color: var(--empty-text-color);
}

.loading-state ion-spinner {
  width: 48px;
  height: 48px;
  margin-bottom: var(--space-lg);
  color: var(--ion-color-primary);
}

/* Sales List */
.sales-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.sale-item {
  background: var(--ion-item-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  position: relative;
  cursor: pointer;
  transition: all 0.2s;
}

.sale-item:active {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.sale-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-md);
}

.customer-info {
  display: flex;
  gap: var(--space-md);
}

.avatar-box {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-lg);
  color: white;
}

.customer-details {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.customer-name {
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  font-size: var(--font-size-md);
}

.invoice-no {
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.status-badge {
  padding: var(--space-xs) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.status-badge.success {
  background: var(--ion-color-success);
  color: var(--success-color);
}

.status-badge.warning {
  background: var(--warning-color);
  color: var(--warning-color);
}

.status-badge.danger {
  background: var(--danger-color);
  color: var(--danger-color);
}

.status-badge.info {
  background: var(--info-color);
  color: var(--info-color);
}

.sale-details {
  display: flex;
  gap: var(--space-lg);
  margin-bottom: var(--space-md);
  padding-bottom: var(--space-md);
  border-bottom: 1px dashed var(--card-border);
}

.detail-item {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

.sale-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.amount-info {
  display: flex;
  align-items: baseline;
  gap: var(--space-xs);
}

.total-label {
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

.total-amount {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
}

.action-btn.share:hover {
  color: var(--warning-color);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: var(--space-xxl);
}

.empty-state ion-icon {
  font-size: 64px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

.empty-state h4 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin-bottom: var(--space-sm);
}

.empty-state p {
  font-size: var(--font-size-md);
  color: var(--empty-text-color);
  margin-bottom: var(--space-xl);
}

.start-selling-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  height: 48px;
  font-weight: var(--font-weight-medium);
}

/* Bottom Status */
.bottom-status {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md);
  color: var(--stat-label-color);
  font-size: var(--font-size-xs);
  margin-top: var(--space-xl);
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.dot {
  width: 8px;
  height: 8px;
  background: var(--success-color);
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.dot.syncing {
  background: var(--warning-color);
  animation: pulse 1s infinite;
}

/* Modal Styles */
.full-page-modal {
  --width: 100%;
  --height: 100%;
  --border-radius: 0;
}

.full-page-modal .modal-content.full-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--modal-background);
}

.modal-header.sticky-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--header-background);
  border-bottom: 1px solid var(--modal-border);
  padding: calc(env(safe-area-inset-top, 0px) + var(--space-md)) var(--space-md) var(--space-md);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  backdrop-filter: blur(10px);
}

.modal-title-info {
  flex: 1;
}

.modal-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--modal-title);
  margin: 0 0 var(--space-xs);
}

.modal-subtitle {
  font-size: var(--font-size-xs);
  color: var(--modal-text);
  margin: 0;
}

.header-actions {
  display: flex;
  gap: var(--space-xs);
}

.header-actions .action-btn {
  --color: var(--modal-text);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-lg);
  -webkit-overflow-scrolling: touch;
}

/* Invoice Header */
.invoice-header {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  margin-bottom: var(--space-xl);
}

.business-info h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  margin: 0 0 var(--space-sm);
}

.business-info p {
  font-size: var(--font-size-sm);
  color: var(--stat-label-color);
  margin: var(--space-xs) 0;
}

.invoice-meta {
  margin-top: var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px dashed var(--card-border);
}

.meta-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
}

.meta-item .label {
  font-size: var(--font-size-sm);
  color: var(--stat-label-color);
}

.meta-item .value {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
}

/* Customer Section */
.customer-section {
  margin-bottom: var(--space-xl);
}

.customer-section h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin: 0 0 var(--space-md);
}

.customer-card {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  display: flex;
  gap: var(--space-lg);
  align-items: center;
}

.customer-avatar {
  width: 60px;
  height: 60px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  color: white;
}

.customer-details {
  flex: 1;
}

.customer-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin-bottom: var(--space-xs);
  display: block;
}

.customer-contact {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
  margin-bottom: var(--space-xs);
}

/* Items Section */
.items-section {
  margin-bottom: var(--space-xl);
}

.items-section h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin: 0 0 var(--space-md);
}

.items-list {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.item-row {
  padding: var(--space-md);
  border-bottom: 1px solid var(--card-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.item-row:last-child {
  border-bottom: none;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.item-name {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
}

.item-sku {
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

.item-details {
  text-align: right;
}

.item-qty {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
  margin-bottom: var(--space-xs);
}

.item-total {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

/* Summary Section */
.summary-section {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  margin-bottom: var(--space-xl);
}

.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--stat-label-color);
}

.summary-row.total {
  margin-top: var(--space-md);
  padding-top: var(--space-md);
  border-top: 2px solid var(--card-border);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
}

.summary-row.total .total-amount {
  color: var(--ion-color-primary);
}

.discount {
  color: var(--danger-color);
}

/* Payment Section */
.payment-section {
  margin-bottom: var(--space-xl);
}

.payment-section h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin: 0 0 var(--space-md);
}

.payment-list {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.payment-item {
  padding: var(--space-md);
  border-bottom: 1px solid var(--card-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.payment-item:last-child {
  border-bottom: none;
}

.payment-left {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.payment-method {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  padding: 2px var(--space-sm);
  border-radius: var(--radius-full);
  display: inline-block;
  width: fit-content;
}

.payment-method.cash {
  background: var(--success-color-light);
  color: var(--success-color);
}

.payment-method.mobile_banking {
  background: var(--info-color-light);
  color: var(--info-color);
}

.payment-method.card {
  background: var(--warning-color-light);
  color: var(--warning-color);
}

.payment-date {
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

.payment-amount {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--success-color);
}

/* Notes Section */
.notes-section {
  margin-bottom: var(--space-xl);
}

.notes-section h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin: 0 0 var(--space-md);
}

.notes-text {
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  line-height: 1.6;
}

/* Modal Footer */
.modal-footer {
  background: var(--modal-background);
  border-top: 1px solid var(--card-border);
  padding: var(--space-md);
}

.footer-content {
  display: flex;
  gap: var(--space-md);
}

.reset-btn {
  --color: var(--modal-text);
  --border-radius: var(--radius-lg);
  height: 48px;
  flex: 1;
  border: 1px solid var(--card-border);
  margin: 0;
}

.apply-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  height: 48px;
  flex: 1;
  margin: 0;
}

/* Filter Modal */
.modal-bg {
  --background: var(--modal-background);
  --border-radius: var(--radius-xl) var(--radius-xl) 0 0;
}

.drag-bar {
  width: 40px;
  height: 4px;
  background: var(--card-border);
  border-radius: var(--radius-full);
  margin: var(--space-md) auto;
}

.modal-header {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: var(--space-lg) var(--space-xl);
  border-bottom: 1px solid var(--modal-border);
}

.modal-title {
  flex: 1;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin: 0;
}

.close-btn {
  --color: var(--modal-text);
}

.filter-section {
  margin-bottom: var(--space-xl);
}

.filter-label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--modal-title);
  margin-bottom: var(--space-md);
}

.filter-options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.option-btn {
  background: var(--filter-background);
  border: 1px solid var(--ion-border-color);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  color: var(--filter-text);
  cursor: pointer;
  transition: all 0.2s;
}

.option-btn.active {
  background: var(--ion-color-primary);
  border-color: var(--ion-color-primary);
  color: white;
}

.date-inputs {
  display: flex;
  gap: var(--space-sm);
}

.date-input {
  flex: 1;
  background: var(--stat-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
}

/* FAB */
.main-fab {
  --background: var(--ion-color-primary);
  --color: white;
  --box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

/* Responsive */
@media (max-width: 360px) {
  .stats-grid {
    gap: var(--space-sm);
  }

  .stat-card {
    padding: var(--space-md);
  }

  .action-grid {
    gap: var(--space-xs);
  }

  .action-icon {
    width: 48px;
    height: 48px;
    font-size: var(--font-size-lg);
  }

  .action-label {
    font-size: var(--font-size-xs);
  }

  .footer-content {
    flex-direction: column;
  }

  .report-actions {
    flex-direction: column;
  }
}
</style>