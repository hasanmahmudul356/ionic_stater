<template>
  <ion-page>
    <custom-header :title="t('customers.title')" :back-button="true" />

    <ion-content class="oneui-content" :fullscreen="true" scroll-events="true">
      <div class="oneui-container">
        <!-- Search Bar -->
        <div class="search-section">
          <div class="search-wrapper">
            <ion-icon :icon="searchOutline" class="search-icon"></ion-icon>
            <ion-input
                :placeholder="t('customers.searchPlaceholder')"
                v-model="searchQuery"
                @ionInput="handleSearch"
                class="search-input"
            ></ion-input>
            <ion-button v-if="searchQuery" fill="clear" class="clear-search" @click="clearSearch">
              <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
            </ion-button>
          </div>
        </div>

        <div v-if="isLoading" class="loading-state">
          <ion-spinner name="crescent" color="primary"></ion-spinner>
          <p>{{ t('common.loading') }}</p>
        </div>

        <div v-else-if="filteredCustomers.length === 0" class="empty-state">
          <div class="empty-icon-wrapper">
            <ion-icon :icon="peopleOutline"></ion-icon>
          </div>
          <h3>{{ searchQuery ? t('customers.noResults') : t('customers.noCustomers') }}</h3>
          <p>{{ searchQuery ? t('customers.noResultsDesc') : t('customers.noCustomersDesc') }}</p>
          <ion-button fill="solid" class="primary-btn" @click="openAddModal">
            {{ searchQuery ? t('common.back') : t('customers.addFirstCustomer') }}
          </ion-button>
        </div>

        <div v-else class="list-container">
          <div class="customer-grid">
            <div
                v-for="customer in displayedCustomers"
                :key="customer.uid"
                class="customer-card"
            >
              <div class="card-body">
                <div class="avatar-section">
                  <div class="avatar" :style="{ background: getAvatarColor(customer.name) }">
                    <span v-if="!customer.image">{{ getInitials(customer.name) }}</span>
                    <img v-else :src="LFA(customer.image)" :alt="customer.name" />
                  </div>
                </div>

                <div class="content-section">
                  <div class="header-row">
                    <div class="title-wrapper">
                      <h4>{{ customer.name }}</h4>
                      <span v-if="!customer.is_sync" class="sync-tag">
                        <ion-icon :icon="syncOutline"></ion-icon>
                        {{ t('common.pending') }}
                      </span>
                    </div>

                    <div class="action-buttons">
                      <ion-button fill="clear" class="edit-btn" @click="handleEdit(customer)">
                        <ion-icon slot="icon-only" :icon="createOutline"></ion-icon>
                      </ion-button>

                      <ion-button
                          fill="clear"
                          class="delete-btn"
                          @click="handleDelete(customer)"
                      >
                        <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                      </ion-button>
                    </div>
                  </div>

                  <div class="contact-info">
                    <div v-if="customer.email" class="info-row">
                      <ion-icon :icon="mailOutline"></ion-icon>
                      <span>{{ customer.email }}</span>
                    </div>
                    <div v-if="customer.phone" class="info-row">
                      <ion-icon :icon="callOutline"></ion-icon>
                      <span>{{ customer.phone }}</span>
                    </div>
                    <div v-if="customer.nid" class="info-row">
                      <ion-icon :icon="cardOutline"></ion-icon>
                      <span>{{ customer.nid }}</span>
                    </div>
                  </div>

                  <div class="meta-info">
                    <span class="stats-chip">
                      <ion-icon :icon="receiptOutline"></ion-icon>
                      {{ customer.total_sales || 0 }} {{ t('customers.sales') }}
                    </span>
                    <span class="stats-chip" v-if="customer.total_purchases">
                      <ion-icon :icon="cashOutline"></ion-icon>
                      ৳{{ formatNumber(customer.total_purchases) }}
                    </span>
                    <span class="stats-chip credit" v-if="customer.credit_balance">
                      <ion-icon :icon="walletOutline"></ion-icon>
                      ৳{{ formatNumber(customer.credit_balance) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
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
        </div>
      </div>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button class="custom-fab" @click="openAddModal">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <my-footer/>
    </ion-content>


    <!-- Add/Edit Customer Modal -->
    <ion-modal :is-open="isModalOpen" @did-dismiss="closeModal" class="oneui-sheet" :breakpoints="[0, 0.8, 0.9]" :initial-breakpoint="0.9">
      <div class="sheet-content">
        <div class="sheet-header">
          <h3>{{ isEditing ? t('customers.editCustomer') : t('customers.addCustomer') }}</h3>
          <ion-button fill="clear" color="medium" @click="closeModal">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>
        <div class="sheet-body">
          <div class="avatar-upload" @click="openImagePicker">
            <div class="avatar-preview" >
              <span v-if=" !store.formData.image">{{ getInitials(store.formData.name || '?') }}</span>
              <img v-else-if="store.formData.image" :src="LFA(store.formData.image) || store.formData.image" alt="preview" />
              <div class="upload-overlay" @click="triggerFileInput">
                <ion-icon :icon="cameraOutline"></ion-icon>
              </div>
            </div>

            <my-image-picker ref="imagePickerRef" :path="store.formData.image" @image-selected="onImageSelected" @image-removed="onImageRemoved" style="display: none;" :save-locally="false"/>

          </div>

          <div class="input-group">
            <my-input
                ref="formRefs"
                :label="t('customers.name')"
                v-model="store.formData.name"
                :placeholder="t('customers.namePlaceholder')"
                validate="required|max:100"
                :error="store.errors.name"
            />
          </div>

          <div class="input-group">
            <my-input
                :label="t('customers.email')"
                v-model="store.formData.email"
                :placeholder="t('customers.emailPlaceholder')"
                type="email"
                validate="email|max:100"
                :error="store.errors.email"
            />
          </div>

          <div class="input-group">
            <my-input
                :label="t('customers.phone')"
                v-model="store.formData.phone"
                :placeholder="t('customers.phonePlaceholder')"
                type="tel"
                validate="max:20"
                :error="store.errors.phone"
            />
          </div>

          <div class="input-group">
            <my-input
                :label="t('customers.nid')"
                v-model="store.formData.nid"
                :placeholder="t('customers.nidPlaceholder')"
                validate="max:50"
                :error="store.errors.nid"
            />
          </div>
        </div>
        <div class="sheet-footer">
          <ion-button expand="block" class="primary-btn" @click="saveCustomer" :disabled="isSaving">
            <ion-spinner v-if="isSaving" name="crescent"></ion-spinner>
            <span v-else>{{ isEditing ? t('common.update') : t('common.save') }}</span>
          </ion-button>
        </div>
      </div>
    </ion-modal>

    <!-- Delete Confirmation Modal -->
    <ion-modal :is-open="isDeleteModalOpen" @did-dismiss="closeDeleteModal" class="delete-sheet" :breakpoints="[0, 0.6]" :initial-breakpoint="0.6">
      <div class="sheet-content delete-container">
        <div class="delete-icon-wrapper">
          <div class="icon-circle">
            <ion-icon :icon="trashOutline"></ion-icon>
          </div>
        </div>

        <div class="delete-text">
          <h4>{{ t('customers.deleteCustomer') }}</h4>
          <p>{{ t('customers.deleteConfirmation', { name: selectedCustomer?.name }) }}</p>
          <p class="warning-text" v-if="selectedCustomer?.total_sales > 0">
            <ion-icon :icon="alertCircleOutline"></ion-icon>
            {{ t('customers.hasSalesWarning') }}
          </p>
        </div>

        <div class="delete-actions">
          <ion-button fill="clear" class="cancel-btn" @click="closeDeleteModal">
            {{ t('common.cancel') }}
          </ion-button>
          <ion-button color="danger" class="confirm-btn" @click="deleteCustomer" :disabled="isDeleting">
            <ion-spinner v-if="isDeleting" name="crescent"></ion-spinner>
            <span v-else>{{ t('common.delete') }}</span>
          </ion-button>
        </div>
        <my-footer/>
      </div>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonContent, IonIcon, IonButton, IonModal, IonSpinner,
  IonFab, IonFabButton, IonInput, IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';
import {
  peopleOutline, addOutline, createOutline, trashOutline, closeOutline,
  searchOutline, mailOutline, callOutline, cardOutline, cameraOutline,
  receiptOutline, cashOutline, walletOutline, syncOutline, alertCircleOutline
} from 'ionicons/icons';
import {CustomHeader, MyImagePicker, MyInput} from "@/components/index.js";
import { useAlert, useFunction, appStore } from "@/lib/index.js";
import qb from "@/services/index.js";
import MyFooter from "@/components/MyFooter.vue";

const { t } = useI18n();
const { toastAlert } = useAlert();
const { uid, getUserUid, getBusinessUid, dataSync ,LFA} = useFunction();

const customers = ref([]);
const isLoading = ref(true);
const isLoadingMore = ref(false);
const isSaving = ref(false);
const isDeleting = ref(false);
const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isEditing = ref(false);
const selectedCustomer = ref(null);
const searchQuery = ref('');
const formRefs = ref(null);

// Infinite Scroll Pagination
const currentDisplayCount = ref(15); // Start with 15 customers
const itemsPerLoad = ref(15); // Load 15 more each time
const hasMoreCustomers = ref(true);

const store = appStore();

const imagePickerRef = ref(null);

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

// ========== IMAGE FUNCTIONS ==========
const onImageSelected = async (relativePath) => {
  try {
    store.formData.image = relativePath;
    await toastAlert('success', t('messages.photo_updated'));
  } catch(e) {
    console.error('Error setting image:', e);
  }
};

const onImageRemoved = async (success) => {
  if (!success) {
    await toastAlert('error', t('messages.remove_failed'));
    return;
  }
  store.formData.image= null;
  await toastAlert('success', t('messages.photo_removed'));
};

const openImagePicker = () => {
  imagePickerRef.value?.selectImage();
};

const triggerFileInput = () => {
  imagePickerRef.value?.selectImage();
};

// Generate avatar color based on name
const getAvatarColor = (name) => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEEAD',
    '#D4A5A5', '#9B59B6', '#3498DB', '#E67E22', '#2ECC71'
  ];
  const index = name?.length % colors.length || 0;
  return colors[index];
};

// Get initials from name
const getInitials = (name) => {
  if (!name) return '?';
  return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
};

// Format number
const formatNumber = (num) => {
  return new Intl.NumberFormat('bn-BD', {
    maximumFractionDigits: 0
  }).format(num || 0);
};

// Filter customers based on search query
const filteredCustomers = computed(() => {
  if (!searchQuery.value) return customers.value;

  const query = searchQuery.value.toLowerCase();
  return customers.value.filter(customer =>
      customer.name.toLowerCase().includes(query) ||
      customer.email?.toLowerCase().includes(query) ||
      customer.phone?.includes(query) ||
      customer.nid?.includes(query)
  );
});

// Displayed customers for infinite scroll
const displayedCustomers = computed(() => {
  return filteredCustomers.value.slice(0, currentDisplayCount.value);
});

// Handle search
const handleSearch = () => {
  resetInfiniteScroll();
};

const clearSearch = () => {
  searchQuery.value = '';
  resetInfiniteScroll();
};

// Load customers
const loadCustomers = async () => {
  isLoading.value = true;
  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    const data = await qb.table('customers')
        .where('user_uid', u_uid)
        .where('business_uid', b_uid)
        .orderBy('name', 'asc')
        .get();

    // Get sales statistics for each customer
    for (const customer of data) {
      const sales = await qb.table('sales')
          .where('customer_uid', customer.uid)
          .where('user_uid', u_uid)
          .where('business_uid', b_uid)
          .get();

      customer.total_sales = sales.length;

      // Calculate total purchases and credit balance
      customer.total_purchases = sales.reduce((sum, sale) => {
        return sum + (sale.total_price || 0);
      }, 0);

      customer.credit_balance = sales
          .filter(sale => sale.sale_status === 'credit')
          .reduce((sum, sale) => sum + (sale.total_price || 0), 0);
    }

    customers.value = data;
    resetInfiniteScroll();
  } catch (e) {
    console.error('Error loading customers:', e);
    toastAlert('error', t('common.error'));
  } finally {
    isLoading.value = false;
  }
};

// Handle edit
const handleEdit = (customer) => {
  isEditing.value = true;
  selectedCustomer.value = customer;
  Object.assign(store.formData, {
    name: customer.name,
    email: customer.email || '',
    phone: customer.phone || '',
    nid: customer.nid || '',
    image: customer.image || ''
  });
  store.errors = {};
  isModalOpen.value = true;
};

// Handle delete
const handleDelete = (customer) => {
  selectedCustomer.value = customer;
  isDeleteModalOpen.value = true;
};

// Open add modal
const openAddModal = () => {
  if (searchQuery.value && filteredCustomers.value.length === 0) {
    clearSearch();
    return;
  }
  isEditing.value = false;
  Object.assign(store.formData, {
    name: '',
    email: '',
    phone: '',
    nid: '',
    image: ''
  });
  store.errors = {};
  isModalOpen.value = true;
};

// Close modals
const closeModal = () => {
  isModalOpen.value = false;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  selectedCustomer.value = null;
};

// Save customer
const saveCustomer = async () => {
  let isValid = true;

  if (formRefs.value && typeof formRefs.value.validate === 'function') {
    isValid = formRefs.value.validate();
  }

  if (!isValid) return;

  isSaving.value = true;

  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    const payload = {
      user_uid: u_uid,
      business_uid: b_uid,
      name: store.formData.name,
      email: store.formData.email || null,
      phone: store.formData.phone || null,
      nid: store.formData.nid || null,
      image: store.formData.image || null,
      is_sync: 0
    };

    if (isEditing.value) {
      payload.uid = selectedCustomer.value.uid;

      await qb.table('customers')
          .where('uid', selectedCustomer.value.uid)
          .update(payload);
    } else {
      payload.uid = uid();

      await qb.table('customers')
          .insert(payload);
    }

    // Sync data
    dataSync({
      tableName: 'customers',
      data: payload
    });

    toastAlert('success', t('common.success'));
    closeModal();
    await loadCustomers();

    // Reset form
    store.formData = {};
    store.errors = {};

  } catch (e) {
    console.error('Error saving customer:', e);
    toastAlert('error', t('common.error'));
  } finally {
    isSaving.value = false;
  }
};

// Delete customer
const deleteCustomer = async () => {
  if (!selectedCustomer.value) return;

  isDeleting.value = true;
  try {
    await qb.table('customers')
        .where('uid', selectedCustomer.value.uid)
        .delete();

    // Sync delete operation
    dataSync({
      tableName: 'customers',
      data: { uid: selectedCustomer.value.uid, _deleted: true }
    });

    toastAlert('success', t('common.deleted'));
    closeDeleteModal();
    await loadCustomers();
  } catch (e) {
    console.error('Error deleting customer:', e);
    toastAlert('error', t('common.error'));
  } finally {
    isDeleting.value = false;
  }
};

// Watch for search changes
watch(searchQuery, () => {
  resetInfiniteScroll();
});

onMounted(loadCustomers);
</script>

<style scoped>
.oneui-content {
  --background: var(--ion-background-color);
}

.oneui-container {
  padding: var(--space-lg);
  max-width: 800px;
  margin: 0 auto;
}

/* Search Section */
.search-section {
  margin-bottom: var(--space-lg);
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--input-background);
  border-radius: 10px;
  border: 1px solid var(--card-border);
  padding: 0 12px;
}

.search-icon {
  color: var(--medium-color);
  font-size: 20px;
  margin-right: 8px;
}

.search-input {
  --padding-start: 0;
  --padding-end: 8px;
  --background: transparent;
  flex: 1;
}

.clear-search {
  --color: var(--medium-color);
  margin: 0;
  --padding-start: 4px;
  --padding-end: 4px;
}

/* Customer Grid */
.customer-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.customer-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: var(--space-md);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease;
}

.customer-card:active {
  transform: scale(0.98);
}

.card-body {
  display: flex;
  gap: var(--space-md);
  align-items: flex-start;
}

/* Avatar Section */
.avatar-section {
  flex-shrink: 0;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: var(--font-weight-bold);
  font-size: 20px;
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Content Section */
.content-section {
  flex: 1;
  min-width: 0;
}

/* Header Row */
.header-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.title-wrapper {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.header-row h4 {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sync-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  background: var(--warning-light);
  color: var(--ion-color-warning);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

.action-buttons ion-button {
  --padding-start: 8px;
  --padding-end: 8px;
  height: 38px;
  width: 38px;
  margin: 0;
}

.edit-btn {
  --color: var(--ion-color-primary);
}

.delete-btn {
  --color: var(--danger-color);
}

/* Contact Info */
.contact-info {
  margin: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--font-size-sm);
  color: var(--medium-color);
}

.info-row ion-icon {
  font-size: 16px;
  color: var(--ion-color-primary);
}

.info-row span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Meta Info */
.meta-info {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.stats-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  background: var(--button-background);
  color: var(--medium-color);
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 500;
}

.stats-chip.credit {
  background: color-mix(in srgb, var(--ion-color-success) 10%, transparent);
  color: var(--ion-color-success);
}

/* Infinite Scroll Styles */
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

/* Avatar Upload in Modal */
.avatar-upload {
  display: flex;
  justify-content: center;
  margin-bottom: var(--space-lg);
}

.avatar-preview {
  width: 80px;
  height: 80px;
  border-radius: var(--radius-lg);
  background: var(--button-background);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-color-primary);
  font-weight: var(--font-weight-bold);
  font-size: 24px;
  position: relative;
  cursor: pointer;
  overflow: hidden;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-preview:hover .upload-overlay {
  opacity: 1;
}

/* Modal Styles */
.sheet-content {
  padding: var(--space-lg);
  background: var(--modal-background);
  height: 100%;
}

.sheet-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-xl);
}

.sheet-header h3 {
  margin: 0;
  font-weight: var(--font-weight-bold);
  color: var(--modal-title);
}

.input-group {
  margin-bottom: var(--space-lg);
}

.primary-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  font-weight: var(--font-weight-bold);
}

/* Delete Modal */
.delete-container {
  text-align: center;
  padding: 30px 20px;
}

.delete-icon-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.icon-circle {
  width: 70px;
  height: 70px;
  background: color-mix(in srgb, var(--ion-color-danger) 10%, transparent);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-color-danger);
  font-size: 32px;
}

.delete-text h4 {
  font-size: 20px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0 0 10px;
}

.delete-text p {
  font-size: 15px;
  color: var(--medium-color);
  margin: 0;
  line-height: 1.5;
}

.warning-text {
  margin-top: 12px;
  padding: 8px;
  background: color-mix(in srgb, var(--ion-color-danger) 10%, transparent);
  border-radius: var(--radius-md);
  color: var(--ion-color-danger) !important;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.delete-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-top: 30px;
}

.cancel-btn {
  --color: var(--medium-color);
  font-weight: 600;
}

.confirm-btn {
  --border-radius: var(--radius-lg);
  font-weight: 700;
}

/* FAB */
.custom-fab {
  --background: var(--fab-background);
  --box-shadow: 0 4px 16px var(--fab-shadow);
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

/* States */
.loading-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon-wrapper {
  font-size: 64px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

/* Modal */
ion-modal.oneui-sheet,
ion-modal.delete-sheet {
  --border-radius: 20px;
  --overflow: hidden;
}

/* Responsive */
@media (max-width: 480px) {
  .oneui-container {
    padding: var(--space-md);
  }

  .avatar {
    width: 48px;
    height: 48px;
    font-size: 18px;
  }

  .header-row h4 {
    font-size: var(--font-size-md);
  }

  .action-buttons ion-button {
    height: 32px;
    width: 32px;
  }

  ion-fab-button {
    --size: 48px;
  }

  .meta-info {
    flex-wrap: wrap;
  }

  .stats-chip {
    font-size: 10px;
    padding: 3px 8px;
  }
}

@media (min-width: 768px) {
  .oneui-container {
    padding: var(--space-xl);
  }
}
</style>