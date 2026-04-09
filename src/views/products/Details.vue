<template>
  <ion-page>
    <custom-header :title="$t('productDetails.title')">
      <template #endContent>
        <ion-button @click="openActionSheet">
          <ion-icon color="primary" :icon="ellipsisVertical"></ion-icon>
        </ion-button>
      </template>
    </custom-header>

    <ion-content :fullscreen="true" class="ion-content">
      <!-- Loading State -->
      <div v-if="loading" class="loading-state">
        <ion-spinner name="crescent"></ion-spinner>
        <p>{{ $t('common.loading') }}</p>
      </div>

      <div v-else-if="product" class="product-details-container">
        <!-- Compact Header Card -->
        <div class="compact-header-card">
          <div class="compact-header-content">
            <div class="product-avatar-compact">
              <div v-if="product.image_url" class="avatar-img">
                <ion-img :src="LFA(product.image_url)"/>
              </div>
              <div v-else class="avatar-placeholder" :style="{ backgroundColor: getProductColor(product.name) }">
                <span>{{ product.name?.charAt(0)?.toUpperCase() || 'P' }}</span>
              </div>
            </div>

            <div class="compact-info">
              <div class="compact-title-row">
                <h2 class="compact-title">{{ product.name }}</h2>
                <div class="compact-badges">
                  <span class="badge-sm" :class="getStockStatus(product)">
                    {{ getStockStatusText(product) }}
                  </span>
                  <span v-if="product.status === 0" class="badge-sm inactive">
                    {{ $t('stock.inactive') }}
                  </span>
                  <span v-if="product.online_sale === 1" class="badge-sm online">
                    {{ $t('stock.onlineSale') }}
                  </span>
                </div>
              </div>
              <p class="compact-category">{{ getCategoryName(product.product_category_uid) }}</p>
              <div class="compact-stats">
                <div class="stat-chip">
                  <ion-icon :icon="cubeOutline" />
                  <span>{{ getStockQuantity(product) }} {{ unitName }}</span>
                </div>
                <div class="stat-chip">
                  <ion-icon :icon="cashOutline" />
                  <span>{{ currency }}{{ formatPrice(product.sale_price) }}</span>
                </div>
                <div v-if="product.has_unlimited === 1" class="stat-chip">
                  <ion-icon :icon="infiniteOutline" />
                  <span>{{ $t('stock.unlimited') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Info Grid -->
        <div class="quick-info-grid">
          <div class="info-card">
            <div class="info-icon" style="background: rgba(var(--ion-color-warning-rgb), 0.1);">
              <ion-icon :icon="cartOutline" style="color: var(--ion-color-warning);" />
            </div>
            <div class="info-text">
              <span class="info-label">{{ $t('productDetails.purchasePrice') }}</span>
              <strong class="info-value">{{ currency }}{{ formatPrice(product.purchase_price) }}</strong>
              <span v-if="product.total_purchase_price" class="info-note">({{ $t('productDetails.total') }}: {{ currency }}{{ formatPrice(product.total_purchase_price) }})</span>
            </div>
          </div>

          <div class="info-card">
            <div class="info-icon" style="background: rgba(var(--ion-color-success-rgb), 0.1);">
              <ion-icon :icon="cashOutline" style="color: var(--ion-color-success);" />
            </div>
            <div class="info-text">
              <span class="info-label">{{ $t('productDetails.salePrice') }}</span>
              <strong class="info-value">{{ currency }}{{ formatPrice(product.sale_price) }}</strong>
              <span v-if="getProfitMargin" class="profit-badge" :class="getProfitClass">
                {{ getProfitMargin }}
              </span>
            </div>
          </div>

          <div class="info-card">
            <div class="info-icon" style="background: rgba(var(--ion-color-primary-rgb), 0.1);">
              <ion-icon :icon="calculatorOutline" style="color: var(--ion-color-primary);" />
            </div>
            <div class="info-text">
              <span class="info-label">{{ $t('productDetails.stockValue') }}</span>
              <strong class="info-value">{{ currency }}{{ formatPrice(product.stock_value) }}</strong>
            </div>
          </div>
        </div>

        <!-- Stock & Alert Row -->
        <div class="stock-row">
          <div class="stock-item">
            <ion-icon :icon="cubeOutline" />
            <div>
              <span class="stock-label">{{ $t('productDetails.currentStock') }}</span>
              <strong class="stock-value">{{ getStockQuantity(product) }} {{ unitName }}</strong>
            </div>
          </div>
          <div class="stock-item">
            <ion-icon :icon="alertCircleOutline" />
            <div>
              <span class="stock-label">{{ $t('productDetails.lowStockAlert') }}</span>
              <strong class="stock-value">{{ product.low_stock_amount || $t('common.notSet') }}</strong>
            </div>
          </div>
          <div v-if="product.low_stock_alert === 1" class="stock-item">
            <ion-icon :icon="notificationsOutline" />
            <div>
              <span class="stock-label">{{ $t('common.alertEnabled') }}</span>
              <strong class="stock-value">{{ $t('common.yes') }}</strong>
            </div>
          </div>
        </div>

        <!-- Tax & Discount Row -->
        <div class="tax-discount-row">
          <div class="tax-item-compact">
            <span>{{ $t('addItem.tax') }}</span>
            <strong>{{ formatPercentage(product.tax) }}</strong>
          </div>
          <div class="tax-item-compact">
            <span>{{ $t('addItem.vat') }}</span>
            <strong>{{ formatPercentage(product.vat) }}</strong>
          </div>
          <div class="tax-item-compact">
            <span>{{ $t('addItem.discount') }}</span>
            <strong>{{ formatDiscount(product.discount, product.discount_type) }}</strong>
          </div>
          <div class="tax-item-compact">
            <span>{{ $t('addItem.discountType') }}</span>
            <strong>{{ product.discount_type === 'percentage' ? $t('addItem.percentage') : $t('addItem.fixed') }}</strong>
          </div>
        </div>

        <!-- Dates Section (if exists) -->
        <div v-if="product.manufacturing_date || product.expiry_date" class="dates-compact">
          <div v-if="product.manufacturing_date" class="date-chip">
            <ion-icon :icon="calendarOutline" />
            <span>{{ $t('productDetails.manufacturingDate') }}: {{ formatDateShort(product.manufacturing_date) }}</span>
          </div>
          <div v-if="product.expiry_date" class="date-chip" :class="getExpiryStatusClass">
            <ion-icon :icon="getExpiryStatusIcon" />
            <span>{{ $t('productDetails.expiryDate') }}: {{ formatDateShort(product.expiry_date) }}</span>
          </div>
        </div>

        <!-- Product Images Gallery (if exists) -->
        <div v-if="productImages.length > 0" class="images-gallery-compact">
          <div class="section-title-compact">
            <ion-icon :icon="imagesOutline" />
            <span>{{ $t('productDetails.productImages') }} ({{ productImages.length }})</span>
          </div>
          <div class="images-scroll">
            <div
                v-for="(img, idx) in productImages"
                :key="idx"
                class="gallery-image"
                :class="{ 'cover-image': product.image_url === img }"
                @click="previewImage(img)"
            >
              <ion-img :src="LFA(img)" />
              <div v-if="product.image_url === img" class="cover-badge">
                <ion-icon :icon="star" />
              </div>
            </div>
          </div>
        </div>

        <!-- Barcode Section (if exists) -->
        <div v-if="product.barcode" class="barcode-compact">
          <ion-icon :icon="barcodeOutline" />
          <span class="barcode-text">{{ product.barcode }}</span>
          <ion-button fill="clear" size="small" @click="copyBarcode">
            <ion-icon :icon="copyOutline" slot="icon-only" />
          </ion-button>
        </div>

        <!-- Description Section (if exists) -->
        <div v-if="product.description" class="description-compact">
          <div class="section-title-compact">
            <ion-icon :icon="documentTextOutline" />
            <span>{{ $t('productDetails.description') }}</span>
          </div>
          <p class="description-text-compact">{{ product.description }}</p>
        </div>

        <!-- Attributes Section (if exists) -->
        <div v-if="productAttributes.length > 0" class="attributes-compact">
          <div class="section-title-compact">
            <ion-icon :icon="constructOutline" />
            <span>{{ $t('productDetails.advancedInfo') }}</span>
          </div>
          <div class="attributes-list">
            <div v-for="(attr, index) in productAttributes.slice(0, 4)" :key="index" class="attribute-chip">
              <span class="attr-key">{{ attr.attribute_key }}:</span>
              <span class="attr-value">{{ attr.attribute_value }}</span>
            </div>
            <div v-if="productAttributes.length > 4" class="more-attr">
              +{{ productAttributes.length - 4 }} {{ $t('common.more') }}
            </div>
          </div>
        </div>

        <!-- Unit Info (if exists) -->
        <div v-if="unitInfo" class="unit-compact">
          <ion-icon :icon="gitBranchOutline" />
          <div class="unit-details">
            <span><strong>{{ unitInfo.unit_name }}</strong></span>
            <span v-if="unitInfo.sub_unit_name" class="unit-sub">
              (1 {{ unitInfo.unit_name }} = {{ unitInfo.sub_unit_qty }} {{ unitInfo.sub_unit_name }})
            </span>
          </div>
        </div>

        <!-- Sync Status -->
        <div class="sync-status-compact">
          <ion-icon :icon="syncOutline" />
          <span>{{ $t('productDetails.syncStatus') }}: </span>
          <span :class="product.is_sync === 1 ? 'synced' : 'not-synced'">
            {{ product.is_sync === 1 ? $t('common.synced') : $t('common.notSynced') }}
          </span>
        </div>

        <!-- Timestamps -->
        <div class="timestamps-compact">
          <span>{{ $t('productDetails.created') }}: {{ formatDateTime(product.created_at) }}</span>
          <span v-if="product.updated_at">• {{ $t('productDetails.updated') }}: {{ formatDateTime(product.updated_at) }}</span>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading" class="empty-state">
        <ion-icon :icon="cubeOutline" class="empty-icon"></ion-icon>
        <h3>{{ $t('productDetails.notFound') }}</h3>
        <ion-button @click="router.back()" class="empty-button">
          <ion-icon :icon="arrowBackOutline" slot="start"></ion-icon>
          {{ $t('common.goBack') }}
        </ion-button>
      </div>
    </ion-content>

    <!-- Image Preview Modal -->
    <ion-modal :is-open="showImagePreview" @didDismiss="showImagePreview = false" class="image-preview-modal">
      <div class="preview-container">
        <ion-img :src="previewImageUrl" class="preview-image" />
        <div class="preview-close" @click="showImagePreview = false">
          <ion-icon :icon="closeOutline" />
        </div>
      </div>
    </ion-modal>

    <!-- Action Sheet -->
    <ion-action-sheet
        :is-open="showActionSheet"
        @didDismiss="showActionSheet = false"
        :header="$t('productDetails.actions')"
        :buttons="actionSheetButtons"
        class="custom-action-sheet"
    ></ion-action-sheet>

    <!-- Delete Confirmation Alert -->
    <ion-alert
        :is-open="showDeleteAlert"
        :header="$t('productDetails.deleteConfirm')"
        :message="$t('productDetails.deleteMessage')"
        :buttons="deleteAlertButtons"
        @didDismiss="showDeleteAlert = false"
        class="custom-alert"
    ></ion-alert>

    <!-- Status Change Modal -->
    <ion-modal :is-open="showStatusModal" @didDismiss="showStatusModal = false" class="status-modal">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('productDetails.changeStatus') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="showStatusModal = false">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div class="status-options">
          <div
              class="status-option"
              :class="{ 'active': selectedStatus === 1 }"
              @click="selectedStatus = 1"
          >
            <ion-icon :icon="checkmarkCircleOutline" class="status-icon active-icon"></ion-icon>
            <div class="status-info">
              <h3>{{ $t('common.active') }}</h3>
              <p>{{ $t('common.activeDesc') }}</p>
            </div>
            <ion-icon v-if="selectedStatus === 1" :icon="checkmarkOutline" class="check-icon"></ion-icon>
          </div>

          <div
              class="status-option"
              :class="{ 'active': selectedStatus === 0 }"
              @click="selectedStatus = 0"
          >
            <ion-icon :icon="eyeOffOutline" class="status-icon inactive-icon"></ion-icon>
            <div class="status-info">
              <h3>{{ $t('common.inactive') }}</h3>
              <p>{{ $t('common.inactiveDesc') }}</p>
            </div>
            <ion-icon v-if="selectedStatus === 0" :icon="checkmarkOutline" class="check-icon"></ion-icon>
          </div>
        </div>

        <div class="modal-actions">
          <ion-button
              expand="block"
              @click="updateStatus"
              :disabled="selectedStatus === product?.status"
              class="update-button"
          >
            {{ $t('common.update') }}
          </ion-button>
          <ion-button expand="block" fill="clear" @click="showStatusModal = false" class="cancel-button">
            {{ $t('common.cancel') }}
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { format, parseISO, differenceInDays } from 'date-fns';
import {
  IonPage, IonContent, IonIcon, IonButton, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonSpinner,
  IonActionSheet, IonAlert, IonImg,
  IonModal, IonHeader, IonToolbar, IonTitle, IonButtons,
  onIonViewWillEnter
} from '@ionic/vue';
import {
  ellipsisVertical, createOutline, trashOutline, swapHorizontalOutline,
  cartOutline, cashOutline, cubeOutline, copyOutline, arrowBackOutline,
  closeOutline, checkmarkCircleOutline, eyeOffOutline, checkmarkOutline,
  calculatorOutline, calendarOutline, alertCircleOutline, closeCircleOutline,
  barcodeOutline, documentTextOutline, constructOutline, gitBranchOutline,
  imagesOutline, star, syncOutline, infiniteOutline, notificationsOutline
} from 'ionicons/icons';
import CustomHeader from "@/components/CustomHeader.vue";
import qb from "@/services/index.js";
import { useFunction, useAlert } from "@/lib/index.js";

const router = useRouter();
const route = useRoute();
const { t } = useI18n();
const { getUserUid, getBusinessUid, LFA, getCurrency } = useFunction();
const { toastAlert } = useAlert();

// State
const loading = ref(false);
const product = ref(null);
const productAttributes = ref([]);
const productImages = ref([]);
const unitInfo = ref(null);
const categoryInfo = ref(null);
const currency = ref('৳');

const showActionSheet = ref(false);
const showDeleteAlert = ref(false);
const showStatusModal = ref(false);
const showImagePreview = ref(false);
const previewImageUrl = ref('');
const selectedStatus = ref(1);

// UIDs
const userUid = ref(null);
const businessUid = ref(null);
const productUid = ref(route.params.uid);

// ========== INITIALIZE ==========
const initializeUids = async () => {
  try {
    userUid.value = await getUserUid();
    businessUid.value = await getBusinessUid();
    currency.value = await getCurrency();
  } catch (error) {
    console.error('Error getting UIDs:', error);
  }
};

// ========== LOAD PRODUCT DATA ==========
const loadProduct = async () => {
  try {
    if (!userUid.value || !businessUid.value || !productUid.value) return;

    const productData = await qb
        .table('products')
        .where('uid', productUid.value)
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .first();

    if (!productData) {
      console.error('Product not found');
      await toastAlert('error', t('productDetails.notFound'));
      router.back();
      return;
    }

    // Set defaults for all fields
    productData.sale_price = productData.sale_price || 0;
    productData.purchase_price = productData.purchase_price || 0;
    productData.total_purchase_price = productData.total_purchase_price || 0;
    productData.current_stock = productData.current_stock || 0;
    productData.has_unlimited = productData.has_unlimited || 0;
    productData.tax = productData.tax || 0;
    productData.vat = productData.vat || 0;
    productData.discount = productData.discount || 0;
    productData.discount_type = productData.discount_type || 'percentage';
    productData.online_sale = productData.online_sale || 0;
    productData.is_sync = productData.is_sync || 0;
    productData.status = productData.status !== undefined ? productData.status : 1;
    productData.low_stock_alert = productData.low_stock_alert || 0;

    // Calculate stock value
    if (productData.total_purchase_price && productData.total_purchase_price > 0) {
      productData.stock_value = productData.total_purchase_price;
    } else {
      productData.stock_value = productData.purchase_price * productData.current_stock;
    }

    product.value = productData;

    // Load attributes from JSON
    loadAttributesFromProduct();

    // Load images from JSON
    loadImagesFromProduct();

    // Load related data
    await loadUnitInfo();
    await loadCategoryInfo();

  } catch (error) {
    console.error('Error loading product:', error);
    await toastAlert('error', t('common.error'));
  }
};

const loadAttributesFromProduct = () => {
  if (!product.value) return;
  try {
    if (product.value.product_attributes && typeof product.value.product_attributes === 'string') {
      productAttributes.value = JSON.parse(product.value.product_attributes) || [];
    } else if (product.value.product_attributes && Array.isArray(product.value.product_attributes)) {
      productAttributes.value = product.value.product_attributes;
    } else {
      productAttributes.value = [];
    }
    if (!Array.isArray(productAttributes.value)) {
      productAttributes.value = [];
    }
  } catch (error) {
    console.error('Error parsing product attributes:', error);
    productAttributes.value = [];
  }
};

const loadImagesFromProduct = () => {
  if (!product.value) return;
  try {
    if (product.value.images && typeof product.value.images === 'string') {
      productImages.value = JSON.parse(product.value.images) || [];
    } else if (product.value.images && Array.isArray(product.value.images)) {
      productImages.value = product.value.images;
    } else {
      productImages.value = [];
    }
    if (!Array.isArray(productImages.value)) {
      productImages.value = [];
    }
  } catch (error) {
    console.error('Error parsing product images:', error);
    productImages.value = [];
  }
};

const loadUnitInfo = async () => {
  try {
    if (!product.value?.unit_uid) return;
    unitInfo.value = await qb.table('product_units').where('uid', product.value.unit_uid).first();
  } catch (error) {
    console.error('Error loading unit info:', error);
  }
};

const loadCategoryInfo = async () => {
  try {
    if (!product.value?.product_category_uid) return;
    categoryInfo.value = await qb.table('product_categories').where('uid', product.value.product_category_uid).first();
  } catch (error) {
    console.error('Error loading category info:', error);
  }
};

const loadData = async () => {
  loading.value = true;
  try {
    await initializeUids();
    await loadProduct();
  } catch (error) {
    console.error('Error loading data:', error);
  } finally {
    loading.value = false;
  }
};

// ========== HELPER FUNCTIONS ==========
const unitName = computed(() => unitInfo.value?.unit_name || t('units.piece'));
const getCategoryName = (categoryUid) => categoryInfo.value?.name || t('stock.category.uncategorized');
const getStockQuantity = (p) => p.has_unlimited ? '∞' : (p.current_stock || 0);
const getProfitMargin = computed(() => {
  if (!product.value?.sale_price || !product.value?.purchase_price || product.value.purchase_price === 0) return null;
  const profit = product.value.sale_price - product.value.purchase_price;
  const percentage = ((profit / product.value.purchase_price) * 100).toFixed(1);
  return `${profit > 0 ? '+' : ''}${percentage}%`;
});
const getProfitClass = computed(() => {
  if (!product.value?.sale_price || !product.value?.purchase_price) return '';
  const profit = product.value.sale_price - product.value.purchase_price;
  if (profit > 0) return 'profit-positive';
  if (profit < 0) return 'profit-negative';
  return 'profit-zero';
});

const getStockStatus = (p) => {
  if (!p) return 'good';
  if (p.has_unlimited) return 'good';
  if (p.current_stock <= 0) return 'out';
  if (p.current_stock <= (p.low_stock_amount || 10)) return 'low';
  return 'good';
};

const getStockStatusText = (p) => {
  const status = getStockStatus(p);
  const texts = { good: t('stock.inStock'), low: t('stock.lowStock'), out: t('stock.outOfStock'), inactive: t('stock.inactive') };
  return texts[status] || t('stock.inStock');
};

const getProductColor = (name) => {
  const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0', '#FF5722', '#009688', '#795348'];
  if (!name) return colors[0];
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return colors[hash % colors.length];
};

const formatPrice = (p) => {
  if (p === null || p === undefined) return '0';
  return Number(p).toLocaleString('en-IN', { maximumFractionDigits: 0, minimumFractionDigits: 0 });
};

const formatPercentage = (v) => v ? Number(v).toFixed(1) + '%' : '0%';
const formatDiscount = (discount, type) => type === 'percentage' ? `${Number(discount).toFixed(1)}%` : `${currency.value} ${formatPrice(discount)}`;
const formatDateShort = (dateString) => {
  if (!dateString) return '';
  try {
    const date = parseISO(dateString);
    return format(date, 'dd/MM/yy');
  } catch { return dateString; }
};

const formatDateTime = (dateString) => {
  if (!dateString) return '';
  try {
    const date = parseISO(dateString);
    return format(date, 'dd MMM yyyy, hh:mm a');
  } catch { return dateString; }
};

const getExpiryStatusClass = computed(() => {
  if (!product.value?.expiry_date) return '';
  const days = differenceInDays(parseISO(product.value.expiry_date), new Date());
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring-soon';
  return 'valid';
});

const getExpiryStatusIcon = computed(() => {
  if (!product.value?.expiry_date) return calendarOutline;
  const days = differenceInDays(parseISO(product.value.expiry_date), new Date());
  if (days < 0) return closeCircleOutline;
  if (days <= 30) return alertCircleOutline;
  return checkmarkCircleOutline;
});

const previewImage = (img) => {
  previewImageUrl.value = LFA(img);
  showImagePreview.value = true;
};

const copyBarcode = async () => {
  if (product.value?.barcode) {
    try {
      await navigator.clipboard.writeText(product.value.barcode);
      await toastAlert('success', t('common.copied'));
    } catch (error) {
      console.error('Error copying barcode:', error);
      await toastAlert('error', t('common.error'));
    }
  }
};

// ========== ACTION SHEET ==========
const actionSheetButtons = computed(() => [
  { text: t('common.edit'), icon: createOutline, handler: () => { showActionSheet.value = false; router.push(`/products_add/${productUid.value}`); } },
  { text: t('productDetails.changeStatus'), icon: swapHorizontalOutline, handler: () => { showActionSheet.value = false; selectedStatus.value = product.value?.status || 1; showStatusModal.value = true; } },
  { text: t('common.delete'), icon: trashOutline, role: 'destructive', handler: () => { showActionSheet.value = false; showDeleteAlert.value = true; } },
  { text: t('common.cancel'), icon: closeOutline, role: 'cancel' }
]);

const openActionSheet = () => { showActionSheet.value = true; };

// ========== DELETE FUNCTIONS ==========
const deleteAlertButtons = [
  { text: t('common.cancel'), role: 'cancel', cssClass: 'alert-cancel-button' },
  { text: t('common.delete'), role: 'destructive', cssClass: 'alert-delete-button', handler: async () => {
      try {
        const result = await qb.table('products').where('uid', productUid.value).delete();
        if (result.success) {
          await toastAlert('success', t('productDetails.deleted'));
          router.back();
        } else { await toastAlert('error', t('common.error')); }
      } catch (error) { console.error('Error deleting product:', error); await toastAlert('error', t('common.error')); }
    } }
];

// ========== STATUS UPDATE ==========
const updateStatus = async () => {
  try {
    const result = await qb.table('products').where('uid', productUid.value).update({ status: selectedStatus.value });
    if (result.success) {
      if (product.value) product.value.status = selectedStatus.value;
      await toastAlert('success', t('productDetails.statusUpdated'));
      showStatusModal.value = false;
    } else { await toastAlert('error', t('common.error')); }
  } catch (error) { console.error('Error updating status:', error); await toastAlert('error', t('common.error')); }
};

// ========== LIFE CYCLE ==========
onIonViewWillEnter(async () => {
  productUid.value = route.params.uid;
  await loadData();
});
</script>

<style scoped>
.ion-content {
  --background: var(--ion-background-color);
  --color: var(--ion-text-color);
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 48px 16px;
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

.product-details-container {
  padding: 12px;
}

/* Compact Header Card */
.compact-header-card {
  background: var(--card-background);
  border-radius: 16px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
  box-shadow: 0 2px 8px var(--card-shadow);
}

.compact-header-content {
  display: flex;
  gap: 12px;
  align-items: center;
}

.product-avatar-compact {
  flex-shrink: 0;
}

.avatar-img {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  overflow: hidden;
}

.avatar-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-placeholder span {
  font-size: 24px;
  font-weight: 600;
  color: white;
}

.compact-info {
  flex: 1;
  min-width: 0;
}

.compact-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 4px;
}

.compact-title {
  font-size: 16px;
  font-weight: 700;
  margin: 0;
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.compact-badges {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.badge-sm {
  font-size: 9px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 12px;
  white-space: nowrap;
}

.badge-sm.good { background: rgba(var(--ion-color-success-rgb), 0.15); color: var(--ion-color-success); }
.badge-sm.low { background: rgba(var(--ion-color-warning-rgb), 0.15); color: var(--ion-color-warning); }
.badge-sm.out { background: rgba(var(--ion-color-danger-rgb), 0.15); color: var(--ion-color-danger); }
.badge-sm.inactive { background: rgba(var(--ion-color-medium-rgb), 0.15); color: var(--ion-color-medium); }
.badge-sm.online { background: rgba(var(--ion-color-primary-rgb), 0.15); color: var(--ion-color-primary); }

.compact-category {
  font-size: 11px;
  color: var(--icon-color);
  margin: 0 0 8px 0;
}

.compact-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  color: var(--ion-text-color);
  background: var(--input-background);
  padding: 4px 8px;
  border-radius: 8px;
}

.stat-chip ion-icon {
  font-size: 12px;
  color: var(--ion-color-primary);
}

/* Quick Info Grid */
.quick-info-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 12px;
}

.info-card {
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 8px;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--card-border);
}

.info-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.info-icon ion-icon {
  font-size: 16px;
}

.info-text {
  flex: 1;
  min-width: 0;
}

.info-label {
  display: block;
  font-size: 10px;
  color: var(--icon-color);
  line-height: 1.2;
}

.info-value {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.info-note {
  display: block;
  font-size: 8px;
  color: var(--icon-color);
  margin-top: 2px;
}

.profit-badge {
  font-size: 9px;
  font-weight: 500;
  margin-left: 4px;
}

.profit-badge.profit-positive { color: var(--ion-color-success); }
.profit-badge.profit-negative { color: var(--ion-color-danger); }

/* Stock Row */
.stock-row {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 12px;
  border: 1px solid var(--card-border);
  flex-wrap: wrap;
}

.stock-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 100px;
}

.stock-item ion-icon {
  font-size: 18px;
  color: var(--ion-color-primary);
}

.stock-label {
  display: block;
  font-size: 10px;
  color: var(--icon-color);
}

.stock-value {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--ion-text-color);
}

/* Tax & Discount Row */
.tax-discount-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
  background: linear-gradient(135deg, rgba(var(--ion-color-tertiary-rgb), 0.05), rgba(var(--ion-color-primary-rgb), 0.05));
  border-radius: 12px;
  padding: 8px 12px;
  border: 1px solid var(--card-border);
  flex-wrap: wrap;
}

.tax-item-compact {
  flex: 1;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 70px;
}

.tax-item-compact span {
  font-size: 10px;
  color: var(--icon-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.tax-item-compact strong {
  font-size: 14px;
  font-weight: 700;
  color: var(--ion-color-tertiary);
}

/* Dates Compact */
.dates-compact {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.date-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  background: var(--card-background);
  border-radius: 20px;
  font-size: 11px;
  border: 1px solid var(--card-border);
}

.date-chip ion-icon {
  font-size: 12px;
}

.date-chip.valid { color: var(--ion-color-success); }
.date-chip.valid ion-icon { color: var(--ion-color-success); }
.date-chip.expiring-soon { color: var(--ion-color-warning); }
.date-chip.expiring-soon ion-icon { color: var(--ion-color-warning); }
.date-chip.expired { color: var(--ion-color-danger); }
.date-chip.expired ion-icon { color: var(--ion-color-danger); }

/* Images Gallery */
.images-gallery-compact {
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
}

.section-title-compact {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--divider-color);
}

.section-title-compact ion-icon {
  font-size: 14px;
  color: var(--ion-color-primary);
}

.section-title-compact span {
  font-size: 12px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.images-scroll {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 0;
}

.gallery-image {
  position: relative;
  width: 70px;
  height: 70px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  border: 2px solid transparent;
  cursor: pointer;
}

.gallery-image.cover-image {
  border-color: var(--ion-color-primary);
}

.gallery-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cover-badge {
  position: absolute;
  bottom: 4px;
  right: 4px;
  background: var(--ion-color-primary);
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.cover-badge ion-icon {
  font-size: 12px;
  color: white;
}

/* Barcode Compact */
.barcode-compact {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
}

.barcode-compact ion-icon {
  font-size: 18px;
  color: var(--ion-color-primary);
}

.barcode-text {
  flex: 1;
  font-family: monospace;
  font-size: 13px;
  font-weight: 500;
  letter-spacing: 1px;
  color: var(--ion-text-color);
}

/* Description Compact */
.description-compact {
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
}

.description-text-compact {
  font-size: 12px;
  line-height: 1.5;
  color: var(--icon-color);
  margin: 0;
}

/* Attributes Compact */
.attributes-compact {
  background: var(--card-background);
  border-radius: 12px;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
}

.attributes-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.attribute-chip {
  background: var(--input-background);
  padding: 4px 8px;
  border-radius: 16px;
  font-size: 11px;
  border: 1px solid var(--card-border);
}

.attr-key {
  font-weight: 600;
  color: var(--ion-color-primary);
}

.attr-value {
  color: var(--ion-text-color);
  margin-left: 2px;
}

.more-attr {
  font-size: 11px;
  color: var(--icon-color);
  padding: 4px 8px;
}

/* Unit Compact */
.unit-compact {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--card-background);
  border-radius: 12px;
  padding: 8px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
}

.unit-compact ion-icon {
  font-size: 14px;
  color: var(--ion-color-primary);
}

.unit-details {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}

.unit-details strong {
  font-size: 12px;
  color: var(--ion-text-color);
}

.unit-sub {
  font-size: 11px;
  color: var(--icon-color);
}

/* Sync Status */
.sync-status-compact {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--card-background);
  border-radius: 12px;
  padding: 8px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--card-border);
  font-size: 11px;
}

.sync-status-compact ion-icon {
  font-size: 14px;
  color: var(--ion-color-primary);
}

.synced {
  color: var(--ion-color-success);
  font-weight: 600;
}

.not-synced {
  color: var(--ion-color-warning);
  font-weight: 600;
}

/* Timestamps */
.timestamps-compact {
  text-align: center;
  padding: 12px;
  font-size: 9px;
  color: var(--icon-color);
  display: flex;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Image Preview Modal */
.image-preview-modal {
  --background: rgba(0, 0, 0, 0.9);
}

.preview-container {
  position: relative;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-close {
  position: absolute;
  top: 16px;
  right: 16px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.preview-close ion-icon {
  font-size: 24px;
  color: white;
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 48px 16px;
  text-align: center;
}

.empty-icon {
  font-size: 64px;
  color: var(--icon-color);
  opacity: 0.3;
  margin-bottom: 16px;
}

.empty-state h3 {
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0 0 8px 0;
}

.empty-state p {
  font-size: 14px;
  color: var(--icon-color);
  opacity: 0.7;
  margin: 0 0 24px 0;
}

.empty-button {
  --background: var(--ion-color-primary);
  --border-radius: 12px;
  font-weight: 600;
  --color: white;
  height: 48px;
}

/* Status Modal Styles */
.status-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0 24px;
}

.status-option {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: var(--card-background);
  border: 2px solid var(--card-border);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.status-option.active {
  border-color: var(--ion-color-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.05);
}

.status-icon {
  font-size: 28px;
}

.status-icon.active-icon { color: var(--ion-color-success); }
.status-icon.inactive-icon { color: var(--ion-color-medium); }

.status-info {
  flex: 1;
}

.status-info h3 {
  margin: 0 0 2px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.status-info p {
  margin: 0;
  font-size: 11px;
  color: var(--icon-color);
}

.check-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
}

.update-button {
  --border-radius: 12px;
  height: 44px;
  font-weight: 600;
}

.cancel-button {
  --color: var(--icon-color);
  --border-radius: 12px;
  height: 44px;
}

/* Responsive */
@media (min-width: 768px) {
  .product-details-container {
    max-width: 500px;
    margin: 0 auto;
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .quick-info-grid {
    grid-template-columns: 1fr;
    gap: 6px;
  }

  .stock-row {
    flex-direction: column;
    gap: 8px;
  }

  .tax-discount-row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

<!-- Global styles -->
<style>
.custom-action-sheet .action-sheet-title { color: var(--ion-text-color) !important; font-weight: 600 !important; }
.custom-action-sheet .action-sheet-button { color: var(--ion-text-color) !important; }
.custom-action-sheet .action-sheet-cancel { color: var(--ion-color-primary) !important; font-weight: 600 !important; }
.custom-action-sheet .action-sheet-destructive { color: var(--ion-color-danger) !important; }

.custom-alert .alert-head { color: var(--ion-text-color) !important; }
.custom-alert .alert-title { color: var(--ion-text-color) !important; font-weight: 600 !important; }
.custom-alert .alert-message { color: var(--icon-color) !important; }
.alert-delete-button { color: var(--ion-color-danger) !important; font-weight: 600 !important; }

.status-modal { --border-radius: 16px; }
.status-modal ion-header ion-toolbar { --background: var(--card-background); --color: var(--ion-text-color); }
.status-modal ion-title { font-size: 16px; font-weight: 600; }
</style>