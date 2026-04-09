<template>
  <ion-page class="tally-modern-inbox">
    <custom-header :title="t('inbox.title')">
      <template #sub-header>
        <div class="header-tools">
          <div class="search-wrapper">
            <ion-icon :icon="searchOutline" />
            <input v-model="searchQuery" :placeholder="t('inbox.search_placeholder')" class="minimal-input" />
          </div>
          <div class="filter-bar">
            <div
                v-for="filter in quickFilters" :key="filter.value"
                :class="['filter-pill', { active: activeFilter === filter.value }]"
                @click="activeFilter = filter.value"
            >
              {{ filter.label }}
            </div>
          </div>
        </div>
      </template>
    </custom-header>

    <ion-content :fullscreen="true">
      <ion-refresher slot="fixed" @ionRefresh="handleRefresh($event)">
        <ion-refresher-content></ion-refresher-content>
      </ion-refresher>

      <div v-if="filteredMessages.length === 0" class="empty-state-container">
        <div class="empty-box">
          <ion-icon :icon="chatboxEllipsesOutline" class="empty-icon" />
          <h3>{{ t('inbox.no_messages_title') || 'কোন মেসেজ পাওয়া যায়নি' }}</h3>
          <p>{{ t('inbox.no_messages_desc') || 'আপনার ইনবক্স এই মুহূর্তে খালি আছে।' }}</p>
          <ion-button v-if="searchQuery" fill="clear" @click="searchQuery = ''">
            Clear Search
          </ion-button>
        </div>
      </div>

      <ion-list v-else lines="none" class="msg-list-container">
        <ion-item-sliding v-for="message in filteredMessages" :key="message.id" class="msg-sliding">
          <ion-item
              button
              :detail="false"
              @click="openMessage(message)"
              :class="['edge-card', { 'is-unread': !message.read }]"
          >
            <div slot="start" class="avatar-box">
              <img v-if="message.image" :src="message.image" alt="promo" />
              <div v-else class="placeholder-icon">
                <span class="logo-txt">টালিখাতা</span>
              </div>
            </div>

            <ion-label class="content-box">
              <div class="title-row">
                <h2 class="subject-text">{{ message.subject }}</h2>
              </div>
              <p class="preview-text">{{ truncateText(message.preview, 80) }}</p>
              <div class="footer-meta">
                <span class="time-text">{{ formatTime(message.timestamp) }}</span>
                <span v-if="!message.read" class="new-dot">● {{ t('inbox.urgent') }}</span>
              </div>
            </ion-label>
          </ion-item>

          <ion-item-options side="end">
            <div class="swipe-actions">
              <ion-item-option class="btn-read" @click="toggleRead(message)">
                <ion-icon slot="icon-only" :icon="message.read ? mailOutline : mailOpenOutline" />
              </ion-item-option>
              <ion-item-option class="btn-delete" @click="deleteMessage(message)">
                <ion-icon slot="icon-only" :icon="trashOutline" />
              </ion-item-option>
            </div>
          </ion-item-options>
          <div class="card-divider"></div>
        </ion-item-sliding>
      </ion-list>

      <ion-infinite-scroll @ionInfinite="loadMoreData($event)" :disabled="!hasMoreData">
        <ion-infinite-scroll-content
            loading-spinner="bubbles"
            loading-text="লোড হচ্ছে...">
        </ion-infinite-scroll-content>
      </ion-infinite-scroll>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  IonPage, IonContent, IonList, IonItem, IonLabel, IonIcon,
  IonItemSliding, IonItemOptions, IonItemOption,
  IonRefresher, IonRefresherContent,
  IonInfiniteScroll, IonInfiniteScrollContent, IonButton
} from '@ionic/vue';
import {
  mailOutline, mailOpenOutline, trashOutline, searchOutline,
  chatboxEllipsesOutline
} from 'ionicons/icons';
import { useI18n } from 'vue-i18n';
import CustomHeader from "@/components/CustomHeader.vue";
import router from "@/router";

const { t } = useI18n();

const searchQuery = ref('');
const activeFilter = ref('all');
const hasMoreData = ref(true); // Control infinite scroll

const messages = ref<any[]>([
  { id: 1, sender: 'TallyKhata', subject: 'নতুন বছরের অফার!', preview: 'সব ব্যবসায়িক লেনদেনে পাচ্ছেন ক্যাশব্যাক। বিস্তারিত জানতে ট্যাপ করুন।', timestamp: new Date(), read: false, image: null },
  { id: 2, sender: 'Support', subject: 'আপনার একাউন্ট আপডেট', preview: 'আপনার প্রোফাইলের তথ্য আপডেট করা হয়েছে। ধন্যবাদ।', timestamp: new Date(Date.now() - 3600000), read: true, image: 'https://picsum.photos/200' },
]);

const quickFilters = computed(() => [
  { label: t('inbox.filter_all'), value: 'all' },
  { label: t('inbox.filter_unread'), value: 'unread' },
  { label: t('inbox.filter_starred'), value: 'starred' }
]);

const filteredMessages = computed(() => {
  return messages.value.filter(m => {
    const matchSearch = m.subject.toLowerCase().includes(searchQuery.value.toLowerCase());
    if (activeFilter.value === 'unread') return matchSearch && !m.read;
    return matchSearch;
  }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
});

// Refresh Logic
const handleRefresh = (event: any) => {
  setTimeout(() => {
    // Logic to reload data from API would go here
    event.target.complete();
  }, 1500);
};

// Infinite Scroll Logic
const loadMoreData = (event: any) => {
  setTimeout(() => {
    // Mocking extra data
    const newMsg = { id: Date.now(), sender: 'Old Msg', subject: 'পুরানো মেসেজ', preview: 'এটি স্ক্রল করার পর লোড হয়েছে।', timestamp: new Date(), read: true, image: null };
    messages.value.push(newMsg);

    // Stop if data limit reached
    if (messages.value.length > 20) hasMoreData.value = false;
    event.target.complete();
  }, 1000);
};

const formatTime = (date: Date) => {
  const diff = (new Date().getTime() - date.getTime()) / 1000;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
};

const truncateText = (txt: string, len: number) => txt.length > len ? txt.substring(0, len) + '...' : txt;
const openMessage = (m: any) => { m.read = true; router.push(`/inbox/details/${m.id}`); };
const toggleRead = (m: any) => m.read = !m.read;
const deleteMessage = (m: any) => messages.value = messages.value.filter(msg => msg.id !== m.id);
</script>

<style scoped>
.msg-list-container {
  padding: 0;
  background: transparent;
}

/* Empty State Styling */
.empty-state-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 60vh;
  text-align: center;
  padding: 20px;
}

.empty-icon {
  font-size: 80px;
  color: var(--ion-color-step-300, #ccc);
  margin-bottom: 15px;
}

.empty-box h3 {
  font-size: 20px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0;
}

.empty-box p {
  color: var(--medium-color);
  margin-top: 8px;
}

/* Base Card Style */
.edge-card {
  --background: var(--ion-background-color);
  --padding-start: 16px;
  --padding-top: 14px;
  --padding-bottom: 14px;
  --inner-padding-end: 16px;
  transition: all 0.2s ease;
}

/* --- UNREAD HIGHLIGHT --- */
.is-unread {
  --background: color-mix(in srgb, var(--ion-color-primary) 6%, transparent) !important;
}

.new-dot {
  color: var(--ion-color-primary);
  font-size: 11px;
  font-weight: 700;
  margin-left: 8px;
}

/* Avatar Styling */
.avatar-box {
  width: 70px; height: 70px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--ion-color-primary) 10%, #fff0f5);
  display: flex; align-items: center; justify-content: center;
  margin-right: 14px;
  border: 1px solid var(--ion-color-primary);
}
.avatar-box img { width: 100%; height: 100%; object-fit: cover; border-radius: 12px; }
.logo-txt { font-size: 10px; color: #d81b60; font-weight: 900; }

/* Content Typography */
.subject-text {
  font-size: 17px;
  font-weight: 700;
  color: var(--ion-text-color);
  line-height: 1.3;
  margin-bottom: 4px;
}

.is-unread .subject-text {
  color: var(--ion-color-primary);
  font-weight: 800;
}

.preview-text {
  font-size: 14px;
  color: var(--medium-color);
  line-height: 1.4;
  margin-bottom: 6px;
}

.time-text { font-size: 11px; color: var(--medium-color); }

.card-divider {
  height: 1px;
  margin-left: 16px;
  border-bottom: 1px dashed var(--ion-border-color);
  opacity: 0.5;
}

/* Swipe Actions */
.swipe-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-right: 16px;
}

.btn-read, .btn-delete {
  --background: transparent;
  width: 44px; height: 44px;
  border-radius: 50%;
  color: white;
}
.btn-read { background: var(--ion-color-primary); }
.btn-delete { background: var(--danger-color); }

/* Dark Mode Adjustment */
@media (prefers-color-scheme: dark) {
  .is-unread {
    --background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent) !important;
  }
}
</style>