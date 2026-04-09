<template>
  <ion-page>
    <custom-header :title="$t('sell.title')">
      <template #endContent>
        <ion-button fill="clear" @click="openDraftModal" class="draft-button">
          <ion-icon :icon="documentTextOutline" class="draft-icon"></ion-icon>
          <ion-badge color="danger" v-if="draftOrders.length > 0" class="draft-badge">
            {{ draftOrders.length > 15 ? '15+' : draftOrders.length }}
          </ion-badge>
        </ion-button>
      </template>
    </custom-header>

    <ion-content class="main-content" :fullscreen="true" scroll-events="true">
      <!-- Loading Overlay -->
      <div v-if="isLoading" class="loading-overlay">
        <ion-spinner name="crescent"></ion-spinner>
        <p>{{ $t('common.loading') }}</p>
      </div>

      <!-- Search Section -->
      <div class="search-section">
        <div class="search-wrapper">
          <ion-searchbar v-model="searchQuery" :placeholder="$t('sell.searchPlaceholder')" :debounce="300"
                         @ionInput="handleSearch" class="modern-searchbar">
          </ion-searchbar>
          <ion-button @click="refreshProducts" class="refresh-btn">
            <ion-icon :icon="refreshOutline"></ion-icon>
          </ion-button>
        </div>

        <!-- Horizontal Scrollable Categories -->
        <div class="categories-container">
          <div class="categories-scroll-wrapper">
            <div class="categories-scroll-content">
              <ion-chip
                  v-for="cat in categories"
                  :key="cat.uid"
                  :class="{ 'active-category': selectedCategory === cat.uid }"
                  @click="onCategoryChange(cat.uid)"
              >
                <ion-icon :icon="getCategoryIcon(cat.icon)"></ion-icon>
                <ion-label>{{ cat.name }}</ion-label>
              </ion-chip>
              <ion-chip @click="openBulkAdd" class="bulk-chip">
                <ion-icon :icon="addOutline"></ion-icon>
                <ion-label>{{ $t('sell.bulkAdd') }}</ion-label>
              </ion-chip>
            </div>
          </div>
        </div>
      </div>

      <!-- Bulk Selection Bar -->
      <div v-if="bulkAddMode" class="bulk-bar">
        <div class="bulk-info">
          <ion-checkbox :checked="selectAll" @ionChange="toggleSelectAll" class="bulk-checkbox"></ion-checkbox>
          <span>{{ $t('sell.selected', { count: selectedProducts.length }) }}</span>
        </div>
        <div class="bulk-actions">
          <ion-button fill="clear" size="small" @click="cancelBulkAdd">{{ $t('common.cancel') }}</ion-button>
          <ion-button fill="solid" size="small" @click="addSelectedToCart"
                      :disabled="selectedProducts.length === 0">{{ $t('sell.addToCart') }}</ion-button>
        </div>
      </div>

      <!-- Products Grid -->
      <div class="products-section">
        <div v-if="displayedProducts.length === 0 && !isLoading && !isLoadingMore" class="empty-state">
          <ion-icon :icon="cubeOutline" class="empty-icon"></ion-icon>
          <h3>{{ searchQuery ? $t('sell.noSearchResults') : $t('sell.noItems') }}</h3>
          <p>{{ searchQuery ? $t('sell.tryDifferentSearch') : $t('sell.noItemsDesc') }}</p>
          <ion-button @click="refreshProducts" fill="outline">
            <ion-icon :icon="refreshOutline"></ion-icon>
            {{ $t('common.refresh') }}
          </ion-button>
        </div>

        <div v-else class="products-grid">
          <div
              v-for="product in displayedProducts"
              :key="product.uid"
              class="product-card"
              :class="{
              'out-of-stock': !product.has_unlimited && product.current_stock <= 0,
              'expired': isProductExpired(product),
              'selected-product': isProductSelected(product.uid),
              'highlighted': isProductSelected(product.uid),
              'bulk-mode': bulkAddMode,
              'in-cart': getCartQuantity(product.uid) > 0
            }"
              @click="bulkAddMode ? toggleProductSelection(product) : quickAddToCart(product)"
          >
            <!-- Cart Quantity Badge -->
            <div v-if="!bulkAddMode && getCartQuantity(product.uid) > 0" class="cart-quantity-badge">
              {{ getCartQuantity(product.uid) }}
            </div>

            <!-- Selection Checkbox -->
            <div v-if="bulkAddMode" class="product-selector">
              <ion-checkbox
                  :checked="isProductSelected(product.uid)"
                  @click.stop
                  @ionChange="toggleProductSelection(product)"
              ></ion-checkbox>
            </div>

            <!-- Selection Count Badge (for bulk mode) -->
            <div v-if="bulkAddMode && isProductSelected(product.uid)" class="selection-count-badge">
              {{ getProductSelectionNumber(product.uid) }}
            </div>

            <div class="product-image">
              <div class="image-placeholder" :style="{ backgroundColor: getProductColor(product.uid) }">
                {{ getProductInitials(product.name) }}
              </div>
              <div v-if="isProductExpired(product)" class="stock-badge expired">{{ $t('sell.expired') }}</div>
              <div v-else-if="!product.has_unlimited && product.current_stock <= 0" class="stock-badge out">{{ $t('sell.outOfStock') }}</div>
              <div v-else-if="product.low_stock_alert && !product.has_unlimited && product.current_stock < (product.low_stock_amount || 10)" class="stock-badge low">{{ $t('sell.lowStock') }}</div>
              <div v-if="product.discount > 0 && !isProductExpired(product)" class="discount-badge">-{{ product.discount }}{{ product.discount_type === 'percentage' ? '%' : '৳' }}</div>
            </div>

            <div class="product-info">
              <h4 class="product-name">{{ product.name }}</h4>
              <p class="product-code">{{ product.barcode || product.uid?.substring(0, 8) }}</p>

              <!-- Expiry Date Display -->
              <div v-if="product.expiry_date" class="product-expiry" :class="{ 'expired': isProductExpired(product), 'expiring-soon': isExpiringSoon(product) }">
                <ion-icon :icon="calendarOutline"></ion-icon>
                <span>{{ formatDate(product.expiry_date) }}</span>
              </div>

              <div class="product-price">
                <span class="current">{{ formatCurrency(calculatePriceWithTax(product)) }}</span>
                <span v-if="product.sale_price && product.sale_price < product.purchase_price" class="original">{{ formatCurrency(product.purchase_price) }}</span>
              </div>
              <div class="product-stock">
                <span :class="{ 'low-stock': product.low_stock_alert && !product.has_unlimited && product.current_stock < (product.low_stock_amount || 10) }">
                  {{ product.has_unlimited ? '∞' : (product.current_stock || 0) }} {{ getUnitName(product.unit_uid) }}
                </span>
              </div>
            </div>

            <div v-if="!bulkAddMode && canAddToCart(product)" class="quick-add-icon">
              <ion-icon :icon="addOutline"></ion-icon>
            </div>
          </div>
        </div>

        <!-- Infinite Scroll -->
        <ion-infinite-scroll
            v-if="hasMoreProducts && !isLoading && !isLoadingMore"
            @ionInfinite="loadMoreProducts"
            threshold="100px"
        >
          <ion-infinite-scroll-content
              loading-spinner="crescent"
              :loading-text="$t('common.loadingMore')"
          ></ion-infinite-scroll-content>
        </ion-infinite-scroll>

        <!-- Loading More Indicator -->
        <div v-if="isLoadingMore" class="loading-more">
          <ion-spinner name="crescent"></ion-spinner>
          <p>{{ $t('common.loading') }}</p>
        </div>

        <!-- End of Products Message -->
        <div v-if="!hasMoreProducts && displayedProducts.length > 0" class="end-of-products">
          <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
          <p>{{ $t('sell.endOfProducts') }}</p>
        </div>
      </div>

      <!-- FAB Buttons for Scanning -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button class="main-fab">
          <ion-icon :icon="qrCodeOutline"></ion-icon>
        </ion-fab-button>
        <ion-fab-list side="top">
          <ion-fab-button class="scan-fab single-scan" @click="startSingleScan">
            <ion-icon :icon="scanOutline"></ion-icon>
            <span class="fab-tooltip">{{ $t('sell.singleScan') }}</span>
          </ion-fab-button>
          <ion-fab-button class="scan-fab multi-scan" @click="startContinuousScan">
            <ion-icon :icon="scanCircleOutline"></ion-icon>
            <span class="fab-tooltip">{{ $t('sell.multiScan') }}</span>
          </ion-fab-button>
        </ion-fab-list>
      </ion-fab>

      <!-- Scanned Items Preview (for multi-scan) -->
      <div v-if="scannedItems.length > 0" class="scanned-preview">
        <div class="scanned-header">
          <h4>{{ $t('sell.scannedItems') }}</h4>
          <ion-button size="small" fill="clear" @click="clearScannedItems">
            {{ $t('common.clear') }}
          </ion-button>
        </div>
        <div class="scanned-items-list">
          <div v-for="(item, index) in scannedItems" :key="index" class="scanned-item">
            <span>{{ item.name }}</span>
            <span class="scanned-qty">x{{ item.quantity }}</span>
            <ion-button size="small" fill="clear" @click="removeScannedItem(index)">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>
        </div>
        <ion-button expand="block" size="small" @click="addScannedToCart" class="add-scanned-btn">
          {{ $t('sell.addScannedToCart', { count: scannedTotal }) }}
        </ion-button>
      </div>
    </ion-content>

    <my-footer>
      <ion-button expand="block" v-if="cartItems.length > 0" @click="openCartModal" class="cart-button">
        <ion-icon :icon="cartOutline"></ion-icon>
        <span class="cart-fab-badge">{{ cartItems.length }}</span>
      </ion-button>
    </my-footer>

    <!-- Cart Modal -->
    <ion-modal :is-open="cartModalOpen" @didDismiss="closeCartModal">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('sell.cartTitle') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeCartModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div v-if="cartItems.length === 0" class="empty-cart">
          <ion-icon :icon="cartOutline"></ion-icon>
          <p>{{ $t('sell.cartEmpty') }}</p>
        </div>

        <div v-else class="cart-items">
          <div v-for="item in cartItems" :key="item.uid" class="cart-item">
            <div class="item-details">
              <h4>{{ item.name }}</h4>
              <p>{{ formatCurrency(item.price) }} / {{ getUnitName(item.unit_uid) }}</p>

              <!-- Expiry Warning -->
              <div v-if="item.expiry_date && isProductExpired(item)" class="expiry-warning">
                <ion-icon :icon="warningOutline"></ion-icon>
                <span>{{ $t('sell.productExpired') }}</span>
              </div>
              <div v-else-if="item.expiry_date && isExpiringSoon(item)" class="expiry-warning expiring-soon">
                <ion-icon :icon="timeOutline"></ion-icon>
                <span>{{ $t('sell.expiringSoon', { days: getDaysUntilExpiry(item.expiry_date) }) }}</span>
              </div>

              <!-- Tax/VAT/Discount Info -->
              <div v-if="item.tax > 0 || item.vat > 0 || item.discount > 0" class="price-breakdown">
                <span v-if="item.tax > 0" class="badge tax-badge">Tax: {{ item.tax }}%</span>
                <span v-if="item.vat > 0" class="badge vat-badge">VAT: {{ item.vat }}%</span>
                <span v-if="item.discount > 0" class="badge discount-badge">
                  Disc: {{ item.discount }}{{ item.discount_type === 'percentage' ? '%' : '৳' }}
                </span>
              </div>

              <div class="quantity-control">
                <ion-button fill="clear" size="small" @click="updateQuantity(item.uid, -1)">
                  <ion-icon :icon="removeOutline"></ion-icon>
                </ion-button>

                <div class="quantity-input-wrapper">
                  <ion-input
                      type="number"
                      :value="item.quantity"
                      @ionInput="handleQuantityInput(item, $event)"
                      @ionBlur="validateQuantity(item)"
                      class="quantity-input"
                      min="1"
                      :max="item.has_unlimited ? 9999 : item.maxStock"
                      inputmode="numeric"
                  ></ion-input>
                </div>

                <ion-button fill="clear" size="small" @click="updateQuantity(item.uid, 1)"
                            :disabled="!item.has_unlimited && item.quantity >= item.maxStock">
                  <ion-icon :icon="addOutline"></ion-icon>
                </ion-button>

                <span class="item-total">{{ formatCurrency(item.total) }}</span>
              </div>
            </div>
            <ion-button fill="clear" color="danger" @click="removeItem(item.uid)" class="remove-btn">
              <ion-icon :icon="trashOutline"></ion-icon>
            </ion-button>
          </div>
        </div>

        <div v-if="cartItems.length > 0" class="cart-summary">
          <div class="summary-row">
            <span>{{ $t('sell.subtotal') }}</span>
            <span>{{ formatCurrency(cartSubtotal) }}</span>
          </div>
          <div class="summary-row total">
            <span>{{ $t('sell.total') }}</span>
            <span>{{ formatCurrency(cartTotal) }}</span>
          </div>
          <ion-button expand="block" @click="openCheckoutModal" class="checkout-btn">
            {{ $t('sell.proceedToCheckout') }}
          </ion-button>
        </div>
      </ion-content>
    </ion-modal>

    <!-- Checkout Modal -->
    <ion-modal :is-open="checkoutModalOpen" @didDismiss="closeCheckoutModal">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('sell.checkoutTitle') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeCheckoutModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <!-- Order Summary -->
        <div class="checkout-section">
          <h4>{{ $t('sell.orderSummary') }}</h4>
          <div class="order-items">
            <div v-for="item in cartItems" :key="item.uid" class="order-item">
              <div class="order-item-info">
                <span class="item-name">{{ item.name }} x{{ item.quantity }} {{ getUnitName(item.unit_uid) }}</span>
                <div v-if="item.expiry_date" class="item-expiry" :class="{ 'expired': isProductExpired(item) }">
                  <ion-icon :icon="calendarOutline"></ion-icon>
                  {{ formatDate(item.expiry_date) }}
                </div>
                <div v-if="item.tax > 0 || item.vat > 0 || item.discount > 0" class="item-breakdown">
                  <span v-if="item.tax > 0">Tax: {{ item.tax }}%</span>
                  <span v-if="item.vat > 0">VAT: {{ item.vat }}%</span>
                  <span v-if="item.discount > 0">Disc: {{ item.discount }}{{ item.discount_type === 'percentage' ? '%' : '৳' }}</span>
                </div>
              </div>
              <span class="item-total">{{ formatCurrency(item.total) }}</span>
            </div>
          </div>
          <div class="order-totals">
            <div class="total-row">
              <span>{{ $t('sell.subtotal') }}</span>
              <span>{{ formatCurrency(cartSubtotal) }}</span>
            </div>
            <div class="total-row grand-total">
              <span>{{ $t('sell.total') }}</span>
              <span>{{ formatCurrency(cartTotal) }}</span>
            </div>
          </div>
        </div>

        <!-- Payment -->
        <div class="checkout-section">
          <h4>{{ $t('sell.paymentMethod') }}</h4>
          <ion-segment v-model="paymentMethod" class="payment-segment">
            <ion-segment-button value="cash">
              <ion-label>{{ $t('sell.cash') }}</ion-label>
            </ion-segment-button>
            <ion-segment-button value="credit">
              <ion-label>{{ $t('sell.credit') }}</ion-label>
            </ion-segment-button>
            <ion-segment-button value="card">
              <ion-label>{{ $t('sell.card') }}</ion-label>
            </ion-segment-button>
            <ion-segment-button value="mobile_banking">
              <ion-label>{{ $t('sell.mobileBanking') }}</ion-label>
            </ion-segment-button>
          </ion-segment>

          <!-- Customer Info Toggle Switch -->
          <div class="customer-toggle-section" v-if="paymentMethod !== 'credit'">
            <div class="toggle-container">
              <div class="toggle-label">
                <ion-icon :icon="personOutline" class="toggle-icon"></ion-icon>
                <ion-label>{{ $t('sell.addCustomerInfo') }}</ion-label>
              </div>
              <ion-toggle v-model="addCustomerInfo" color="success"></ion-toggle>
            </div>
          </div>

          <!-- Customer Info Section (shown only when toggle is ON or for credit payment) -->
          <div v-if="addCustomerInfo || paymentMethod === 'credit'" class="payment-details">
            <div class="section-header">
              <h4>
                {{ $t('sell.customerInfo') }}
                <span v-if="paymentMethod === 'credit'" class="required-badge">{{ $t('common.required') }}</span>
              </h4>
              <div class="customer-actions">
                <ion-button fill="clear" size="small" @click="openCustomerList" class="customer-list-btn">
                  <ion-icon :icon="listOutline" slot="start"></ion-icon>
                  <ion-label>{{ $t('sell.selectCustomer') }}</ion-label>
                </ion-button>
              </div>
            </div>

            <div v-if="selectedCustomer" class="selected-customer">
              <div class="customer-avatar" :style="{ backgroundColor: getRandomColor(selectedCustomer.uid) }">
                {{ getCustomerInitials(selectedCustomer.name) }}
              </div>
              <div class="customer-info">
                <div class="customer-name">{{ selectedCustomer.name }}</div>
                <div class="customer-phone">{{ selectedCustomer.phone }}</div>
                <div class="customer-email" v-if="selectedCustomer.email">{{ selectedCustomer.email }}</div>
              </div>
              <ion-button fill="clear" size="small" @click="clearSelectedCustomer">
                <ion-icon :icon="closeOutline"></ion-icon>
              </ion-button>
            </div>

            <my-input
                v-model="customerName"
                :label="$t('sell.customerName')"
                :required="paymentMethod === 'credit'"
                :validate="paymentMethod === 'credit' ? 'required' : ''"
            />
            <my-input
                v-model="customerPhone"
                type="tel"
                :label="$t('sell.customerPhone')"
                :required="paymentMethod === 'credit'"
                :validate="paymentMethod === 'credit' ? 'required |phone' : ''"
            />
            <my-input v-model="customerEmail" type="email" :label="$t('sell.customerEmail')" />

            <!-- NID field for credit payment -->
            <my-input
                v-if="paymentMethod === 'credit'"
                v-model="customerNid"
                type="number"
                :label="$t('sell.customerNidNumber')"
            />
          </div>

          <!-- Cash Payment -->
          <div v-if="paymentMethod === 'cash'" class="payment-details">
            <h4>{{ $t('sell.paymentInfo') }}</h4>
            <my-input v-model="cashAmount" type="number" :label="$t('sell.cashAmount')" />
            <div v-if="changeAmount > 0" class="change-amount">
              {{ $t('sell.change') }}: {{ formatCurrency(changeAmount) }}
            </div>
          </div>

          <!-- Credit Payment -->
          <div v-if="paymentMethod === 'credit'" class="payment-details">
            <div class="required-field-note">
              <ion-icon :icon="warningOutline" color="warning"></ion-icon>
              <span>{{ $t('sell.creditCustomerRequired') }}</span>
            </div>

            <my-date-picker v-model="creditDueDate" :min-from-today="0" :show-quick-select="true" :label="$t('sell.creditDueDate')" />
          </div>
        </div>

        <!-- Print Toggle -->
        <div class="print-toggle-section">
          <div class="toggle-container">
            <ion-label>{{ $t('sell.printInvoice') }}</ion-label>
            <ion-toggle v-model="printInvoice" color="success"></ion-toggle>
          </div>
          <p class="toggle-hint" v-if="printInvoice">
            <ion-icon :icon="printOutline"></ion-icon>
            {{ $t('sell.invoiceWillPrint') }}
          </p>
        </div>

        <!-- Action Buttons -->
        <my-footer>
          <div class="action-buttons-container">
            <ion-button expand="block" @click="saveAsDraft" class="draft-btn" fill="outline">
              <ion-icon :icon="saveOutline" slot="start"></ion-icon>
              {{ $t('sell.saveAsDraft') }}
            </ion-button>
            <ion-button expand="block" @click="completeSale" :disabled="!canCompleteSale" class="complete-btn">
              <ion-icon :icon="checkmarkCircleOutline" slot="start"></ion-icon>
              {{ $t('sell.completeSale') }}
            </ion-button>
          </div>
        </my-footer>
      </ion-content>
    </ion-modal>

    <!-- Customer List Modal -->
    <ion-modal :is-open="customerListOpen" @didDismiss="closeCustomerList">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('sell.selectCustomer') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeCustomerList">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
        <ion-toolbar>
          <ion-searchbar v-model="customerSearch" :placeholder="$t('sell.searchCustomers')"
                         @ionInput="searchCustomers" class="customer-search"></ion-searchbar>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div v-if="isLoadingCustomers" class="loading-spinner">
          <ion-spinner name="crescent"></ion-spinner>
        </div>
        <div v-else-if="filteredCustomers.length === 0" class="empty-customers">
          <ion-icon :icon="peopleOutline"></ion-icon>
          <p>{{ $t('sell.noCustomers') }}</p>
        </div>

        <div v-else class="customers-list">
          <div
              v-for="customer in filteredCustomers"
              :key="customer.uid"
              class="customer-item"
              @click="selectCustomer(customer)"
          >
            <div class="customer-avatar" :style="{ backgroundColor: getRandomColor(customer.uid) }">
              {{ getCustomerInitials(customer.name) }}
            </div>
            <div class="customer-details">
              <div class="customer-name">{{ customer.name }}</div>
              <div class="customer-phone">{{ customer.phone }}</div>
              <div class="customer-email" v-if="customer.email">{{ customer.email }}</div>
            </div>
            <ion-icon :icon="chevronForwardOutline" class="select-icon"></ion-icon>
          </div>
        </div>
      </ion-content>
    </ion-modal>

    <!-- Draft Orders Modal -->
    <ion-modal :is-open="draftModalOpen" @didDismiss="closeDraftModal">
      <ion-header>
        <ion-toolbar>
          <ion-title>{{ $t('sell.draftOrders') }}</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="closeDraftModal">
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>
      <ion-content class="ion-padding">
        <div v-if="draftOrders.length === 0" class="empty-drafts">
          <ion-icon :icon="documentOutline"></ion-icon>
          <p>{{ $t('sell.noDrafts') }}</p>
        </div>

        <div v-else class="drafts-list">
          <div v-for="draft in draftOrders" :key="draft.uid" class="draft-item">
            <div class="draft-content" @click="loadDraft(draft)">
              <div class="draft-header">
                <span class="draft-id">{{ draft.uid.substring(0, 8) }}</span>
                <span class="draft-date">{{ formatDate(draft.created_at) }}</span>
              </div>
              <div class="draft-details">
                <span>{{ draft.items?.length || 0 }} {{ $t('sell.items') }}</span>
                <span class="draft-total">{{ formatCurrency(draft.total_price) }}</span>
              </div>
            </div>
            <ion-button
                fill="clear"
                color="danger"
                @click="confirmDeleteDraft(draft)"
                class="delete-draft-btn"
            >
              <ion-icon :icon="trashOutline"></ion-icon>
            </ion-button>
          </div>
        </div>
      </ion-content>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonContent, IonButton, IonIcon, IonSearchbar,
  IonModal, IonInput, IonSegment, IonSegmentButton,
  IonCheckbox, IonChip, IonLabel, IonSpinner, IonFab, IonFabButton, IonFabList,
  IonHeader, IonToolbar, IonTitle, IonButtons, IonToggle, onIonViewWillEnter, IonBadge,
  IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';

import {
  cartOutline, addOutline, removeOutline,
  closeOutline, trashOutline, cubeOutline, qrCodeOutline,
  beerOutline, fastFoodOutline, homeOutline, shirtOutline,
  medicalOutline, phonePortraitOutline,
  peopleOutline, chevronForwardOutline, chevronBackOutline,
  scanOutline, scanCircleOutline,
  printOutline, saveOutline, checkmarkCircleOutline,
  documentOutline, listOutline, refreshOutline,
  calendarOutline, warningOutline, timeOutline, documentTextOutline,
  personOutline, informationCircleOutline
} from 'ionicons/icons';

import CustomHeader from "@/components/CustomHeader.vue";
import MyFooter from "@/components/MyFooter.vue";
import { useAlert, useCapacitor, useFunction } from "@/lib/index.js";
import { MyDatePicker, MyInput } from "@/components/index.js";
import qb from "@/services/index.js";

const { t } = useI18n();
const capacitor = (typeof useCapacitor === 'function') ? useCapacitor() : {};
const { scanBarcode, continuousScan } = capacitor;
const { toastAlert, showConfirm } = useAlert();
const { getUserUid, getBusinessUid, uid, dataSync, getDateTime } = useFunction();

// User & Business Info
const userUid = ref(null);
const businessUid = ref(null);

// State
const isLoading = ref(false);
const isLoadingMore = ref(false);
const isLoadingCustomers = ref(false);
const isLoadingUnits = ref(false);
const searchQuery = ref('');
const selectedCategory = ref('all');
const bulkAddMode = ref(false);
const selectAll = ref(false);
const cartModalOpen = ref(false);
const checkoutModalOpen = ref(false);
const customerListOpen = ref(false);
const draftModalOpen = ref(false);
const customerSearch = ref('');
const addCustomerInfo = ref(false); // Toggle switch state for optional customer info

// Data with caching
const allProducts = ref([]);
const displayedProducts = ref([]);
const productsMap = ref(new Map());
const customers = ref([]);
const draftOrders = ref([]);
const categories = ref([]);
const units = ref([]);
const unitsMap = ref(new Map());

// Infinite Scroll Pagination
const currentOffset = ref(0);
const pageLimit = ref(6);
const hasMoreProducts = ref(true);

// Scanning States
const scannedItems = ref([]);

// Cart
const cartItems = ref([]);
const selectedProducts = ref([]);

// Checkout
const paymentMethod = ref('cash');
const cashAmount = ref('');
const customerName = ref('');
const customerPhone = ref('');
const customerEmail = ref('');
const customerNid = ref('');
const creditDueDate = ref('');
const selectedCustomer = ref(null);
const printInvoice = ref(true);

// Icon mapping
const iconMap = {
  'beer': beerOutline,
  'fast-food': fastFoodOutline,
  'restaurant': fastFoodOutline,
  'medical': medicalOutline,
  'shirt': shirtOutline,
  'phone': phonePortraitOutline,
  'home': homeOutline
};

// ================= COMPUTED PROPERTIES =================

const filteredProducts = computed(() => {
  let filtered = allProducts.value;
  if (selectedCategory.value !== 'all') {
    filtered = filtered.filter(p => p.product_category_uid === selectedCategory.value);
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    filtered = filtered.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.barcode?.toLowerCase().includes(q) ||
        p.uid?.toLowerCase().includes(q)
    );
  }
  return filtered;
});

const applyFilters = () => {
  displayedProducts.value = filteredProducts.value;
};

const filteredCustomers = computed(() => {
  if (!customerSearch.value) return customers.value;
  const search = customerSearch.value.toLowerCase();
  return customers.value.filter(customer =>
      customer.name?.toLowerCase().includes(search) ||
      customer.phone?.includes(search) ||
      customer.email?.toLowerCase().includes(search)
  );
});

const cartSubtotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + (item.price * item.quantity), 0)
);

const cartTotal = computed(() =>
    cartItems.value.reduce((sum, item) => sum + item.total, 0)
);

const changeAmount = computed(() =>
    Math.max(0, Number(cashAmount.value) - cartTotal.value)
);

const canCompleteSale = computed(() => {
  if (cartItems.value.length === 0) return false;
  if (hasExpiredItemsInCart.value) return false;

  // For credit payment, require customer name and phone
  if (paymentMethod.value === 'credit') {
    const hasCustomerName = customerName.value && customerName.value.trim() !== '';
    const hasCustomerPhone = customerPhone.value && customerPhone.value.trim() !== '';
    return hasCustomerName && hasCustomerPhone;
  }
  // For cash payment, require sufficient cash amount
  else if (paymentMethod.value === 'cash') {
    return Number(cashAmount.value) >= cartTotal.value;
  }

  // For card and mobile_banking - no additional validation needed
  return true;
});

const scannedTotal = computed(() =>
    scannedItems.value.reduce((sum, item) => sum + item.quantity, 0)
);

const hasExpiredItemsInCart = computed(() => {
  return cartItems.value.some(item => isProductExpired(item));
});

// ================= EXPIRY DATE FUNCTIONS =================

const isProductExpired = (product) => {
  if (!product || !product.expiry_date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiryDate = new Date(product.expiry_date);
  expiryDate.setHours(0, 0, 0, 0);
  return expiryDate < today;
};

const isExpiringSoon = (product, days = 7) => {
  if (!product || !product.expiry_date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiryDate = new Date(product.expiry_date);
  expiryDate.setHours(0, 0, 0, 0);
  const diffTime = expiryDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays > 0 && diffDays <= days;
};

const getDaysUntilExpiry = (expiryDate) => {
  if (!expiryDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expDate = new Date(expiryDate);
  expDate.setHours(0, 0, 0, 0);
  const diffTime = expDate - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

const canAddToCart = (product) => {
  if (!product) return false;
  if (isProductExpired(product)) return false;
  if (!product.has_unlimited && product.current_stock <= 0) return false;
  return true;
};

// ================= INITIALIZATION =================

const initUid = async () => {
  userUid.value = await getUserUid();
  businessUid.value = await getBusinessUid();
};

onIonViewWillEnter(async () => {
  await initUid();
  await loadUnits();
  await loadCustomers();
  await loadCategories();
  await loadDrafts();
  await refreshProducts();
});

// ================= UNIT FUNCTIONS =================

const loadUnits = async () => {
  isLoadingUnits.value = true;
  try {
    const result = await qb
        .table('product_units')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('status', 1)
        .get();
    units.value = result;
    unitsMap.value.clear();
    result.forEach(unit => unitsMap.value.set(unit.uid, unit));
  } catch (error) {
    console.error('Error loading units:', error);
    await toastAlert('error', t('common.loadError'));
  } finally {
    isLoadingUnits.value = false;
  }
};

const getUnitName = (unitUid) => {
  if (!unitUid) return 'pcs';
  const unit = unitsMap.value.get(unitUid);
  return unit?.unit_name || 'pcs';
};

// ================= CUSTOMER FUNCTIONS =================

const findCustomerByPhone = async (phone) => {
  if (!phone) return null;
  try {
    const customer = await qb
        .table('customers')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('phone', phone)
        .first();
    return customer;
  } catch (error) {
    console.error('Error finding customer:', error);
    return null;
  }
};

const createOrUpdateCustomer = async () => {
  // For credit payment, customer is always required
  // For other payments, only create if toggle is ON
  if (paymentMethod.value !== 'credit' && !addCustomerInfo.value) {
    return null;
  }

  if (!customerName.value) {
    await toastAlert('error', t('sell.enterCustomerName'));
    return null;
  }

  if (customerPhone.value) {
    const existingCustomer = await findCustomerByPhone(customerPhone.value);
    if (existingCustomer) {
      try {
        const updateData = {
          name: customerName.value,
          email: customerEmail.value || existingCustomer.email,
          nid: customerNid.value || existingCustomer.nid
        };

        await qb
            .table('customers')
            .where('uid', existingCustomer.uid)
            .where('user_uid', userUid.value)
            .where('business_uid', businessUid.value)
            .update(updateData);

        selectedCustomer.value = {
          uid: existingCustomer.uid,
          user_uid: userUid.value,
          business_uid: businessUid.value,
          name: customerName.value,
          email: customerEmail.value || existingCustomer.email,
          phone: customerPhone.value,
          image: existingCustomer.image || null,
          nid: customerNid.value || existingCustomer.nid,
          created_at: existingCustomer.created_at
        };

        await dataSync({
          tableName: 'customers',
          data: selectedCustomer.value,
          compareKey: 'phone'
        });

        await loadCustomers();
        return selectedCustomer.value;
      } catch (error) {
        console.error('Error updating customer:', error);
        await toastAlert('error', t('common.updateError'));
        return null;
      }
    }
  }

  const customerUid = uid();

  try {
    const newCustomerData = {
      uid: customerUid,
      user_uid: userUid.value,
      business_uid: businessUid.value,
      name: customerName.value,
      email: customerEmail.value || null,
      phone: customerPhone.value || null,
      image: null,
      nid: customerNid.value || null,
    };

    await qb
        .table('customers')
        .insert(newCustomerData);

    selectedCustomer.value = {
      uid: customerUid,
      user_uid: userUid.value,
      business_uid: businessUid.value,
      name: customerName.value,
      email: customerEmail.value || null,
      phone: customerPhone.value || null,
      image: null,
      nid: customerNid.value || null
    };

    await toastAlert('success', t('sell.customerCreated'));

    await dataSync({
      tableName: 'customers',
      data: selectedCustomer.value
    });

    await loadCustomers();
    return selectedCustomer.value;
  } catch (error) {
    console.error('Error saving customer:', error);
    await toastAlert('error', t('common.saveError'));
    return null;
  }
};

// ================= DATABASE OPERATIONS WITH INFINITE SCROLL =================

const loadProducts = async (isLoadMore = false) => {
  if (!isLoadMore) {
    isLoading.value = true;
    currentOffset.value = 0;
    allProducts.value = [];
    hasMoreProducts.value = true;
  } else {
    if (isLoadingMore.value || !hasMoreProducts.value) return;
    isLoadingMore.value = true;
  }

  try {
    const result = await qb
        .table('products')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('status', 1)
        .orderBy('name', 'asc')
        .limit(pageLimit.value)
        .offset(currentOffset.value)
        .get();

    if (result.length < pageLimit.value) {
      hasMoreProducts.value = false;
    }

    if (isLoadMore) {
      allProducts.value = [...allProducts.value, ...result];
    } else {
      allProducts.value = result;
    }

    result.forEach(p => productsMap.value.set(p.uid, p));
    currentOffset.value += result.length;
    applyFilters();

  } catch (error) {
    console.error('Error loading products:', error);
    await toastAlert('error', t('common.loadError'));
  } finally {
    isLoading.value = false;
    isLoadingMore.value = false;
  }
};

const refreshProducts = async () => {
  await loadProducts(false);
};

const loadMoreProducts = async (event) => {
  if (!hasMoreProducts.value) {
    if (event && event.target) {
      event.target.disabled = true;
    }
    return;
  }

  await loadProducts(true);

  if (event && event.target) {
    event.target.complete();
    if (!hasMoreProducts.value) {
      event.target.disabled = true;
    }
  }
};

const loadCustomers = async () => {
  isLoadingCustomers.value = true;
  try {
    const result = await qb
        .table('customers')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .orderBy('name', 'asc')
        .limit(200)
        .get();
    customers.value = result;
  } catch (error) {
    console.error('Error loading customers:', error);
    await toastAlert('error', t('common.loadError'));
  } finally {
    isLoadingCustomers.value = false;
  }
};

const loadCategories = async () => {
  try {
    const result = await qb
        .table('product_categories')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('status', 1)
        .orderBy('name', 'asc')
        .get();
    categories.value = [{ uid: 'all', name: 'All', icon: 'home' }, ...result];
  } catch (error) {
    console.error('Error loading categories:', error);
    await toastAlert('error', t('common.loadError'));
  }
};

const loadDrafts = async () => {
  try {
    const result = await qb
        .table('sales')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('sale_status', 'draft')
        .orderBy('created_at', 'desc')
        .limit(50)
        .get();

    for (const draft of result) {
      if (draft.items) {
        try {
          draft.items = JSON.parse(draft.items);
        } catch (e) {
          console.error('Error parsing draft items:', e);
          draft.items = [];
        }
      } else {
        draft.items = [];
      }
    }

    draftOrders.value = result;
  } catch (error) {
    console.error('Error loading drafts:', error);
    await toastAlert('error', t('common.loadError'));
  }
};

// ================= SCANNING FUNCTIONS =================

const startContinuousScan = async () => {
  try {
    if (!continuousScan) {
      await toastAlert('error', t('common.notAvailable'));
      return;
    }
    await continuousScan(async (code) => {
      await getProductByBarcode(code);
    });
  } catch (error) {
    console.error('Continuous scan error:', error);
    await toastAlert('error', t('common.error'));
  }
};

const startSingleScan = async () => {
  try {
    if (!scanBarcode) {
      await toastAlert('error', t('common.notAvailable'));
      return;
    }
    const code = await scanBarcode();
    if (code) {
      await getProductByBarcode(code);
    }
  } catch (error) {
    console.error('Single scan error:', error);
    await toastAlert('error', t('common.error'));
  }
};

const getProductByBarcode = async (barcode) => {
  try {
    const cached = allProducts.value.find(p => p.barcode === barcode);
    if (cached) {
      await addScannedItem(cached);
      return cached;
    }
    const product = await qb
        .table('products')
        .where('user_uid', userUid.value)
        .where('business_uid', businessUid.value)
        .where('barcode', barcode)
        .where('status', 1)
        .first();

    if (product) {
      await addScannedItem(product);
    } else {
      await toastAlert('error', t('sell.productNotFound'));
    }
    return product;
  } catch (error) {
    console.error('Error finding product:', error);
    await toastAlert('error', t('common.error'));
    return null;
  }
};

const addScannedItem = async (product) => {
  if (isProductExpired(product)) {
    await toastAlert('error', t('sell.productExpired'));
    return;
  }

  const existing = scannedItems.value.find(item => item.uid === product.uid);
  if (existing) {
    existing.quantity++;
  } else {
    scannedItems.value.push({
      uid: product.uid,
      name: product.name,
      quantity: 1,
      price: product.sale_price || 0,
      unit_uid: product.unit_uid,
      expiry_date: product.expiry_date
    });
  }
  await toastAlert('success', t('sell.itemScanned', { name: product.name }));
};

const clearScannedItems = () => {
  scannedItems.value = [];
};

const removeScannedItem = (index) => {
  scannedItems.value.splice(index, 1);
};

const addScannedToCart = async () => {
  let addedCount = 0;
  let failedCount = 0;
  const failedItems = [];

  for (const item of scannedItems.value) {
    const product = productsMap.value.get(item.uid);
    if (product) {
      if (isProductExpired(product)) {
        failedCount++;
        failedItems.push(`${product.name} (${t('sell.expired')})`);
      } else if (!product.has_unlimited && product.current_stock <= 0) {
        failedCount++;
        failedItems.push(product.name);
      } else if (!product.has_unlimited && product.current_stock < item.quantity) {
        failedCount++;
        failedItems.push(`${product.name} (প্রয়োজন: ${item.quantity}, আছে: ${product.current_stock})`);
      } else {
        const success = await addToCart(product, item.quantity);
        if (success) {
          addedCount++;
        } else {
          failedCount++;
          failedItems.push(product.name);
        }
      }
    } else {
      failedCount++;
    }
  }

  if (addedCount > 0) {
    await toastAlert('success', t('sell.itemsAdded', { count: addedCount }));
  }

  if (failedCount > 0) {
    const failedMessage = failedItems.slice(0, 3).join(', ') +
        (failedItems.length > 3 ? ` এবং ${failedItems.length - 3}টি অন্যান্য` : '');
    await toastAlert('warning', t('sell.itemsFailed', {
      count: failedCount,
      items: failedMessage
    }));
  }

  scannedItems.value = [];
};

// ================= CART FUNCTIONS =================

const addToCart = async (product, quantity = 1) => {
  if (!product) {
    await toastAlert('error', t('sell.productNotFound'));
    return false;
  }

  if (isProductExpired(product)) {
    await toastAlert('error', t('sell.productExpired'));
    return false;
  }

  if (!product.has_unlimited) {
    if (product.current_stock <= 0) {
      await toastAlert('error', t('sell.outOfStock', { name: product.name }));
      return false;
    }
    if (product.current_stock < quantity) {
      await toastAlert('error', t('sell.insufficientStock', {
        name: product.name,
        available: product.current_stock,
        requested: quantity
      }));
      return false;
    }
  }

  const existing = cartItems.value.find(item => item.uid === product.uid);

  if (existing) {
    if (!product.has_unlimited) {
      if (existing.quantity + quantity > product.current_stock) {
        await toastAlert('error', t('sell.insufficientStock', {
          name: product.name,
          available: product.current_stock,
          requested: existing.quantity + quantity
        }));
        return false;
      }
    }
    existing.quantity += quantity;
    existing.total = calculateItemTotal(existing);
    await toastAlert('success', t('sell.itemUpdated', {
      name: product.name,
      quantity: existing.quantity
    }));
    return true;
  } else {
    const price = product.sale_price || 0;
    const tax = product.tax || 0;
    const vat = product.vat || 0;
    const discount = product.discount || 0;
    const discountType = product.discount_type || 'percentage';

    const itemTotal = calculateItemTotal({
      price,
      quantity,
      tax,
      vat,
      discount,
      discount_type: discountType
    });

    cartItems.value.push({
      uid: product.uid,
      name: product.name,
      price,
      quantity,
      unit_uid: product.unit_uid,
      tax,
      vat,
      discount,
      discount_type: discountType,
      maxStock: product.current_stock,
      has_unlimited: product.has_unlimited,
      expiry_date: product.expiry_date,
      total: itemTotal
    });

    await toastAlert('success', t('sell.itemAdded', {
      name: product.name,
      quantity
    }));
    return true;
  }
};

const quickAddToCart = async (product) => {
  await addToCart(product, 1);
};

const calculateItemTotal = (item) => {
  let total = item.price * item.quantity;

  if (item.discount > 0) {
    if (item.discount_type === 'percentage') {
      total = total * (1 - item.discount / 100);
    } else {
      total = total - item.discount;
    }
  }

  if (item.tax > 0) {
    total = total * (1 + item.tax / 100);
  }
  if (item.vat > 0) {
    total = total * (1 + item.vat / 100);
  }

  return Math.max(0, total);
};

const updateQuantity = async (productUid, change) => {
  const item = cartItems.value.find(i => i.uid === productUid);
  if (!item) return;

  const newQuantity = item.quantity + change;

  if (newQuantity < 1) {
    await removeItem(productUid);
    return;
  }

  if (change > 0 && !item.has_unlimited) {
    if (newQuantity > item.maxStock) {
      await toastAlert('error', t('sell.insufficientStock', {
        name: item.name,
        available: item.maxStock,
        requested: newQuantity
      }));
      return;
    }
  }

  item.quantity = newQuantity;
  item.total = calculateItemTotal(item);
};

const handleQuantityInput = async (item, event) => {
  const value = parseInt(event.detail.value);

  if (isNaN(value) || value <= 0) {
    await toastAlert('error', t('sell.invalidQuantity'));
    return;
  }

  if (!item.has_unlimited && value > item.maxStock) {
    await toastAlert('error', t('sell.insufficientStock', {
      name: item.name,
      available: item.maxStock,
      requested: value
    }));
    item.quantity = item.maxStock;
    item.total = calculateItemTotal(item);
    return;
  }

  if (value > 999999) {
    await toastAlert('error', t('sell.quantityTooLarge'));
    return;
  }

  item.quantity = value;
  item.total = calculateItemTotal(item);
};

const validateQuantity = async (item) => {
  if (item.quantity < 1) {
    const oldQuantity = item.quantity;
    item.quantity = 1;
    item.total = calculateItemTotal(item);
    await toastAlert('warning', t('sell.quantityAdjusted', {
      name: item.name,
      from: oldQuantity,
      to: 1
    }));
  } else if (!item.has_unlimited && item.quantity > item.maxStock) {
    const oldQuantity = item.quantity;
    item.quantity = item.maxStock;
    item.total = calculateItemTotal(item);
    await toastAlert('warning', t('sell.quantityAdjusted', {
      name: item.name,
      from: oldQuantity,
      to: item.maxStock
    }));
  }
};

const removeItem = async (productUid) => {
  const item = cartItems.value.find(i => i.uid === productUid);
  if (item) {
    cartItems.value = cartItems.value.filter(i => i.uid !== productUid);
    await toastAlert('info', t('sell.itemRemoved', { name: item.name }));
  }
};

const getCartQuantity = (productUid) => {
  const item = cartItems.value.find(i => i.uid === productUid);
  return item ? item.quantity : 0;
};

// ================= BULK SELECTION =================

const openBulkAdd = () => {
  bulkAddMode.value = true;
  selectedProducts.value = [];
  selectAll.value = false;
};

const cancelBulkAdd = () => {
  bulkAddMode.value = false;
  selectedProducts.value = [];
  selectAll.value = false;
};

const toggleProductSelection = (product) => {
  const index = selectedProducts.value.findIndex(p => p.uid === product.uid);
  if (index === -1) {
    selectedProducts.value.push(product);
  } else {
    selectedProducts.value.splice(index, 1);
  }
};

const toggleSelectAll = (event) => {
  const checked = event.detail.checked;
  selectAll.value = checked;
  if (checked) {
    selectedProducts.value = [...displayedProducts.value];
  } else {
    selectedProducts.value = [];
  }
};

const isProductSelected = (productUid) => {
  return selectedProducts.value.some(p => p.uid === productUid);
};

const getProductSelectionNumber = (productUid) => {
  return selectedProducts.value.findIndex(p => p.uid === productUid) + 1;
};

const addSelectedToCart = async () => {
  let addedCount = 0;
  let failedCount = 0;
  const failedItems = [];

  for (const product of selectedProducts.value) {
    if (isProductExpired(product)) {
      failedCount++;
      failedItems.push(`${product.name} (${t('sell.expired')})`);
    } else if (!product.has_unlimited && product.current_stock <= 0) {
      failedCount++;
      failedItems.push(product.name);
    } else if (!product.has_unlimited && product.current_stock < 1) {
      failedCount++;
      failedItems.push(product.name);
    } else {
      const success = await addToCart(product, 1);
      if (success) {
        addedCount++;
      } else {
        failedCount++;
        failedItems.push(product.name);
      }
    }
  }

  if (addedCount > 0) {
    await toastAlert('success', t('sell.itemsAdded', { count: addedCount }));
  }

  if (failedCount > 0) {
    const failedMessage = failedItems?.slice(0, 3)?.join(', ') +
        (failedItems.length > 3 ? ` এবং ${failedItems.length - 3}টি অন্যান্য` : '');
    await toastAlert('warning', t('sell.itemsFailed', {
      count: failedCount,
      items: failedMessage
    }));
  }

  cancelBulkAdd();
};

// ================= SALE FUNCTIONS =================

const saveSale = async (saleData, items) => {
  const saleUid = uid();

  try {
    const expiredItems = items.filter(item => {
      const product = productsMap.value.get(item.productUid);
      return product && isProductExpired(product);
    });

    if (expiredItems.length > 0) {
      throw new Error(t('sell.expiredItemsInCart'));
    }

    const itemsJson = JSON.stringify(items.map(item => ({
      product_uid: item.productUid,
      name: item.name,
      quantity: item.quantity,
      unit_price: item.price,
      total_price: item.total,
      unit: item.unit_uid || null,
      tax: item.tax || 0,
      vat: item.vat || 0,
      discount: item.discount || 0,
      discount_type: item.discountType || 'percentage'
    })));

    const dbSaleData = {
      uid: saleUid,
      user_uid: userUid.value,
      business_uid: businessUid.value,
      customer_uid: saleData.customer_uid || null,
      total_price: saleData.total,
      sale_status: saleData.status || 'complete',
      credit_due_date: saleData.creditDueDate || null,
      payment_by: saleData.paymentBy || null,
      date: getDateTime(),
      items: itemsJson,
      tax: saleData.tax || 0,
      vat: saleData.vat || 0,
      discount: saleData.discount || 0,
      discount_type: saleData.discountType || 'percentage'
    };

    await qb.table('sales').insert(dbSaleData);

    for (const item of items) {
      const product = productsMap.value.get(item.productUid);
      if (!product?.has_unlimited) {
        await qb
            .table('products')
            .where('uid', item.productUid)
            .where('user_uid', userUid.value)
            .where('business_uid', businessUid.value)
            .decrement('current_stock', item.quantity);

        if (product) {
          product.current_stock = Math.max(0, product.current_stock - item.quantity);
        }
      }
    }

    await dataSync({
      tableName: 'sales',
      data: dbSaleData
    });

    return saleUid;
  } catch (error) {
    console.error('Error saving sale:', error);
    throw error;
  }
};

// ================= DRAFT FUNCTIONS =================

const deleteDraft = async (draft) => {
  try {
    let items = [];
    if (draft.items) {
      try {
        items = typeof draft.items === 'string' ? JSON.parse(draft.items) : draft.items;
      } catch (e) {
        console.error('Error parsing draft items:', e);
      }
    }

    for (const item of items) {
      const product = productsMap.value.get(item.product_uid);
      if (!product?.has_unlimited) {
        await qb
            .table('products')
            .where('uid', item.product_uid)
            .where('user_uid', userUid.value)
            .where('business_uid', businessUid.value)
            .increment('current_stock', item.quantity);

        if (product) {
          product.current_stock += item.quantity;
        }
      }
    }

    await qb.table('sales').where('uid', draft.uid).delete();

    await toastAlert('success', t('sell.draftDeleted'));
    await loadDrafts();
  } catch (error) {
    console.error('Error deleting draft:', error);
    await toastAlert('error', t('common.deleteError'));
  }
};

const saveAsDraft = async () => {
  try {
    const expiredItems = cartItems.value.filter(item => isProductExpired(item));
    if (expiredItems.length > 0) {
      await toastAlert('error', t('sell.expiredItemsInCart'));
      return;
    }

    let customer = null;
    // Only save customer if toggle is ON (for non-credit) or always for credit
    if (paymentMethod.value === 'credit' || addCustomerInfo.value) {
      if (customerName.value) {
        customer = await createOrUpdateCustomer();
      }
    }

    const saleData = {
      status: 'draft',
      total: cartTotal.value,
      creditDueDate: creditDueDate.value,
      customer_uid: customer?.uid || null,
      paymentBy: null
    };

    const items = cartItems.value.map(item => ({
      productUid: item.uid,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
      unit_uid: item.unit_uid,
      tax: item.tax,
      vat: item.vat,
      discount: item.discount,
      discountType: item.discount_type
    }));

    await saveSale(saleData, items);
    await toastAlert('success', t('sell.draftSaved'));

    cartItems.value = [];
    clearCheckoutForm();
    checkoutModalOpen.value = false;
    await loadDrafts();
    await refreshProducts();
  } catch (error) {
    console.error('Error saving draft:', error);
    await toastAlert('error', t('common.saveError'));
  }
};

const completeSale = async () => {
  try {
    const expiredItems = cartItems.value.filter(item => isProductExpired(item));
    if (expiredItems.length > 0) {
      await toastAlert('error', t('sell.expiredItemsInCart'));
      return;
    }

    // For credit payment, validate customer name and phone
    if (paymentMethod.value === 'credit') {
      if (!customerName.value || !customerName.value.trim()) {
        await toastAlert('error', t('sell.creditCustomerNameRequired'));
        return;
      }
      if (!customerPhone.value || !customerPhone.value.trim()) {
        await toastAlert('error', t('sell.creditCustomerPhoneRequired'));
        return;
      }
    }

    let customer = null;
    // Only save customer if toggle is ON (for non-credit) or always for credit
    if (paymentMethod.value === 'credit' || addCustomerInfo.value) {
      if (customerName.value) {
        customer = await createOrUpdateCustomer();
      }
    }

    // Set status based on payment method
    const saleStatus = paymentMethod.value === 'credit' ? 'credit' : 'complete';

    // Set payment_by field
    let paymentBy = null;
    if (paymentMethod.value !== 'credit') {
      paymentBy = paymentMethod.value; // 'cash', 'card', 'mobile_banking'
    }

    const saleData = {
      status: saleStatus,
      total: cartTotal.value,
      creditDueDate: creditDueDate.value,
      customer_uid: customer?.uid || null,
      paymentBy: paymentBy
    };

    const items = cartItems.value.map(item => ({
      productUid: item.uid,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      total: item.total,
      unit_uid: item.unit_uid,
      tax: item.tax,
      vat: item.vat,
      discount: item.discount,
      discountType: item.discount_type
    }));

    await saveSale(saleData, items);

    if (printInvoice.value) {
      console.log('Printing invoice...');
    }

    await toastAlert('success', t('sell.saleCompleted'));

    cartItems.value = [];
    clearCheckoutForm();
    checkoutModalOpen.value = false;
    await refreshProducts();
  } catch (error) {
    console.error('Error completing sale:', error);
    await toastAlert('error', t('common.saveError'));
  }
};

// ================= FILTER HANDLERS =================

const handleSearch = () => {
  // Search is handled by computed property
};

const onCategoryChange = (categoryUid) => {
  selectedCategory.value = categoryUid;
  applyFilters();
};

const searchCustomers = () => {
  // Filtering is handled by computed property
};

// ================= MODAL FUNCTIONS =================

const openCartModal = () => {
  cartModalOpen.value = true;
};

const closeCartModal = () => {
  cartModalOpen.value = false;
};

const openCheckoutModal = () => {
  cartModalOpen.value = false;
  checkoutModalOpen.value = true;
};

const closeCheckoutModal = () => {
  checkoutModalOpen.value = false;
};

const openCustomerList = () => {
  customerListOpen.value = true;
};

const closeCustomerList = () => {
  customerListOpen.value = false;
};

const openDraftModal = () => {
  draftModalOpen.value = true;
};

const closeDraftModal = () => {
  draftModalOpen.value = false;
};

const clearCheckoutForm = () => {
  customerName.value = '';
  customerPhone.value = '';
  customerEmail.value = '';
  customerNid.value = '';
  creditDueDate.value = '';
  cashAmount.value = '';
  selectedCustomer.value = null;
  addCustomerInfo.value = false;
};

const selectCustomer = (customer) => {
  selectedCustomer.value = customer;
  customerName.value = customer.name;
  customerPhone.value = customer.phone || '';
  customerEmail.value = customer.email || '';
  customerNid.value = customer.nid || '';
  closeCustomerList();
};

const clearSelectedCustomer = () => {
  selectedCustomer.value = null;
  customerName.value = '';
  customerPhone.value = '';
  customerEmail.value = '';
  customerNid.value = '';
};

const confirmDeleteDraft = async (draft) => {
  const confirmed = await showConfirm(t('common.confirm'), t('sell.confirmDeleteDraft'));
  if (confirmed) {
    await deleteDraft(draft);
  }
};

const loadDraft = async (draft) => {
  try {
    let items = [];
    if (draft.items) {
      try {
        items = typeof draft.items === 'string' ? JSON.parse(draft.items) : draft.items;
      } catch (e) {
        console.error('Error parsing draft items:', e);
      }
    }

    cartItems.value = items.map(item => {
      const product = productsMap.value.get(item.product_uid);
      return {
        uid: item.product_uid,
        name: product?.name || item.name || 'Unknown',
        price: item.unit_price,
        quantity: item.quantity,
        unit_uid: item.unit,
        tax: item.tax,
        vat: item.vat,
        discount: item.discount,
        discount_type: item.discount_type,
        maxStock: product?.current_stock || 0,
        has_unlimited: product?.has_unlimited || false,
        expiry_date: product?.expiry_date,
        total: item.total_price
      };
    });

    closeDraftModal();
    openCartModal();
    await toastAlert('success', t('sell.draftLoaded'));
  } catch (error) {
    console.error('Error loading draft:', error);
    await toastAlert('error', t('common.loadError'));
  }
};

// ================= UTILITY FUNCTIONS =================

const getCategoryIcon = (iconName) => {
  return iconMap[iconName] || homeOutline;
};

const calculatePriceWithTax = (product) => {
  let price = product.sale_price || 0;

  if (product.discount > 0) {
    if (product.discount_type === 'percentage') {
      price = price * (1 - product.discount / 100);
    } else {
      price = price - product.discount;
    }
  }

  if (product.tax > 0) {
    price = price * (1 + product.tax / 100);
  }
  if (product.vat > 0) {
    price = price * (1 + product.vat / 100);
  }

  return Math.max(0, price);
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(value || 0);
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString('bn-BD');
};

const getProductColor = (uid) => {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#D4A5A5', '#9B59B6', '#3498DB'];
  const index = uid?.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0) || 0;
  return colors[index % colors.length];
};

const getProductInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(word => word[0]).join('').substring(0, 2).toUpperCase();
};

const getRandomColor = (uid) => {
  return getProductColor(uid);
};

const getCustomerInitials = (name) => {
  return getProductInitials(name);
};

// Watch for search and category changes
watch([searchQuery, selectedCategory], () => {
  applyFilters();
});
</script>

<style scoped>
/* All your existing styles remain exactly the same */

.draft-button {
  position: relative;
  margin: 0;
  padding: 8px;
}

.draft-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.draft-badge {
  position: absolute;
  top: 0;
  right: 0;
  transform: translate(25%, -25%);
  font-size: 10px;
  padding: 2px 4px;
  min-width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  background: var(--ion-color-danger);
  color: white;
  font-weight: bold;
  border: 1.5px solid var(--ion-background-color);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  animation: badgePop 0.3s ease;
}

@keyframes badgePop {
  0% {
    transform: translate(25%, -25%) scale(0);
  }
  50% {
    transform: translate(25%, -25%) scale(1.2);
  }
  100% {
    transform: translate(25%, -25%) scale(1);
  }
}

.main-content {
  --background: var(--ion-background-color);
  padding-bottom: 80px;
}

.loading-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  color: white;
  gap: 16px;
}

.loading-overlay ion-spinner {
  width: 48px;
  height: 48px;
  color: white;
}

.search-section {
  padding: 16px;
  background: var(--ion-card-background);
  border-bottom: 1px solid var(--ion-border-color);
  position: sticky;
  top: 0;
  z-index: 100;
}

.search-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
}

.modern-searchbar {
  flex: 1;
  color: var(--ion-text-color);
  --border-radius: 12px;
  --box-shadow: none;
  padding: 0;
}

.refresh-btn {
  --padding-start: 8px;
  --padding-end: 8px;
  height: 40px;
}

.categories-container {
  width: 100%;
  overflow: hidden;
  margin-top: 8px;
}

.categories-scroll-wrapper {
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  -ms-overflow-style: none;
  width: 100%;
}

.categories-scroll-wrapper::-webkit-scrollbar {
  display: none;
}

.categories-scroll-content {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 8px;
  padding: 4px 0 12px 0;
  min-width: min-content;
}

.categories-scroll-content ion-chip {
  --background: var(--ion-background-color);
  --color: var(--ion-text-color);
  white-space: nowrap;
  margin: 0;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.categories-scroll-content ion-chip.active-category {
  --background: var(--ion-color-primary);
  --color: white;
  transform: scale(1.05);
}

.bulk-chip {
  --border-color: var(--ion-color-success);
  --color: var(--ion-color-success);
}

.bulk-bar {
  position: sticky;
  top: 0;
  z-index: 99;
  background: var(--ion-color-primary);
  color: white;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.bulk-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.bulk-checkbox {
  --background: white;
  --background-checked: white;
  --border-color: rgba(255, 255, 255, 0.5);
  --checkmark-color: var(--ion-color-primary);
}

.bulk-actions ion-button {
  --color: white;
}

.products-section {
  padding: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  text-align: center;
  padding: 32px;
}

.empty-icon {
  font-size: 64px;
  color: var(--ion-color-medium);
  margin-bottom: 16px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.product-card {
  background: var(--ion-card-background);
  border: 2px solid transparent;
  border-radius: 16px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  transition: all 0.2s ease;
}

.product-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.product-card.out-of-stock {
  opacity: 0.6;
}

.product-card.selected-product {
  border-color: var(--ion-color-primary);
  animation: pulse 0.3s ease;
  box-shadow: 0 0 0 2px rgba(var(--ion-color-primary-rgb), 0.3);
}

.product-card.highlighted {
  border-color: var(--ion-color-primary);
  border-width: 2px;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  transform: scale(1.02);
  transition: all 0.3s ease;
}

.product-card.bulk-mode {
  cursor: pointer;
}

.product-card.in-cart {
  border-color: var(--ion-color-success);
  border-width: 1px;
  background: rgba(var(--ion-color-success-rgb), 0.05);
}

@keyframes pulse {
  0% { transform: scale(1); }
  30% { transform: scale(1.05); }
  100% { transform: scale(1); }
}

.cart-quantity-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 11;
  background: var(--ion-color-success);
  color: white;
  min-width: 28px;
  height: 28px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: bold;
  border: 2px solid white;
  box-shadow: 0 2px 8px rgba(var(--ion-color-success-rgb), 0.5);
  animation: popIn 0.3s ease;
  padding: 0 6px;
}

.product-selector {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 10;
}

.selection-count-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 11;
  background: var(--ion-color-primary);
  color: white;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  border: 2px solid white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  animation: popIn 0.3s ease;
}

@keyframes popIn {
  0% { transform: scale(0); }
  80% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

.product-image {
  position: relative;
  aspect-ratio: 1;
  background: var(--ion-background-color);
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 600;
  color: white;
}

.stock-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
  color: white;
}

.stock-badge.out {
  background: var(--ion-color-medium);
}

.stock-badge.low {
  background: var(--ion-color-warning);
}

.discount-badge {
  position: absolute;
  top: 8px;
  right: 8px;
  background: var(--ion-color-danger);
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 10px;
  font-weight: 600;
}

.product-info {
  padding: 12px;
}

.product-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0 0 4px;
  line-height: 1.3;
  height: 36px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.product-code {
  font-size: 11px;
  color: var(--ion-color-medium);
  margin: 0 0 8px;
}

.product-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 4px;
}

.current {
  font-size: 16px;
  font-weight: 700;
  color: var(--ion-color-success);
}

.original {
  font-size: 12px;
  color: var(--ion-color-medium);
  text-decoration: line-through;
}

.product-stock {
  font-size: 12px;
  color: var(--ion-color-medium);
}

.product-stock .low-stock {
  color: var(--ion-color-warning);
  font-weight: 600;
}

.quick-add-icon {
  position: absolute;
  bottom: 12px;
  right: 12px;
  width: 32px;
  height: 32px;
  border-radius: 16px;
  background: var(--ion-color-success);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.product-card:hover .quick-add-icon {
  opacity: 1;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 20px;
  padding: 10px;
}

.main-fab {
  --background: var(--ion-color-primary);
  --box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.4);
}

.scan-fab {
  position: relative;
  --background: var(--ion-color-secondary);
}

.single-scan {
  --background: var(--ion-color-tertiary);
}

.multi-scan {
  --background: var(--ion-color-success);
}

.multi-scan.scanning-active {
  --background: var(--ion-color-danger);
  animation: pulse 1s infinite;
}

.fab-tooltip {
  position: absolute;
  right: 60px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  transition: opacity 0.2s ease;
  pointer-events: none;
}

.scan-fab:hover .fab-tooltip {
  opacity: 1;
}

.scanning-indicator {
  position: fixed;
  top: 16px;
  left: 50%;
  transform: translateX(-50%);
  background: var(--ion-color-danger);
  color: white;
  padding: 8px 16px;
  border-radius: 24px;
  display: flex;
  align-items: center;
  gap: 8px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  animation: slideDown 0.3s ease;
}

.scanning-icon {
  font-size: 20px;
  animation: spin 1s linear infinite;
}

.stop-scan-btn {
  --color: white;
  margin-left: 8px;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes slideDown {
  from {
    transform: translate(-50%, -100%);
    opacity: 0;
  }
  to {
    transform: translate(-50%, 0);
    opacity: 1;
  }
}

.scanned-preview {
  position: fixed;
  bottom: 100px;
  left: 16px;
  right: 16px;
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 12px;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.1);
  z-index: 99;
  animation: slideUp 0.3s ease;
}

.scanned-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.scanned-header h4 {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.scanned-items-list {
  max-height: 150px;
  overflow-y: auto;
  margin-bottom: 8px;
}

.scanned-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
  border-bottom: 1px solid var(--ion-border-color);
}

.scanned-qty {
  margin-left: auto;
  font-weight: 600;
  color: var(--ion-color-success);
}

.add-scanned-btn {
  --border-radius: 8px;
  --background: var(--ion-color-success);
  font-size: 13px;
}

.cart-button {
  --background: var(--ion-color-success);
  --box-shadow: 0 4px 12px rgba(var(--ion-color-success-rgb), 0.4);
  position: relative;
  margin: 10px;
}

.cart-fab-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  background: var(--ion-color-danger);
  color: white;
  font-size: 12px;
  min-width: 20px;
  height: 20px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--ion-card-background);
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.cart-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: var(--ion-card-background);
  border: 1px solid var(--ion-border-color);
  border-radius: 12px;
  align-items: center;
}

.item-details {
  flex: 1;
}

.item-details h4 {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.item-details p {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--ion-color-medium);
}

.price-breakdown {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.price-breakdown .badge {
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 600;
  color: white;
}

.tax-badge {
  background: var(--ion-color-tertiary);
}

.vat-badge {
  background: var(--ion-color-secondary);
}

.discount-badge {
  background: var(--ion-color-danger);
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--ion-background-color);
  border-radius: 20px;
  padding: 0 10px 0 12px;
  width: fit-content;
  flex-wrap: wrap;
}

.quantity-input-wrapper {
  width: 60px;
}

.quantity-input {
  --background: none;
  font-size: 14px;
  text-align: center;
  width: 30px;
  border: none;
}

.item-total {
  margin-left: 8px;
  font-weight: 700;
  color: var(--ion-color-success);
  font-size: 14px;
  min-width: 70px;
  text-align: right;
}

.remove-btn {
  --padding-start: 4px;
  --padding-end: 4px;
}

.cart-summary {
  background: var(--ion-background-color);
  border-radius: 12px;
  padding: 16px;
  margin-top: 20px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: var(--ion-text-color);
}

.summary-row.total {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ion-border-color);
  font-size: 18px;
  font-weight: 700;
}

.empty-cart {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  text-align: center;
  color: var(--ion-color-medium);
}

.empty-cart ion-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.checkout-section {
  margin-bottom: 24px;
}

.checkout-section h4 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.order-items {
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  max-height: 200px;
  overflow-y: auto;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 0;
  border-bottom: 1px solid var(--ion-border-color);
  font-size: 14px;
}

.order-item:last-child {
  border-bottom: none;
}

.order-item-info {
  flex: 1;
}

.item-name {
  font-weight: 500;
  display: block;
  margin-bottom: 2px;
}

.item-breakdown {
  display: flex;
  gap: 8px;
  font-size: 10px;
  color: var(--ion-color-medium);
  flex-wrap: wrap;
}

.item-breakdown span {
  background: var(--ion-background-color);
  padding: 2px 4px;
  border-radius: 4px;
}

.order-totals {
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 12px;
}

.total-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  color: var(--ion-text-color);
}

.total-row.grand-total {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--ion-border-color);
  font-size: 18px;
  font-weight: 700;
}

.payment-segment {
  margin-bottom: 16px;
  background: var(--ion-card-background);
  border-radius: 8px;
}

.payment-details {
  margin-top: 12px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h4 {
  margin: 0;
}

.customer-actions {
  display: flex;
  gap: 8px;
}

.customer-list-btn {
  --color: var(--ion-color-primary);
  margin: 0;
}

.selected-customer {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--ion-color-primary);
}

.customer-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 600;
  font-size: 18px;
  flex-shrink: 0;
}

.customer-info {
  flex: 1;
}

.customer-name {
  font-weight: 600;
  font-size: 16px;
  margin-bottom: 4px;
}

.customer-phone {
  font-size: 14px;
  color: var(--ion-color-medium);
  margin-bottom: 2px;
}

.customer-email {
  font-size: 12px;
  color: var(--ion-color-medium);
}

.change-amount {
  margin-top: 8px;
  text-align: right;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-color-success);
}

.print-toggle-section {
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 16px;
  margin: 16px 0;
  border: 1px solid var(--ion-border-color);
}

.toggle-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toggle-container ion-label {
  font-size: 16px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.toggle-hint {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0 0;
  font-size: 13px;
  color: var(--ion-color-success);
  background: rgba(var(--ion-color-success-rgb), 0.1);
  padding: 8px 12px;
  border-radius: 8px;
}

.toggle-hint ion-icon {
  font-size: 18px;
}

.action-buttons-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.draft-btn {
  --border-color: var(--ion-color-warning);
  --color: var(--ion-color-warning);
  --border-radius: 12px;
  height: 48px;
  font-weight: 600;
  --border-width: 2px;
}

.draft-btn:hover {
  --background: rgba(var(--ion-color-warning-rgb), 0.1);
}

.complete-btn {
  --background: var(--ion-color-success);
  --border-radius: 12px;
  height: 48px;
  font-weight: 600;
  margin-top: 0;
}

.complete-btn[disabled] {
  opacity: 0.5;
}

.customer-search {
  --border-radius: 8px;
  margin: 8px;
}

.loading-spinner {
  display: flex;
  justify-content: center;
  padding: 40px;
}

.empty-customers {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  text-align: center;
  color: var(--ion-color-medium);
  gap: 16px;
}

.empty-customers ion-icon {
  font-size: 64px;
  color: var(--ion-color-medium);
}

.customers-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.customer-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px;
  background: var(--ion-card-background);
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid var(--ion-border-color);
}

.customer-item:hover {
  transform: translateX(4px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border-color: var(--ion-color-primary);
}

.customer-details {
  flex: 1;
}

.select-icon {
  color: var(--ion-color-medium);
  font-size: 20px;
}

.empty-drafts {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  text-align: center;
  color: var(--ion-color-medium);
}

.empty-drafts ion-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.drafts-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.draft-item {
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s ease;
  border: 1px solid var(--ion-border-color);
}

.draft-content {
  flex: 1;
  cursor: pointer;
  padding-right: 12px;
}

.draft-content:hover {
  transform: translateX(4px);
}

.delete-draft-btn {
  --padding-start: 8px;
  --padding-end: 8px;
  margin: 0;
}

.draft-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.draft-id {
  font-weight: 600;
  color: var(--ion-color-primary);
  font-size: 14px;
}

.draft-date {
  font-size: 12px;
  color: var(--ion-color-medium);
}

.draft-details {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.draft-total {
  font-weight: 700;
  color: var(--ion-color-success);
  font-size: 16px;
}

.checkout-btn {
  --border-radius: 12px;
  height: 48px;
  font-weight: 600;
  margin-top: 16px;
}

/* New styles for customer toggle */
.customer-toggle-section {
  margin: 16px 0;
  padding: 12px 16px;
  background: var(--ion-card-background);
  border-radius: 12px;
  border: 1px solid var(--ion-border-color);
}

.customer-toggle-section .toggle-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.customer-toggle-section .toggle-label {
  display: flex;
  align-items: center;
  gap: 12px;
}

.toggle-icon {
  font-size: 20px;
  color: var(--ion-color-primary);
}

.required-badge {
  background: var(--ion-color-danger);
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
  vertical-align: middle;
}

.required-field-note {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(var(--ion-color-warning-rgb), 0.1);
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 13px;
  color: var(--ion-color-warning);
}

@media (min-width: 768px) {
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (min-width: 1024px) {
  .products-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (max-width: 480px) {
  .products-grid {
    gap: 12px;
  }

  .product-name {
    font-size: 13px;
    height: 32px;
  }

  .current {
    font-size: 15px;
  }

  .quantity-control {
    flex-wrap: wrap;
  }

  .item-total {
    min-width: auto;
    margin-left: 4px;
  }

  .customer-actions {
    flex-direction: column;
  }
}



.product-card.expired {
  opacity: 0.5;
  filter: grayscale(0.5);
}

.stock-badge.expired {
  background: var(--ion-color-danger);
}

.product-expiry {
  font-size: 11px;
  margin: 4px 0;
  display: flex;
  align-items: center;
  gap: 4px;
  color: var(--ion-color-medium);
}

.product-expiry ion-icon {
  font-size: 12px;
}

.product-expiry.expired {
  color: var(--ion-color-danger);
  font-weight: 600;
}

.product-expiry.expiring-soon {
  color: var(--ion-color-warning);
  font-weight: 600;
}

.expiry-warning {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: 4px;
  margin: 4px 0;
  font-size: 12px;
  background: rgba(var(--ion-color-danger-rgb), 0.1);
  color: var(--ion-color-danger);
}

.expiry-warning.expiring-soon {
  background: rgba(var(--ion-color-warning-rgb), 0.1);
  color: var(--ion-color-warning);
}

.expiry-warning ion-icon {
  font-size: 16px;
}

.item-expiry {
  font-size: 11px;
  color: var(--ion-color-medium);
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 2px;
}

.item-expiry.expired {
  color: var(--ion-color-danger);
}

.item-expiry ion-icon {
  font-size: 12px;
}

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

.end-of-products {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  color: var(--ion-color-medium);
  font-size: 14px;
}

.end-of-products ion-icon {
  font-size: 18px;
  color: var(--ion-color-success);
}
</style>