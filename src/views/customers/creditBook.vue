<template>
  <ion-page>
    <custom-header :title="t('creditBook.title')"/>

    <ion-content class="ion-padding" :scroll-y="true" scroll-events="true">
      <!-- Premium balance card -->
      <div class="balance-card">
        <div class="card-bg-pattern"></div>
        <div class="card-inner">
          <div class="card-header">
            <span class="label">{{ t('creditBook.totalDue') }}</span>
            <ion-icon :icon="trendingUpOutline" class="trend-icon"></ion-icon>
          </div>
          <h1 class="amount">৳ {{ formatNumber(totalDue) }}</h1>
          <div class="info-row">
            <span class="sub-text">
              <ion-icon :icon="peopleOutline"></ion-icon>
              {{ t('creditBook.customersCount', { count: totalCustomers }) }}
            </span>
            <span class="badge">
              <span class="dot" :class="{ 'syncing': isSyncing }"></span>
              {{ isSyncing ? t('common.syncing') : t('creditBook.updated') }}
            </span>
          </div>
        </div>
      </div>

      <!-- Search bar -->
      <div class="search-bar">
        <ion-icon :icon="searchOutline" class="search-icon"></ion-icon>
        <input
            type="text"
            :placeholder="t('common.search')"
            v-model="searchQuery"
            @input="debouncedSearch"
        >
        <ion-icon
            v-if="searchQuery"
            :icon="closeOutline"
            class="clear-icon"
            @click="clearSearch"
        ></ion-icon>
      </div>

      <!-- Tab filters with dynamic thresholds -->
      <div class="filter-tabs">
        <button
            v-for="tab in tabs"
            :key="tab.id"
            class="tab-btn"
            :class="{ active: activeTab === tab.id }"
            @click="changeTab(tab.id)"
        >
          {{ t(`creditBook.tabs.${tab.id}`) }}
          <span class="tab-count">{{ tab.count }}</span>
        </button>
      </div>

      <!-- List header -->
      <div class="list-header">
        <h6 class="list-title">{{ t('creditBook.customerList') }}</h6>
        <button class="sort-btn" @click="toggleSort">
          <ion-icon :icon="swapVerticalOutline"></ion-icon>
          {{ sortDirection === 'desc' ? t('creditBook.sortByHighestDue') : t('creditBook.sortByLowestDue') }}
        </button>
      </div>

      <!-- Loading state -->
      <div v-if="isLoading" class="loading-state">
        <ion-spinner name="crescent"></ion-spinner>
        <p>{{ t('common.loading') }}</p>
      </div>

      <!-- Customer list with infinite scroll -->
      <div v-else-if="displayedCustomers.length > 0" class="customer-list">
        <div
            v-for="customer in displayedCustomers"
            :key="customer.uid"
            class="user-row"
            @click="openDetails(customer)"
        >
          <div class="avatar-box" :style="{ background: getAvatarColor(customer.uid) }">
            {{ customer.name?.charAt(0) || '?' }}
          </div>
          <div class="user-meta">
            <span class="name">{{ customer.name }}</span>
            <span class="phone">
              <ion-icon :icon="callOutline"></ion-icon>
              {{ customer.phone }}
            </span>
          </div>
          <div class="due-info">
            <span class="due-amount" :class="{ 'high-due': isHighDue(customer.total_due) }">
              ৳{{ formatNumber(customer.total_due) }}
            </span>
            <div class="due-progress">
              <div class="progress-bar" :style="{ width: getDuePercentage(customer.total_due) + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-if="!isLoading && filteredCustomers.length === 0" class="empty-state">
        <ion-icon :icon="peopleOutline"></ion-icon>
        <p>{{ t('creditBook.noCustomersFound') }}</p>
      </div>

      <!-- Infinite Scroll -->
      <ion-infinite-scroll
          v-if="!isLoading && hasMoreCustomers"
          @ionInfinite="loadMoreCustomers"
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
      <div v-if="!isLoading && !hasMoreCustomers && displayedCustomers.length > 0" class="end-message">
        <p>{{ $t('common.endOfList') }}</p>
      </div>

      <my-footer/>

      <!-- Credit Details Modal - Full Page -->
      <ion-modal
          :is-open="isModalOpen"
          @didDismiss="closeModal"
          class="full-page-modal"
      >
        <div class="modal-content full-page">
          <!-- Fixed Header with Safe Area -->
          <div class="modal-header sticky-header safe-area-top">
            <ion-button fill="clear" class="back-btn" @click="closeModal">
              <ion-icon :icon="arrowBackOutline"></ion-icon>
            </ion-button>
            <div class="modal-user-info">
              <h2 class="modal-user-name">{{ selectedCustomer?.name }}</h2>
              <p class="modal-user-phone">{{ selectedCustomer?.phone }}</p>
            </div>
            <div class="header-placeholder"></div>
          </div>

          <!-- Scrollable Content -->
          <div class="modal-body" ref="modalBody">
            <!-- Customer Profile Section -->
            <div class="profile-section">
              <div class="profile-avatar" :style="{ background: getAvatarColor(selectedCustomer?.uid) }">
                {{ selectedCustomer?.name?.charAt(0) || '?' }}
              </div>
              <div class="profile-details">
                <div class="detail-item" v-if="selectedCustomer?.email">
                  <ion-icon :icon="mailOutline"></ion-icon>
                  <span>{{ selectedCustomer.email }}</span>
                </div>
                <div class="detail-item" v-if="selectedCustomer?.nid">
                  <ion-icon :icon="cardOutline"></ion-icon>
                  <span>NID: {{ selectedCustomer.nid }}</span>
                </div>
                <div class="detail-item" v-if="selectedCustomer?.phone">
                  <ion-icon :icon="callOutline"></ion-icon>
                  <span>{{ selectedCustomer.phone }}</span>
                </div>
              </div>
            </div>

            <!-- Statistics cards -->
            <div class="stats-grid">
              <div class="stat-card">
                <span class="stat-label">{{ t('creditBook.totalDue') }}</span>
                <span class="stat-value due">৳{{ formatNumber(selectedCustomer?.total_due) }}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{{ t('creditBook.lastPayment') }}</span>
                <span class="stat-value">{{ formatDate(selectedCustomer?.last_payment_date) || t('common.noData') }}</span>
              </div>
              <div class="stat-card">
                <span class="stat-label">{{ t('creditBook.totalTransactions') }}</span>
                <span class="stat-value">{{ selectedCustomer?.transaction_count || 0 }}</span>
              </div>
            </div>

            <!-- Payment history -->
            <div class="payment-history">
              <h4>{{ t('creditBook.paymentHistory') }}</h4>
              <div v-if="paymentHistoryLoading" class="mini-loading">
                <ion-spinner name="dots"></ion-spinner>
              </div>
              <div v-else-if="paymentHistory.length === 0" class="no-history">
                {{ t('creditBook.noPaymentHistory') }}
              </div>
              <div class="history-list">
                <div class="history-item" v-for="(payment, index) in paymentHistory" :key="index">
                  <div class="history-left">
                    <span class="history-date">{{ formatDate(payment.payment_date) }}</span>
                    <span class="history-note">{{ payment.description || t('creditBook.paymentReceived') }}</span>
                    <span class="payment-method">{{ getPaymentMethodText(payment.payment_by) }}</span>
                  </div>
                  <span class="history-amount paid">
                    - ৳{{ formatNumber(payment.payment_amount) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="action-grid">
              <ion-button expand="block" mode="ios" class="collect-btn" @click="openPaymentModal">
                <ion-icon :icon="walletOutline" slot="start"></ion-icon>
                {{ t('creditBook.collectMoney') }}
              </ion-button>

              <div class="secondary-btns">
                <button class="icon-btn whatsapp" @click="contactWhatsApp">
                  <ion-icon :icon="logoWhatsapp"></ion-icon>
                  WhatsApp
                </button>
                <button class="icon-btn call" @click="callCustomer">
                  <ion-icon :icon="callOutline"></ion-icon>
                  Call
                </button>
                <button class="icon-btn sms" @click="sendSMS">
                  <ion-icon :icon="chatbubbleOutline"></ion-icon>
                  SMS
                </button>
                <button class="icon-btn email" @click="sendEmail" :disabled="!selectedCustomer?.email">
                  <ion-icon :icon="mailOutline"></ion-icon>
                  Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </ion-modal>

      <!-- Payment Collection Modal -->
      <ion-modal
          :is-open="isPaymentModalOpen"
          @didDismiss="closePaymentModal"
          :initial-breakpoint="0.8"
          :breakpoints="[0, 0.6,0.8]"
          class="modal-bg"
      >
        <div class="modal-content payment-modal">
          <div class="drag-bar"></div>

          <div class="modal-header">
            <h3 class="modal-title">{{ t('creditBook.payment.title') }}</h3>
            <ion-button fill="clear" class="close-btn" @click="closePaymentModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>

          <div class="ion-padding payment-form">
            <!-- Payment Type Segment -->
            <div class="form-group">
              <label class="form-label">{{ t('creditBook.payment.paymentType') }}</label>
              <ion-segment v-model="paymentData.payment_by" class="payment-segment">
                <ion-segment-button value="cash">
                  <ion-label>{{ t('creditBook.payment.cash') }}</ion-label>
                </ion-segment-button>
                <ion-segment-button value="mobile_banking">
                  <ion-label>{{ t('creditBook.payment.mobileBanking') }}</ion-label>
                </ion-segment-button>
                <ion-segment-button value="card">
                  <ion-label>{{ t('creditBook.payment.card') }}</ion-label>
                </ion-segment-button>
              </ion-segment>
            </div>

            <!-- Amount Input -->
            <div class="form-group">
              <my-input
                  :label="t('creditBook.payment.enterAmount')"
                  type="number"
                  validate="required"
                  v-model="paymentData.payment_amount"
                  placeholder="0"
              />
            </div>

            <!-- Note Input -->
            <div class="form-group">
              <my-textarea
                  :label="t('creditBook.payment.note')"
                  :rows="3"
                  v-model="paymentData.description"
                  :placeholder="t('creditBook.payment.notePlaceholder')"
              />
            </div>
          </div>

          <!-- Modal Footer with Safe Area -->
          <div class="modal-footer safe-area-bottom">
            <div class="footer-content">
              <ion-button fill="clear" class="cancel-btn" @click="closePaymentModal">
                {{ t('creditBook.payment.cancel') }}
              </ion-button>
              <ion-button class="submit-btn" @click="confirmPayment" :disabled="!isValidPayment">
                <ion-icon :icon="checkmarkOutline" slot="start"></ion-icon>
                {{ t('creditBook.payment.submit') }}
              </ion-button>
            </div>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import {
  IonPage, IonContent, IonButton, IonIcon, IonModal,
  IonSegment, IonSegmentButton, IonLabel, IonSpinner, onIonViewWillEnter,
  IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';
import {
  searchOutline, callOutline, trendingUpOutline, peopleOutline,
  swapVerticalOutline, closeOutline, walletOutline, logoWhatsapp,
  createOutline, chatbubbleOutline, checkmarkOutline, mailOutline, cardOutline, arrowBackOutline
} from 'ionicons/icons';
import { useI18n } from 'vue-i18n';
import { debounce } from 'lodash-es';

import qb from "@/services/index.js";
import { CustomHeader, MyInput, MyTextarea } from "@/components/index.js";
import MyFooter from "@/components/MyFooter.vue";
import {useFunction} from "@/lib/index.js";

const { uid, getUserUid, getBusinessUid, dataSync, LFA } = useFunction();

// Initialize
const { t } = useI18n();

// State
const isLoading = ref(false);
const isLoadingMore = ref(false);
const isSyncing = ref(false);
const isModalOpen = ref(false);
const isPaymentModalOpen = ref(false);
const searchQuery = ref('');
const activeTab = ref('all');
const sortDirection = ref('desc');
const selectedCustomer = ref(null);
const customers = ref([]);
const paymentHistory = ref([]);
const paymentHistoryLoading = ref(false);
const totalDue = ref(0);
const totalCustomers = ref(0);
const dueThresholds = ref({ high: 0, medium: 0, low: 0 });
const modalBody = ref(null);

// Infinite Scroll Pagination
const currentDisplayCount = ref(15); // Start with 15 customers
const itemsPerLoad = ref(15); // Load 15 more each time
const hasMoreCustomers = ref(true);

// Payment form state
const paymentData = ref({
  payment_amount: '',
  payment_by: 'cash',
  description: '',
  customer_uid: null,
  sale_uid: null
});

// Tab filter options with dynamic counts
const tabs = ref([
  { id: 'all', count: 0, label: 'All' },
  { id: 'high', count: 0, label: 'High Due' },
  { id: 'medium', count: 0, label: 'Medium' },
  { id: 'low', count: 0, label: 'Low' }
]);

// Computed thresholds based on actual data
const calculateThresholds = (dueAmounts) => {
  if (dueAmounts.length === 0) {
    return { high: 5000, medium: 1000, low: 0 };
  }

  const sorted = [...dueAmounts].sort((a, b) => b - a);
  const total = dueAmounts.length;

  // Split into 3 equal groups
  const highCount = Math.ceil(total * 0.33); // Top 33%
  const mediumCount = Math.ceil(total * 0.33); // Middle 33%

  const highThreshold = sorted[highCount - 1] || 0;
  const mediumThreshold = sorted[highCount + mediumCount - 1] || 0;

  return {
    high: highThreshold,
    medium: mediumThreshold,
    low: 0
  };
};

// Computed
const filteredCustomers = computed(() => {
  let filtered = [...customers.value];

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(customer =>
        customer.name?.toLowerCase().includes(query) ||
        customer.phone?.includes(query) ||
        customer.email?.toLowerCase().includes(query) ||
        customer.nid?.includes(query)
    );
  }

  // Apply tab filter using dynamic thresholds
  switch(activeTab.value) {
    case 'high':
      filtered = filtered.filter(c => c.total_due >= dueThresholds.value.high);
      break;
    case 'medium':
      filtered = filtered.filter(c =>
          c.total_due >= dueThresholds.value.medium &&
          c.total_due < dueThresholds.value.high
      );
      break;
    case 'low':
      filtered = filtered.filter(c => c.total_due < dueThresholds.value.medium);
      break;
  }

  // Apply sorting
  filtered.sort((a, b) => {
    if (sortDirection.value === 'desc') {
      return b.total_due - a.total_due;
    } else {
      return a.total_due - b.total_due;
    }
  });

  return filtered;
});

// Displayed customers for infinite scroll
const displayedCustomers = computed(() => {
  return filteredCustomers.value.slice(0, currentDisplayCount.value);
});

const isValidPayment = computed(() => {
  const amount = parseFloat(paymentData.value.payment_amount);
  return !isNaN(amount) && amount > 0 &&
      selectedCustomer.value &&
      amount <= (selectedCustomer.value.total_due || 0);
});

// ========== INFINITE SCROLL FUNCTIONS ==========
const resetInfiniteScroll = () => {
  currentDisplayCount.value = itemsPerLoad.value;
  hasMoreCustomers.value = filteredCustomers.value.length > itemsPerLoad.value;
};

const loadMoreCustomers = async (event) => {
  if (isLoadingMore.value) return;

  isLoadingMore.value = true;

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const newCount = currentDisplayCount.value + itemsPerLoad.value;

  if (newCount >= filteredCustomers.value.length) {
    currentDisplayCount.value = filteredCustomers.value.length;
    hasMoreCustomers.value = false;
  } else {
    currentDisplayCount.value = newCount;
    hasMoreCustomers.value = true;
  }

  isLoadingMore.value = false;

  if (event && event.target) {
    event.target.complete();

    // Disable infinite scroll if no more items
    if (!hasMoreCustomers.value) {
      event.target.disabled = true;
    }
  }
};

// ========== METHODS ==========
const formatNumber = (num) => {
  if (!num && num !== 0) return '0';
  const number = typeof num === 'string' ? parseFloat(num) : num;
  return number.toLocaleString('bn-BD');
};

const formatDate = (dateString) => {
  if (!dateString) return null;
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('bn-BD', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  } catch (e) {
    return dateString;
  }
};

const getAvatarColor = (uid) => {
  const colors = [
    'var(--tag-color-1)', 'var(--tag-color-2)', 'var(--tag-color-3)',
    'var(--tag-color-4)', 'var(--tag-color-5)', 'var(--tag-color-6)'
  ];
  if (!uid) return colors[0];
  const hash = uid.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const getDuePercentage = (due) => {
  const maxDue = Math.max(...customers.value.map(c => c.total_due), 1);
  return Math.min((due / maxDue) * 100, 100);
};

const isHighDue = (due) => {
  return due >= dueThresholds.value.high;
};

const getPaymentMethodText = (method) => {
  const methods = {
    cash: 'Cash',
    mobile_banking: 'Mobile Banking',
    card: 'Card'
  };
  return methods[method] || method;
};

const loadCustomers = async () => {
  if (isLoading.value) return;

  isLoading.value = true;
  isSyncing.value = true;

  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    // 1️⃣ Credit sales load (only unpaid or partially paid)
    const creditSales = await qb.table("sales")
        .where("sale_status", "credit")
        .where("user_uid", u_uid)
        .where("business_uid", b_uid)
        .get();

    if (creditSales.length === 0) {
      customers.value = [];
      totalDue.value = 0;
      totalCustomers.value = 0;
      updateTabCounts();
      resetInfiniteScroll();
      return;
    }

    // 2️⃣ Get unique customer IDs and sale UIDs
    const customerIds = [...new Set(creditSales.map(s => s.customer_uid))];
    const saleUids = [...new Set(creditSales.map(s => s.uid))];

    // 3️⃣ Load customers
    const customersData = await qb
        .table("customers")
        .whereIn("uid", customerIds)
        .get();

    // 4️⃣ Load payments only for these sales
    const payments = await qb
        .table("credit_payments")
        .whereIn("sale_uid", saleUids)
        .get();

    // 5️⃣ Create maps
    const customerMap = new Map();
    const paymentMap = new Map();

    // Initialize customer map
    customersData.forEach(c => {
      customerMap.set(c.uid, {
        ...c,
        total_sale: 0,
        total_paid: 0,
        total_due: 0,
        transaction_count: 0,
        last_payment_date: null
      });
    });

    // Calculate sales per customer
    creditSales.forEach(sale => {
      const customer = customerMap.get(sale.customer_uid);
      if (customer) {
        customer.total_sale += parseFloat(sale.total_price) || 0;
      }
    });

    // Group payments by sale_uid
    const saleMap = new Map();
    payments.forEach(p => {
      if (!saleMap.has(p.sale_uid)) saleMap.set(p.sale_uid, []);
      saleMap.get(p.sale_uid).push(p);
    });

    // Process payments and aggregate per customer
    creditSales.forEach(sale => {
      const customer = customerMap.get(sale.customer_uid);
      if (!customer) return;

      const salePayments = saleMap.get(sale.uid) || [];
      let totalPaidForSale = 0;
      let lastDate = null;

      salePayments.forEach(p => {
        const amount = parseFloat(p.payment_amount) || 0;
        totalPaidForSale += amount;

        if (!lastDate || new Date(p.payment_date) > new Date(lastDate)) {
          lastDate = p.payment_date;
        }
      });

      customer.total_paid += totalPaidForSale;
      if (lastDate) {
        if (!customer.last_payment_date || new Date(lastDate) > new Date(customer.last_payment_date)) {
          customer.last_payment_date = lastDate;
        }
      }
      customer.transaction_count += salePayments.length;
    });

    // Calculate due and filter
    const result = [];
    customerMap.forEach(c => {
      c.total_due = c.total_sale - c.total_paid;
      if (c.total_due > 0) result.push(c);
    });

    customers.value = result;

    // Update totals
    totalDue.value = result.reduce((sum, c) => sum + c.total_due, 0);
    totalCustomers.value = result.length;

    updateTabCounts();
    resetInfiniteScroll();

  } catch (error) {
    console.error("Error loading customers:", error);
  } finally {
    isLoading.value = false;
    isSyncing.value = false;
  }
};

const updateTabCounts = () => {
  const counts = {
    all: customers.value.length,
    high: customers.value.filter(c => c.total_due >= dueThresholds.value.high).length,
    medium: customers.value.filter(c =>
        c.total_due >= dueThresholds.value.medium &&
        c.total_due < dueThresholds.value.high
    ).length,
    low: customers.value.filter(c => c.total_due < dueThresholds.value.medium).length
  };

  tabs.value = tabs.value.map(tab => ({
    ...tab,
    count: counts[tab.id] || 0
  }));
};

const loadPaymentHistory = async (customerUid) => {
  paymentHistoryLoading.value = true;
  try {
    const payments = await qb
        .table('credit_payments')
        .where('customer_uid', customerUid)
        .orderBy('payment_date', 'desc')
        .limit(20)
        .get();

    paymentHistory.value = payments;
  } catch (error) {
    console.error('Error loading payment history:', error);
  } finally {
    paymentHistoryLoading.value = false;
  }
};

const updateSaleStatus = async (saleUid) => {
  try {
    // Get all payments for this sale
    const payments = await qb
        .table('credit_payments')
        .where('sale_uid', saleUid)
        .get();

    // Get the sale
    const sale = await qb
        .table('sales')
        .where('uid', saleUid)
        .first();

    if (!sale) return;

    const totalPaid = payments.reduce((sum, p) => sum + parseFloat(p.payment_amount), 0);
    const totalPrice = parseFloat(sale.total_price);

    // If fully paid, update sale status to complete
    if (totalPaid >= totalPrice) {
      await qb.table('sales')
          .where('uid', saleUid)
          .update({
            sale_status: 'complete',
            updated_at: new Date().toISOString(),
            is_sync: 0
          });
    }
  } catch (error) {
    console.error('Error updating sale status:', error);
  }
};

const savePayment = async () => {
  try {
    const paymentAmount = parseFloat(paymentData.value.payment_amount);
    const paymentDate = new Date().toISOString();

    // Get all credit sales for this customer with remaining balance
    const creditSales = await qb
        .table('sales')
        .where('customer_uid', selectedCustomer.value.uid)
        .where('sale_status', 'credit')
        .orderBy('created_at', 'asc')
        .get();

    // Get all payments in one query
    const saleUids = creditSales.map(s => s.uid);
    const allPayments = await qb
        .table('credit_payments')
        .whereIn('sale_uid', saleUids)
        .get();

    // Create payment map
    const paymentMap = new Map();
    allPayments.forEach(p => {
      if (!paymentMap.has(p.sale_uid)) {
        paymentMap.set(p.sale_uid, []);
      }
      paymentMap.get(p.sale_uid).push(p);
    });

    // Distribute payment
    let remainingAmount = paymentAmount;
    const insertPromises = [];
    const salesToUpdate = new Set();

    for (const sale of creditSales) {
      if (remainingAmount <= 0) break;

      const salePayments = paymentMap.get(sale.uid) || [];
      const paidAmount = salePayments.reduce((sum, p) => sum + parseFloat(p.payment_amount), 0);
      const saleDue = parseFloat(sale.total_price) - paidAmount;

      if (saleDue > 0) {
        const paymentForThisSale = Math.min(remainingAmount, saleDue);

        insertPromises.push(
            qb.table('credit_payments').insert({
              uid: uid(),
              customer_uid: selectedCustomer.value.uid,
              sale_uid: sale.uid,
              payment_amount: paymentForThisSale.toString(),
              payment_date: paymentDate,
              payment_by: paymentData.value.payment_by,
              description: paymentData.value.description || 'Payment received',
              is_sync: 0
            })
        );

        remainingAmount -= paymentForThisSale;
        salesToUpdate.add(sale.uid);
      }
    }

    // Execute all inserts in parallel
    await Promise.all(insertPromises);

    // Update sale status for affected sales
    await Promise.all([...salesToUpdate].map(saleUid => updateSaleStatus(saleUid)));

    // Refresh data in parallel
    await Promise.all([
      loadCustomers(),
      loadPaymentHistory(selectedCustomer.value.uid)
    ]);

    return true;
  } catch (error) {
    console.error('Error saving payment:', error);
    throw error;
  }
};

// Event handlers
const debouncedSearch = debounce(() => {
  resetInfiniteScroll();
}, 300);

const clearSearch = () => {
  searchQuery.value = '';
  resetInfiniteScroll();
};

const changeTab = (tabId) => {
  activeTab.value = tabId;
  resetInfiniteScroll();
};

const toggleSort = () => {
  sortDirection.value = sortDirection.value === 'desc' ? 'asc' : 'desc';
  resetInfiniteScroll();
};

const openDetails = async (customer) => {
  selectedCustomer.value = customer;
  isModalOpen.value = true;

  // Wait for modal to open and then scroll to top
  await nextTick();
  if (modalBody.value) {
    modalBody.value.scrollTop = 0;
  }

  await loadPaymentHistory(customer.uid);
};

const closeModal = () => {
  isModalOpen.value = false;
  selectedCustomer.value = null;
  paymentHistory.value = [];
};

const openPaymentModal = () => {
  paymentData.value = {
    payment_amount: '',
    payment_by: 'cash',
    description: '',
    customer_uid: selectedCustomer.value?.uid,
    sale_uid: null
  };
  isPaymentModalOpen.value = true;
};

const closePaymentModal = () => {
  isPaymentModalOpen.value = false;
  paymentData.value = {
    payment_amount: '',
    payment_by: 'cash',
    description: '',
    customer_uid: null,
    sale_uid: null
  };
};

const confirmPayment = async () => {
  if (!isValidPayment.value) return;

  const amount = parseFloat(paymentData.value.payment_amount);
  const confirmMessage = t('creditBook.payment.confirmMessage', {
    amount: amount.toLocaleString('bn-BD')
  });

  if (window.confirm(confirmMessage)) {
    try {
      await savePayment();
      alert(t('creditBook.payment.success'));
      closePaymentModal();
    } catch (error) {
      alert(t('creditBook.payment.error') + ': ' + error.message);
    }
  }
};

// Contact handlers
const contactWhatsApp = () => {
  if (selectedCustomer.value?.phone) {
    let phone = selectedCustomer.value.phone.replace(/\D/g, '');
    if (!phone.startsWith('88')) {
      phone = '88' + phone;
    }
    window.open(`https://wa.me/${phone}`, '_blank');
  }
};

const callCustomer = () => {
  if (selectedCustomer.value?.phone) {
    window.open(`tel:${selectedCustomer.value.phone}`);
  }
};

const sendSMS = () => {
  if (selectedCustomer.value?.phone) {
    window.open(`sms:${selectedCustomer.value.phone}`);
  }
};

const sendEmail = () => {
  if (selectedCustomer.value?.email) {
    window.location.href = `mailto:${selectedCustomer.value.email}`;
  }
};

// Watch for changes that affect filtering
watch([activeTab, sortDirection, searchQuery], () => {
  resetInfiniteScroll();
});

// Lifecycle
onIonViewWillEnter(() => {
  loadCustomers();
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

.customer-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

/* Safe area utilities */
.safe-area-top {
  padding-top: env(safe-area-inset-top, 0);
}

.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0);
}

/* Modal styles */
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
  position: relative;
}

.modal-header.sticky-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--header-background);
  border-bottom: 1px solid var(--modal-border);
  padding: calc(env(safe-area-inset-top, 0px) + var(--space-md)) var(--space-xl) var(--space-md);
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-xl);
  -webkit-overflow-scrolling: touch;
  padding-bottom: calc(env(safe-area-inset-bottom, 0px) + var(--space-xl));
}

/* Rest of your existing styles remain exactly the same */
ion-content {
  --background: var(--ion-background-color);
}

ion-toolbar {
  --background: transparent;
  --color: var(--ion-text-color);
}

ion-title {
  color: var(--ion-text-color);
  font-weight: var(--font-weight-semibold);
}

.balance-card {
  background: var(--ion-card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-xl);
  color: var(--ion-text-color);
  position: relative;
  overflow: hidden;
  margin-bottom: var(--space-xl);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-lg);
}

.card-bg-pattern {
  position: absolute;
  top: 0;
  right: 0;
  width: 200px;
  height: 200px;
  border-radius: 50%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.label {
  font-size: var(--font-size-md);
  color: var(--stat-label-color);
}

.trend-icon {
  font-size: var(--font-size-xl);
  color: var(--success-color);
  background: var(--transaction-income-bg);
  padding: var(--space-sm);
  border-radius: var(--radius-md);
}

.amount {
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  margin: var(--space-sm) 0;
  color: var(--ion-text-color);
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sub-text {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--stat-label-color);
}

.badge {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  background: var(--filter-background);
  padding: var(--space-sm) var(--space-md);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  border: 1px solid var(--card-border);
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

.search-bar {
  background: var(--search-background);
  border: 1px solid var(--search-border);
  border-radius: var(--radius-lg);
  padding: var(--space-md) var(--space-lg);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-lg);
  backdrop-filter: blur(10px);
}

.search-icon {
  color: var(--search-placeholder);
  font-size: var(--font-size-lg);
}

.search-bar input {
  border: none;
  background: transparent;
  width: 100%;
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
  border: 1px solid var(--filter-border, var(--card-border));
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--filter-text);
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  transition: all var(--transition-fast);
}

.tab-btn.active {
  background: var(--ion-color-primary);
  border-color: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
}

.tab-count {
  background: rgba(255, 255, 255, 0.1);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.list-title {
  color: var(--ion-text-color);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin: 0;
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

.mini-loading {
  text-align: center;
  padding: var(--space-lg);
}

.mini-loading ion-spinner {
  width: 24px;
  height: 24px;
  color: var(--ion-color-primary);
}

.no-history {
  text-align: center;
  padding: var(--space-lg);
  color: var(--empty-text-color);
  font-size: var(--font-size-sm);
}

.user-row {
  background: var(--ion-item-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  display: flex;
  align-items: center;
  margin-bottom: var(--space-sm);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.user-row:hover {
  background: var(--customer-item-hover);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.avatar-box {
  width: 54px;
  height: 54px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-weight-bold);
  font-size: var(--font-size-xl);
  color: var(--ion-color-primary-contrast);
  position: relative;
}

.user-meta {
  flex: 1;
  margin-left: var(--space-md);
}

.user-meta .name {
  display: block;
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  font-size: var(--font-size-md);
  margin-bottom: var(--space-xs);
}

.user-meta .phone {
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

.due-info {
  text-align: right;
  min-width: 80px;
}

.due-amount {
  display: block;
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  font-size: var(--font-size-md);
  margin-bottom: var(--space-xs);
}

.due-amount.high-due {
  color: var(--danger-color);
}

.due-progress {
  width: 60px;
  height: 4px;
  background: var(--card-border);
  border-radius: 2px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: var(--ion-color-primary);
  border-radius: 2px;
  transition: width var(--transition-medium);
}

.empty-state {
  text-align: center;
  padding: var(--space-xxl);
  color: var(--empty-text-color);
}

.empty-state ion-icon {
  font-size: 48px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

.empty-state p {
  font-size: var(--font-size-md);
  color: var(--empty-text-color);
}

/* Rest of modal styles */
.modal-user-info {
  margin-left: var(--space-lg);
}

.modal-user-name {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-bold);
  margin: 0 0 var(--space-xs);
  color: var(--modal-title);
}

.modal-user-phone {
  font-size: var(--font-size-sm);
  color: var(--modal-text);
  margin: 0;
}

.back-btn {
  --color: var(--modal-text);
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
}

.profile-section {
  display: flex;
  gap: var(--space-xl);
  margin-bottom: var(--space-xl);
  padding: var(--space-lg);
  background: var(--stat-background);
  border-radius: var(--radius-lg);
  border: 1px solid var(--card-border);
}

.profile-avatar {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  color: var(--ion-color-primary-contrast);
}

.profile-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.detail-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  color: var(--modal-text);
  font-size: var(--font-size-sm);
}

.detail-item ion-icon {
  font-size: var(--font-size-lg);
  color: var(--ion-color-primary);
}

.modal-bg {
  --background: var(--modal-background);
  --border-radius: var(--radius-xl) var(--radius-xl) 0 0;
}

.payment-modal {
  min-height: auto;
  margin-bottom: var(--space-lg);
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

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-sm);
  margin-bottom: var(--space-xl);
}

.stat-card {
  background: var(--stat-background);
  border: 1px solid var(--stat-border);
  padding: var(--space-lg);
  border-radius: var(--radius-lg);
  text-align: center;
}

.stat-label {
  display: block;
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
  margin-bottom: var(--space-sm);
}

.stat-value {
  display: block;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--stat-value-color);
}

.stat-value.due {
  color: var(--danger-color);
}

.payment-history {
  margin-bottom: var(--space-xl);
}

.payment-history h4 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--modal-title);
  margin-bottom: var(--space-lg);
}

.history-list {
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--modal-border);
}

.history-left {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.history-date {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--modal-title);
}

.history-note {
  font-size: var(--font-size-xs);
  color: var(--modal-text);
}

.payment-method {
  font-size: var(--font-size-xs);
  color: var(--ion-color-primary);
  background: var(--stat-background);
  padding: 2px var(--space-sm);
  border-radius: var(--radius-full);
  display: inline-block;
  width: fit-content;
}

.history-amount {
  font-weight: var(--font-weight-semibold);
}

.history-amount.paid {
  color: var(--success-color);
}

.history-amount.due {
  color: var(--danger-color);
}

.collect-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  height: 56px;
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-md);
  margin-bottom: var(--space-md);
}

.secondary-btns {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-sm);
}

.icon-btn {
  border: 1px solid var(--card-border);
  background: var(--stat-background);
  padding: var(--space-md);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  font-weight: var(--font-weight-medium);
  font-size: var(--font-size-xs);
  color: var(--modal-text);
  transition: all var(--transition-fast);
  cursor: pointer;
}

.icon-btn:active {
  transform: scale(0.95);
}

.icon-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.icon-btn.whatsapp {
  color: var(--success-color);
}

.icon-btn.call {
  color: var(--info-color);
}

.icon-btn.sms {
  color: var(--warning-color);
}

.icon-btn.email {
  color: var(--danger-color);
}

.payment-form {
  padding: var(--space-lg);
}

.form-group {
  margin-bottom: var(--space-xl);
}

.payment-segment {
  --background: var(--stat-background);
  border-radius: var(--radius-lg);
  padding: var(--space-xs);
}

.payment-segment::part(button) {
  min-height: 48px;
  color: var(--modal-text);
}

.payment-segment::part(button-checked) {
  background: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
  border-radius: var(--radius-md);
}

.modal-footer {
  background: var(--modal-background);
  border-top: 1px solid var(--card-border);
  padding: var(--space-md) var(--space-lg);
}

.footer-content {
  display: flex;
  gap: var(--space-md);
}

.cancel-btn {
  --color: var(--modal-text);
  --border-radius: var(--radius-lg);
  height: 48px;
  flex: 1;
  border: 1px solid var(--card-border);
}

.submit-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  height: 48px;
  flex: 1;
}

.submit-btn:disabled {
  opacity: 0.5;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

@media (max-width: 360px) {
  .stats-grid {
    gap: var(--space-xs);
  }

  .stat-card {
    padding: var(--space-md);
  }

  .secondary-btns {
    gap: var(--space-xs);
  }

  .icon-btn {
    padding: var(--space-sm);
  }

  .footer-content {
    flex-direction: column;
  }

  .cancel-btn, .submit-btn {
    width: 100%;
  }
}
</style>