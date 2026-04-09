<script setup>
import { ref, watch, defineExpose } from 'vue';
import { useRouter } from 'vue-router';
import {IonHeader, IonToolbar, IonIcon} from '@ionic/vue';
import { mailOutline, helpCircleOutline} from 'ionicons/icons';
import qb from '@/services';
import Loader from "@/components/Loader.vue";

import {useLocale, appStore} from '@/lib';
const {user} = {...appStore().useGetters('user')};

// ================= PROPS =================
const props = defineProps({
  title: { type: String, default: 'NULL' },
  shopName: { type: String, default: 'NULL' },
  unreadCount: { type: Number, default: 0 },
  showInbox: { type: Boolean, default: true },
  inboxRoute: { type: String, default: '/inbox' },
});

const emit = defineEmits(['shop-modal-open', 'shop-modal-close', 'shop-selected', 'notification-update', 'custom-action', 'help-click']);
const router = useRouter();
const { t } = useLocale()
const store = appStore();

const localUnreadCount = ref(props.unreadCount);
const shops = ref([]);

watch(() => props.unreadCount, (val) => localUnreadCount.value = val);


const onInboxClick = () => { localUnreadCount.value = 0; emit('notification-update', 0); if (props.inboxRoute) router.push(props.inboxRoute); };
const onHelpClick = () => { emit('help-click'); };

</script>

<template>
  <ion-header class="ion-no-border">
    <ion-toolbar class="custom-main-toolbar">
      <div class="header-flex">
        <div class="header-left" >
          <div class="biz-name-truncate">
            <h1 class="biz-name">{{ user.name }}</h1>
          </div>
        </div>

        <div class="header-right">
          <div class="icon-btn inbox-btn" @click="onInboxClick">
            <ion-icon :icon="mailOutline"></ion-icon>
            <span class="badge-mini" v-if="localUnreadCount > 0">{{ localUnreadCount }}</span>
          </div>
          <div class="icon-btn help-btn" @click="onHelpClick">
            <ion-icon :icon="helpCircleOutline"></ion-icon>
          </div>
        </div>
      </div>
    </ion-toolbar>
  </ion-header>
  <loader v-if="store.loading"/>
</template>

<style scoped>
.custom-main-toolbar {
  --background: var(--header-background);
  padding: calc(env(safe-area-inset-top) + 6px) 16px 8px 16px;
}

.header-flex {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-right: 20px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  border: 1px solid var(--border-color);
  padding: 5px 12px;
  border-radius: 10px;
  background: var(--ion-background-color);
  max-width: 65%;
}

.biz-name-truncate {
  overflow: hidden;
  display: flex;
}

.biz-name {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-bold);
  color: var(--ion-text-color);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.biz-chevron {
  font-size: 16px;
  color: var(--ion-text-color);
  flex-shrink: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.icon-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.icon-btn ion-icon {
  font-size: 26px;
  color: var(--ion-color-primary);
}

.badge-mini {
  position: absolute;
  top: -4px;
  right: -4px;
  background: var(--ion-color-primary);
  color: var(--ion-color-primary-contrast);
  font-size: 10px;
  font-weight: bold;
  height: 16px;
  min-width: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
}

/* Modal and list styles remain original */
.business-modal {
  --background: var(--modal-background);
  --border-radius: var(--radius-xl) var(--radius-xl) 0 0;
}

.modal-root {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--modal-background);
}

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
}

.action-ico {
  font-size: 24px;
  color: var(--ion-color-primary);
  cursor: pointer;
}
.action-ico-cros {
  font-size: 24px;
  color: var(--ion-color-danger);
  cursor: pointer;
}

.modal-body-content {
  --background: transparent;
}

.shop-row-container {
  margin-bottom: 4px;
}

.shop-main-ui {
  display: flex;
  align-items: center;
  gap: var(--space-lg);
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  transition: background 0.2s ease;
  cursor: pointer;
}

.active-shop-bg {
  background: color-mix(in srgb, var(--ion-color-primary) 12%, transparent);
}

.shop-avatar {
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

.shop-info-ui {
  flex: 1;
}

.shop-info-ui h3 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-medium);
  margin: 0;
  color: var(--modal-text);
}

.active-shop-text {
  color: var(--ion-color-primary) !important;
  font-weight: var(--font-weight-bold) !important;
}

.stats-row {
  display: flex;
  gap: var(--space-lg);
  margin-top: 4px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-size-xs);
  color: var(--stat-label-color);
}

.selection-indicator {
  display: flex;
  align-items: center;
}

.check-mark {
  color: var(--ion-color-primary);
  font-size: 22px;
}

.separator-dashed {
  height: 1px;
  border-bottom: 1px dashed var(--divider-color);
  margin: 4px 14px 0;
  opacity: 0.5;
}

.bottom-action {
  padding: 20px 0 40px;
}

.add-shop-btn {
  --color: var(--ion-color-primary);
  font-weight: var(--font-weight-bold);
  --padding: 10px;
  margin: 15px;
  border: 1px solid var(--ion-color-primary);
  border-radius: var(--radius-md);
}

.loader-box {
  display: flex;
  justify-content: center;
  padding: 40px;
}
</style>