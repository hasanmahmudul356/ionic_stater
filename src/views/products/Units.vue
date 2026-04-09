<template>
  <ion-page>
    <custom-header :title="t('stock.settings.manageUnit')" :back-button="true" />

    <ion-content class="oneui-content" :fullscreen="true" scroll-events="true">
      <div class="oneui-container">
        <div v-if="isLoading" class="loading-state">
          <ion-spinner name="crescent" color="primary"></ion-spinner>
          <p>{{ t('common.loading') }}</p>
        </div>

        <div v-else-if="units.length === 0" class="empty-state">
          <div class="empty-icon-wrapper">
            <ion-icon :icon="cubeOutline"></ion-icon>
          </div>
          <h3>{{ t('stock.units.noUnits') }}</h3>
          <p>{{ t('stock.units.noUnitsDesc') }}</p>
          <ion-button fill="solid" class="primary-btn" @click="openAddModal">
            {{ t('stock.units.addFirstUnit') }}
          </ion-button>
        </div>

        <div v-else class="list-container">
          <div class="unit-grid">
            <div
                v-for="unit in displayedUnits"
                :key="unit.uid"
                class="unit-card"
                :class="{ 'status-inactive': unit.status === 0 }"
            >
              <div class="card-body">
                <div class="icon-section">
                  <ion-icon :icon="cubeOutline"></ion-icon>
                </div>

                <div class="content-section">
                  <div class="header-row">
                    <div class="title-wrapper">
                      <div class="name-status">
                        <h4>{{ unit.unit_name }}</h4>
                        <span v-if="unit.status === 0" class="inactive-badge">{{ t('common.inactive') }}</span>
                      </div>
                      <div class="meta-info">
                        <span class="product-count-chip">
                          <ion-icon :icon="layersOutline"></ion-icon>
                          {{ unit.product_count || 0 }} {{ t('stock.units.products') }}
                        </span>
                        <span v-if="unit.sub_unit_name" class="sub-unit-tag">
                          {{ unit.sub_unit_qty }} {{ unit.sub_unit_name }}
                        </span>
                      </div>
                    </div>

                    <div class="action-buttons">
                      <ion-button fill="clear" class="edit-btn" @click="handleEdit(unit)">
                        <ion-icon slot="icon-only" :icon="createOutline"></ion-icon>
                      </ion-button>
                      <ion-button
                          fill="clear"
                          class="delete-btn"
                          @click="handleDelete(unit)"
                          :disabled="unit.product_count > 0"
                      >
                        <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
                      </ion-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Infinite Scroll -->
          <ion-infinite-scroll
              v-if="!isLoading && hasMoreUnits"
              @ionInfinite="loadMoreUnits"
              threshold="100px"
          >
            <ion-infinite-scroll-content
                :loading-text="$t('common.loadingMore')"
                :loading-spinner="'crescent'"
            ></ion-infinite-scroll-content>
          </ion-infinite-scroll>

          <!-- End of List Message -->
          <div v-if="!isLoading && !hasMoreUnits && units.length > 0" class="end-message">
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

    <ion-modal :is-open="isModalOpen" @did-dismiss="closeModal" class="oneui-sheet" :breakpoints="[0, 0.75, 0.95]" :initial-breakpoint="0.75">
      <div class="sheet-content">
        <div class="sheet-header">
          <h3>{{ isEditing ? t('stock.units.editUnit') : t('stock.units.addUnit') }}</h3>
          <ion-button fill="clear" color="medium" @click="closeModal">
            <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
          </ion-button>
        </div>

        <div class="sheet-body">
          <div class="input-group">
            <my-input
                ref="formRefs"
                :label="t('stock.units.mainUnit')"
                v-model="formData.unit_name"
                :placeholder="t('stock.units.mainUnitPlaceholder')"
                validate="required|max:50"
            />
          </div>

          <div class="sub-unit-section">
            <div class="section-header">
              <label class="field-label">{{ t('stock.units.subUnit') }} (Optional)</label>
            </div>
            <div class="sub-unit-fields">
              <my-input
                  type="number"
                  :label="t('stock.units.conversionRate')"
                  v-model="formData.sub_unit_qty"
                  :placeholder="t('stock.units.conversionPlaceholder')"
              />
              <my-input
                  :label="t('stock.units.subUnitName')"
                  v-model="formData.sub_unit_name"
                  :placeholder="t('stock.units.subUnitPlaceholder')"
              />
            </div>
          </div>

          <div class="input-group status-section" v-if="isEditing">
            <label class="field-label">{{ t('common.status') }}</label>
            <ion-segment v-model="formData.status" mode="ios" class="custom-segment">
              <ion-segment-button :value="1">
                <ion-label>{{ t('common.active') }}</ion-label>
              </ion-segment-button>
              <ion-segment-button :value="0">
                <ion-label>{{ t('common.inactive') }}</ion-label>
              </ion-segment-button>
            </ion-segment>
          </div>
        </div>

        <div class="sheet-footer">
          <ion-button expand="block" class="primary-btn" @click="saveUnit" :disabled="isSaving">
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
          <h4>{{ t('stock.units.deleteUnit') }}</h4>
          <p>{{ t('stock.units.deleteConfirmation', { name: selectedUnit?.unit_name }) }}</p>
        </div>

        <div class="delete-actions">
          <ion-button fill="clear" class="cancel-btn" @click="closeDeleteModal">
            {{ t('common.cancel') }}
          </ion-button>
          <ion-button color="danger" class="confirm-btn" @click="deleteUnit" :disabled="isDeleting">
            <ion-spinner v-if="isDeleting" name="crescent"></ion-spinner>
            <span v-else>{{ t('common.delete') }}</span>
          </ion-button>
        </div>
      </div>
    </ion-modal>
  </ion-page>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonPage, IonContent, IonIcon, IonButton, IonModal, IonSpinner,
  IonFab, IonFabButton, IonSegment, IonSegmentButton, IonLabel,
  IonInfiniteScroll, IonInfiniteScrollContent
} from '@ionic/vue';
import { cubeOutline, addOutline, createOutline, trashOutline, closeOutline, layersOutline } from 'ionicons/icons';
import { CustomHeader, MyInput } from "@/components/index.js";
import { useAlert, useFunction } from "@/lib/index.js";
import qb from "@/services/index.js";

const { t } = useI18n();
const { toastAlert } = useAlert();
const { uid, getUserUid, getBusinessUid, dataSync } = useFunction();

const units = ref([]);
const isLoading = ref(true);
const isLoadingMore = ref(false);
const isSaving = ref(false);
const isDeleting = ref(false);
const isModalOpen = ref(false);
const isDeleteModalOpen = ref(false);
const isEditing = ref(false);
const selectedUnit = ref(null);
const formRefs = ref(null);

// Infinite Scroll Pagination
const currentDisplayCount = ref(15); // Start with 15 units
const itemsPerLoad = ref(15); // Load 15 more each time
const hasMoreUnits = ref(true);

const formData = reactive({ unit_name: '', sub_unit_name: '', sub_unit_qty: '', status: 1 });

// ========== COMPUTED PROPERTIES ==========
const displayedUnits = computed(() => {
  return units.value.slice(0, currentDisplayCount.value);
});

// ========== INFINITE SCROLL FUNCTIONS ==========
const resetInfiniteScroll = () => {
  currentDisplayCount.value = itemsPerLoad.value;
  hasMoreUnits.value = units.value.length > itemsPerLoad.value;
};

const loadMoreUnits = async (event) => {
  if (isLoadingMore.value) return;

  isLoadingMore.value = true;

  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const newCount = currentDisplayCount.value + itemsPerLoad.value;

  if (newCount >= units.value.length) {
    currentDisplayCount.value = units.value.length;
    hasMoreUnits.value = false;
  } else {
    currentDisplayCount.value = newCount;
    hasMoreUnits.value = true;
  }

  isLoadingMore.value = false;

  if (event && event.target) {
    event.target.complete();

    // Disable infinite scroll if no more items
    if (!hasMoreUnits.value) {
      event.target.disabled = true;
    }
  }
};

// ========== LOAD UNITS ==========
const loadUnits = async () => {
  isLoading.value = true;
  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();
    const data = await qb.table('product_units')
        .where('user_uid', u_uid)
        .where('business_uid', b_uid)
        .orderBy('unit_name', 'asc')
        .get();

    for (const unit of data) {
      unit.product_count = await qb.table('products').where('unit_uid', unit.uid).count();
    }
    units.value = data;

    // Reset infinite scroll after loading
    resetInfiniteScroll();

  } catch (error) {
    console.error('Error loading units:', error);
    toastAlert('error', t('common.error'));
  } finally {
    isLoading.value = false;
  }
};

// ========== UNIT CRUD OPERATIONS ==========
const handleEdit = (unit) => {
  isEditing.value = true;
  selectedUnit.value = unit;
  formData.unit_name = unit.unit_name.split(' (')[0];
  formData.sub_unit_name = unit.sub_unit_name || '';
  formData.sub_unit_qty = unit.sub_unit_qty || '';
  formData.status = unit.status ?? 1;
  isModalOpen.value = true;
};

const handleDelete = (unit) => {
  if (unit.product_count > 0) {
    toastAlert('warning', t('stock.units.cannotDeleteWithProducts'));
    return;
  }
  selectedUnit.value = unit;
  isDeleteModalOpen.value = true;
};

const openAddModal = () => {
  isEditing.value = false;
  Object.assign(formData, { unit_name: '', sub_unit_name: '', sub_unit_qty: '', status: 1 });
  isModalOpen.value = true;
};

const closeModal = () => (isModalOpen.value = false);
const closeDeleteModal = () => (isDeleteModalOpen.value = false);

const saveUnit = async () => {
  let isValid = true

  if (formRefs.value && typeof formRefs.value.validate === 'function') {
    isValid = formRefs.value.validate()
  }

  if (!isValid) return

  isSaving.value = true;
  try {
    const u_uid = await getUserUid();
    const b_uid = await getBusinessUid();

    let finalDisplayName = formData.unit_name.trim();
    const sName = formData.sub_unit_name?.trim();
    const sQty = formData.sub_unit_qty;

    if (sName && sQty) {
      finalDisplayName = `${finalDisplayName} (${sQty} ${sName})`;
    }

    const payload = {
      unit_name: finalDisplayName,
      sub_unit_name: sName || null,
      sub_unit_qty: sQty ? parseFloat(sQty) : null,
      status: Number(formData.status),
      user_uid: u_uid,
      business_uid: b_uid
    };

    if (isEditing.value) {
      payload.uid = selectedUnit.value.uid
      payload.is_sync = 0

      await qb.table('product_units')
          .where('uid', selectedUnit.value.uid)
          .update(payload);

    } else {
      payload.uid = uid()
      payload.is_sync = 0

      await qb.table('product_units')
          .insert(payload);
    }

    dataSync({
      tableName: 'product_units',
      data: payload
    })

    toastAlert('success', t('common.success'));
    closeModal();
    await loadUnits(); // Reload units

    // Reset form
    Object.assign(formData, { unit_name: '', sub_unit_name: '', sub_unit_qty: '', status: 1 });

  } catch (error) {
    console.error('Error saving unit:', error);
    toastAlert('error', t('common.error'));
  } finally {
    isSaving.value = false;
  }
};

const deleteUnit = async () => {
  if (!selectedUnit.value || selectedUnit.value.product_count > 0) return;
  isDeleting.value = true;
  try {
    await qb.table('product_units').where('uid', selectedUnit.value.uid).delete();
    toastAlert('success', t('common.deleted'));
    closeDeleteModal();
    await loadUnits(); // Reload units
  } catch (error) {
    console.error('Error deleting unit:', error);
    toastAlert('error', t('common.error'));
  } finally {
    isDeleting.value = false;
  }
};

// ========== WATCH FOR UNITS CHANGES ==========
watch(units, () => {
  resetInfiniteScroll();
}, { deep: true });

// ========== LIFE CYCLE ==========
onMounted(() => {
  loadUnits();
});
</script>

<style scoped>

/* ===== INFINITE SCROLL STYLES ===== */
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

.oneui-content { --background: var(--ion-background-color); }
.oneui-container { padding: var(--space-lg); max-width: 800px; margin: 0 auto; }
.unit-grid { display: flex; flex-direction: column; gap: var(--space-md); }

.unit-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: var(--space-md);
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
}

.status-inactive {
  opacity: 0.6;
  background: var(--ion-background-color);
}

.card-body {
  display: flex;
  gap: var(--space-md);
  align-items: center;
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
  min-width: 0;
}

/* ===== FIXED HEADER LAYOUT ===== */

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.title-wrapper {
  flex: 1;
  min-width: 0; /* important for ellipsis */
}

.name-status {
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

.inactive-badge {
  font-size: 10px;
  background: var(--transaction-expense-bg);
  color: var(--danger-color);
  padding: 1px 6px;
  border-radius: 4px;
  align-self: flex-start;
}

.meta-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  flex-wrap: wrap;
}

.product-count-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: var(--button-background);
  color: var(--ion-color-primary);
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 500;
}

.sub-unit-tag {
  font-size: 10px;
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  color: var(--ion-color-primary);
  padding: 2px 8px;
  border-radius: var(--radius-sm);
}

/* ===== ACTION BUTTON SAFE ===== */

.action-buttons {
  display: flex;
  gap: 4px;
  flex-shrink: 0; /* prevents button shrinking */
}

.action-buttons ion-button {
  --padding-start: 8px;
  --padding-end: 8px;
  height: 38px;
  width: 38px;
  margin: 0;
}

.edit-btn { --color: var(--ion-color-primary); }
.delete-btn { --color: var(--danger-color); }

.delete-btn[disabled] {
  opacity: 0.4;
}

.custom-fab {
  --background: var(--fab-background);
  --box-shadow: 0 4px 16px var(--fab-shadow);
}

/* ===== MODAL ===== */

ion-modal.oneui-sheet,
ion-modal.delete-sheet {
  --border-radius: 24px;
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

.input-group { margin-bottom: var(--space-lg); }

.sub-unit-section {
  margin-top: var(--space-lg);
  padding-top: var(--space-md);
  border-top: 1px dashed var(--divider-color);
  margin-bottom: var(--space-lg);
}

.field-label {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--ion-text-color);
  font-weight: 600;
  margin-bottom: 8px;
}

.sub-unit-fields {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.status-section { margin-top: 10px; }

.custom-segment {
  background: var(--input-background);
  border-radius: var(--radius-md);
}

.primary-btn {
  --background: var(--ion-color-primary);
  --border-radius: var(--radius-lg);
  font-weight: var(--font-weight-bold);
}

/* ===== DELETE MODAL ===== */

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

/* ===== RESPONSIVE DESIGN ===== */
@media (max-width: 480px) {
  .oneui-container {
    padding: var(--space-md);
  }

  .unit-card {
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