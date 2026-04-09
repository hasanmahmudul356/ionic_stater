<script setup>
import {
  IonPage, IonContent, IonIcon, IonTabs,
  IonTabBar, IonTabButton, IonMenu, IonList,
  IonItem, IonLabel, IonRouterOutlet, IonMenuToggle,
  IonListHeader, IonButton, IonGrid, IonRow,
  IonCol, IonAvatar, IonBadge, IonTitle, IonHeader, IonToolbar, IonButtons
} from '@ionic/vue';
import {
  home, wallet, card, menu,
  cloudUpload, close, speedometer, qrCode, business, shieldCheckmark,
  homeOutline, walletOutline, cardOutline, menuOutline, cart,
  swapHorizontal, people, book, speedometerOutline, cartOutline,
  swapHorizontalOutline, peopleOutline, bookOutline, cloudUploadOutline,
  personOutline, settingsOutline, cubeOutline, cube, helpCircleOutline,
  logOutOutline, storefrontOutline, storefront, barChart, barChartOutline,
  personAdd, personAddOutline, grid, gridOutline, layers, layersOutline,
  statsChart, statsChartOutline, receipt, receiptOutline, cash, cashOutline,
  settings, personCircle, personCircleOutline, print, printOutline
} from 'ionicons/icons'
import { useRouter, useRoute } from 'vue-router'
import { menuController } from '@ionic/vue';
import { ref, computed, onMounted, watch } from "vue";

import {useFile, useFunction, appStore, useHttp, useAlert} from "@/lib";

const {logout, menuAcs, LFA,useGetter, toastAlert, useGetters } = {...useFunction(), ...appStore(), ...useHttp(), ...useAlert()}
const { user } = useGetters('user');
const router = useRouter()
const route = useRoute()

import { useLocale } from '@/lib'
import qb from "@/services/index.js";
const { t } = useLocale()

const users = ref([])
const businesses = ref([])
const allowedMenus = ref([])

// ✅ Helper function for reactive translations
const getTranslated = (key) => {
  return t(key)
}

const navItemsList = [
  {
    name: 'dashboard',
    translationKey: 'dashboard',
    icon: speedometer,
    iconOutline: speedometerOutline,
    route: '/dashboard',
    badge: 0
  },
  {
    name: 'cashbox',
    translationKey: 'cashbox',
    icon: wallet,
    iconOutline: walletOutline,
    route: '/cashbox',
    badge: 0
  },
  {
    name: 'sales_book',
    translationKey: 'sales_book',
    icon: book,
    iconOutline: bookOutline,
    route: '/sell',
    badge: 0
  },
  {
    name: 'sale_report',
    translationKey: 'sale_report',
    icon: barChart,
    iconOutline: barChartOutline,
    route: '/sell_report',
    badge: 0
  },
  {
    name: 'transactions',
    translationKey: 'transactions',
    icon: swapHorizontal,
    iconOutline: swapHorizontalOutline,
    route: '/transactions',
    badge: 0
  },
  {
    name: 'customers',
    translationKey: 'customers',
    icon: people,
    iconOutline: peopleOutline,
    route: '/customers',
    badge: 0
  },
  {
    name: 'suppliers',
    translationKey: 'suppliers',
    icon: personAdd,
    iconOutline: personAddOutline,
    route: '/suppliers',
    badge: 0
  },
  {
    name: 'staff',
    translationKey: 'staff',
    icon: personAdd,
    iconOutline: personAddOutline,
    route: '/staff',
    badge: 0
  },
  {
    name: 'stock_report',
    translationKey: 'stock_report',
    icon: statsChart,
    iconOutline: statsChartOutline,
    route: '/stock-report',
    badge: 0
  },
  {
    name: 'expense',
    translationKey: 'expense',
    icon: receipt,
    iconOutline: receiptOutline,
    route: '/expense',
    badge: 0
  },
  {
    name: 'credit_book',
    translationKey: 'credit_book',
    icon: book,
    iconOutline: bookOutline,
    route: '/credit_book',
    badge: 0
  },
  {
    name: 'reports',
    translationKey: 'reports',
    icon: statsChart,
    iconOutline: statsChartOutline,
    route: '/reports',
    badge: 0
  },
  {
    name: 'subscription',
    translationKey: 'subscription',
    icon: card,
    iconOutline: cardOutline,
    route: '/subscriptions',
    badge: 0
  },
  {
    name: 'printer',
    translationKey: 'printer',
    icon: print,
    iconOutline: printOutline,
    route: '/printer_connect',
    badge: 0
  }
];

// ✅ Quick actions
const quickActions = [
  {
    translationKey: 'new_sell',
    icon: qrCode,
    color: 'primary',
    route: '/sell_create'
  },
  {
    translationKey: 'inventory',
    icon: business,
    color: 'secondary',
    route: '/stock'
  },
  {
    translationKey: 'backup',
    icon: cloudUpload,
    color: 'tertiary',
    route: '/data_backup'
  }
]

// ✅ Settings items
const settingsItems = [
  {
    translationKey: 'profile',
    icon: personOutline,
    route: '/profile',
    badge: 0
  },
  {
    translationKey: 'settings',
    icon: settingsOutline,
    route: '/settings',
    badge: 0
  },
  {
    translationKey: 'help',
    icon: helpCircleOutline,
    route: '/help',
    badge: 2
  },
]

const tabs = [
  {
    translationKey: 'leaves',
    tab: 'sell',
    icon: cartOutline,
    iconActive: cart,
    routeName: 'leaves',
    badge: 0,
    action: 'route'
  },
  {
    translationKey: 'home',
    tab: 'home',
    icon: homeOutline,
    iconActive: home,
    routeName: 'dashboard',
    badge: 0,
    action: 'route'
  },
  {
    translationKey: 'menu',
    tab: 'menu',
    icon: menuOutline,
    iconActive: menu,
    action: 'menu',
    badge: 0
  }
]

const openMenu = async () => {
  await menuController.open('main-menu');
};

const navigateToRoute = async (routeName) => {
  await router.push({ name: routeName });
  if (window.innerWidth <= 768) {
    await menuController.close();
  }
};

const currentYear = computed(() => new Date().getFullYear());

const isMenuActive = (menuName) => {
  return route.name === menuName;
};

const isTabActive = (tabRouteName) => {
  // যদি tabRouteName ডিফাইন না থাকে (যেমন menu tab এর জন্য)
  if (!tabRouteName) return false;
  return route.name === tabRouteName;
};

const isMobile = ref(false);
const checkScreenSize = () => {
  isMobile.value = window.innerWidth <= 768;
};

// ✅ Handle menu item click
const handleMenuItemClick = async (routePath) => {
  await router.push(routePath);
  if (isMobile.value) {
    await menuController.close();
  }
};

// ✅ Load allowed menus
const loadAllowedMenus = async () => {
  const allowed = [];
  for (const item of navItemsList) {
    if (await menuAcs(item.name)) {
      allowed.push(item);
    }
  }
  allowedMenus.value = allowed;
};

onMounted(async () => {
  checkScreenSize();
  window.addEventListener('resize', checkScreenSize);

  // Load allowed menus
  setTimeout(async ()=>{
    await loadAllowedMenus();
  } , 1000)
});
</script>
<template>
  <ion-page>
    <!-- Sidebar Menu -->
    <ion-menu side="start" menu-id="main-menu" content-id="main-content" type="overlay" :swipe-gesture="true">
      <ion-content>
        <!-- Header -->
        <ion-header class="menu-header">
          <ion-toolbar>
            <ion-title>
              HisabPOS {{ getTranslated('title') }}
            </ion-title>
            <ion-buttons slot="end">
              <ion-button fill="clear" size="small" @click="menuController.close()">
                <ion-icon :icon="close"></ion-icon>
              </ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>

        <!-- User Profile -->
        <div class="user-profile">
          <ion-avatar class="user-avatar">
            <img :src="users ? LFA(users?.image) :'/empty-profile.png'" alt="User" />
          </ion-avatar>
          <div class="user-info">
            <h3 class="user-name">{{ businesses?.name }}</h3>
            <p class="user-status">{{ getTranslated('goldTrial') }}</p>
          </div>
        </div>
        <!-- Main Navigation -->
        <ion-list lines="none">
          <ion-list-header>
            <ion-label>{{ getTranslated('main_menu') }}</ion-label>
          </ion-list-header>

          <ion-menu-toggle auto-hide="false">
            <ion-item
                v-for="(item, index) in allowedMenus"
                :key="index"
                @click="handleMenuItemClick(item.route)"
                :button="true"
                :detail="false"
                class="nav-item"
                :class="{ 'active': isMenuActive(item.name) }"
            >
              <ion-icon :icon="isMenuActive(item.name) ? item.icon : item.iconOutline" slot="start"></ion-icon>
              <ion-label>{{ getTranslated(`${item.translationKey}`) }}</ion-label>
              <ion-badge v-if="item.badge > 0" slot="end" color="danger">{{ item.badge }}</ion-badge>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>

        <!-- Quick Actions -->
        <ion-list lines="none">
          <ion-list-header>
            <ion-label>{{ getTranslated('quickActions') }}</ion-label>
          </ion-list-header>

          <ion-grid>
            <ion-row>
              <ion-col
                  v-for="(action, index) in quickActions"
                  :key="index"
                  size="6"
                  class="action-col"
              >
                <ion-button
                    :color="action.color"
                    expand="block"
                    @click="handleMenuItemClick(action.route)"
                    class="action-btn"
                >
                  <ion-icon :icon="action.icon" slot="start"></ion-icon>
                  <span class="btn-text">{{ getTranslated(`${action.translationKey}`) }}</span>
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-list>

        <!-- Settings -->
        <ion-list lines="none">
          <ion-list-header>
            <ion-label>{{ getTranslated('setting_menu') }}</ion-label>
          </ion-list-header>

          <ion-menu-toggle auto-hide="false">
            <ion-item
                v-for="(item, index) in settingsItems"
                :key="index"
                @click="handleMenuItemClick(item.route)"
                :button="true"
                :detail="false"
                class="settings-item"
            >
              <ion-icon :icon="item.icon" slot="start"></ion-icon>
              <ion-label>{{ getTranslated(`${item.translationKey}`) }}</ion-label>
              <ion-badge v-if="item.badge > 0" slot="end" color="danger">{{ item.badge }}</ion-badge>
            </ion-item>

            <ion-item @click="logout()" :button="true" :detail="false" class="settings-item logout">
              <ion-icon color="danger" :icon="logOutOutline" slot="start"></ion-icon>
              <ion-label>{{ getTranslated('logout') }}</ion-label>
            </ion-item>
          </ion-menu-toggle>
        </ion-list>

        <!-- Footer -->
        <div class="menu-footer">
          <div class="version-info">
            <ion-icon :icon="shieldCheckmark" color="success"></ion-icon>
            <div class="version-text">
              <small>Hisab POS v2.4.1</small>
              <p class="security-text">{{ getTranslated('secureConnection') }}</p>
            </div>
          </div>
          <p class="copyright">© {{ currentYear }} Hisab POS</p>
        </div>
      </ion-content>
    </ion-menu>

    <!-- Main Content -->
    <ion-content id="main-content" fullscreen>
      <ion-tabs>
        <ion-router-outlet></ion-router-outlet>

        <!-- Tab Bar -->
        <ion-tab-bar slot="bottom" class="tab-bar">
          <ion-tab-button
              v-for="(tab, index) in tabs"
              :key="index"
              @click="tab.action === 'menu' ? openMenu() : navigateToRoute(tab.routeName)"
              class="tab-button"
              :class="{ 'active-tab': isTabActive(tab.routeName) }"
          >
            <div class="tab-content">
              <ion-icon :icon="isTabActive(tab.routeName) ? tab.iconActive : tab.icon"></ion-icon>
              <ion-label>{{ getTranslated(`${tab.translationKey}`) }}</ion-label>
            </div>
            <ion-badge v-if="tab.badge > 0" color="danger" class="tab-badge">{{ tab.badge }}</ion-badge>
          </ion-tab-button>
        </ion-tab-bar>
      </ion-tabs>
    </ion-content>
  </ion-page>
</template>

<style scoped>
/* Menu Header */
.menu-header {
  background: var(--header-background);
  position: sticky !important;
  top: 0;
}

.menu-header ion-toolbar {
  --background: var(--header-background);
  --color: var(--header-text);
}

/* User Profile */
.user-profile {
  padding: 20px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid var(--divider-color);
  background: var(--ion-card-background);
}

.user-avatar {
  width: 50px;
  height: 50px;
  border: 2px solid var(--ion-color-primary);
}

.user-info {
  flex: 1;
}

.user-name {
  color: var(--ion-text-color);
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 4px 0;
}

.user-status {
  color: var(--ion-color-medium);
  font-size: 13px;
  margin: 0;
}

/* Lists */
ion-list-header {
  padding-left: 16px;
  padding-top: 16px;
  padding-bottom: 8px;
}

ion-list-header ion-label {
  color: var(--ion-color-medium);
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Navigation Items */
.nav-item {
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-end: 8px;
  margin: 2px 8px;
  border-radius: 8px;
  transition: all 0.2s ease;
}

.nav-item.active {
  --background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  border-left: 4px solid var(--ion-color-primary);
  --transform: translateX(2px);
  transition: all 0.25s ease;
}

/* Active state icon and text */
.nav-item.active ion-icon {
  color: var(--ion-color-primary);
}

.nav-item.active ion-label {
  color: var(--ion-color-primary);
  font-weight: 600;
}

/* Default state */
.nav-item ion-icon {
  color: var(--icon-color);
  font-size: 20px;
}

.nav-item ion-label {
  font-size: 15px;
  color: var(--ion-text-color);
}

/* Quick Actions */
.action-col {
  padding: 4px;
}

.action-btn {
  --border-radius: 8px;
  --padding-top: 10px;
  --padding-bottom: 10px;
  height: 42px;
  font-size: 13px;
}

.action-btn ion-icon {
  font-size: 18px;
  margin-right: 6px;
}

.btn-text {
  font-size: 13px;
}

/* Settings Items */
.settings-item {
  --padding-start: 16px;
  --padding-end: 16px;
  --inner-padding-end: 8px;
  margin: 2px 8px;
  border-radius: 8px;
}

.settings-item ion-icon {
  color: var(--icon-color);
  font-size: 20px;
}

.settings-item.logout ion-icon {
  color: var(--danger-color);
}

.settings-item ion-label {
  font-size: 15px;
}

/* Menu Footer */
.menu-footer {
  padding: 16px;
  border-top: 1px solid var(--divider-color);
  margin-top: auto;
  background-color: var(--ion-card-background);
}

.version-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  padding: 12px;
  background: var(--button-background);
  border-radius: 8px;
}

.version-info ion-icon {
  font-size: 18px;
}

.version-text small {
  display: block;
  font-weight: 500;
  font-size: 13px;
  color: var(--ion-text-color);
}

.security-text {
  font-size: 11px;
  color: var(--success-color);
  margin: 2px 0 0 0;
}

.copyright {
  text-align: center;
  font-size: 11px;
  color: var(--ion-color-medium);
  opacity: 0.7;
  margin: 0;
}

/* ============== FIXED TAB BAR STYLES - COMPLETELY REWRITTEN ============== */
.tab-bar {
  --background: var(--card-background);
  --border: 1px solid var(--divider-color);
  height: 70px;
  padding-bottom: env(safe-area-inset-bottom);
  gap: 2px;
}

/* Remove all default Ionic tab button styling that might cause size changes */
.tab-button {
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --padding-end: 0;
  --color: var(--ion-color-medium);
  --color-selected: var(--ion-color-primary);
  --ripple-color: transparent;
  --background: transparent;
  --background-focused: transparent;
  --background-hover: transparent;
}

/* Override Ionic's internal styles that might change sizes */
.tab-button::part(native) {
  padding: 0;
}

/* Tab content wrapper for consistent sizing */
.tab-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

/* Force consistent icon size for ALL states */
.tab-button ion-icon,
.tab-button.active-tab ion-icon,
.tab-button:active ion-icon,
.tab-button:focus ion-icon,
.tab-button:hover ion-icon {
  font-size: 24px !important;
  transition: color 0.2s ease;
  width: 24px;
  height: 24px;
  color: var(--ion-text-color);
}

/* Force consistent label size for ALL states */
.tab-button ion-label,
.tab-button.active-tab ion-label,
.tab-button:active ion-label,
.tab-button:focus ion-label,
.tab-button:hover ion-label {
  font-size: 14px !important;
  transition: color 0.2s ease;
  margin-top: 2px;
  line-height: 1.2;
  color: var(--ion-text-color);
}

/* Active tab - only color changes, size forced to stay same */
.tab-button.active-tab ion-icon {
  color: var(--ion-color-primary) !important;
}

.tab-button.active-tab ion-label {
  color: var(--ion-color-primary) !important;
  font-weight: 600;
}

/* Remove any scale transforms that might be applied */
.tab-button.ion-active,
.tab-button.ion-activated {
  transform: none !important;
}

.tab-badge {
  position: absolute;
  top: 4px;
  right: calc(50% - 10px);
  font-size: 10px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  z-index: 10;
}

/* Responsive Design */
@media (max-width: 768px) {
  .menu-header {
    background: var(--header-background);
    position: sticky !important;
    top: 0;
  }

  .user-profile {
    padding: 16px;
  }

  .user-avatar {
    width: 44px;
    height: 44px;
  }

  .user-name {
    font-size: 15px;
  }

  .user-status {
    font-size: 12px;
  }

  ion-list-header {
    padding-left: 16px;
  }

  .nav-item,
  .settings-item {
    --padding-start: 16px;
    --padding-end: 16px;
    margin: 2px 8px;
  }

  .action-btn {
    height: 40px;
    font-size: 12px;
  }

  .action-btn ion-icon {
    font-size: 16px;
    margin-right: 4px;
  }

  /* Tab bar responsive */
  .tab-bar {
    height: 60px;
  }

  /* Force consistent mobile sizes */
  .tab-button ion-icon,
  .tab-button.active-tab ion-icon,
  .tab-button:active ion-icon,
  .tab-button:focus ion-icon,
  .tab-button:hover ion-icon {
    font-size: 22px !important;
    width: 22px;
    height: 22px;
  }

  .tab-button ion-label,
  .tab-button.active-tab ion-label,
  .tab-button:active ion-label,
  .tab-button:focus ion-label,
  .tab-button:hover ion-label {
    font-size: 12px !important;
  }

  .tab-badge {
    font-size: 9px;
    min-width: 15px;
    height: 15px;
    top: 3px;
    right: calc(50% - 12px);
  }
}

@media (min-width: 769px) {
  .action-btn {
    height: 44px;
    font-size: 14px;
  }

  .action-btn ion-icon {
    font-size: 20px;
  }
}

/* Hover Effects */
@media (hover: hover) {
  .nav-item:not(.active):hover {
    background: var(--customer-item-hover);
  }

  .settings-item:not(.logout):hover {
    background: var(--customer-item-hover);
  }

  .action-btn:hover {
    transform: translateY(-1px);
  }
}
</style>