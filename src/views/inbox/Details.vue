<template>
  <ion-page class="details-page">
    <ion-header class="ion-no-border">
      <ion-toolbar class="transparent-toolbar">
        <ion-buttons slot="start">
          <ion-back-button default-href="/inbox" :text="''" class="back-btn"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ t('inbox.details_title') }}</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="toggleStar">
            <ion-icon :icon="isStarred ? star : starOutline" :class="{ 'starred': isStarred }"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" :scroll-events="true">
      <div class="parallax-header">
        <div class="media-container">
          <template v-if="message?.mediaType === 'video'">
            <video controls class="media-content" poster="https://picsum.photos/800/450">
              <source :src="message?.mediaUrl" type="video/mp4">
            </video>
          </template>
          <template v-else>
            <img :src="message?.mediaUrl || 'https://picsum.photos/800/450'" class="media-content" alt="Attachment" />
          </template>
          <div class="media-overlay"></div>
        </div>
      </div>

      <div class="content-wrapper">
        <div class="meta-row">
          <ion-badge :class="`badge-${message?.priority}`">
            {{ t(`inbox.priorities.${message?.priority}`) }}
          </ion-badge>
          <span class="timestamp">{{ formatDateTime(message?.timestamp) }}</span>
        </div>

        <h1 class="message-title">{{ message?.subject }}</h1>

        <div class="sender-box">
          <div class="sender-avatar">
            {{ message?.sender?.charAt(0) }}
          </div>
          <div class="sender-info">
            <h4>{{ message?.sender }}</h4>
            <p>{{ message?.senderEmail || 'customer@example.com' }}</p>
          </div>
        </div>

        <div class="divider"></div>

        <div class="message-body">
          <p>{{ message?.description }}</p>
        </div>

        <div v-if="message?.attachments?.length" class="attachment-list">
          <div v-for="file in message.attachments" :key="file.id" class="file-card">
            <ion-icon :icon="documentTextOutline"></ion-icon>
            <span>{{ file.name }}</span>
          </div>
        </div>

        <div class="scroll-spacer"></div>
      </div>
    </ion-content>

    <my-footer>
      <div class="action-bar">
        <ion-button expand="block" class="main-btn" @click="handleReply">
          <ion-icon slot="start" :icon="arrowUndoOutline"></ion-icon>
          {{ t('inbox.reply') }}
        </ion-button>
        <div class="secondary-actions">
          <ion-button fill="clear" color="medium" @click="handleShare">
            <ion-icon slot="icon-only" :icon="shareSocialOutline"></ion-icon>
          </ion-button>
          <ion-button fill="clear" color="danger" @click="handleDelete">
            <ion-icon slot="icon-only" :icon="trashOutline"></ion-icon>
          </ion-button>
        </div>
      </div>
    </my-footer>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {
  IonPage, IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle,
  IonContent, IonIcon, IonButton, IonBadge
} from '@ionic/vue';
import {
  star, starOutline, shareSocialOutline, trashOutline,
  arrowUndoOutline, documentTextOutline
} from 'ionicons/icons';
import { useI18n } from 'vue-i18n';
import MyFooter from "@/components/MyFooter.vue";

const { t } = useI18n();
const route = useRoute();
const isStarred = ref(false);
const message = ref<any>(null);

const toggleStar = () => (isStarred.value = !isStarred.value);

const formatDateTime = (date: Date) => {
  if (!date) return '';
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
};

onMounted(() => {
  // Mocking data - replace with API call using route.params.id
  message.value = {
    id: route.params.id,
    subject: "Update regarding your order #8812",
    sender: "Rakib Hasan",
    senderEmail: "rakib.h@example.com",
    description: "Dear Customer, your order has been processed and is ready for shipment. We have attached the video of the quality check for your reference. If you have any questions, feel free to reply.",
    timestamp: new Date(),
    priority: "high",
    mediaType: "image",
    mediaUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=1000&auto=format&fit=crop",
    attachments: [{ id: 1, name: 'invoice_8812.pdf' }]
  };
});

const handleReply = () => console.log('Reply clicked');
const handleShare = () => console.log('Share clicked');
const handleDelete = () => console.log('Delete clicked');
</script>

<style scoped>
/* Header styling with higher Z-Index to stay above media */
.transparent-toolbar {
  --background: transparent;
  --color: #fff;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 100;
}

.back-btn {
  --color: #fff; /* White back button for visibility on media */
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
}

/* Parallax Header Setup */
.parallax-header {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 40vh; /* Fixed height for the media portion */
  width: 100%;
}

.media-container {
  width: 100%;
  height: 100%;
  position: relative;
  background: #000;
}

.media-content {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(to top, rgba(0,0,0,0.4), transparent);
}

/* Overlapping content wrapper */
.content-wrapper {
  position: relative;
  z-index: 10; /* Ensures content slides OVER the media */
  background: var(--ion-background-color);
  padding: 30px 20px;
  border-radius: 25px 25px 0 0; /* Rounded top for modern overlap look */
  margin-top: -50px; /* This pulls the content up over the image */
  box-shadow: 0 -10px 30px rgba(0, 0, 0, 0.08);
  min-height: 70vh;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.timestamp {
  font-size: 12px;
  color: var(--medium-color);
}

.message-title {
  font-size: 26px;
  font-weight: 800;
  color: var(--ion-text-color);
  margin: 0 0 20px 0;
  line-height: 1.2;
}

/* Sender Info Box */
.sender-box {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}

.sender-avatar {
  width: 48px;
  height: 48px;
  background: var(--ion-color-primary);
  color: #fff;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 20px;
}

.sender-info h4 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--ion-text-color);
}

.sender-info p {
  margin: 0;
  font-size: 13px;
  color: var(--medium-color);
}

.divider {
  height: 1px;
  background: var(--ion-border-color);
  margin-bottom: 24px;
  opacity: 0.6;
}

.message-body {
  font-size: 16px;
  line-height: 1.6;
  color: var(--ion-text-color);
}

/* Action bar at the bottom */
.action-bar {
  padding: 12px 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--ion-background-color);
  border-top: 1px solid var(--ion-border-color);
}

.main-btn {
  flex: 1;
  --border-radius: 14px;
  --background: var(--ion-color-primary);
  font-weight: 700;
  height: 50px;
}

.starred {
  color: #ffd700;
}

.badge-high { --background: var(--ion-color-danger); --color: #fff; }

.scroll-spacer {
  height: 100px; /* Ensures user can scroll past the bottom content */
}

</style>