<template>
  <ion-page>
    <custom-header :title="$t('stock.title')">
      <template #endContent>
        <ion-icon @click="router.push('/products/settings')" class="setting-icon" :icon="settingsOutline" color="primary"></ion-icon>
      </template>
    </custom-header>
    <ion-content :fullscreen="true" class="ion-content">
      <!-- Summary Cards -->
      <div class="summary-grid">
        <ion-row>
          <!-- Total Stock Value -->
          <ion-col size="12">
            <ion-card class="summary-card success"  button @click="clearFilters">
              <ion-card-content class="summary-card-content">
                <ion-avatar class="summary-icon-wrapper">
                  <ion-icon :icon="cubeOutline"></ion-icon>
                </ion-avatar>
                <div class="summary-details">
                  <ion-text class="summary-label">{{ $t('stock.totalStockValue') }}</ion-text>
                  <ion-text class="summary-amount">{{currency}}{{ formatPrice(totalStockValue) }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>

          <!-- Active Products -->
          <ion-col size="6">
            <ion-card class="summary-card info" :class="{ 'active': activeStatus === 'active' }" button @click="filterByStatus('active')">
              <ion-card-content class="summary-card-content">
                <ion-avatar class="summary-icon-wrapper">
                  <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
                </ion-avatar>
                <div class="summary-details">
                  <ion-text class="summary-label">{{ $t('stock.activeProducts') }}</ion-text>
                  <ion-text class="summary-amount">{{ activeProductsCount }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>

          <!-- Inactive Products -->
          <ion-col size="6">
            <ion-card class="summary-card medium" :class="{ 'active': activeStatus === 'inactive' }" button @click="filterByStatus('inactive')">
              <ion-card-content class="summary-card-content">
                <ion-avatar class="summary-icon-wrapper">
                  <ion-icon :icon="eyeOffOutline"></ion-icon>
                </ion-avatar>
                <div class="summary-details">
                  <ion-text class="summary-label">{{ $t('stock.inactiveProducts') }}</ion-text>
                  <ion-text class="summary-amount">{{ inactiveProductsCount }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>

          <!-- Low Stock -->
          <ion-col size="6">
            <ion-card class="summary-card warning" :class="{ 'active': activeStatus === 'low' }" button @click="filterByStatus('low')">
              <ion-card-content class="summary-card-content">
                <ion-avatar class="summary-icon-wrapper">
                  <ion-icon :icon="warningOutline"></ion-icon>
                </ion-avatar>
                <div class="summary-details">
                  <ion-text class="summary-label">{{ $t('stock.lowStockItems') }}</ion-text>
                  <ion-text class="summary-amount">{{ lowStockCount }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>

          <!-- Out of Stock -->
          <ion-col size="6">
            <ion-card class="summary-card danger" :class="{ 'active': activeStatus === 'out' }" button @click="filterByStatus('out')">
              <ion-card-content class="summary-card-content">
                <ion-avatar class="summary-icon-wrapper">
                  <ion-icon :icon="closeCircleOutline"></ion-icon>
                </ion-avatar>
                <div class="summary-details">
                  <ion-text class="summary-label">{{ $t('stock.outOfStock') }}</ion-text>
                  <ion-text class="summary-amount">{{ outOfStockCount }}</ion-text>
                </div>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </div>

      <!-- Categories Filter -->
      <div class="categories-section">
        <div class="categories-scroll">
          <ion-chip v-for="category in categories" :key="category.uid"
                    :class="{ 'active': activeCategory === category.uid }" @click="filterByCategory(category.uid)"
                    class="category-chip">
            <ion-icon :icon="cubeOutline"></ion-icon>
            <ion-label>{{ category.name || $t('stock.category.unnamed') }}</ion-label>
            <ion-badge>{{ getCategoryProductCount(category.uid) }}</ion-badge>
          </ion-chip>
        </div>
      </div>

      <!-- Stock Items List with Sliding -->
      <ion-card class="stock-items-card" lines="none">
        <ion-card-header class="stock-card-header">
          <div class="search-filter-section">
            <div class="search-container">
              <ion-searchbar v-model="searchQuery" :placeholder="$t('stock.searchPlaceholder')"
                             class="main-searchbar" :animated="true" @ion-clear="onSearchClear" @ionChange="onSearchChange"
                             :debounce="500">
              </ion-searchbar>
              <ion-button class="filter-button" @click="scan()">
                <ion-icon :icon="barcode" slot="icon-only"></ion-icon>
              </ion-button>
              <ion-button fill="clear" class="filter-button" @click="showFilterModal = true">
                <ion-icon :icon="filterOutline" slot="icon-only"></ion-icon>
              </ion-button>
            </div>
          </div>
        </ion-card-header>

        <ion-card-content class="stock-card-content">
          <ion-list lines="none">
            <ion-item-sliding v-for="item in displayedItems" :key="item.uid" ref="slidingItems">
              <ion-item button class="stock-item" @click="onStockItemClick(item)">
                <div class="stock-item-content">
                  <div class="product-info">
                    <div v-if="item.image_url" class="product-avatar">
                      <ion-img :src="LFA(item.image_url)"/>
                    </div>
                    <div v-else>
                      <ion-avatar class="product-avatar" slot="start"
                                  :style="{ backgroundColor: getProductColor(item.name) }">
                        <ion-icon :icon="cubeOutline" class="product-icon"></ion-icon>
                      </ion-avatar>
                    </div>

                    <div class="product-details">
                      <div class="product-name-row">
                        <h3 class="product-name">{{ item.name || $t('common.unnamed') }}</h3>
                        <div class="badges-container">
                          <!-- Online Sale Badge -->
                          <div v-if="item.online_sale === 1" class="status-badge online-badge">
                            <span>{{ $t('stock.onlineSale') }}</span>
                          </div>
                        </div>
                      </div>
                      <p class="product-category">{{ getCategoryName(item.product_category_uid) }}</p>
                      <p class="product-barcode" v-if="item.barcode">
                        <ion-icon :icon="barcodeOutline"></ion-icon>
                        {{ item.barcode }}
                      </p>

                      <!-- Date Badges -->
                      <div class="date-badges">
                        <span v-if="item.manufacturing_date" class="date-badge manufacturing">
                          <ion-icon :icon="calendarOutline"></ion-icon>
                          {{ formatDateShort(item.manufacturing_date) }}
                        </span>
                        <span v-if="item.expiry_date" class="date-badge expiry" :class="getExpiryBadgeClass(item)">
                          <ion-icon :icon="getExpiryBadgeIcon(item)"></ion-icon>
                          {{ formatDateShort(item.expiry_date) }}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div class="stock-info">
                    <div class="stock-quantity">
                      <span class="quantity-value"> {{$t('common.stock')}} {{ getStockQuantity(item) }}</span>
                      <span class="quantity-label">{{ getUnitName(item.unit_uid) }}</span>
                    </div>
                    <div class="sell-prise">
                      <span class="value-label">{{ $t('stock.value') }}</span>
                      <span class="value-amount">{{currency}}{{ formatPrice(item.sale_price || 0) }}</span>
                    </div>
                    <div class="stock-value">
                      <span class="value-label">{{ $t('stock.totalPrise') }}</span>
                      <span class="value-amount">{{currency}}{{ formatPrice(item.stock_value || 0) }}</span>
                    </div>
                  </div>

                  <div class="stock-status">
                    <div class="status-indicator" :class="getStockStatus(item)"></div>
                    <span class="status-text">{{ getStockStatusText(item) }}</span>
                  </div>
                </div>
              </ion-item>

              <!-- Sliding Options -->
              <ion-item-options side="end">
                <ion-item-option color="primary" @click="onEditItem(item)">
                  <ion-icon slot="icon-only" :icon="createOutline"></ion-icon>
                </ion-item-option>
                <ion-item-option :color="item.status === 1 ? 'warning' : 'success'" @click="onToggleStatus(item)">
                  <ion-icon slot="icon-only" :icon="item.status === 1 ? eyeOffOutline : checkmarkCircleOutline"></ion-icon>
                </ion-item-option>
                <ion-item-option color="danger" @click="onDeleteItem(item)">
                  <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                </ion-item-option>
              </ion-item-options>
            </ion-item-sliding>
          </ion-list>

          <!-- Loading State -->
          <div v-if="loading" class="loading-state">
            <ion-spinner name="crescent"></ion-spinner>
            <p>{{ $t('common.loading') }}</p>
          </div>

          <!-- Empty State -->
          <div v-else-if="!loading && filteredItems.length === 0" class="empty-state">
            <ion-icon :icon="cubeOutline" class="empty-icon"></ion-icon>
            <h3>{{ $t('stock.noProductsFound') }}</h3>
            <p>{{ $t('stock.addNewProduct') }}</p>
            <ion-button @click="router.push('/products_add')" class="empty-button">
              <ion-icon :icon="addOutline" slot="start"></ion-icon>
              {{ $t('stock.addProduct') }}
            </ion-button>
          </div>

          <!-- Infinite Scroll -->
          <ion-infinite-scroll
              v-if="!loading && filteredItems.length > 0 && hasMoreItems"
              @ionInfinite="loadMoreItems"
              threshold="100px"
          >
            <ion-infinite-scroll-content
                :loading-text="$t('common.loadingMore')"
                :loading-spinner="'crescent'"
            ></ion-infinite-scroll-content>
          </ion-infinite-scroll>

          <!-- End of List Message -->
          <div v-if="!loading && !hasMoreItems && filteredItems.length > 0" class="end-message">
            <p>{{ $t('common.endOfList') }}</p>
          </div>
        </ion-card-content>
      </ion-card>

      <!-- Floating Action Button -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button @click="router.push('/products_add')">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>

    <!-- Delete Confirmation Alert -->
    <ion-alert
        :is-open="showDeleteAlert"
        :header="$t('common.confirmDelete')"
        :message="deleteMessage"
        :buttons="deleteAlertButtons"
        @didDismiss="showDeleteAlert = false"
    ></ion-alert>

    <!-- Filter Modal -->
    <ion-modal :is-open="showFilterModal" @didDismiss="showFilterModal = false" :initial-breakpoint="0.95"
               :breakpoints="[0.5, 0.75, 0.95, 1]" class="filter-modal">
      <div class="modal-container">
        <div class="modal-header">
          <div class="modal-title-section">
            <ion-title>{{ $t('stock.filter') }}</ion-title>
            <ion-button fill="clear" class="close-button" @click="showFilterModal = false">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>
        </div>

        <ion-content class="modal-content">
          <div class="modal-body">
            <!-- Sort Section -->
            <div class="filter-section">
              <div class="section-header">
                <ion-icon :icon="swapVerticalOutline" class="section-icon"></ion-icon>
                <h3>{{ $t('stock.sortBy') }}</h3>
              </div>
              <div class="sort-options">
                <div v-for="(option, key) in sortOptions" :key="key" class="sort-option"
                     :class="{ 'active': currentSort === key }" @click="currentSort = key">
                  <div class="option-content">
                    <ion-icon v-if="currentSort === key" :icon="checkmarkOutline" class="check-icon"></ion-icon>
                    <span class="option-label">{{ option }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Price Range -->
            <div class="filter-section">
              <div class="section-header">
                <ion-icon :icon="cashOutline" class="section-icon"></ion-icon>
                <h3>{{ $t('stock.priceRange') }}</h3>
              </div>
              <div class="price-range-section">
                <div class="price-labels">
                  <span class="price-label min">{{currency}}{{ formatPrice(filters.minPrice) }}</span>
                  <span class="price-label max">{{currency}}{{ formatPrice(filters.maxPrice) }}</span>
                </div>
                <ion-range :dual-knobs="true" :min="0" :max="maxPriceLimit" :step="100"
                           :value="{ lower: filters.minPrice, upper: filters.maxPrice }" @ionChange="onPriceRangeChange($event)"
                           class="custom-range">
                </ion-range>
              </div>
            </div>

            <!-- Date Filter Section -->
            <div class="filter-section">
              <div class="section-header">
                <ion-icon :icon="calendarOutline" class="section-icon"></ion-icon>
                <h3>{{ $t('stock.dateFilter') }}</h3>
              </div>

              <!-- Date Filter Tabs -->
              <div class="date-filter-tabs">
                <div class="date-tab" :class="{ active: activeDateFilter === 'all' }" @click="activeDateFilter = 'all'">
                  <span>{{ $t('stock.allDates') }}</span>
                </div>
                <div class="date-tab" :class="{ active: activeDateFilter === 'hasDate' }" @click="activeDateFilter = 'hasDate'">
                  <span>{{ $t('stock.hasDate') }}</span>
                </div>
                <div class="date-tab" :class="{ active: activeDateFilter === 'noDate' }" @click="activeDateFilter = 'noDate'">
                  <span>{{ $t('stock.noDate') }}</span>
                </div>
              </div>

              <!-- Date Type Selection -->
              <div v-if="activeDateFilter !== 'all'" class="date-type-section">
                <div class="date-type-option" @click="toggleDateType('manufacturing')">
                  <div class="checkbox" :class="{ checked: dateFilters.types.manufacturing }">
                    <ion-icon v-if="dateFilters.types.manufacturing" :icon="checkmarkOutline"></ion-icon>
                  </div>
                  <span class="date-type-label">{{ $t('stock.manufacturingDate') }}</span>
                </div>
                <div class="date-type-option" @click="toggleDateType('expiry')">
                  <div class="checkbox" :class="{ checked: dateFilters.types.expiry }">
                    <ion-icon v-if="dateFilters.types.expiry" :icon="checkmarkOutline"></ion-icon>
                  </div>
                  <span class="date-type-label">{{ $t('stock.expiryDate') }}</span>
                </div>
              </div>

              <!-- Date Range Selection -->
              <div v-if="activeDateFilter !== 'all' && (dateFilters.types.manufacturing || dateFilters.types.expiry)" class="date-range-section">
                <div class="date-range-header">
                  <span class="date-range-label">{{ $t('stock.dateRange') }}</span>
                  <div class="quick-date-buttons">
                    <ion-button size="small" fill="clear" @click="setDateRange('today')" class="quick-date-btn">
                      {{ $t('stock.today') }}
                    </ion-button>
                    <ion-button size="small" fill="clear" @click="setDateRange('week')" class="quick-date-btn">
                      {{ $t('stock.thisWeek') }}
                    </ion-button>
                    <ion-button size="small" fill="clear" @click="setDateRange('month')" class="quick-date-btn">
                      {{ $t('stock.thisMonth') }}
                    </ion-button>
                  </div>
                </div>

                <div class="date-inputs">
                  <div class="date-input-group">
                    <span class="date-input-label">{{ $t('stock.from') }}</span>
                    <div class="date-input-field">
                      <my-date-picker
                          v-model="dateFilters.startDate"
                          :placeholder="$t('stock.selectDate')"
                          :max="dateFilters.endDate || today"
                          :show-quick-select="true"
                          @change="dateFilters.range = 'custom'"
                          class="compact-date-picker"
                      />
                    </div>
                  </div>
                  <div class="date-input-group">
                    <span class="date-input-label">{{ $t('stock.to') }}</span>
                    <div class="date-input-field">
                      <my-date-picker
                          v-model="dateFilters.endDate"
                          :placeholder="$t('stock.selectDate')"
                          :min="dateFilters.startDate || today"
                          :max="today"
                          :show-quick-select="true"
                          @change="dateFilters.range = 'custom'"
                          class="compact-date-picker"
                      />
                    </div>
                  </div>
                </div>

                <div class="date-range-actions">
                  <ion-button size="small" fill="clear" @click="clearDateRange" class="clear-range-btn">
                    <ion-icon :icon="closeOutline"></ion-icon>
                    {{ $t('stock.clearRange') }}
                  </ion-button>
                </div>
              </div>

              <!-- Date Stats -->
              <div class="date-stats">
                <div class="stat-item">
                  <span class="stat-label">{{ $t('stock.withManufacturingDate') }}:</span>
                  <span class="stat-value">{{ productsWithManufacturingDate }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">{{ $t('stock.withExpiryDate') }}:</span>
                  <span class="stat-value">{{ productsWithExpiryDate }}</span>
                </div>
              </div>
            </div>

            <!-- Online Sale Filter Section -->
            <div class="filter-section">
              <div class="section-header">
                <ion-icon :icon="globeOutline" class="section-icon"></ion-icon>
                <h3>{{ $t('stock.onlineSale') }}</h3>
              </div>
              <div class="online-sale-filter-options">
                <div class="filter-option" :class="{ active: onlineSaleFilter === 'all' }" @click="onlineSaleFilter = 'all'">
                  <span>{{ $t('stock.all') }}</span>
                </div>
                <div class="filter-option" :class="{ active: onlineSaleFilter === 'online' }" @click="onlineSaleFilter = 'online'">
                  <span>{{ $t('stock.onlineOnly') }}</span>
                </div>
                <div class="filter-option" :class="{ active: onlineSaleFilter === 'offline' }" @click="onlineSaleFilter = 'offline'">
                  <span>{{ $t('stock.offlineOnly') }}</span>
                </div>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="action-buttons">
              <ion-button expand="block" class="apply-button" @click="applyFilters">
                <ion-icon :icon="checkmarkOutline" slot="start"></ion-icon>
                {{ $t('stock.applyFilters') }}
              </ion-button>
              <ion-button expand="block" fill="clear" class="reset-button" @click="resetFilters">
                <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
                {{ $t('stock.reset') }}
              </ion-button>
            </div>
          </div>
        </ion-content>
      </div>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { format, parseISO, subDays, isWithinInterval, differenceInDays } from 'date-fns';
import {
  IonContent, IonIcon, IonButton, IonCard, IonCardHeader, IonCardContent,
  IonItem, IonAvatar, IonSearchbar, IonChip, IonList, IonRange, IonModal,
  IonSpinner, IonFab, IonFabButton, IonPage, IonTitle, IonBadge, IonLabel,
  IonCol, IonRow, IonText, IonItemSliding, IonItemOptions, IonItemOption,
  IonAlert, IonInfiniteScroll, IonInfiniteScrollContent, onIonViewWillEnter, IonImg
} from '@ionic/vue';

import {
  filterOutline, addOutline, cubeOutline, warningOutline,
  closeCircleOutline, swapVerticalOutline, checkmarkOutline, refreshOutline,
  cashOutline, closeOutline, eyeOffOutline, barcodeOutline,
  checkmarkCircleOutline, createOutline, trashOutline, barcode, settingsOutline,
  calendarOutline, alertCircleOutline, globeOutline
} from 'ionicons/icons';
import CustomHeader from "@/components/CustomHeader.vue";
import MyDatePicker from "@/components/MyDatePicker.vue";
import qb from "@/services/index.js";
import { useCapacitor, useFunction } from "@/lib/index.js";

const router = useRouter();
const { t } = useI18n();
const { getUserUid, getBusinessUid, LFA, getCurrency } = useFunction();
const { scanBarcode } = useCapacitor();

// State
const searchQuery = ref('');
const showFilterModal = ref(false);
const activeCategory = ref('all');
const activeStatus = ref('all');
const currentSort = ref('name');
const loading = ref(false);
const loadingMore = ref(false);
const slidingItems = ref([]);
const onlineSaleFilter = ref('all'); // 'all', 'online', 'offline'

// Pagination for infinite scroll
const currentDisplayCount = ref(6); // Start with 6 items
const itemsPerLoad = ref(6); // Load 6 items each time
const hasMoreItems = ref(true);

// Delete Alert
const showDeleteAlert = ref(false);
const deleteMessage = ref('');
const itemToDelete = ref(null);

// Database Data
const products = ref([]);
const categories = ref([]);
const units = ref([]);

// Maps for quick lookup
const categoryMap = ref({});
const unitMap = ref({});

// Stats
const totalStockValue = ref(0);
const totalProducts = ref(0);
const activeProductsCount = ref(0);
const inactiveProductsCount = ref(0);
const lowStockCount = ref(0);
const outOfStockCount = ref(0);
const maxPriceLimit = ref(100000);

// Date Stats
const productsWithManufacturingDate = computed(() => {
  return products.value.filter(p => p.manufacturing_date).length;
});

const productsWithExpiryDate = computed(() => {
  return products.value.filter(p => p.expiry_date).length;
});

const userUid = ref(null);
const businessUid = ref(null);
const currency = ref(null);
const today = ref(new Date().toISOString());

// Filters
const filters = ref({
  showActive: true,
  showInactive: true,
  showLowStock: true,
  showOutOfStock: true,
  minPrice: 0,
  maxPrice: 100000
});

// Date Filters
const activeDateFilter = ref('all'); // 'all', 'hasDate', 'noDate'
const dateFilters = ref({
  types: {
    manufacturing: true,
    expiry: true
  },
  startDate: null,
  endDate: null,
  range: null // 'today', 'week', 'month', 'custom'
});

// Delete Alert Buttons
const deleteAlertButtons = [
  {
    text: t('common.cancel'),
    role: 'cancel',
    handler: () => {
      itemToDelete.value = null;
    }
  },
  {
    text: t('common.delete'),
    role: 'destructive',
    handler: async () => {
      if (itemToDelete.value) {
        await confirmDelete(itemToDelete.value);
      }
    }
  }
];

const scan = async () => {
  try {
    searchQuery.value = ''
    searchQuery.value = await scanBarcode();
  } catch (error) {
    console.error('Error scanning barcode:', error);
  }
};

// ========== STOCK STATUS BADGE FUNCTIONS ==========
const getStockStatusBadgeClass = (item) => {
  if (item.status === 0) return 'inactive-badge';
  if (item.has_unlimited) return 'good-badge';
  const stock = item.current_stock || 0;
  if (stock <= 0) return 'out-badge';
  if (stock <= (item.low_stock_amount || 10)) return 'low-badge';
  return 'good-badge';
};

const getStockStatusIcon = (item) => {
  if (item.status === 0) return eyeOffOutline;
  if (item.has_unlimited) return checkmarkCircleOutline;
  const stock = item.current_stock || 0;
  if (stock <= 0) return closeCircleOutline;
  if (stock <= (item.low_stock_amount || 10)) return warningOutline;
  return checkmarkCircleOutline;
};

const getStockStatusText = (item) => {
  if (item.status === 0) return t('stock.inactive');
  if (item.has_unlimited) return t('stock.unlimited');
  const stock = item.current_stock || 0;
  if (stock <= 0) return t('stock.outOfStock');
  if (stock <= (item.low_stock_amount || 10)) return t('stock.lowStock');
  return t('stock.inStock');
};

const getStockStatus = (p) => {
  if (p.status === 0) return 'inactive';
  if (p.has_unlimited) return 'good';
  const stock = p.current_stock || 0;
  if (stock <= 0) return 'out';
  if (stock <= (p.low_stock_amount || 10)) return 'low';
  return 'good';
};

const formatDateShort = (dateString) => {
  if (!dateString) return '';
  try {
    return format(parseISO(dateString), 'dd/MM/yy');
  } catch {
    return dateString;
  }
};

// Expiry Badge Functions
const getExpiryBadgeClass = (item) => {
  if (!item.expiry_date) return '';
  const daysUntilExpiry = differenceInDays(parseISO(item.expiry_date), new Date());
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 30) return 'expiring-soon';
  return 'valid';
};

const getExpiryBadgeIcon = (item) => {
  if (!item.expiry_date) return calendarOutline;
  const daysUntilExpiry = differenceInDays(parseISO(item.expiry_date), new Date());
  if (daysUntilExpiry < 0) return closeCircleOutline;
  if (daysUntilExpiry <= 30) return alertCircleOutline;
  return checkmarkCircleOutline;
};

const setDateRange = (range) => {
  const now = new Date();
  dateFilters.value.range = range;

  switch(range) {
    case 'today':
      dateFilters.value.startDate = now.toISOString();
      dateFilters.value.endDate = now.toISOString();
      break;
    case 'week':
      dateFilters.value.startDate = subDays(now, 7).toISOString();
      dateFilters.value.endDate = now.toISOString();
      break;
    case 'month':
      dateFilters.value.startDate = subDays(now, 30).toISOString();
      dateFilters.value.endDate = now.toISOString();
      break;
  }
};

const clearDateRange = () => {
  dateFilters.value.startDate = null;
  dateFilters.value.endDate = null;
  dateFilters.value.range = null;
};

const toggleDateType = (type) => {
  dateFilters.value.types[type] = !dateFilters.value.types[type];
};

// ========== INITIALIZE USER AND BUSINESS UIDS ==========
const initializeUids = async () => {
  try {
    userUid.value = await getUserUid();
    businessUid.value = await getBusinessUid();
    currency.value = await getCurrency();
  } catch (error) {
    console.error('Error getting UIDs:', error);
  }
};

// ========== LOAD DATA FROM DATABASE ==========
const loadProducts = async () => {
  try {
    if (!userUid.value || !businessUid.value) {
      console.warn('UIDs not available');
      return;
    }

    loading.value = true;

    const productsData = await qb
        .table('products')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .latest('created_at')
        .get();

    // Process products
    products.value = productsData.map(product => ({
      ...product,
      sale_price: Number(product.sale_price) || 0,
      purchase_price: Number(product.purchase_price) || 0,
      current_stock: Number(product.current_stock) || 0,
      has_unlimited: product.has_unlimited || 0,
      status: product.status !== undefined ? product.status : 1,
      online_sale: product.online_sale || product.online_seale || 0, // Support both field names
      stock_value: product.has_unlimited === 1 ? 0 : (Number(product.purchase_price) || 0) * (Number(product.current_stock) || 0),
      manufacturing_date: product.manufacturing_date || null,
      expiry_date: product.expiry_date || null,
    }));

    calculateStats();

    // Reset pagination when products are loaded
    resetInfiniteScroll();

  } catch (error) {
    console.error('❌ Error loading products:', error);
  } finally {
    loading.value = false;
  }
};

// ========== LOAD CATEGORIES ==========
const loadCategories = async () => {
  try {
    if (!userUid.value || !businessUid.value) {
      console.warn('UIDs not available');
      return;
    }

    const categoriesData = await qb
        .table('product_categories')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .select(['uid', 'name'])
        .orderBy('name', 'asc')
        .get();

    // Create category map for quick lookup
    const map = {};
    categoriesData.forEach(cat => {
      map[cat.uid] = cat.name;
    });
    categoryMap.value = map;

    // Add "All Categories" option at the beginning
    categories.value = [
      { uid: 'all', name: t('stock.category.all') },
      ...categoriesData
    ];

  } catch (error) {
    console.error('❌ Error loading categories:', error);
    categories.value = [{ uid: 'all', name: t('stock.category.all') }];
  }
};

// ========== LOAD UNITS ==========
const loadUnits = async () => {
  try {
    if (!userUid.value || !businessUid.value) return;

    const unitsData = await qb
        .table('product_units')
        .select(['uid', 'unit_name', 'sub_unit_name', 'sub_unit_qty'])
        .get();

    units.value = unitsData || [];

    // Create unit map
    const map = {};
    unitsData.forEach(unit => {
      map[unit.uid] = unit;
    });
    unitMap.value = map;

  } catch (error) {
    console.error('❌ Error loading units:', error);
    units.value = [];
    unitMap.value = {};
  }
};

// ========== STATISTICS CALCULATION ==========
const calculateStats = () => {
  totalProducts.value = products.value.length;
  activeProductsCount.value = products.value.filter(p => p.status === 1).length;
  inactiveProductsCount.value = products.value.filter(p => p.status === 0).length;

  totalStockValue.value = products.value.reduce((sum, p) => sum + (p.stock_value || 0), 0);

  lowStockCount.value = products.value.filter(p =>
      p.status === 1 && !p.has_unlimited &&
      p.current_stock > 0 && p.current_stock <= (p.low_stock_amount || 10)
  ).length;

  outOfStockCount.value = products.value.filter(p =>
      p.status === 1 && !p.has_unlimited && p.current_stock <= 0
  ).length;

  const prices = products.value.map(p => p.sale_price || 0);
  const maxPrice = prices.length ? Math.max(...prices, 1000) : 100000;
  maxPriceLimit.value = Math.ceil(maxPrice / 100) * 100;
  filters.value.maxPrice = maxPriceLimit.value;
};

// ========== HELPER FUNCTIONS ==========
const getCategoryName = (uid) => {
  if (!uid) return t('stock.category.uncategorized');

  if (categoryMap.value[uid]) {
    return categoryMap.value[uid];
  }

  const category = categories.value.find(c => c.uid === uid);
  return category ? category.name : t('stock.category.uncategorized');
};

const getCategoryProductCount = (uid) => {
  if (uid === 'all') return products.value.length;
  return products.value.filter(p => p.product_category_uid === uid).length;
};

const getUnitName = (uid) => {
  if (!uid) return t('units.piece');

  if (unitMap.value[uid]) {
    return unitMap.value[uid].unit_name;
  }

  const unit = units.value.find(u => u.uid === uid);
  return unit ? unit.unit_name : t('units.piece');
};

const getStockQuantity = (p) => p.has_unlimited ? '∞' : (p.current_stock || 0);

const getProductColor = (name) => {
  const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#FF5722', '#009688', '#795348'];
  if (!name) return colors[0];
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const formatPrice = (p) => {
  if (p === null || p === undefined) return '0';
  const num = Number(p);
  if (Number.isInteger(num)) {
    return num.toLocaleString('en-IN');
  } else {
    return num.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }
};

// ========== FILTERED ITEMS ==========
const filteredItems = computed(() => {
  let items = [...products.value];

  // Online Sale Filter
  if (onlineSaleFilter.value === 'online') {
    items = items.filter(p => p.online_sale === 1);
  } else if (onlineSaleFilter.value === 'offline') {
    items = items.filter(p => p.online_sale !== 1);
  }

  // Status filter
  if (activeStatus.value === 'active') {
    items = items.filter(p => p.status === 1);
  } else if (activeStatus.value === 'inactive') {
    items = items.filter(p => p.status === 0);
  } else if (activeStatus.value === 'low') {
    items = items.filter(p => p.status === 1 && !p.has_unlimited &&
        p.current_stock > 0 && p.current_stock <= (p.low_stock_amount || 10));
  } else if (activeStatus.value === 'out') {
    items = items.filter(p => p.status === 1 && !p.has_unlimited && p.current_stock <= 0);
  } else {
    items = items.filter(p =>
        (filters.value.showActive && p.status === 1) ||
        (filters.value.showInactive && p.status === 0)
    );
  }

  // Stock status filters
  items = items.filter(p => {
    if (p.status === 0) return true;
    const status = getStockStatus(p);
    if (status === 'low' && !filters.value.showLowStock) return false;
    if (status === 'out' && !filters.value.showOutOfStock) return false;
    return true;
  });

  // Date Filter
  if (activeDateFilter.value !== 'all') {
    items = items.filter(p => {
      const hasManufacturing = !!p.manufacturing_date;
      const hasExpiry = !!p.expiry_date;
      const hasAnyDate = hasManufacturing || hasExpiry;

      if (activeDateFilter.value === 'hasDate') {
        return hasAnyDate;
      } else if (activeDateFilter.value === 'noDate') {
        return !hasAnyDate;
      }
      return true;
    });

    // Apply date range filter if any date type is selected and range is set
    if ((dateFilters.value.types.manufacturing || dateFilters.value.types.expiry) &&
        dateFilters.value.startDate && dateFilters.value.endDate) {

      items = items.filter(p => {
        let matches = false;
        const start = new Date(dateFilters.value.startDate);
        const end = new Date(dateFilters.value.endDate);

        if (dateFilters.value.types.manufacturing && p.manufacturing_date) {
          const manuDate = new Date(p.manufacturing_date);
          if (isWithinInterval(manuDate, { start, end })) {
            matches = true;
          }
        }

        if (dateFilters.value.types.expiry && p.expiry_date && !matches) {
          const expDate = new Date(p.expiry_date);
          if (isWithinInterval(expDate, { start, end })) {
            matches = true;
          }
        }

        return matches;
      });
    }
  }

  // Search
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase().trim();
    items = items.filter(p =>
        (p.name || '').toLowerCase().includes(q) ||
        getCategoryName(p.product_category_uid).toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q) ||
        (p.attributes && p.attributes.some(attr =>
            (attr.attribute_value || '').toLowerCase().includes(q)
        ))
    );
  }

  // Category
  if (activeCategory.value !== 'all') {
    items = items.filter(p => p.product_category_uid === activeCategory.value);
  }

  // Price range
  items = items.filter(p =>
      (p.sale_price || 0) >= filters.value.minPrice &&
      (p.sale_price || 0) <= filters.value.maxPrice
  );

  // Sort
  items.sort((a, b) => {
    switch (currentSort.value) {
      case 'name':
        return (a.name || '').localeCompare(b.name || '');
      case 'quantity':
        const aQty = a.has_unlimited ? Infinity : (a.current_stock || 0);
        const bQty = b.has_unlimited ? Infinity : (b.current_stock || 0);
        return bQty - aQty;
      case 'value':
        return (b.stock_value || 0) - (a.stock_value || 0);
      case 'category':
        const catA = getCategoryName(a.product_category_uid) || '';
        const catB = getCategoryName(b.product_category_uid) || '';
        return catA.localeCompare(catB);
      case 'price':
        return (b.sale_price || 0) - (a.sale_price || 0);
      default:
        return 0;
    }
  });

  return items;
});

// ========== INFINITE SCROLL PAGINATION ==========
const displayedItems = computed(() => {
  return filteredItems.value.slice(0, currentDisplayCount.value);
});

const resetInfiniteScroll = () => {
  currentDisplayCount.value = itemsPerLoad.value;
  hasMoreItems.value = filteredItems.value.length > itemsPerLoad.value;
};

const loadMoreItems = async (event) => {
  if (loadingMore.value) return;

  loadingMore.value = true;

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const newCount = currentDisplayCount.value + itemsPerLoad.value;

  if (newCount >= filteredItems.value.length) {
    currentDisplayCount.value = filteredItems.value.length;
    hasMoreItems.value = false;
  } else {
    currentDisplayCount.value = newCount;
    hasMoreItems.value = true;
  }

  loadingMore.value = false;

  if (event && event.target) {
    event.target.complete();

    // Disable infinite scroll if no more items
    if (!hasMoreItems.value) {
      event.target.disabled = true;
    }
  }
};

// ========== SLIDING ACTIONS ==========
const closeSlidingItems = () => {
  if (slidingItems.value) {
    slidingItems.value.forEach(item => {
      if (item && item.$el && item.$el.closeOpened) {
        item.$el.closeOpened();
      }
    });
  }
};

const onEditItem = (item) => {
  closeSlidingItems();
  router.push(`/products_add/${item.uid}`);
};

const onToggleStatus = async (item) => {
  closeSlidingItems();

  try {
    const newStatus = item.status === 1 ? 0 : 1;
    await qb
        .table('products')
        .where('uid', item.uid)
        .update({ status: newStatus, updated_at: new Date().toISOString() });

    item.status = newStatus;
    calculateStats();

  } catch (error) {
    console.error('Error updating status:', error);
  }
};

const onDeleteItem = (item) => {
  closeSlidingItems();
  itemToDelete.value = item;
  deleteMessage.value = t('stock.deleteConfirmation', { name: item.name });
  showDeleteAlert.value = true;
};

const confirmDelete = async (item) => {
  try {
    await qb
        .table('products')
        .where('uid', item.uid)
        .delete();

    const index = products.value.findIndex(p => p.uid === item.uid);
    if (index !== -1) {
      products.value.splice(index, 1);
    }

    calculateStats();
    resetInfiniteScroll();

  } catch (error) {
    console.error('Error deleting product:', error);
  } finally {
    itemToDelete.value = null;
  }
};

// ========== FILTER FUNCTIONS ==========
const filterByCategory = (uid) => {
  activeCategory.value = uid;
  resetInfiniteScroll();
};

const filterByStatus = (status) => {
  activeStatus.value = status;
  resetInfiniteScroll();

  if (status === 'active') {
    filters.value.showActive = true;
    filters.value.showInactive = false;
    filters.value.showLowStock = true;
    filters.value.showOutOfStock = true;
  } else if (status === 'inactive') {
    filters.value.showActive = false;
    filters.value.showInactive = true;
    filters.value.showLowStock = true;
    filters.value.showOutOfStock = true;
  } else if (status === 'low') {
    filters.value.showActive = true;
    filters.value.showInactive = false;
    filters.value.showLowStock = true;
    filters.value.showOutOfStock = false;
  } else if (status === 'out') {
    filters.value.showActive = true;
    filters.value.showInactive = false;
    filters.value.showLowStock = false;
    filters.value.showOutOfStock = true;
  } else {
    filters.value.showActive = true;
    filters.value.showInactive = true;
    filters.value.showLowStock = true;
    filters.value.showOutOfStock = true;
  }
};

const clearFilters = () => {
  activeCategory.value = 'all';
  activeStatus.value = 'all';
  searchQuery.value = '';
  currentSort.value = 'name';
  onlineSaleFilter.value = 'all';
  filters.value = {
    showActive: true,
    showInactive: true,
    showLowStock: true,
    showOutOfStock: true,
    minPrice: 0,
    maxPrice: maxPriceLimit.value
  };
  activeDateFilter.value = 'all';
  dateFilters.value = {
    types: { manufacturing: true, expiry: true },
    startDate: null,
    endDate: null,
    range: null
  };
  resetInfiniteScroll();
};

const onSearchClear = () => {
  searchQuery.value = '';
  resetInfiniteScroll();
};

const onSearchChange = () => {
  resetInfiniteScroll();
};

const onStockItemClick = (item) => {
  router.push(`/products_details/${item.uid}`);
};

const onPriceRangeChange = (e) => {
  filters.value.minPrice = e.detail.value.lower;
  filters.value.maxPrice = e.detail.value.upper;
  resetInfiniteScroll();
};

const applyFilters = () => {
  showFilterModal.value = false;
  resetInfiniteScroll();
};

const resetFilters = () => {
  clearFilters();
  showFilterModal.value = false;
  resetInfiniteScroll();
};

const sortOptions = computed(() => ({
  name: t('stock.sort.name'),
  quantity: t('stock.sort.quantity'),
  value: t('stock.sort.value'),
  category: t('stock.sort.category'),
  price: t('stock.sort.price')
}));

// ========== REFRESH DATA ==========
const refreshData = async () => {
  loading.value = true;

  try {
    await initializeUids();
    await loadCategories();
    await loadUnits();
    await loadProducts();
    resetInfiniteScroll();

  } catch (error) {
    console.error('❌ Error refreshing:', error);
  } finally {
    loading.value = false;
  }
};

// Watch for filter changes to reset infinite scroll
watch([activeCategory, activeStatus, currentSort, searchQuery, filters, activeDateFilter, dateFilters, onlineSaleFilter], () => {
  resetInfiniteScroll();
}, { deep: true });

// Watch for products changes
watch(products, () => {
  calculateStats();
  resetInfiniteScroll();
}, { deep: true });

// ========== LIFE CYCLE ==========
onIonViewWillEnter(() => {
  refreshData();
});
</script>

<style scoped>
/* All existing styles remain the same */
/* Add/modify these styles for infinite scroll */

.end-message {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  color: var(--ion-color-medium);
  font-size: 14px;
  text-align: center;
  border-top: 1px solid var(--divider-color);
  margin-top: 8px;
}

/* Rest of your existing styles... */
.badges-container {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.status-badge ion-icon {
  font-size: 10px;
}

.status-badge.inactive-badge {
  background: rgba(var(--ion-color-medium-rgb), 0.15);
  color: var(--ion-color-medium);
}

.status-badge.online-badge {
  background: rgba(var(--ion-color-primary-rgb), 0.15);
  color: var(--ion-color-primary);
}

.status-badge.good-badge {
  background: rgba(var(--ion-color-success-rgb), 0.15);
  color: var(--ion-color-success);
}

.status-badge.low-badge {
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  color: var(--ion-color-warning);
}

.status-badge.out-badge {
  background: rgba(var(--ion-color-danger-rgb), 0.15);
  color: var(--ion-color-danger);
}

.online-sale-filter-options {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.filter-option {
  flex: 1;
  text-align: center;
  padding: 10px 8px;
  border-radius: 12px;
  background: var(--card-background);
  border: 1px solid var(--card-border);
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.filter-option:hover {
  transform: translateY(-2px);
  border-color: var(--ion-color-primary);
}

.filter-option.active {
  background: var(--ion-color-primary);
  border-color: var(--ion-color-primary);
  color: white;
}

.compact-date-picker {
  width: 100%;
}

.compact-date-picker :deep(.date-field-container) {
  width: 100%;
}

.compact-date-picker :deep(.my-input) {
  margin: 0;
}

.compact-date-picker :deep(.my-input input) {
  padding: 8px 10px;
  font-size: 13px;
}

.setting-icon{
  font-size: 20px;
}

.date-badges {
  display: flex;
  gap: 8px;
  margin-top: 4px;
  flex-wrap: wrap;
}

.date-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 500;
}

.date-badge.manufacturing {
  background: rgba(var(--ion-color-primary-rgb), 0.15);
  color: var(--ion-color-primary);
}

.date-badge.expiry {
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  color: var(--ion-color-warning);
}

.date-badge.expiry.expired {
  background: rgba(var(--ion-color-danger-rgb), 0.15);
  color: var(--ion-color-danger);
}

.date-badge.expiry.expiring-soon {
  background: rgba(var(--ion-color-warning-rgb), 0.15);
  color: var(--ion-color-warning);
}

.date-badge.expiry.valid {
  background: rgba(var(--ion-color-success-rgb), 0.15);
  color: var(--ion-color-success);
}

.date-badge ion-icon {
  font-size: 12px;
}

.date-filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  background: var(--input-background);
  padding: 4px;
  border-radius: 30px;
}

.date-tab {
  flex: 1;
  text-align: center;
  padding: 8px 4px;
  border-radius: 30px;
  font-size: 13px;
  font-weight: 500;
  color: var(--icon-color);
  cursor: pointer;
  transition: all 0.3s ease;
}

.date-tab.active {
  background: var(--ion-color-primary);
  color: white;
}

.date-type-section {
  margin-bottom: 16px;
  padding: 12px;
  background: var(--input-background);
  border-radius: 12px;
}

.date-type-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.date-type-option:hover {
  background: var(--card-background);
  border-radius: 8px;
}

.checkbox {
  width: 20px;
  height: 20px;
  border: 2px solid var(--ion-color-primary);
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.checkbox.checked {
  background: var(--ion-color-primary);
}

.checkbox ion-icon {
  color: white;
  font-size: 14px;
}

.date-type-label {
  font-size: 14px;
  color: var(--ion-text-color);
}

.date-range-section {
  background: var(--input-background);
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.date-range-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.date-range-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.quick-date-buttons {
  display: flex;
  gap: 4px;
}

.quick-date-btn {
  --padding-start: 8px;
  --padding-end: 8px;
  font-size: 11px;
  --color: var(--ion-color-primary);
  margin: 0;
  height: 28px;
}

.date-inputs {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 12px;
}

.date-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.date-input-label {
  font-size: 12px;
  color: var(--icon-color);
  min-width: 35px;
}

.date-input-field {
  flex: 1;
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  overflow: hidden;
}

.clear-range-btn {
  --color: var(--ion-color-danger);
  font-size: 12px;
  --padding-start: 8px;
  --padding-end: 8px;
  margin: 0;
  height: 30px;
}

.date-stats {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: var(--card-background);
  border-radius: 8px;
  margin-top: 8px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 11px;
  color: var(--icon-color);
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-color-primary);
}

ion-item-sliding {
  margin: 0 16px;
  border-bottom: 1px solid var(--divider-color);
}

ion-item-sliding:last-child {
  border-bottom: none;
}

ion-item-options {
  border-radius: 12px;
  overflow: hidden;
  margin: 8px 0;
}

ion-item-option {
  --padding-start: 12px;
  --padding-end: 12px;
  font-size: 12px;
  font-weight: 500;
  min-width: 70px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

ion-item-option ion-icon {
  font-size: 20px;
  margin: 0;
}

.status-filter-section {
  padding: 0 16px 16px 16px;
}

.summary-card {
  color: var(--ion-text-color);
}

.summary-card.active {
  --color: #fff;
  color: #fff;
}

.summary-card.active .summary-label,
.summary-card.active .summary-amount,
.summary-card.active ion-text {
  color: inherit;
}

.summary-card.warning.active {
  --background: var(--ion-color-medium);
}

.summary-card.warning.active .summary-label,
.summary-card.warning.active .summary-amount {
  color: #000;
}

.summary-card.medium.active {
  --background: var(--ion-color-medium);
}

.summary-card.info.active {
  --background: var(--ion-color-medium);
}

.summary-card.success.active {
  --background: var(--ion-color-medium);
}

.summary-card.danger.active {
  --background: var(--ion-color-medium);
}

.summary-card.medium .summary-icon-wrapper ion-icon {
  color: var(--ion-color-medium);
}

.product-name-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.product-barcode {
  font-size: 11px;
  color: var(--icon-color);
  margin: 2px 0 0 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.product-barcode ion-icon {
  font-size: 12px;
}

.ion-content {
  --background: var(--ion-background-color);
  --color: var(--ion-text-color);
}

.summary-grid {
  gap: 14px;
  padding: 10px;
}

.summary-card {
  border-radius: 18px;
  margin: 0;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.summary-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.14);
}

.summary-card-content {
  display: flex;
  align-items: center;
  gap: 1px;
  padding: 9px;
}

.summary-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.summary-icon-wrapper ion-icon {
  font-size: 26px;
  color: var(--ion-color-primary);
}

.summary-details {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.summary-label {
  font-size: 13px;
  color: var(--ion-color-medium);
}

.summary-amount {
  font-size: 20px;
  font-weight: 700;
  color: var(--ion-text-color);
  white-space: normal;
  word-break: break-word;
  overflow-wrap: anywhere;
}

.summary-card.success .summary-icon-wrapper ion-icon {
  color: var(--ion-color-success);
}

.summary-card.warning .summary-icon-wrapper ion-icon {
  color: var(--ion-color-warning);
}

.summary-card.info .summary-icon-wrapper ion-icon {
  color: var(--ion-color-info);
}

.summary-card.danger .summary-icon-wrapper ion-icon {
  color: var(--ion-color-danger);
}

.categories-section {
  padding: 0 16px 16px 16px;
  position: relative;
}

.categories-scroll {
  display: flex;
  overflow-x: auto;
  gap: 8px;
  padding: 4px 0;
  scrollbar-width: none;
  -ms-overflow-style: none;
  scroll-behavior: smooth;
}

.categories-scroll::-webkit-scrollbar {
  display: none;
}

.category-chip {
  --background: var(--card-background);
  --color: var(--ion-text-color);
  --border-radius: 24px;
  --border-color: var(--card-border);
  --border-width: 1px;
  --border-style: solid;
  min-width: 100px;
  flex-shrink: 0;
  transition: all 0.3s ease;
  cursor: pointer;
  user-select: none;
}

.category-chip:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--card-shadow);
  --background: var(--background-hover);
}

.category-chip.active {
  --background: var(--ion-color-primary);
  --color: white;
  --border-color: var(--ion-color-primary);
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(var(--ion-color-primary-rgb), 0.3);
}

.category-chip ion-icon {
  margin-right: 6px;
  font-size: 18px;
  transition: transform 0.3s ease;
}

.category-chip:hover ion-icon {
  transform: scale(1.1);
}

.search-filter-section {
  padding: 5px 5px 8px 5px;
  position: sticky;
  top: 0;
  z-index: 10;
}

.search-container {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.main-searchbar {
  --background: var(--input-background);
  --color: var(--ion-text-color);
  --placeholder-color: var(--ion-text-color);
  --box-shadow: 0 2px 12px var(--card-shadow);
  --border-radius: 12px;
  --icon-color: var(--icon-color);
  --clear-button-color: var(--icon-color);
  flex: 1;
  height: 48px;
  margin: 0;
  padding: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.main-searchbar:hover {
  --box-shadow: 0 4px 16px var(--card-shadow);
  transform: translateY(-1px);
}

.main-searchbar:focus-within {
  --box-shadow: 0 4px 20px rgba(var(--ion-color-primary-rgb), 0.15);
  border-color: var(--ion-color-primary);
}

.filter-button {
  --padding-start: 0;
  --padding-end: 0;
  --border-radius: 12px;
  --color: var(--header-text);
  --background: var(--button-background);
  width: 30px;
  height: 30px;
  margin: 0;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.filter-button:hover {
  --background: var(--background-hover);
  transform: translateY(-2px) scale(1.05);
  --color: var(--ion-color-primary);
}

.filter-button ion-icon {
  font-size: 24px;
  transition: transform 0.3s ease;
}

.filter-button:hover ion-icon {
  transform: rotate(15deg);
}

.stock-items-card {
  --background: var(--card-background);
  border-radius: 16px;
  margin: 0 10px 80px 10px;
  box-shadow: 0 2px 12px var(--card-shadow);
  border: 1px solid var(--card-border);
  overflow: hidden;
  transition: all 0.3s ease;
}

.stock-items-card:hover {
  box-shadow: 0 8px 24px var(--card-shadow);
}

.stock-card-header {
  padding: 5px 5px 3px 5px;
  border-bottom: 1px solid var(--divider-color);
  background: var(--card-background);
}

.stock-card-content {
  padding: 0;
  background: var(--card-background);
}

.stock-item {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
  --inner-border-width: 0;
  padding-bottom: 5px;
  padding-top: 5px;
  margin: 0;
  transition: background-color 0.3s ease;
  cursor: pointer;
}

.stock-item:hover {
  --background: var(--customer-item-hover);
}

.stock-item:active {
  transform: scale(0.99);
}

.stock-item-content {
  display: flex;
  align-items: center;
  padding: 5px 0;
  width: 93%;
  transition: all 0.3s ease;
}

.product-info {
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.product-avatar {
  width: 48px;
  height: 48px;
  margin-right: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  border-radius: 12px;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.product-icon {
  font-size: 22px;
  color: white;
  transition: transform 0.3s ease;
}

.stock-item:hover .product-icon {
  transform: scale(1.1);
}

.product-details {
  flex: 1;
  min-width: 0;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.3s ease;
}

.product-category {
  font-size: 13px;
  color: var(--icon-color);
  margin: 0;
  opacity: 0.8;
  transition: all 0.3s ease;
}

.stock-item:hover .product-category {
  opacity: 1;
  color: var(--ion-color-primary);
}

.stock-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 16px;
  min-width: 80px;
}

.stock-quantity {
  display: flex;
  align-items: baseline;
  margin-bottom: 4px;
}

.quantity-value {
  font-size: 12px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin-right: 4px;
  transition: color 0.3s ease;
}

.quantity-label {
  font-size: 12px;
  color: var(--icon-color);
  opacity: 0.7;
  transition: opacity 0.3s ease;
}

.stock-item:hover .quantity-label {
  opacity: 1;
}

.stock-value {
  display: flex;
  align-items: baseline;
}

.stock-value .value-amount {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  transition: all 0.3s ease;
}

.value-label {
  font-size: 12px;
  color: var(--icon-color);
  opacity: 0.7;
  margin-right: 4px;
  transition: opacity 0.3s ease;
}

.sell-prise {
  display: flex;
  align-items: baseline;
}

.sell-prise .value-amount {
  font-size: 15px;
  font-weight: 5700;
  color: var(--ion-color-primary);
  transition: all 0.3s ease;
}

.stock-item:hover .value-label {
  opacity: 1;
}

.stock-item:hover .value-amount {
  transform: scale(1.05);
}

.stock-status {
  margin-left: 5px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.status-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  transition: all 0.3s ease;
  position: relative;
}

.status-indicator::after {
  content: '';
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.2);
    opacity: 0;
  }
}

.status-indicator.low {
  background-color: var(--warning-color);
  box-shadow: 0 0 8px color-mix(in srgb, var(--warning-color) 30%, transparent);
}

.status-indicator.low::after {
  border: 2px solid var(--warning-color);
}

.status-indicator.out {
  background-color: var(--danger-color);
  box-shadow: 0 0 8px color-mix(in srgb, var(--danger-color) 30%, transparent);
}

.status-indicator.out::after {
  border: 2px solid var(--danger-color);
}

.status-indicator.good {
  background-color: var(--success-color);
  box-shadow: 0 0 8px color-mix(in srgb, var(--success-color) 30%, transparent);
}

.status-indicator.good::after {
  border: 2px solid var(--success-color);
}

.status-indicator.inactive {
  background-color: var(--ion-color-medium);
  box-shadow: 0 0 8px color-mix(in srgb, var(--ion-color-medium) 30%, transparent);
}

.status-indicator.inactive::after {
  border: 2px solid var(--ion-color-medium);
}

.status-text {
  font-size: 11px;
  color: var(--icon-color);
  opacity: 0.8;
  transition: all 0.3s ease;
  white-space: nowrap;
}

.stock-item:hover .status-text {
  opacity: 1;
  font-weight: 500;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 16px;
  background: var(--card-background);
}

.loading-state ion-spinner {
  width: 48px;
  height: 48px;
  color: var(--ion-color-primary);
  margin-bottom: 16px;
}

.loading-state p {
  font-size: 14px;
  color: var(--icon-color);
  margin: 0;
}

.empty-state {
  text-align: center;
  padding: 48px 16px;
  background: var(--card-background);
}

.empty-icon {
  font-size: 64px;
  color: var(--icon-color);
  opacity: 0.3;
  margin-bottom: 16px;
  transition: all 0.3s ease;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.empty-state:hover .empty-icon {
  opacity: 0.5;
  transform: scale(1.1);
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0 0 8px 0;
  transition: color 0.3s ease;
}

.empty-state p {
  font-size: 14px;
  color: var(--icon-color);
  opacity: 0.7;
  margin: 0 0 24px 0;
  transition: opacity 0.3s ease;
}

.empty-button {
  --background: var(--ion-color-primary);
  --border-radius: 12px;
  font-weight: 600;
  --color: white;
  --background-hover: var(--background-hover);
  transition: all 0.3s ease;
  --padding-start: 24px;
  --padding-end: 24px;
  height: 48px;
}

.empty-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px var(--card-shadow);
}

.empty-button:active {
  transform: translateY(0);
}

.empty-button ion-icon {
  margin-right: 8px;
  transition: transform 0.3s ease;
}

.empty-button:hover ion-icon {
  transform: rotate(90deg);
}

ion-fab {
  margin-bottom: 80px;
  margin-right: 16px;
  z-index: 1000;
}

ion-fab-button {
  --background: var(--ion-color-primary);
  --background-hover: var(--background-hover);
  --background-activated: var(--background-hover);
  --box-shadow: 0 4px 16px rgba(var(--ion-color-primary-rgb), 0.3);
  transition: all 0.3s ease;
  --size: 56px;
}

ion-fab-button:hover {
  transform: scale(1.1);
  --box-shadow: 0 6px 20px rgba(var(--ion-color-primary-rgb), 0.4);
}

ion-fab-button:active {
  transform: scale(0.95);
}

ion-fab-button ion-icon {
  font-size: 24px;
  transition: transform 0.3s ease;
}

ion-fab-button:hover ion-icon {
  transform: rotate(90deg);
}

.filter-modal {
  --border-radius: 24px 24px 0 0;
  --backdrop-opacity: 0.5;
  --box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.3);
}

.filter-modal::part(content) {
  border-radius: 24px 24px 0 0;
  box-shadow: 0 -20px 60px rgba(0, 0, 0, 0.3);
}

.modal-container {
  background: var(--card-background);
  border-radius: 24px 24px 0 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 16px 16px 8px 16px;
  background: var(--ion-modal-background);
  border-radius: 24px 24px 0 0;
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--divider-color);
}

.modal-title-section {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title-section ion-title {
  color: var(--ion-text-color);
  font-size: 20px;
  font-weight: 700;
  padding: 0;
  text-align: left;
}

.close-button {
  --color: var(--icon-color);
  --padding-start: 8px;
  --padding-end: 8px;
  --border-radius: 12px;
  width: 40px;
  height: 40px;
  margin: 0;
  transition: all 0.3s ease;
}

.close-button:hover {
  --color: var(--ion-color-primary);
  background: var(--button-background);
  transform: rotate(90deg);
}

.close-button ion-icon {
  font-size: 24px;
}

.modal-content {
  --background: var(--ion-modal-background);
  --padding-top: 0;
  --padding-bottom: 0;
}

.filter-section {
  margin: 24px 20px;
  padding: 20px;
  background: var(--input-background);
  border-radius: 16px;
  border: 1px solid var(--card-border);
  transition: all 0.3s ease;
}

.filter-section:hover {
  border-color: var(--ion-color-primary);
  box-shadow: 0 4px 16px var(--card-shadow);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.section-icon {
  color: var(--ion-color-primary);
  font-size: 20px;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  padding: 8px;
  border-radius: 10px;
}

.section-header h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.sort-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sort-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--card-background);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid var(--card-border);
}

.sort-option:hover {
  transform: translateY(-2px);
  border-color: var(--ion-color-primary);
  box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.1);
}

.sort-option.active {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  border-color: var(--ion-color-primary);
}

.option-content {
  display: flex;
  align-items: center;
  gap: 12px;
}

.check-icon {
  color: var(--ion-color-primary);
  font-size: 18px;
  min-width: 18px;
}

.option-label {
  font-size: 15px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.price-range-section {
  background: var(--card-background);
  border-radius: 12px;
  padding: 16px;
  border: 1px solid var(--card-border);
}

.price-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
}

.price-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
  background: var(--input-background);
  padding: 6px 12px;
  border-radius: 8px;
}

.custom-range {
  --bar-background: var(--input-background);
  --bar-background-active: var(--ion-color-primary);
  --knob-background: var(--ion-color-primary);
  --pin-background: var(--ion-color-primary);
  --pin-color: white;
  padding: 20px 0;
  --knob-size: 24px;
  --knob-box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.custom-range:hover {
  --knob-size: 26px;
}

.action-buttons {
  padding: 16px;
  background: var(--card-background);
  border-radius: 16px;
  border: 1px solid var(--divider-color);
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.apply-button {
  --background: var(--ion-color-primary);
  --color: white;
  --border-radius: 12px;
  --background-hover: var(--background-hover);
  height: 52px;
  font-weight: 600;
  font-size: 16px;
  margin: 0;
  transition: all 0.3s ease;
}

.apply-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(var(--ion-color-primary-rgb), 0.3);
}

.apply-button:active {
  transform: translateY(0);
}

.apply-button ion-icon {
  font-size: 20px;
  transition: transform 0.3s ease;
}

.apply-button:hover ion-icon {
  transform: rotate(15deg);
}

.reset-button {
  --color: var(--icon-color);
  --border-radius: 12px;
  height: 52px;
  font-weight: 500;
  margin: 0;
  transition: all 0.3s ease;
}

.reset-button:hover {
  --color: var(--ion-color-primary);
  background: var(--button-background);
  transform: translateY(-2px);
}

.reset-button:active {
  transform: translateY(0);
}

.reset-button ion-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.reset-button:hover ion-icon {
  transform: rotate(180deg);
}

@media (min-width: 768px) {
  .summary-grid {
    padding: 24px;
  }

  .summary-card {
    border-radius: 20px;
  }

  .summary-card-content {
    padding: 14px;
  }

  .summary-icon-wrapper {
    width: 56px;
    height: 56px;
  }

  .summary-icon-wrapper ion-icon {
    font-size: 30px;
  }

  .summary-label {
    font-size: 14px;
  }

  .summary-amount {
    font-size: 22px;
  }

  .categories-section {
    padding: 0 24px 20px 24px;
  }

  .category-chip {
    min-width: 120px;
    padding: 10px 20px;
    font-size: 15px;
  }

  .search-filter-section {
    padding: 0 10px 8px 10px;
  }

  .main-searchbar {
    height: 52px;
    --border-radius: 14px;
  }

  .filter-button {
    width: 52px;
    height: 52px;
  }

  .stock-items-card {
    margin: 0 24px 100px 24px;
    border-radius: 20px;
  }

  .stock-item-content {
    padding: 20px 0;
  }

  .product-avatar {
    width: 56px;
    height: 56px;
  }

  .product-icon {
    font-size: 26px;
  }

  .product-name {
    font-size: 18px;
  }

  .product-category {
    font-size: 14px;
  }

  .quantity-value {
    font-size: 20px;
  }

  .value-amount {
    font-size: 18px;
  }

  ion-fab-button {
    --size: 64px;
  }

  ion-item-option {
    min-width: 80px;
    font-size: 14px;
  }
}

@media (max-width: 360px) {
  .summary-grid {
    gap: 8px;
    padding: 12px;
  }

  .summary-card {
    border-radius: 12px;
  }

  .summary-card-content {
    padding: 7px;
  }

  .summary-icon-wrapper {
    width: 40px;
    height: 40px;
  }

  .summary-icon-wrapper ion-icon {
    font-size: 22px;
  }

  .summary-label {
    font-size: 12px;
  }

  .summary-amount {
    font-size: 18px;
  }

  .category-chip {
    min-width: 80px;
    font-size: 12px;
    padding: 6px 12px;
  }

  .main-searchbar {
    height: 44px;
    --border-radius: 10px;
  }

  .filter-button {
    width: 44px;
    height: 44px;
  }

  .stock-items-card {
    margin: 0 12px 70px 12px;
    border-radius: 12px;
  }

  .product-avatar {
    width: 40px;
    height: 40px;
  }

  .product-name {
    font-size: 15px;
  }

  .quantity-value {
    font-size: 16px;
  }

  .value-amount {
    font-size: 15px;
  }

  .status-indicator {
    width: 10px;
    height: 10px;
  }

  .status-text {
    font-size: 10px;
  }

  ion-fab-button {
    --size: 52px;
  }

  .filter-section {
    margin: 16px;
    padding: 16px;
  }

  ion-item-option {
    min-width: 60px;
    font-size: 10px;
  }
}

@supports (-webkit-touch-callout: none) {
  .search-filter-section {
    position: -webkit-sticky;
  }

  .categories-scroll {
    -webkit-overflow-scrolling: touch;
  }
}

@media (min-width: 768px) {
  ::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  ::-webkit-scrollbar-track {
    background: var(--card-background);
    border-radius: 3px;
  }

  ::-webkit-scrollbar-thumb {
    background: var(--icon-color);
    opacity: 0.3;
    border-radius: 3px;
  }

  ::-webkit-scrollbar-thumb:hover {
    background: var(--background-hover);
    opacity: 0.5;
  }
}
</style>