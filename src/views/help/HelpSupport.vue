<template>
  <ion-page>
    <custom-header :title="t('support.title')" />

    <ion-content class="ion-padding custom-content">
      <div class="support-hero">
        <div class="hero-icon-wrapper">
          <ion-icon :icon="chatbubblesOutline" class="hero-icon"></ion-icon>
        </div>
        <h1 class="hero-title">{{ t('support.how_can_we_help') }}</h1>
        <p class="hero-subtitle">{{ t('support.subtitle') }}</p>
      </div>

      <div class="contact-grid">
        <div class="contact-card" @click="contactVia('whatsapp')">
          <div class="c-icon whatsapp-bg">
            <ion-icon :icon="logoWhatsapp"></ion-icon>
          </div>
          <span>{{ t('support.whatsapp') }}</span>
        </div>

        <div class="contact-card" @click="contactVia('call')">
          <div class="c-icon phone-bg">
            <ion-icon :icon="callOutline"></ion-icon>
          </div>
          <span>{{ t('support.call_us') }}</span>
        </div>

        <div class="contact-card" @click="contactVia('email')">
          <div class="c-icon email-bg">
            <ion-icon :icon="mailOutline"></ion-icon>
          </div>
          <span>{{ t('support.email') }}</span>
        </div>
      </div>

      <div class="faq-section">
        <div class="section-header">
          <h2 class="section-label">{{ t('support.faqs') }}</h2>
          <ion-button fill="clear" size="small">{{ t('support.view_all') }}</ion-button>
        </div>

        <div class="faq-list">
          <div
              v-for="(faq, index) in faqs"
              :key="index"
              class="faq-item"
              :class="{ 'faq-open': activeFaq === index }"
              @click="toggleFaq(index)"
          >
            <div class="faq-question">
              <span>{{ faq.question }}</span>
              <ion-icon :icon="activeFaq === index ? chevronUpOutline : chevronDownOutline"></ion-icon>
            </div>
            <div class="faq-answer" v-if="activeFaq === index">
              <p>{{ faq.answer }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="more-options">
        <div class="option-row" @click="openLink('guide')">
          <ion-icon :icon="bookOutline" class="opt-icon"></ion-icon>
          <div class="opt-content">
            <h3>{{ t('support.user_guide') }}</h3>
            <p>{{ t('support.user_guide_desc') }}</p>
          </div>
          <ion-icon :icon="chevronForwardOutline" class="opt-arrow"></ion-icon>
        </div>

        <div class="option-row" @click="openLink('video')">
          <ion-icon :icon="videocamOutline" class="opt-icon"></ion-icon>
          <div class="opt-content">
            <h3>{{ t('support.video_tutorials') }}</h3>
            <p>{{ t('support.video_desc') }}</p>
          </div>
          <ion-icon :icon="chevronForwardOutline" class="opt-arrow"></ion-icon>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import {
  IonPage, IonContent, IonIcon, IonButton
} from '@ionic/vue';
import {
  chatbubblesOutline, logoWhatsapp, callOutline, mailOutline,
  chevronDownOutline, chevronUpOutline, bookOutline,
  videocamOutline, chevronForwardOutline
} from 'ionicons/icons';
import { CustomHeader } from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

const { t } = useLocale();
const activeFaq = ref(null);

const faqs = ref([
  { question: 'How to add a product?', answer: 'Go to Inventory > Add Product and fill in the details.' },
  { question: 'Is my data secure?', answer: 'Yes, we use industry-standard encryption to protect your data.' },
  { question: 'How to change business info?', answer: 'Go to Profile > Business Information to edit details.' }
]);

const toggleFaq = (index) => {
  activeFaq.value = activeFaq.value === index ? null : index;
};

const contactVia = (method) => {
  if (method === 'whatsapp') window.open('https://wa.me/8801XXXXXXXXX', '_blank');
  if (method === 'call') window.open('tel:+8801XXXXXXXXX');
  if (method === 'email') window.open('mailto:support@app.com');
};
</script>

<style scoped>
.custom-content { --background: var(--ion-background-color); }

/* Hero Section */
.support-hero { text-align: center; padding: 40px 20px; }
.hero-icon-wrapper {
  width: 80px; height: 80px; background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent);
  border-radius: 30px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px;
}
.hero-icon { font-size: 40px; color: var(--ion-color-primary); }
.hero-title { font-size: 24px; font-weight: 800; color: var(--ion-text-color); margin: 0; }
.hero-subtitle { font-size: 14px; color: var(--stat-label-color); margin-top: 8px; }

/* Contact Grid */
.contact-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 35px; }
.contact-card {
  background: var(--card-background); border: 1px solid var(--card-border);
  border-radius: 20px; padding: 15px 10px; display: flex; flex-direction: column;
  align-items: center; gap: 10px; cursor: pointer; transition: 0.2s;
}
.contact-card:active { transform: scale(0.95); }
.c-icon { width: 45px; height: 45px; border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 22px; color: white; }
.whatsapp-bg { background: #25D366; }
.phone-bg { background: #3880ff; }
.email-bg { background: #ff9500; }
.contact-card span { font-size: 12px; font-weight: 700; color: var(--ion-text-color); }

/* FAQ Section */
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
.section-label { font-size: 18px; font-weight: 800; margin: 0; }

.faq-list { display: flex; flex-direction: column; gap: 10px; }
.faq-item { background: var(--card-background); border: 1px solid var(--card-border); border-radius: 16px; padding: 16px; overflow: hidden; }
.faq-question { display: flex; justify-content: space-between; align-items: center; font-weight: 600; font-size: 14px; color: var(--ion-text-color); }
.faq-answer { margin-top: 12px; font-size: 13px; color: var(--stat-label-color); line-height: 1.5; border-top: 1px solid var(--divider-color); padding-top: 10px; }

/* More Options */
.more-options { margin-top: 30px; display: flex; flex-direction: column; gap: 12px; padding-bottom: 30px; }
.option-row {
  background: var(--ion-item-background); border-radius: 18px; padding: 15px;
  display: flex; align-items: center; gap: 15px; border: 1px solid var(--card-border);
}
.opt-icon { font-size: 24px; color: var(--ion-color-primary); }
.opt-content { flex: 1; }
.opt-content h3 { font-size: 15px; font-weight: 700; margin: 0; color: var(--ion-text-color); }
.opt-content p { font-size: 12px; color: var(--stat-label-color); margin: 2px 0 0; }
.opt-arrow { font-size: 18px; color: var(--icon-color); opacity: 0.5; }
</style>