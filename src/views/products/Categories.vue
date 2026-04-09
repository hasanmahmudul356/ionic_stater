<template>
  <ion-page>
    <custom-header :title="t('stock.settings.manageCategory')" :back-button="true" />

    <ion-content class="oneui-content" :fullscreen="true" scroll-events="true">
      <div class="oneui-container">
        <div v-if="isLoading" class="loading-state">
          <ion-spinner name="crescent" color="primary"></ion-spinner>
          <p>{{ t('common.loading') }}</p>
        </div>

        <div v-else-if="categories.length === 0" class="empty-state">
          <div class="empty-icon-wrapper">
            <ion-icon :icon="albumsOutline"></ion-icon>
          </div>
          <h3>{{ t('stock.categories.noCategories') }}</h3>
          <p>{{ t('stock.categories.noCategoriesDesc') }}</p>
          <ion-button fill="solid" class="primary-btn" @click="openAddModal">
            {{ t('stock.categories.addFirstCategory') }}
          </ion-button>
        </div>

        <div v-else class="list-container">
          <div class="category-grid">
            <div
                v-for="category in displayedCategories"
                :key="category.uid"
                class="category-card"
                :class="{ 'status-inactive': category.status === 0 }"
            >
              <div class="card-body">
                <div class="icon-section">
                  <ion-icon :icon="albumsOutline"></ion-icon>
                </div>

                <div class="content-section">
                  <div class="header-row">
                    <div class="title-wrapper">
                      <h4>{{ category.name }}</h4>
                      <span v-if="category.status === 0" class="status-tag">{{ t('common.inactive') }}</span>
                    </div>

                    <div class="action-buttons">
                      <ion-button fill="clear" class="edit-btn" @click="handleEdit(category)">
                        <ion-icon slot="icon-only" :icon="createOutline"></ion-icon>
                      </ion-button>

                      <ion-button
                          fill="clear"
                          class="delete-btn"
                          @click="handleDelete(category)"
                          :disabled="category.product_count > 0"
                      >
                        <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                      </ion-button>
                    </div>
                  </div>

                  <p v-if="category.description" class="desc-text">{{ category.description }}</p>

                  <div class="meta-info">
                    <span class="product-count-chip">
                      <ion-icon :icon="layersOutline"></ion-icon>
                      {{ category.product_count || 0 }} {{ t('stock.categories.products') }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Infinite Scroll -->
          <ion-infinite-scroll
              v-if="!isLoading && hasMoreCategories"
              @ionInfinite="loadMoreCategories"
              threshold="100px"
          >
            <ion-infinite-scroll-content
                :loading-text="$t('common.loadingMore')"
                :loading-spinner="'crescent'"
            ></ion-infinite-scroll-content>
          </ion-infinite-scroll>

          <!-- End of List Message -->
          <div v-if="!isLoading && !hasMoreCategories && categories.length > 0" class="end-message">
            <p>{{ $t('common.endOfList') }}</p>
          </div>

          <!-- Loading More Indicator -->
          <div v-if="isLoadingMore" class="loading-more">
            <ion-spinner name="crescent"></ion-spinner>
            <p>{{ $t('common.loading') }}</p>
          </div>
        </div>
      </div>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button class="custom-fab" @click="openAddModal">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>

    <ion-modal :is-open="isModalOpen" @did-dismiss="closeModal" class="oneui-sheet" :breakpoints="[0, 0.55, 0.8]" :initial-breakpoint="0.55">
      <div class="sheet-content">
        <div class="sheet-header">
          <h3>{{ isEditing ? t('stock.categories.editCategory') : t('stock.categories.addCategory') }}</h3>
          <ion-button fill="clear" color="medium" @click="closeModal">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>
        <div class="sheet-body">
          <div class="input-group">
            <my-input
                ref="formRefs"
                :label="t('stock.categories.categoryName')"
                v-model="store.formData.name"
                :placeholder="t('stock.categories.categoryNamePlaceholder')"
                validate="required|max:100"
            />

          </div>
          <div class="input-group">
            <my-textarea
                :label="t('stock.categories.description')"
                v-model="store.formData.description"
                :placeholder="t('stock.categories.descriptionPlaceholder')"
                :rows="3"
            />
          </div>
          <div class="input-group" v-if="isEditing">
            <label class="field-label">{{ t('common.status') }}</label>
            <ion-segment v-model="store.formData.status" mode="ios" class="custom-segment">
              <ion-segment-button :value="1"><ion-label>{{ t('common.active') }}</ion-label></ion-segment-button>
              <ion-segment-button :value="0"><ion-label>{{ t('common.inactive') }}</ion-label></ion-segment-button>
            </ion-segment>
          </div>
        </div>
        <div class="sheet-footer">
          <ion-button expand="block" class="primary-btn" @click="saveCategory" :disabled="isSaving">
            <ion-spinner v-if="isSaving" name="crescent"></ion-spinner>
            <span v-else>{{ isEditing ? t('common.update') : t('common.save') }}</span>
          </ion-button>
        </div>
      </div>
    </ion-modal>

    <ion-modal :is-open="isDeleteModalOpen" @did-dismiss="closeDeleteModal" class="delete-sheet" :breakpoints="[0, 0.4]" :initial-breakpoint="0.4">
      <div class="sheet-content delete-container">
        <div class="delete-icon-wrapper">
          <div class="icon-circle">
            <ion-icon :icon="trashOutline"></ion-icon>
          </div>
        </div>

        <div class="delete-text">
          <h4>{{ t('stock.categories.deleteCategory') }}</h4>
          <p>{{ t('stock.categories.deleteConfirmation', { name: selectedCategory?.name }) }}</p>
        </div>

        <div class="delete-actions">
          <ion-button fill="clear" class="cancel-btn" @click="closeDeleteModal">
            {{ t('common.cancel') }}
          </ion-button>
          <ion-button color="danger" class="confirm-btn" @click="deleteCategory" :disabled="isDeleting">
            <ion-spinner v-if="isDeleting" name="crescent"></ion-spinner>
            <span v-else>{{ t('common.delete') }}</span>
          </ion-button>
        </div>
      </div>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonContent, IonIcon, IonButton, IonModal, IonSpinner,
  IonFab, IonFabButton, IonSegment, IonSegmentButton, IonLabel,
  IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';
import { albumsOutline, addOutline, createOutline, trashOutline, closeOutline, alertCircleOutline, layersOutline } from 'ionicons/icons';
import { CustomHeader, MyInput, MyTextarea } from "@/components/index.js";
import { useAlert, useFunction, appStore } from "@/lib/index.js";
import qb from "@/services/index.js";

const { t } = useI18n();
const { toastAlert } = useAlert();
const { uid, getUserUid, getBusinessUid, dataSync } = useFunction();

const categories = ref([]);
const isLoading = ref(true);
const isLoadingMore = ref(false);
const isSaving = ref(false);
const isDeleting = ref(false);
const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isEditing = ref(false);
const selectedCategory = ref(null);

// Infinite Scroll Pagination
const currentDisplayCount = ref(15); // Start with 15 categories
const itemsPerLoad = ref(15); // Load 15 more each time
const hasMoreCategories = ref(true);

const formRefs = ref(null)

const store = appStore();

// ========== COMPUTED PROPERTIES ==========
const displayedCategories = computed(() => {
  return categories.value.slice(0, currentDisplayCount.value);
});

// ========== INFINITE SCROLL FUNCTIONS ==========
const resetInfiniteScroll = () => {
  currentDisplayCount.value = itemsPerLoad.value;
  hasMoreCategories.value = categories.value.length > itemsPerLoad.value;
};

const loadMoreCategories = async (event) => {
  if (isLoadingMore.value) return;

  isLoadingMore.value = true;

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const newCount = currentDisplayCount.value + itemsPerLoad.value;

  if (newCount >= categories.value.length) {
    currentDisplayCount.value = categories.value.length;
    hasMoreCategories.value = false;
  } else {
    currentDisplayCount.value = newCount;
    hasMoreCategories.value = true;
  }

  isLoadingMore.value = false;

  if (event && event.target) {
    event.target.complete();

    // Disable infinite scroll if no more items
    if (!hasMoreCategories.value) {
      event.target.disabled = true;
    }
  }
};

// ========== LOAD CATEGORIES ==========
const loadCategories = async () => {
  isLoading.value = true;
  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();
    const data = await qb.table('product_categories')
        .where('user_uid', u_uid)
        .where('business_uid', b_uid)
        .orderBy('name', 'asc')
        .get();

    for (const cat of data) {
      cat.product_count = await qb.table('products')
          .where('product_category_uid', cat.uid)
          .count();
    }

    categories.value = data;

    // Reset infinite scroll after loading
    resetInfiniteScroll();

  } catch (e) {
    toastAlert('error', t('common.error'));
  } finally {
    isLoading.value = false;
  }
};

// ========== CATEGORY CRUD OPERATIONS ==========
const handleEdit = (cat) => {
  isEditing.value = true;
  selectedCategory.value = cat;
  Object.assign(store.formData, {
    name: cat.name,
    description: cat.description || '',
    status: Number(cat.status)
  });
  isModalOpen.value = true;
};

const handleDelete = (cat) => {
  if (cat.product_count > 0) {
    toastAlert('warning', t('stock.categories.cannotDeleteWithProducts'));
    return;
  }
  selectedCategory.value = cat;
  isDeleteModalOpen.value = true;
};

const openAddModal = () => {
  isEditing.value = false;
  Object.assign(store.formData, { name: '', description: '', status: 1 });
  store.errors.name = '';
  isModalOpen.value = true;
};

const closeModal = () => (isModalOpen.value = false);
const closeDeleteModal = () => (isDeleteModalOpen.value = false);

const saveCategory = async () => {
  let isValid = true

  if (formRefs.value && typeof formRefs.value.validate === 'function') {
    isValid = formRefs.value.validate()
  }

  if (!isValid) return

  isSaving.value = true;

  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    const payload = {
      user_uid: u_uid,
      business_uid: b_uid,
      name: store.formData.name,
      description: store.formData.description,
    };

    if (isEditing.value) {
      payload.uid = selectedCategory.value.uid
      payload.is_sync = 0

      await qb.table('product_categories')
          .where('uid', selectedCategory.value.uid)
          .update(payload);

    } else {
      payload.uid = uid();

      await qb.table('product_categories')
          .insert(payload);
    }

    dataSync({
      tableName: 'product_categories',
      data: payload
    })

    toastAlert('success', t('common.success'));
    closeModal();
    await loadCategories(); // Reload categories


    store.formData = {}
    store.errors = {}

  } catch (e) {
    console.error('Error saving category:', e);
    toastAlert('error', t('common.error'));
  } finally {
    isSaving.value = false;
  }
};

const deleteCategory = async () => {
  if (!selectedCategory.value || selectedCategory.value.product_count > 0) return;

  isDeleting.value = true;
  try {
    await qb.table('product_categories').where('uid', selectedCategory.value.uid).delete();
    toastAlert('success', t('common.deleted'));
    closeDeleteModal();
    await loadCategories(); // Reload categories
  } catch (e) {
    console.error('Error deleting category:', e);
    toastAlert('error', t('common.error'));
  } finally {
    isDeleting.value = false;
  }
};

// ========== WATCH FOR CATEGORY CHANGES ==========
watch(categories, () => {
  resetInfiniteScroll();
}, { deep: true });

// ========== LIFE CYCLE ==========
onMounted(() => {
  loadCategories();
});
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

/* ===============================
   CATEGORY GRID
================================ */

.category-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.category-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: var(--space-md);
  box-shadow: var(--shadow-sm);
  overflow: hidden; /* safety */
}

.card-body {
  display: flex;
  gap: var(--space-md);
  align-items: flex-start;
}

.icon-section {
  width: 44px;
  height: 44px;
  background: var(--button-background);
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-color-primary);
  font-size: 22px;
  flex-shrink: 0;
}

.content-section {
  flex: 1;
  min-width: 0; /* IMPORTANT for ellipsis */
}

/* ===============================
   HEADER ROW FIX (LONG TEXT SAFE)
================================ */

.header-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.title-wrapper {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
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

/* ===============================
   ACTION BUTTONS
================================ */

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

.delete-btn[disabled] {
  opacity: 0.4;
  cursor: not-allowed;
}

/* ===============================
   DESCRIPTION + META
================================ */

.desc-text {
  margin: 4px 0 8px;
  font-size: var(--font-size-md);
  color: var(--medium-color);
  line-height: 1.4;
  word-break: break-word;
}

.product-count-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: var(--button-background);
  color: var(--ion-color-primary);
  border-radius: var(--radius-full);
  font-size: 12px;
  font-weight: 500;
}

.status-tag {
  align-self: flex-start;
  font-size: 10px;
  background: var(--transaction-expense-bg);
  color: var(--danger-color);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
  margin-top: 2px;
}

.status-inactive {
  opacity: 0.7;
}

/* ===============================
   INFINITE SCROLL STYLES
================================ */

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

/* ===============================
   FAB
================================ */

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

/* ===============================
   MODAL GENERAL
================================ */

ion-modal.oneui-sheet,
ion-modal.delete-sheet {
  --border-radius: 20px;
  --overflow: hidden;
}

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

.field-label {
  display: block;
  font-size: var(--font-size-sm);
  margin-bottom: 8px;
  color: var(--ion-text-color);
  font-weight: 500;
}

.primary-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  font-weight: var(--font-weight-bold);
}

.custom-segment {
  background: var(--input-background);
  border-radius: var(--radius-md);
}

/* ===============================
   DELETE MODAL
================================ */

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

/* ===============================
   STATES
================================ */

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

/* ===============================
   RESPONSIVE DESIGN
================================ */

@media (max-width: 480px) {
  .oneui-container {
    padding: var(--space-md);
  }

  .category-card {
    padding: var(--space-sm);
  }

  .icon-section {
    width: 36px;
    height: 36px;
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
}

@media (min-width: 768px) {
  .oneui-container {
    padding: var(--space-xl);
  }
}
</style>