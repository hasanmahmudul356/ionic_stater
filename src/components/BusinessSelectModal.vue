<script setup lang="ts">
import { chevronForwardOutline, closeOutline } from "ionicons/icons"
import { IonButton, IonIcon, IonModal } from "@ionic/vue"
import qb from "@/services"
import router from "@/router"
import { useFunction, useLocale } from "@/lib"
import { defineExpose, ref, watch } from "vue"

/* ========= PROPS ========= */
const props = defineProps<{
  isOpen: boolean
}>()

/* ========= EMITS ========= */
const emit = defineEmits<{
  (e: "close"): void
}>()

const { t } = useLocale()
const { getLocalFileUri, getUserUid } = useFunction()

/* ========= STATE ========= */
const businesses = ref<any[]>([])
const loading = ref(false)
const selectedUid = ref<string | null>(null)

/* ========= LOAD FUNCTION ========= */
const loadBusinesses = async () => {
  try {
    const userUid = await getUserUid()
    console.log("userUid:", userUid)

    if (!userUid) {
      businesses.value = []
      return
    }

    loading.value = true

    const list = await qb
        .table("businesses")
        .where("user_uid", userUid)
        .get()

    console.log("list:", list)

    // ensure array
    const data = Array.isArray(list) ? list : list?.data || []

    businesses.value = await Promise.all(
        data.map(async (b: any) => ({
          ...b,
          logoUrl: b.logo
              ? await getLocalFileUri(b.logo).catch(() => null)
              : null
        }))
    )

  } catch (error) {
    console.error("Failed to load businesses:", error)
    businesses.value = []
  } finally {
    loading.value = false
  }
}

/* ========= WATCH MODAL OPEN ========= */
watch(() => props.isOpen, (val) => {
  if (val) {
    loadBusinesses()
  }
})

/* ========= METHODS ========= */
const selectBusiness = (uid: string) => {
  selectedUid.value = uid
}

const handleNext = () => {
  if (!selectedUid.value) return

  emit("close")
  router.push(`/business/profile/${selectedUid.value}`)
  selectedUid.value = null
}

const closeModal = () => {
  selectedUid.value = null
  emit("close")
}

/* ========= EXPOSE ========= */
defineExpose({ loadBusinesses })
</script>

<template>
  <ion-modal
      :is-open="isOpen"
      :initial-breakpoint="0.65"
      :breakpoints="[0, 0.65, 0.9]"
      handle-behavior="cycle"
      @didDismiss="closeModal"
      class="selector_modal"
  >
    <div class="business-selector-modal">
      <!-- Modal Header similar to shop selector -->
      <div class="modal-top">
        <div class="top-content">
          <h2>{{ t('business.selectBusiness') }}</h2>
          <p>{{ t('business.selectBusinessDescription') }}</p>
        </div>
        <div class="top-icons">
          <ion-icon :icon="closeOutline" class="action-ico-cros" @click="closeModal"></ion-icon>
        </div>
      </div>

      <!-- Business List -->
      <div class="business-list">
        <div v-if="loading" class="loader-box">
          {{ t('common.loading') }}
        </div>

        <div v-else class="business-list-wrap">
          <div
              v-for="business in businesses"
              :key="business.uid"
              class="business-row-container"
          >
            <div
                :class="['business-main-ui', { 'active-business-bg': selectedUid === business.uid }]"
                @click="selectBusiness(business.uid)"
            >
              <!-- Business Avatar -->
              <div class="business-avatar">
                <div v-if="business.logoUrl"
                     class="avatar-img"
                     :style="{ backgroundImage: `url(${business.logoUrl})` }">
                </div>
                <div v-else class="avatar-txt">
                  {{ business.name?.charAt(0)?.toUpperCase() }}
                </div>
              </div>

              <!-- Business Info -->
              <div class="business-info-ui">
                <div class="title-row">
                  <h3 :class="{ 'active-business-text': selectedUid === business.uid }">
                    {{ business.name }}
                  </h3>
                </div>
              </div>

              <!-- Selection Indicator -->
              <div class="selection-indicator">
                <div
                    :class="['radio-circle', { 'active-radio': selectedUid === business.uid }]"
                ></div>
              </div>
            </div>
            <div class="separator-dashed"></div>
          </div>
        </div>

        <!-- Empty State -->
        <div v-if="!loading && !businesses.length" class="empty-state">
          <p>{{ t('business.noBusiness') }}</p>
          <ion-button
              fill="clear"
              @click="router.push('/business_setup')"
              class="add-business-btn"
          >
            {{ t('business.addNewBusiness') }}
          </ion-button>
        </div>

        <!-- Next Button -->
        <div v-if="!loading && businesses.length" class="bottom-action">
          <ion-button
              expand="block"
              :disabled="!selectedUid"
              @click="handleNext"
              class="next-button"
          >
            {{ t('business.next') }}
            <ion-icon slot="end" :icon="chevronForwardOutline"></ion-icon>
          </ion-button>
        </div>
      </div>
    </div>
  </ion-modal>
</template>

<style scoped>
.selector_modal {
  --background: var(--modal-background);
  --border-radius: var(--radius-xl) var(--radius-xl) 0 0;
}

.business-selector-modal {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--modal-background);
}

/* Modal Header - Same as shop selector */
.modal-top {
  display: flex;
  justify-content: space-between;
  padding: 24px 20px 16px;
}

.top-content h2 {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  color: var(--modal-title);
  margin: 0;
}

.top-content p {
  font-size: var(--font-size-sm);
  color: var(--modal-text);
  margin: 4px 0 0 0;
}

.top-icons {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.action-ico-cros {
  font-size: 24px;
  color: var(--ion-color-danger);
  cursor: pointer;
}

/* Business List */
.business-list {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px;
}

/* Loading State */
.loader-box {
  display: flex;
  justify-content: center;
  padding: 40px;
  color: var(--stat-label-color);
}

/* Business Row Container */
.business-row-container {
  margin-bottom: 4px;
}

.business-main-ui {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  transition: background 0.2s ease;
  cursor: pointer;
}

.active-business-bg {
  background: color-mix(in srgb, var(--ion-color-primary) 12%, transparent);
}

/* Business Avatar */
.business-avatar {
  flex-shrink: 0;
}

.avatar-img, .avatar-txt {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--ion-item-background);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ion-text-color);
  font-weight: var(--font-weight-bold);
  background-size: cover;
  background-position: center;
}

/* Business Info */
.business-info-ui {
  flex: 1;
}

.business-info-ui h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  margin: 0;
  color: var(--modal-text);
}

.active-business-text {
  color: var(--ion-color-primary) !important;
  font-weight: var(--font-weight-bold) !important;
}

.stats-row {
  display: flex;
  gap: var(--space-lg);
  margin-top: 4px;
}

.business-category {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

/* Selection Indicator */
.selection-indicator {
  display: flex;
  align-items: center;
}

.radio-circle {
  width: 20px;
  height: 20px;
  border: 2px solid var(--icon-color);
  border-radius: 50%;
  transition: 0.2s ease;
}

.active-radio {
  border-color: var(--ion-color-primary);
  background: var(--ion-color-primary);
  box-shadow: inset 0 0 0 3px var(--modal-background);
}

.separator-dashed {
  height: 1px;
  border-bottom: 1px dashed var(--divider-color);
  margin: 4px 14px 0;
  opacity: 0.5;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: var(--empty-text-color);
}

.empty-state p {
  margin-bottom: 20px;
  color: var(--stat-label-color);
}

.add-business-btn {
  --color: var(--ion-color-primary);
  font-weight: var(--font-weight-semibold);
}

/* Bottom Action */
.bottom-action {
  padding: 20px 0 40px;
}

.next-button {
  --background: var(--ion-color-primary);
  --color: white;
  --border-radius: var(--radius-md);
  font-weight: var(--font-weight-bold);
  height: 50px;
  margin: 0;
}

.next-button:disabled {
  --background: var(--disabled-color);
  --color: var(--disabled-text-color);
  opacity: 0.6;
}

/* Responsive */
@media (max-width: 360px) {
  .avatar-img, .avatar-txt {
    width: 44px;
    height: 44px;
  }

  .business-info-ui h3 {
    font-size: var(--font-size-md);
  }

  .stats-row {
    flex-direction: column;
    gap: 2px;
  }

  .modal-top {
    padding: 20px 16px 12px;
  }

  .top-content h2 {
    font-size: var(--font-size-xl);
  }
}
</style>