<template>
  <ion-page>
    <custom-header :title="t('about.title')" />

    <ion-content class="ion-padding custom-content">
      <div class="about-hero">
        <div class="logo-wrapper">
          <div class="icon-brand-box">
            <ion-icon :icon="businessOutline" class="brand-icon"></ion-icon>
          </div>
        </div>
        <h1 class="app-name">{{ t('about.app_name') }}</h1>
        <p class="app-version">{{ t('about.version') }} 2.4.0 (Stable)</p>
      </div>

      <div class="mission-card">
        <div class="mission-header">
          <ion-icon :icon="rocketOutline" class="mission-icon"></ion-icon>
          <h2>{{ t('about.our_mission') }}</h2>
        </div>
        <p class="mission-text">{{ t('about.mission_desc') }}</p>
      </div>

      <div class="info-list">
        <div class="info-row" @click="openLink('terms')">
          <div class="row-icon blue">
            <ion-icon :icon="documentTextOutline"></ion-icon>
          </div>
          <span>{{ t('about.terms_conditions') }}</span>
          <ion-icon :icon="chevronForwardOutline" class="arrow"></ion-icon>
        </div>

        <div class="info-row" @click="openLink('privacy')">
          <div class="row-icon purple">
            <ion-icon :icon="shieldCheckmarkOutline"></ion-icon>
          </div>
          <span>{{ t('about.privacy_policy') }}</span>
          <ion-icon :icon="chevronForwardOutline" class="arrow"></ion-icon>
        </div>

        <div class="info-row" @click="openLink('website')">
          <div class="row-icon orange">
            <ion-icon :icon="globeOutline"></ion-icon>
          </div>
          <span>{{ t('about.official_website') }}</span>
          <ion-icon :icon="chevronForwardOutline" class="arrow"></ion-icon>
        </div>
      </div>

      <div class="social-section">
        <p class="social-label">{{ t('about.follow_us') }}</p>
        <div class="social-icons">
          <div class="social-btn fb" @click="openSocial('fb')">
            <ion-icon :icon="logoFacebook"></ion-icon>
          </div>
          <div class="social-btn x" @click="openSocial('x')">
            <ion-icon :icon="logoTwitter"></ion-icon>
          </div>
          <div class="social-btn insta" @click="openSocial('insta')">
            <ion-icon :icon="logoInstagram"></ion-icon>
          </div>
          <div class="social-btn youtube" @click="openSocial('yt')">
            <ion-icon :icon="logoYoutube"></ion-icon>
          </div>
        </div>
      </div>

      <div class="about-footer">
        <p>© 2026 {{ t('about.company_name') }}</p>
        <p>{{ t('about.made_with') }} <ion-icon :icon="heart" color="danger"></ion-icon> in Bangladesh</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { IonPage, IonContent, IonIcon } from '@ionic/vue';
import {
  businessOutline, rocketOutline, documentTextOutline,
  shieldCheckmarkOutline, globeOutline, chevronForwardOutline,
  logoFacebook, logoTwitter, logoInstagram, logoYoutube, heart
} from 'ionicons/icons';
import { CustomHeader } from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

// যদি ইমেজ ব্যবহার করতে চান তবে নিচের লাইনটি আনকমেন্ট করুন
// import appLogo from '@/assets/logo.png';

const { t } = useLocale();

const openLink = (type) => {
  console.log("Opening link for:", type);
};

const openSocial = (platform) => {
  console.log("Opening social for:", platform);
};
</script>

<style scoped>
.custom-content { --background: var(--ion-background-color); }

/* Hero Section */
.about-hero { text-align: center; padding: 40px 0 30px; }
.logo-wrapper {
  width: 90px; height: 90px; background: var(--card-background);
  border-radius: 26px; display: inline-flex; align-items: center; justify-content: center;
  margin-bottom: 15px; box-shadow: var(--shadow-md); border: 1px solid var(--card-border);
}
.icon-brand-box {
  width: 65px; height: 65px; background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
  border-radius: 18px; display: flex; align-items: center; justify-content: center;
}
.brand-icon { font-size: 40px; color: var(--ion-color-primary); }

.app-name { font-size: 24px; font-weight: 800; color: var(--ion-text-color); margin: 0; }
.app-version { font-size: 13px; color: var(--stat-label-color); margin-top: 5px; font-weight: 600; }

/* Mission Card */
.mission-card {
  background: linear-gradient(135deg, var(--ion-color-primary), #ff8b5e);
  border-radius: 24px; padding: 22px; color: white; margin-bottom: 30px;
  box-shadow: 0 10px 25px rgba(var(--ion-color-primary-rgb), 0.25);
}
.mission-header { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; }
.mission-icon { font-size: 26px; }
.mission-header h2 { font-size: 19px; font-weight: 800; margin: 0; letter-spacing: 0.5px; }
.mission-text { font-size: 14px; line-height: 1.6; opacity: 0.95; font-weight: 500; }

/* Info Rows */
.info-list { display: flex; flex-direction: column; gap: 12px; margin-bottom: 40px; }
.info-row {
  background: var(--card-background); border: 1px solid var(--card-border);
  padding: 16px; border-radius: 20px; display: flex; align-items: center; gap: 15px;
  transition: background 0.2s;
}
.info-row:active { background: var(--customer-item-hover); }

.row-icon { width: 42px; height: 42px; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 22px; }
.row-icon.blue { background: #eef4ff; color: #3880ff; }
.row-icon.purple { background: #f4eeff; color: #8c52ff; }
.row-icon.orange { background: #fff4ee; color: #ff9500; }

.info-row span { flex: 1; font-size: 15px; font-weight: 700; color: var(--ion-text-color); }
.arrow { color: var(--icon-color); opacity: 0.4; font-size: 18px; }

/* Social Section */
.social-section { text-align: center; margin-bottom: 40px; }
.social-label { font-size: 12px; color: var(--stat-label-color); font-weight: 800; margin-bottom: 18px; text-transform: uppercase; letter-spacing: 1.5px; }
.social-icons { display: flex; justify-content: center; gap: 15px; }
.social-btn {
  width: 50px; height: 50px; border-radius: 16px; display: flex;
  align-items: center; justify-content: center; font-size: 26px; color: white;
  box-shadow: 0 6px 15px rgba(0,0,0,0.1); transition: transform 0.2s;
}
.social-btn:active { transform: scale(0.9); }

.fb { background: #1877F2; }
.x { background: #000000; }
.insta { background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); }
.youtube { background: #FF0000; }

/* Footer */
.about-footer { text-align: center; color: var(--stat-label-color); font-size: 12px; margin-bottom: 20px; }
.about-footer p { margin: 4px 0; font-weight: 600; }
</style>