<script setup lang="ts">

import {
  IonAvatar,
  IonBadge,
  IonButton,
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonText
} from "@ionic/vue";
import {defineProps, ref} from "vue";

const isShopModalOpen = ref(false);
const props = defineProps({
  title: {type:String, default:'Hello'}
});
const unreadCount = ref(3);

const openShopModal = () => {
  isShopModalOpen.value = true
}

const closeShopModal = () => {
  isShopModalOpen.value = false
}

const onInboxClick = () => {
  console.log('Inbox clicked');
  unreadCount.value = 0;
  router.push('/inbox')
};

const onHelpClick = () => {
  console.log('Help clicked');
  router.push('/help')
};

</script>

<template>
  <!-- Fixed Modal for Shop Selection -->
  <ion-modal :is-open="isShopModalOpen" :initial-breakpoint="0.6" :breakpoints="[0.4, 0.6, 0.8]" handle-behavior="cycle" @didDismiss="closeShopModal" class="shop-modal">
    <ion-content class="modal-content">
      <div class="modal-container">
        <!-- Modal Header -->
        <div class="modal-header">
          <div class="modal-header-left">
            <ion-icon :icon="storefrontOutline" class="modal-header-icon"></ion-icon>
            <ion-text class="modal-title">
              <h2>{{ t('dashboard.select_shop') }}</h2>
            </ion-text>
          </div>

          <div class="modal-header-right">
            <ion-button
                fill="clear"
                @click="openSettings"
                class="modal-settings-button"
                title="Settings"
            >
              <ion-icon :icon="settingsOutline"></ion-icon>
            </ion-button>
            <ion-button
                fill="clear"
                @click="closeShopModal"
                class="modal-close-button"
                title="Close"
            >
              <ion-icon :icon="closeOutline"></ion-icon>
            </ion-button>
          </div>
        </div>

        <!-- Shop List -->
        <div class="shop-list-container">
          <ion-list lines="none" class="shop-list">
            <!-- Current Active Shop -->
            <ion-item button @click="selectShop('Z Shop')" class="shop-item active-shop" detail="false">
              <ion-avatar slot="start" class="shop-avatar">
                <img src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=100&h=100&fit=crop&crop=face" />
              </ion-avatar>
              <ion-label class="shop-item-content">
                <h3 class="shop-name">Z Shop <ion-badge color="primary" class="active-badge">{{ t('common.current') }}</ion-badge></h3>
                <p class="shop-address">123 Main Street, Dhaka</p>
                <div class="shop-stats">
                      <span class="stat-item">
                        <ion-icon :icon="personOutline" class="stat-icon"></ion-icon>
                        15 Staff
                      </span>
                  <span class="stat-item">
                        <ion-icon :icon="cashOutline" class="stat-icon"></ion-icon>
                        ৳1,25,000
                      </span>
                </div>
              </ion-label>
              <ion-icon :icon="checkmarkCircle" slot="end" class="active-icon"></ion-icon>
            </ion-item>

            <!-- Other Shops -->
            <ion-item button @click="selectShop('A Shop')" class="shop-item" detail="false">
              <ion-avatar slot="start" class="shop-avatar">
                <div class="shop-avatar-fallback" style="background-color: #4CAF50;">
                  A
                </div>
              </ion-avatar>
              <ion-label class="shop-item-content">
                <h3 class="shop-name">A Shop</h3>
                <p class="shop-address">456 Market Road, Chittagong</p>
                <div class="shop-stats">
                      <span class="stat-item">
                        <ion-icon :icon="personOutline" class="stat-icon"></ion-icon>
                        8 Staff
                      </span>
                  <span class="stat-item">
                        <ion-icon :icon="cashOutline" class="stat-icon"></ion-icon>
                        ৳85,000
                      </span>
                </div>
              </ion-label>
              <ion-icon :icon="chevronForward" slot="end" class="shop-arrow"></ion-icon>
            </ion-item>

            <ion-item button @click="selectShop('B Shop')" class="shop-item" detail="false">
              <ion-avatar slot="start" class="shop-avatar">
                <div class="shop-avatar-fallback" style="background-color: #2196F3;">
                  B
                </div>
              </ion-avatar>
              <ion-label class="shop-item-content">
                <h3 class="shop-name">B Shop</h3>
                <p class="shop-address">789 Business Avenue, Sylhet</p>
                <div class="shop-stats">
                      <span class="stat-item">
                        <ion-icon :icon="personOutline" class="stat-icon"></ion-icon>
                        12 Staff
                      </span>
                  <span class="stat-item">
                        <ion-icon :icon="cashOutline" class="stat-icon"></ion-icon>
                        ৳1,10,000
                      </span>
                </div>
              </ion-label>
              <ion-icon :icon="chevronForward" slot="end" class="shop-arrow"></ion-icon>
            </ion-item>


            <!-- Add Shop Quick Button -->
            <div class="quick-add-buttons">
              <ion-button
                  expand="block"
                  fill="solid"
                  color="primary"
                  @click="router.push('/add_shop')"
                  class="add-shop-main-btn"
              >
                <ion-icon :icon="addOutline" slot="start"></ion-icon>
                {{ t('dashboard.add_new_shop') }}
              </ion-button>

              <ion-button
                  expand="block"
                  fill="outline"
                  @click="viewAllShops"
                  class="view-all-shops-btn"
              >
                <ion-icon :icon="eyeOutline" slot="start"></ion-icon>
                {{ t('dashboard.view_all_shops') }}
              </ion-button>
            </div>
          </ion-list>
        </div>

        <!-- Footer Button -->
        <div class="sticky-footer">
          <ion-button
              expand="block"
              fill="clear"
              @click="closeShopModal"
              class="modal-close-btn"
          >
            {{ t('common.cancel') }}
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-modal>
</template>

<style scoped>

</style>