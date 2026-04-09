<template>
  <ion-page class="details-page">
    <ion-header class="ion-no-border">
      <ion-toolbar class="transparent-toolbar">
        <ion-buttons slot="start">
          <ion-avatar class="header-avatar">
            <img src="https://i.pravatar.cc/100" />
          </ion-avatar>
        </ion-buttons>
        <div class="user-meta">
          <span class="user-name">Zakir Jarir</span>
          <div class="balance-pill">
            <div class="pill-icon">৳</div>
            <span>ব্যালেন্স দেখুন</span>
          </div>
        </div>
        <ion-buttons slot="end">
          <ion-button>
            <ion-icon :icon="searchOutline" class="header-icon"></ion-icon>
          </ion-button>
          <ion-button>
            <div class="bkash-logo-white">
              <img src="https://www.logo.wine/a/logo/BKash/BKash-Icon-Logo.wine.svg" />
            </div>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" :scroll-events="true">
      <div class="parallax-header">
        <div class="pink-bg"></div>
      </div>

      <div class="content-wrapper">
        <div class="main-services-card">
          <ion-grid>
            <ion-row>
              <ion-col size="3" v-for="s in services" :key="s.label">
                <div class="service-item">
                  <div class="icon-img">
                    <img :src="s.icon" />
                  </div>
                  <p>{{ s.label }}</p>
                </div>
              </ion-col>
            </ion-row>
          </ion-grid>
          <div class="see-more">
            <span>আরো দেখুন</span>
            <ion-icon :icon="chevronDownOutline"></ion-icon>
          </div>
        </div>

        <div class="section-header">
          <h3>আমার বিকাশ</h3>
        </div>

        <div class="horizontal-scroll">
          <div class="quick-card" v-for="i in 3" :key="i">
            <ion-icon :icon="phonePortraitOutline" class="q-icon"></ion-icon>
            <span>মোবাইল রিচার্জ</span>
          </div>
        </div>

        <div class="promo-banner">
          <img src="https://via.placeholder.com/600x250/e2136e/ffffff?text=bKash+Offers" alt="Offer" />
        </div>

        <div class="scroll-spacer"></div>
      </div>
    </ion-content>

    <div class="custom-tab-bar">
      <div class="tab-item active">
        <ion-icon :icon="homeOutline"></ion-icon>
        <span>হোম</span>
      </div>
      <div class="tab-item">
        <ion-icon :icon="walletOutline"></ion-icon>
        <span>লেনদেন</span>
      </div>
      <div class="qr-fab">
        <div class="qr-btn">
          <ion-icon :icon="qrCodeOutline"></ion-icon>
        </div>
        <span>QR স্ক্যান</span>
      </div>
      <div class="tab-item">
        <ion-icon :icon="mailOutline"></ion-icon>
        <span>ইনবক্স</span>
      </div>
    </div>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonHeader, IonToolbar, IonButtons, IonContent, IonAvatar, IonIcon, IonGrid, IonRow, IonCol, IonButton } from '@ionic/vue';
import { searchOutline, chevronDownOutline, phonePortraitOutline, homeOutline, walletOutline, qrCodeOutline, mailOutline } from 'ionicons/icons';

const services = [
  { label: 'সেন্ড মানি', icon: 'https://cdn-icons-png.flaticon.com/512/639/639365.png' },
  { label: 'রিচার্জ', icon: 'https://cdn-icons-png.flaticon.com/512/3588/3588613.png' },
  { label: 'ক্যাশ আউট', icon: 'https://cdn-icons-png.flaticon.com/512/2721/2721121.png' },
  { label: 'পেমেন্ট', icon: 'https://cdn-icons-png.flaticon.com/512/1019/1019607.png' },
];
</script>

<style scoped>
/* Header Setup */
.transparent-toolbar {
  --background: #e2136e;
  --color: #fff;
  padding-top: 10px;
}

.header-avatar {
  width: 40px;
  height: 40px;
  border: 1.5px solid #fff;
  margin-left: 10px;
}

.user-meta {
  margin-left: 12px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  display: block;
}

.balance-pill {
  background: #fff;
  color: #e2136e;
  border-radius: 20px;
  padding: 2px 10px 2px 4px;
  font-size: 11px;
  display: flex;
  align-items: center;
  margin-top: 2px;
  font-weight: bold;
}

.pill-icon {
  background: #e2136e;
  color: #fff;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 5px;
  font-size: 10px;
}

.bkash-logo-white {
  background: #fff;
  width: 32px;
  height: 32px;
  border-radius: 6px;
  padding: 4px;
}

/* Parallax Area */
.parallax-header {
  position: sticky;
  top: 0;
  z-index: 1;
  height: 80px;
  width: 100%;
}

.pink-bg {
  width: 100%;
  height: 100%;
  background: #e2136e;
}

/* Overlapping Content */
.content-wrapper {
  position: relative;
  z-index: 10;
  background: #f5f5f5; /* Light background for the body */
  padding: 0 15px;
  border-radius: 20px 20px 0 0;
  margin-top: -30px; /* Pulls content over the pink bg */
  min-height: 100vh;
}

.main-services-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  margin-top: 0;
  padding: 10px 0;
}

.service-item {
  text-align: center;
}

.icon-img img {
  width: 35px;
  margin-bottom: 5px;
}

.service-item p {
  font-size: 12px;
  color: #333;
  margin: 0;
}

.see-more {
  border-top: 1px solid #f0f0f0;
  text-align: center;
  padding: 10px;
  color: #e2136e;
  font-size: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

/* Horizontal Scroll Section */
.section-header h3 {
  font-size: 15px;
  font-weight: bold;
  margin: 20px 0 10px 0;
}

.horizontal-scroll {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding-bottom: 10px;
}

.quick-card {
  background: #fff;
  border: 1px solid #eee;
  padding: 12px;
  border-radius: 10px;
  min-width: 140px;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
}

.q-icon {
  color: #e2136e;
  font-size: 18px;
}

.promo-banner {
  margin-top: 20px;
  border-radius: 12px;
  overflow: hidden;
}

/* Bottom Nav Style */
.custom-tab-bar {
  position: fixed;
  bottom: 0;
  width: 100%;
  background: #fff;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 70px;
  border-top: 1px solid #eee;
  padding-bottom: 10px;
}

.tab-item {
  text-align: center;
  color: #999;
}

.tab-item.active { color: #e2136e; }

.tab-item ion-icon { font-size: 24px; }
.tab-item span { font-size: 11px; display: block; }

.qr-fab {
  margin-top: -40px;
  text-align: center;
}

.qr-btn {
  background: #e2136e;
  color: #fff;
  width: 55px;
  height: 55px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 30px;
  box-shadow: 0 4px 10px rgba(226, 19, 110, 0.4);
}

.qr-fab span {
  font-size: 11px;
  color: #e2136e;
  font-weight: bold;
  display: block;
  margin-top: 5px;
}

.scroll-spacer { height: 120px; }
</style>