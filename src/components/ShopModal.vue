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
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonToolbar,
} from "@ionic/vue";
import { computed } from "vue";
import {
  settingsOutline,
  closeOutline,
  addOutline,
  peopleOutline,
  cashOutline
} from "ionicons/icons";

interface Shop {
  id: number;
  name: string;
  avatar?: string;
  color?: string;
  address: string;
  staffCount: number;
  todaySales: number;
}

// Props
const props = withDefaults(defineProps<{
  isOpen: boolean;
  title?: string;
  shops?: Shop[];
  currentShop?: Shop;
}>(), {
  title: 'Select Shop',
  shops: () => [],
  currentShop: () => ({
    id: 1,
    name: 'Z Shop',
    avatar: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=100&h=100&fit=crop&crop=face',
    address: '123 Main Street, Dhaka',
    staffCount: 15,
    todaySales: 125000
  })
});

// Emits
const emit = defineEmits<{
  'update:isOpen': [value: boolean];
  'shop-selected': [shop: Shop];
  'add-shop': [];
}>();

// Default shops if not provided
const defaultShops: Shop[] = [
  {
    id: 1,
    name: 'Z Shop',
    address: '123 Main Street, Dhaka',
    staffCount: 15,
    todaySales: 125000,
    color: '#3880ff'
  },
  {
    id: 2,
    name: 'A Shop',
    address: '456 Market Road, Chittagong',
    staffCount: 8,
    todaySales: 85000,
    color: '#4CAF50'
  },
  {
    id: 3,
    name: 'B Shop',
    address: '789 Business Avenue, Sylhet',
    staffCount: 12,
    todaySales: 110000,
    color: '#2196F3'
  },
  {
    id: 4,
    name: 'C Shop',
    address: '101 Trade Center, Khulna',
    staffCount: 6,
    todaySales: 75000,
    color: '#FF9800'
  },
  {
    id: 5,
    name: 'D Shop',
    address: '202 Business Complex, Rajshahi',
    staffCount: 10,
    todaySales: 95000,
    color: '#9C27B0'
  },
  {
    id: 6,
    name: 'E Shop',
    address: '303 Commercial Area, Barisal',
    staffCount: 7,
    todaySales: 65000,
    color: '#FF5722'
  }
];

// Use provided shops or default
const shops = computed(() => props.shops.length > 0 ? props.shops : defaultShops);

// Methods
const closeModal = () => {
  emit('update:isOpen', false);
};

const selectShop = (shop: Shop) => {
  emit('shop-selected', shop);
  closeModal();
};

const handleAddShop = () => {
  emit('add-shop');
  closeModal();
};

const formatCurrency = (amount: number) => {
  return '৳' + amount.toLocaleString('en-IN');
};
</script>

<template>
  <ion-modal
      :is-open="isOpen"
      :initial-breakpoint="0.6"
      :breakpoints="[0.4, 0.6, 0.8]"
      handle-behavior="cycle"
      @didDismiss="closeModal"
      class="shop-modal"
  >
    <ion-content class="modal-content">
      <div class="modal-container">
        <!-- Modal Header -->
        <ion-toolbar class="modal-header">
          <ion-grid class="header-grid">
            <ion-row class="ion-align-items-center ion-justify-content-between">
              <!-- Left: Title -->
              <ion-col size="auto" class="header-left">
                <ion-text class="modal-title">
                  <h2>{{ title }}</h2>
                </ion-text>
              </ion-col>

              <!-- Right: Icons -->
              <ion-col size="auto" class="header-right">
                <ion-row class="ion-align-items-center">
                  <!-- Settings Button -->
                  <ion-col size="auto">
                    <ion-button
                        fill="clear"
                        class="modal-settings-button"
                        title="Settings"
                    >
                      <ion-icon :icon="settingsOutline" slot="icon-only"></ion-icon>
                    </ion-button>
                  </ion-col>

                  <!-- Close Button -->
                  <ion-col size="auto">
                    <ion-button
                        fill="clear"
                        @click="closeModal"
                        class="modal-close-button"
                        title="Close"
                    >
                      <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
                    </ion-button>
                  </ion-col>
                </ion-row>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-toolbar>

        <!-- Shop List - Show first 3 shops by default, scroll for more -->
        <div class="shop-list-container">
          <ion-list lines="none" class="shop-list">
            <!-- Shop Items -->
            <ion-item
                v-for="shop in shops"
                :key="shop.id"
                button
                @click="selectShop(shop)"
                class="shop-item"
                :class="{ 'active-shop': shop.id === currentShop.id }"
                detail="false"
                lines="full"
            >
              <ion-avatar slot="start" class="shop-avatar">
                <div
                    v-if="shop.avatar"
                    class="shop-avatar-img"
                    :style="{ backgroundImage: `url(${shop.avatar})` }"
                ></div>
                <div
                    v-else
                    class="shop-avatar-fallback"
                    :style="{ backgroundColor: shop.color || '#3880ff' }"
                >
                  {{ shop.name.charAt(0) }}
                </div>
              </ion-avatar>

              <ion-label class="shop-item-content">
                <ion-text>
                  <h3 class="shop-name">
                    {{ shop.name }}
                    <ion-badge
                        v-if="shop.id === currentShop.id"
                        color="primary"
                        class="active-badge"
                    >
                      Current
                    </ion-badge>
                  </h3>
                </ion-text>

                <ion-text>
                  <p class="shop-address">{{ shop.address }}</p>
                </ion-text>

                <ion-grid class="shop-stats">
                  <ion-row class="ion-align-items-center">
                    <ion-col size="auto">
                      <ion-text class="stat-item">
                        <ion-icon :icon="peopleOutline" class="stat-icon"></ion-icon>
                        {{ shop.staffCount }} Staff
                      </ion-text>
                    </ion-col>

                    <ion-col size="auto">
                      <ion-text class="stat-item">
                        <ion-icon :icon="cashOutline" class="stat-icon"></ion-icon>
                        {{ formatCurrency(shop.todaySales) }}
                      </ion-text>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-label>
            </ion-item>
          </ion-list>
        </div>

        <!-- Add Shop Button - Fixed at bottom -->
        <div class="add-shop-container">
          <ion-button
              expand="block"
              fill="solid"
              color="primary"
              @click="handleAddShop"
              class="add-shop-btn"
          >
            <ion-icon :icon="addOutline" slot="start"></ion-icon>
            Create New Shop
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-modal>
</template>

<style scoped>
.shop-modal {  --border-radius: 16px 16px 0 0;
  --box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.15);
}

.modal-content {
  --background: var(--ion-background-color);
  --padding-top: 0;
  --padding-bottom: 0;
}

.modal-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

/* Handle bar */
.shop-modal::part(handle) {
  background: var(--ion-color-medium);
  width: 40px;
  height: 4px;
  border-radius: 2px;
  margin: 8px auto;
}

/* Modal Header */
.modal-header {
  --background: var(--ion-background-color);
  --border-width: 0;
  --border-color: transparent;
  --padding-top: 8px;
  --padding-bottom: 8px;
  border-bottom: 1px solid var(--ion-color-light);
  min-height: 64px;
  flex-shrink: 0;
}

.header-grid {
  padding: 0 12px;
  width: 100%;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}

.modal-title h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.modal-settings-button,
.modal-close-button {
  --padding-start: 8px;
  --padding-end: 8px;
  --color: var(--ion-color-medium);
  width: 44px;
  height: 44px;
  margin: 0;
}

.modal-settings-button ion-icon,
.modal-close-button ion-icon {
  font-size: 20px;
}

/* Shop List Container */
.shop-list-container {
  flex: 1;
  overflow-y: auto;
  background: var(--ion-background-color);
  /* Limit height to show 3 shops initially */
  max-height: calc(3 * 88px); /* 3 shops x 88px each */
  min-height: calc(2 * 88px); /* Minimum 2 shops */
  padding-bottom: 10px;
}

/* Scrollbar styling */
.shop-list-container::-webkit-scrollbar {
  width: 6px;
}

.shop-list-container::-webkit-scrollbar-track {
  background: transparent;
}

.shop-list-container::-webkit-scrollbar-thumb {
  background: var(--ion-color-medium);
  border-radius: 3px;
}

.shop-list-container::-webkit-scrollbar-thumb:hover {
  background: var(--ion-color-dark);
}

.shop-list {
  background: transparent;
  padding: 0;
}

/* Shop Item */
.shop-item {
  --padding-start: 20px;
  --padding-end: 20px;
  --inner-padding-end: 0;
  --min-height: 88px;
  --background: var(--ion-background-color);
  --background-activated: var(--ion-color-light);
  --background-hover: var(--ion-color-light);
}

.shop-item:last-child {
  --border-width: 0;
}

.shop-item.active-shop {
  --background: rgba(var(--ion-color-primary-rgb), 0.1);
  border-left: 4px solid var(--ion-color-primary);
}

/* Shop Avatar */
.shop-avatar {
  width: 56px;
  height: 56px;
  margin-right: 16px;
}

.shop-avatar-img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
}

.shop-avatar-fallback {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 22px;
  font-weight: bold;
}

/* Shop Content */
.shop-item-content {
  margin: 0;
}

.shop-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0 0 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.active-badge {
  font-size: 10px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 10px;
}

.shop-address {
  font-size: 14px;
  color: var(--ion-color-medium);
  margin: 0 0 8px 0;
  line-height: 1.3;
}

.shop-stats {
  padding: 0;
}

.shop-stats ion-row {
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ion-color-medium);
}

.stat-icon {
  font-size: 16px;
  color: var(--ion-color-primary);
}

/* Add Shop Button Container */
.add-shop-container {
  padding: 16px 20px;
  border-top: 1px solid var(--ion-color-light);
  background: var(--ion-background-color);
  flex-shrink: 0;
  position: sticky;
  bottom: 0;
  z-index: 10;
}

.add-shop-btn {
  --border-radius: 12px;
  --box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.3);
  height: 52px;
  font-weight: 600;
  text-transform: none;
  margin: 0;
}

/* Responsive adjustments */
@media (min-width: 768px) {
  .shop-modal {
    --width: 400px;
    --height: 600px;
    --border-radius: 16px;
    margin: auto;
  }

  .shop-modal::part(handle) {
    display: none;
  }

  .shop-avatar {
    width: 60px;
    height: 60px;
  }

  .header-grid {
    padding: 0 20px;
  }

  /* Show more shops on desktop */
  .shop-list-container {
    max-height: calc(5 * 88px); /* Show 5 shops on desktop */
    min-height: calc(3 * 88px);
  }

  .add-shop-container {
    position: static;
    padding-bottom: 16px;
  }
}

/* For mobile devices with bottom navigation */
@media (max-width: 767px) {
  .add-shop-container {
    /* Extra padding to ensure button is above mobile navigation */
    padding-bottom: calc(16px + env(safe-area-inset-bottom, 0));
  }

  /* Ensure modal has enough space for the fixed button */
  .shop-modal {
    --height: 85vh;
  }
}

/* iPhone specific adjustments */
@supports (-webkit-touch-callout: none) {
  .add-shop-container {
    /* Extra padding for iPhone home indicator */
    padding-bottom: calc(16px + env(safe-area-inset-bottom, 16px));
  }
}

/* Dark Mode Support */
@media (prefers-color-scheme: dark) {
  .modal-header,
  .add-shop-container {
    border-color: rgba(255, 255, 255, 0.1);
  }

  .shop-item.active-shop {
    --background: rgba(var(--ion-color-primary-rgb), 0.2);
  }

  .shop-list-container::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
  }

  .shop-list-container::-webkit-scrollbar-thumb:hover {
    background: rgba(255, 255, 255, 0.5);
  }
}

/* When there are less than 3 shops, adjust height */
@media (max-height: 700px) {
  .shop-list-container {
    max-height: calc(2 * 88px); /* Show 2 shops on small screens */
    min-height: calc(1 * 88px);
  }
}

/* When there are more shops, show scroll indicator */
.shop-list-container.has-many-shops {
  position: relative;
}

.shop-list-container.has-many-shops::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 20px;
  background: linear-gradient(to bottom, transparent, var(--ion-background-color));
  pointer-events: none;
}

/* Show more shops indicator when scrolling is possible */
@media (max-width: 767px) and (min-height: 600px) {
  .shop-list-container {
    max-height: calc(4 * 88px); /* Show 4 shops on larger mobile screens */
  }
}
</style>