<template>
  <ion-page>
    <!-- Header -->
    <custom-header :title="$t('walletHistory.title')"/>

    <ion-content class="wallet-history-content" :fullscreen="true">
      <!-- Pull to Refresh -->
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <!-- Wallet Summary Cards -->
      <div class="summary-section">
        <div class="summary-cards">
          <div class="summary-card balance">
            <div class="card-icon">
              <ion-icon :icon="walletOutline"></ion-icon>
            </div>
            <div class="card-content">
              <div class="card-label">{{ $t('walletHistory.currentBalance') }}</div>
              <div class="card-amount">৳ {{ formatNumber(currentBalance) }}</div>
            </div>
          </div>

          <div class="summary-row">
            <div class="summary-card income">
              <div class="card-icon">
                <ion-icon :icon="trendingUpOutline"></ion-icon>
              </div>
              <div class="card-content">
                <div class="card-label">{{ $t('walletHistory.totalReceived') }}</div>
                <div class="card-amount income">+৳ {{ formatNumber(totalReceived) }}</div>
              </div>
            </div>

            <div class="summary-card expense">
              <div class="card-icon">
                <ion-icon :icon="trendingDownOutline"></ion-icon>
              </div>
              <div class="card-content">
                <div class="card-label">{{ $t('walletHistory.totalSpent') }}</div>
                <div class="card-amount expense">-৳ {{ formatNumber(totalSpent) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Search Bar -->
      <div class="search-section" v-if="transactions.length > 0">
        <div class="search-container">
          <div class="search-input-wrapper">
            <ion-icon :icon="searchOutline" class="search-icon"></ion-icon>
            <input
                v-model="searchQuery"
                type="text"
                :placeholder="$t('walletHistory.searchPlaceholder')"
                class="search-input"
                @input="handleSearch"
            />
            <button
                v-if="searchQuery"
                @click="clearSearch"
                class="clear-search-btn"
            >
              <ion-icon :icon="closeCircleOutline"></ion-icon>
            </button>
          </div>
          <ion-button
              fill="clear"
              size="small"
              @click="openDateFilter"
              class="date-filter-btn"
          >
            <ion-icon :icon="calendarOutline" slot="start"></ion-icon>
            {{ activeFilter.label }}
          </ion-button>
        </div>
      </div>

      <!-- Transaction History -->
      <div class="transactions-section">
        <div class="section-header">
          <h2>{{ $t('walletHistory.transactionHistory') }}</h2>
          <div class="transaction-count">{{ filteredTransactions.length }} {{ $t('common.transactions') }}</div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="loading-state">
          <div class="skeleton-cards">
            <div v-for="n in 5" :key="n" class="skeleton-card">
              <div class="skeleton-icon"></div>
              <div class="skeleton-details">
                <div class="skeleton-title"></div>
                <div class="skeleton-meta"></div>
              </div>
              <div class="skeleton-amount"></div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredTransactions.length === 0" class="empty-state">
          <div class="empty-icon">
            <ion-icon :icon="receiptOutline"></ion-icon>
          </div>
          <h3 class="empty-title">{{ $t('walletHistory.noTransactions') }}</h3>
          <p class="empty-subtitle">{{ $t('walletHistory.noTransactionsDesc') }}</p>
          <ion-button @click="fetchTransactions" fill="outline">
            <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
            {{ $t('common.refresh') }}
          </ion-button>
        </div>

        <!-- Transaction List -->
        <ion-list class="transaction-list" v-else>
          <ion-item
              v-for="transaction in filteredTransactions"
              :key="transaction.id"
              class="transaction-item"
              :detail="false"
              @click="viewTransactionDetail(transaction)"
          >
            <div class="transaction-content">
              <div class="transaction-icon" :class="transaction.type">
                <ion-icon :icon="getTransactionIcon(transaction.category)"></ion-icon>
              </div>

              <div class="transaction-details">
                <div class="transaction-header">
                  <div class="transaction-title">{{ transaction.title }}</div>
                  <div class="transaction-amount" :class="transaction.type">
                    {{ transaction.type === 'income' ? '+' : '-' }}৳ {{ formatNumber(transaction.amount) }}
                  </div>
                </div>

                <div class="transaction-meta">
                  <div class="transaction-info">
                    <span class="transaction-date">{{ formatDate(transaction.date) }}</span>
                    <span class="transaction-time">{{ formatTime(transaction.date) }}</span>
                    <span class="transaction-id">#{{ transaction.id }}</span>
                  </div>

                  <ion-badge class="status-badge" :class="transaction.status">
                    {{ getStatusText(transaction.status) }}
                  </ion-badge>
                </div>
              </div>
            </div>
          </ion-item>
        </ion-list>
      </div>

      <!-- Load More -->
      <div v-if="hasMore && !loading" class="load-more">
        <ion-button
            fill="clear"
            @click="loadMoreTransactions"
            class="load-more-btn"
        >
          <ion-icon :icon="chevronDownOutline" slot="start"></ion-icon>
          {{ $t('common.loadMore') }}
        </ion-button>
      </div>
    </ion-content>

    <!-- Filter Modal -->
    <ion-modal :is-open="showFilterModal" @didDismiss="closeFilterModal">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('walletHistory.filterTransactions') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeFilterModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content>
        <div class="filter-modal-content">
          <!-- Filter Period -->
          <div class="filter-section">
            <h3 class="filter-section-title">{{ $t('walletHistory.filterByPeriod') }}</h3>
            <div class="filter-chips">
              <ion-chip
                  v-for="filter in filterOptions"
                  :key="filter.value"
                  :outline="activeFilter.value !== filter.value"
                  :color="activeFilter.value === filter.value ? 'primary' : 'medium'"
                  @click="setActiveFilter(filter)"
              >
                {{ filter.label }}
              </ion-chip>
            </div>
          </div>

          <!-- Filter by Type -->
          <div class="filter-section">
            <h3 class="filter-section-title">{{ $t('walletHistory.filterByType') }}</h3>
            <div class="filter-options">
              <ion-item>
                <ion-checkbox
                    v-model="typeFilters.income"
                    :label="t('walletHistory.income')"
                ></ion-checkbox>
              </ion-item>
              <ion-item>
                <ion-checkbox
                    v-model="typeFilters.expense"
                    :label="t('walletHistory.expense')"
                ></ion-checkbox>
              </ion-item>
            </div>
          </div>

          <!-- Filter by Status -->
          <div class="filter-section">
            <h3 class="filter-section-title">{{ $t('walletHistory.filterByStatus') }}</h3>
            <div class="status-filters">
              <ion-chip
                  v-for="status in statusOptions"
                  :key="status.value"
                  :outline="!statusFilters[status.value]"
                  :color="statusFilters[status.value] ? status.color : 'medium'"
                  @click="toggleStatusFilter(status.value)"
              >
                <ion-icon :icon="status.icon" :color="statusFilters[status.value] ? 'light' : 'medium'"></ion-icon>
                <ion-label>{{ status.label }}</ion-label>
              </ion-chip>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="filter-actions">
            <ion-button
                expand="block"
                fill="outline"
                @click="resetFilters"
                class="reset-btn"
            >
              {{ $t('common.reset') }}
            </ion-button>
            <ion-button
                expand="block"
                @click="applyFilters"
                class="apply-btn"
            >
              {{ $t('common.apply') }}
            </ion-button>
          </div>
        </div>
      </ion-content>
    </ion-modal>

    <!-- Date Picker Modal -->
    <ion-modal :is-open="showDatePicker" @didDismiss="closeDatePicker">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('walletHistory.selectDateRange') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeDatePicker">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content>
        <div class="date-picker-content">
          <div class="date-inputs">
            <div class="date-input">
              <label>{{ $t('common.fromDate') }}</label>
              <input
                  type="date"
                  v-model="dateRange.start"
                  class="date-input-field"
              >
            </div>
            <div class="date-input">
              <label>{{ $t('common.toDate') }}</label>
              <input
                  type="date"
                  v-model="dateRange.end"
                  class="date-input-field"
              >
            </div>
          </div>

          <div class="date-actions">
            <ion-button
                expand="block"
                fill="outline"
                @click="setToday"
            >
              {{ $t('common.today') }}
            </ion-button>
            <ion-button
                expand="block"
                fill="outline"
                @click="setThisMonth"
            >
              {{ $t('common.thisMonth') }}
            </ion-button>
            <ion-button
                expand="block"
                @click="applyDateRange"
            >
              {{ $t('common.apply') }}
            </ion-button>
          </div>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton,
  IonContent, IonIcon, IonList, IonItem, IonBadge, IonModal,
  IonChip, IonLabel, IonCheckbox, IonRefresher, IonRefresherContent
} from '@ionic/vue';
import {
  arrowBackOutline, filterOutline, walletOutline, trendingUpOutline,
  trendingDownOutline, searchOutline, closeCircleOutline, calendarOutline,
  receiptOutline, refreshOutline, chevronDownOutline, closeOutline,
  checkmarkCircleOutline, timeOutline, closeCircleSharp, cloudUploadOutline,
  cashOutline, cartOutline, personOutline, businessOutline, documentTextOutline,
  mailOutline, languageOutline, moonOutline, sunnyOutline, logoUsd,
  swapHorizontal
} from 'ionicons/icons';
import CustomHeader from "@/components/CustomHeader.vue";

const router = useRouter();
const { t, locale } = useI18n();

// Theme & Language
const isDarkTheme = ref(false);
const currentLanguage = ref(locale.value);

const themeIcon = computed(() => isDarkTheme.value ? sunnyOutline : moonOutline);
const languageIcon = computed(() => languageOutline);

const toggleTheme = () => {
  isDarkTheme.value = !isDarkTheme.value;
  document.body.classList.toggle('dark', isDarkTheme.value);
};

const toggleLanguage = () => {
  currentLanguage.value = currentLanguage.value === 'en' ? 'bn' : 'en';
  locale.value = currentLanguage.value;
  localStorage.setItem('language', currentLanguage.value);
};

// Data
const currentBalance = ref(12500);
const totalReceived = ref(45000);
const totalSpent = ref(32500);
const loading = ref(false);
const hasMore = ref(true);
const searchQuery = ref('');
const showFilterModal = ref(false);
const showDatePicker = ref(false);

// Filters
const activeFilter = ref({ value: 'all', label: t('common.all') });
const typeFilters = ref({ income: true, expense: true });
const statusFilters = ref({ completed: true, pending: true, failed: true });
const dateRange = ref({
  start: new Date().toISOString().split('T')[0],
  end: new Date().toISOString().split('T')[0]
});

const filterOptions = computed(() => [
  { value: 'all', label: t('common.all') },
  { value: 'today', label: t('common.today') },
  { value: 'week', label: t('common.thisWeek') },
  { value: 'month', label: t('common.thisMonth') },
  { value: 'custom', label: t('common.custom') }
]);

const statusOptions = [
  { value: 'completed', label: t('walletHistory.completed'), icon: checkmarkCircleOutline, color: 'success' },
  { value: 'pending', label: t('walletHistory.pending'), icon: timeOutline, color: 'warning' },
  { value: 'failed', label: t('walletHistory.failed'), icon: closeCircleSharp, color: 'danger' }
];

// Sample Transactions
const transactions = ref([
  {
    id: 'TX001',
    title: t('walletHistory.invoicePayment'),
    amount: 2500,
    type: 'income',
    category: 'invoice',
    date: '2024-12-29T10:30:00',
    status: 'completed',
    reference: 'INV-2024-001'
  },
  {
    id: 'TX002',
    title: t('walletHistory.cashIn'),
    amount: 10000,
    type: 'income',
    category: 'cashin',
    date: '2024-12-28T14:15:00',
    status: 'completed',
    reference: 'CASHIN-001'
  },
  {
    id: 'TX003',
    title: t('walletHistory.supplierPayment'),
    amount: 4500,
    type: 'expense',
    category: 'supplier',
    date: '2024-12-28T11:45:00',
    status: 'pending',
    reference: 'SUP-2024-012'
  },
  {
    id: 'TX004',
    title: t('walletHistory.cashOut'),
    amount: 2000,
    type: 'expense',
    category: 'cashout',
    date: '2024-12-27T16:20:00',
    status: 'completed',
    reference: 'CASHOUT-001'
  },
  {
    id: 'TX005',
    title: t('walletHistory.onlineSale'),
    amount: 3500,
    type: 'income',
    category: 'sale',
    date: '2024-12-27T09:30:00',
    status: 'completed',
    reference: 'SALE-2024-045'
  },
  {
    id: 'TX006',
    title: t('walletHistory.expense'),
    amount: 1500,
    type: 'expense',
    category: 'expense',
    date: '2024-12-26T13:45:00',
    status: 'completed',
    reference: 'EXP-2024-023'
  },
  {
    id: 'TX007',
    title: t('walletHistory.refund'),
    amount: 1200,
    type: 'expense',
    category: 'refund',
    date: '2024-12-25T15:30:00',
    status: 'failed',
    reference: 'REF-2024-008'
  },
  {
    id: 'TX008',
    title: t('walletHistory.bankTransfer'),
    amount: 5000,
    type: 'income',
    category: 'transfer',
    date: '2024-12-24T12:00:00',
    status: 'completed',
    reference: 'BT-2024-015'
  }
]);

// Computed
const filteredTransactions = computed(() => {
  return transactions.value.filter(transaction => {
    // Search filter
    if (searchQuery.value) {
      const searchLower = searchQuery.value.toLowerCase();
      if (!transaction.title.toLowerCase().includes(searchLower) &&
          !transaction.id.toLowerCase().includes(searchLower) &&
          !transaction.reference.toLowerCase().includes(searchLower)) {
        return false;
      }
    }

    // Type filter
    if (!typeFilters.value[transaction.type]) {
      return false;
    }

    // Status filter
    if (!statusFilters.value[transaction.status]) {
      return false;
    }

    // Date filter
    const transactionDate = new Date(transaction.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch(activeFilter.value.value) {
      case 'today':
        const transactionDay = new Date(transactionDate);
        transactionDay.setHours(0, 0, 0, 0);
        return transactionDay.getTime() === today.getTime();

      case 'week':
        const weekAgo = new Date(today);
        weekAgo.setDate(today.getDate() - 7);
        return transactionDate >= weekAgo;

      case 'month':
        const monthAgo = new Date(today);
        monthAgo.setMonth(today.getMonth() - 1);
        return transactionDate >= monthAgo;

      case 'custom':
        const start = new Date(dateRange.value.start);
        const end = new Date(dateRange.value.end);
        end.setHours(23, 59, 59, 999);
        return transactionDate >= start && transactionDate <= end;

      default:
        return true;
    }
  });
});

// Methods
const formatNumber = (num: number) => {
  return new Intl.NumberFormat(currentLanguage.value).format(num);
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  };

  if (currentLanguage.value === 'bn') {
    return date.toLocaleDateString('bn-BD', options);
  }

  return date.toLocaleDateString('en-US', options);
};

const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  const options: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: currentLanguage.value === 'en'
  };

  return date.toLocaleTimeString(currentLanguage.value, options);
};

const getTransactionIcon = (category: string) => {
  switch(category) {
    case 'invoice': return documentTextOutline;
    case 'cashin': return cashOutline;
    case 'cashout': return cashOutline;
    case 'sale': return cartOutline;
    case 'expense': return receiptOutline;
    case 'refund': return arrowBackOutline;
    case 'transfer': return swapHorizontal;
    case 'supplier': return businessOutline;
    default: return receiptOutline;
  }
};

const getStatusText = (status: string) => {
  switch(status) {
    case 'completed': return t('walletHistory.completed');
    case 'pending': return t('walletHistory.pending');
    case 'failed': return t('walletHistory.failed');
    default: return status;
  }
};

const handleRefresh = (event: CustomEvent) => {
  setTimeout(() => {
    fetchTransactions();
    event.detail.complete();
  }, 1000);
};

const fetchTransactions = async () => {
  loading.value = true;
  // Simulate API call
  setTimeout(() => {
    loading.value = false;
  }, 1000);
};

const loadMoreTransactions = () => {
  // Add more transactions logic
  console.log('Load more transactions');
};

const handleSearch = () => {
  // Debounce search logic if needed
  console.log('Searching:', searchQuery.value);
};

const clearSearch = () => {
  searchQuery.value = '';
};

const openFilterModal = () => {
  showFilterModal.value = true;
};

const closeFilterModal = () => {
  showFilterModal.value = false;
};

const openDateFilter = () => {
  showDatePicker.value = true;
};

const closeDatePicker = () => {
  showDatePicker.value = false;
};

const setActiveFilter = (filter: any) => {
  activeFilter.value = filter;
  if (filter.value === 'custom') {
    openDateFilter();
  }
};

const toggleStatusFilter = (status: string) => {
  statusFilters.value[status] = !statusFilters.value[status];
};

const resetFilters = () => {
  activeFilter.value = { value: 'all', label: t('common.all') };
  typeFilters.value = { income: true, expense: true };
  statusFilters.value = { completed: true, pending: true, failed: true };
  dateRange.value = {
    start: new Date().toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0]
  };
  searchQuery.value = '';
};

const applyFilters = () => {
  closeFilterModal();
  fetchTransactions();
};

const setToday = () => {
  const today = new Date().toISOString().split('T')[0];
  dateRange.value = { start: today, end: today };
};

const setThisMonth = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString().split('T')[0];
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString().split('T')[0];
  dateRange.value = { start, end };
};

const applyDateRange = () => {
  activeFilter.value = { value: 'custom', label: t('common.custom') };
  closeDatePicker();
  fetchTransactions();
};

const viewTransactionDetail = (transaction: any) => {
  console.log('View transaction detail:', transaction);
  router.push(`/wallet/transaction/${transaction.id}`);
};

// Initialize
onMounted(() => {
  fetchTransactions();

  // Load saved theme
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'dark') {
    isDarkTheme.value = true;
    document.body.classList.add('dark');
  }

  // Load saved language
  const savedLanguage = localStorage.getItem('language');
  if (savedLanguage) {
    currentLanguage.value = savedLanguage;
    locale.value = savedLanguage;
  }
});
</script>

<style scoped>
/* Base Styles */
.wallet-history-content {
  --background: var(--ion-background-color);
  font-family: var(--font-family);
  padding-bottom: 80px;
}

/* Header */
.wallet-header {
  --background: var(--header-background);
  --color: var(--header-text);
}

.wallet-header ion-toolbar {
  --border-width: 0;
}

/* Summary Section */
.summary-section {
  padding: var(--space-lg);
}

.summary-cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.summary-card {
  background: var(--card-background);
  border-radius: var(--radius-xl);
  padding: var(--space-lg);
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--card-border);
  transition: all var(--transition-fast) var(--animation-easing-default);
}

.summary-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.summary-card.balance {
  border-left: 4px solid var(--ion-color-primary);
}

.summary-card.income {
  border-left: 4px solid var(--success-color);
}

.summary-card.expense {
  border-left: 4px solid var(--danger-color);
}

.card-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.summary-card.balance .card-icon {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.summary-card.balance .card-icon ion-icon {
  color: var(--ion-color-primary);
  font-size: 24px;
}

.summary-card.income .card-icon {
  background: rgba(var(--ion-color-success-rgb), 0.1);
}

.summary-card.income .card-icon ion-icon {
  color: var(--success-color);
  font-size: 24px;
}

.summary-card.expense .card-icon {
  background: rgba(var(--ion-color-danger-rgb), 0.1);
}

.summary-card.expense .card-icon ion-icon {
  color: var(--danger-color);
  font-size: 24px;
}

.card-content {
  flex: 1;
}

.card-label {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.8;
  margin-bottom: 4px;
  font-weight: var(--font-weight-medium);
}

.card-amount {
  font-size: 28px;
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  font-family: 'JetBrains Mono', var(--font-family);
  line-height: 1;
}

.summary-card.income .card-amount {
  color: var(--success-color);
}

.summary-card.expense .card-amount {
  color: var(--danger-color);
}

.summary-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
}

/* Search Section */
.search-section {
  padding: 0 var(--space-lg) var(--space-lg);
}

.search-container {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.search-input-wrapper {
  flex: 1;
  position: relative;
}

.search-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  color: var(--icon-color);
  z-index: 1;
}

.search-input {
  width: 100%;
  padding: 12px 48px;
  background: var(--input-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  font-family: var(--font-family);
  transition: all var(--transition-fast);
}

.search-input:focus {
  outline: none;
  border-color: var(--ion-color-primary);
  box-shadow: 0 0 0 3px rgba(var(--ion-color-primary-rgb), 0.1);
}

.clear-search-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--icon-color);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-search-btn ion-icon {
  font-size: 20px;
}

.date-filter-btn {
  --border-radius: var(--radius-lg);
  --padding-start: 12px;
  --padding-end: 12px;
  height: 44px;
}

/* Transactions Section */
.transactions-section {
  padding: 0 var(--space-lg);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
}

.section-header h2 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0;
}

.transaction-count {
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  opacity: 0.7;
  font-weight: var(--font-weight-medium);
}

/* Loading State */
.loading-state {
  padding: var(--space-xl) 0;
}

.skeleton-cards {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.skeleton-card {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.skeleton-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  background: var(--input-background);
}

.skeleton-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton-title {
  height: 16px;
  width: 60%;
  background: var(--input-background);
  border-radius: var(--radius-sm);
}

.skeleton-meta {
  height: 12px;
  width: 40%;
  background: var(--input-background);
  border-radius: var(--radius-sm);
}

.skeleton-amount {
  height: 20px;
  width: 80px;
  background: var(--input-background);
  border-radius: var(--radius-sm);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: var(--space-xl) 0;
}

.empty-icon {
  font-size: 64px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

.empty-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 var(--space-sm);
}

.empty-subtitle {
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  opacity: 0.7;
  margin: 0 0 var(--space-lg);
  line-height: 1.4;
}

/* Transaction List */
.transaction-list {
  background: transparent;
}

.transaction-item {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
  --inner-padding-top: var(--space-sm);
  --inner-padding-bottom: var(--space-sm);
  margin-bottom: var(--space-sm);
}

.transaction-content {
  width: 100%;
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: var(--space-md);
  border: 1px solid var(--card-border);
  display: flex;
  align-items: center;
  gap: var(--space-md);
  cursor: pointer;
  transition: all var(--transition-fast) var(--animation-easing-default);
}

.transaction-item:hover .transaction-content {
  background: var(--customer-item-hover);
  transform: translateX(2px);
  box-shadow: var(--shadow-sm);
}

.transaction-item:active .transaction-content {
  transform: scale(0.98);
}

.transaction-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.transaction-icon.income {
  background: var(--transaction-income-bg);
  border: 1px solid var(--transaction-income-border);
}

.transaction-icon.income ion-icon {
  color: var(--success-color);
  font-size: 20px;
}

.transaction-icon.expense {
  background: var(--transaction-expense-bg);
  border: 1px solid var(--transaction-expense-border);
}

.transaction-icon.expense ion-icon {
  color: var(--danger-color);
  font-size: 20px;
}

.transaction-details {
  flex: 1;
  min-width: 0;
}

.transaction-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px;
}

.transaction-title {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  line-height: 1.2;
}

.transaction-amount {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  font-family: 'JetBrains Mono', var(--font-family);
  white-space: nowrap;
}

.transaction-amount.income {
  color: var(--success-color);
}

.transaction-amount.expense {
  color: var(--danger-color);
}

.transaction-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.transaction-info {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
  opacity: 0.7;
  flex-wrap: wrap;
}

.transaction-date,
.transaction-time,
.transaction-id {
  white-space: nowrap;
}

.status-badge {
  font-size: 11px;
  font-weight: var(--font-weight-semibold);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}

.status-badge.completed {
  --background: var(--transaction-badge-success);
  --color: var(--success-color);
}

.status-badge.pending {
  --background: var(--transaction-badge-pending);
  --color: var(--warning-color);
}

.status-badge.failed {
  --background: var(--transaction-badge-failed, color-mix(in srgb, var(--danger-color) 20%, transparent));
  --color: var(--danger-color);
}

/* Load More */
.load-more {
  text-align: center;
  padding: var(--space-lg);
}

.load-more-btn {
  --color: var(--ion-color-primary);
  font-weight: var(--font-weight-medium);
}

/* Filter Modal */
.filter-modal-content {
  padding: var(--space-lg);
}

.filter-section {
  margin-bottom: var(--space-xl);
}

.filter-section-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  margin: 0 0 var(--space-lg);
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.filter-options {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  border: 1px solid var(--card-border);
  overflow: hidden;
}

.status-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.filter-actions {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-xl);
}

.reset-btn {
  --border-color: var(--card-border);
  --color: var(--ion-text-color);
  flex: 1;
}

.apply-btn {
  flex: 1;
}

/* Date Picker */
.date-picker-content {
  padding: var(--space-lg);
}

.date-inputs {
  display: flex;
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.date-input {
  flex: 1;
}

.date-input label {
  display: block;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--ion-text-color);
  margin-bottom: var(--space-sm);
}

.date-input-field {
  width: 100%;
  padding: 12px;
  background: var(--input-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  font-family: var(--font-family);
}

.date-actions {
  display: flex;
  gap: var(--space-md);
}

/* Responsive */
@media (max-width: 768px) {
  .summary-row {
    grid-template-columns: 1fr;
  }

  .search-container {
    flex-direction: column;
  }

  .date-filter-btn {
    width: 100%;
  }

  .filter-actions {
    flex-direction: column;
  }

  .date-inputs {
    flex-direction: column;
  }

  .date-actions {
    flex-direction: column;
  }
}

@media (max-width: 360px) {
  .card-amount {
    font-size: 24px;
  }

  .transaction-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .transaction-amount {
    align-self: flex-start;
  }
}
</style>