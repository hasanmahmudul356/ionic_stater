<template>
  <ion-page>
    <custom-header :title="t('subscription.title')" />

    <ion-content class="ion-padding custom-content">
      <div class="bg-gradient-blob"></div>

      <div class="promo-section">
        <h1 class="main-title">{{ t('subscription.upgrade_pro') }}</h1>
        <p class="sub-title">{{ t('subscription.unlock_features') }}</p>
      </div>

      <div class="billing-container">
        <div class="toggle-wrapper" :class="{ 'is-yearly': isYearly }">
          <div class="toggle-bg"></div>
          <button class="toggle-btn" @click="isYearly = false">{{ t('subscription.monthly') }}</button>
          <button class="toggle-btn" @click="isYearly = true">
            {{ t('subscription.yearly') }}
            <span class="save-tag">SAVE 20%</span>
          </button>
        </div>
      </div>

      <div class="plans-stack">

        <div class="plan-card pro-card">
          <div class="popular-badge">{{ t('subscription.most_popular') }}</div>

          <div class="plan-info">
            <div class="icon-circle">
              <ion-icon :icon="diamondOutline"></ion-icon>
            </div>
            <div class="name-price">
              <h2 class="plan-name">{{ t('subscription.pro_plan') }}</h2>
              <div class="price">
                <span class="currency">৳</span>
                <span class="amount">{{ isYearly ? '4,500' : '450' }}</span>
                <span class="duration">/{{ isYearly ? t('subscription.year') : t('subscription.month') }}</span>
              </div>
            </div>
          </div>

          <div class="features-grid">
            <div class="feature-item">
              <div class="check-box"><ion-icon :icon="checkmark"></ion-icon></div>
              <span>Unlimited Products</span>
            </div>
            <div class="feature-item">
              <div class="check-box"><ion-icon :icon="checkmark"></ion-icon></div>
              <span>Multi-Staff Access</span>
            </div>
            <div class="feature-item">
              <div class="check-box"><ion-icon :icon="checkmark"></ion-icon></div>
              <span>Advanced Analytics</span>
            </div>
            <div class="feature-item">
              <div class="check-box"><ion-icon :icon="checkmark"></ion-icon></div>
              <span>Priority Support</span>
            </div>
          </div>

          <ion-button expand="block" class="subscribe-btn" @click="handleSubscribe">
            {{ t('subscription.upgrade_now') }}
            <ion-icon slot="end" :icon="arrowForwardOutline"></ion-icon>
          </ion-button>
        </div>

        <div class="plan-card basic-card">
          <div class="basic-header">
            <div>
              <h3 class="plan-name-small">{{ t('subscription.free_plan') }}</h3>
              <p class="plan-desc">Perfect for beginners</p>
            </div>
            <div class="basic-price">৳0</div>
          </div>
          <ion-button expand="block" fill="clear" class="current-btn">
            {{ t('subscription.current_plan') }}
          </ion-button>
        </div>

      </div>

      <div class="footer-note">
        <ion-icon :icon="lockClosedOutline"></ion-icon>
        <p>{{ t('subscription.secure_payment') }}</p>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref } from 'vue';
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/vue';
import {
  checkmark, diamondOutline, arrowForwardOutline, lockClosedOutline
} from 'ionicons/icons';
import { CustomHeader } from "@/components/index.js";
import { useLocale } from "@/lib/index.js";

const { t } = useLocale();
const isYearly = ref(false);

const handleSubscribe = () => {
  // Logic for payment
};
</script>

<style scoped>
.custom-content {
  --background: var(--ion-background-color);
  position: relative;
  overflow: hidden;
}

/* Background Decoration */
.bg-gradient-blob {
  position: absolute; top: -100px; right: -50px;
  width: 250px; height: 250px;
  background: radial-gradient(circle, var(--ion-color-primary-tint) 0%, transparent 70%);
  filter: blur(50px); opacity: 0.15; z-index: 0;
}

/* Promo Title */
.promo-section { text-align: center; margin: 20px 0 30px; position: relative; z-index: 1; }
.main-title { font-size: 28px; font-weight: 800; color: var(--ion-text-color); }
.sub-title { font-size: 15px; color: var(--stat-label-color); margin-top: 5px; }

/* Billing Switcher */
.billing-container { display: flex; justify-content: center; margin-bottom: 30px; }
.toggle-wrapper {
  background: var(--ion-item-background);
  border: 1px solid var(--divider-color);
  padding: 4px; border-radius: 16px;
  display: flex; position: relative; width: 280px;
}
.toggle-bg {
  position: absolute; top: 4px; left: 4px;
  width: calc(50% - 4px); height: calc(100% - 8px);
  background: var(--ion-color-primary);
  border-radius: 12px; transition: 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 10px rgba(var(--ion-color-primary-rgb), 0.3);
}
.is-yearly .toggle-bg { transform: translateX(100%); }

.toggle-btn {
  flex: 1; border: none; background: none; padding: 10px;
  font-size: 13px; font-weight: 700; color: var(--stat-label-color);
  z-index: 1; transition: 0.3s;
}
.is-yearly .toggle-btn:last-child,
:not(.is-yearly) .toggle-btn:first-child { color: white; }

.save-tag {
  display: block; font-size: 8px; color: #fff; opacity: 0.9;
}

/* Plans Stack */
.plans-stack { display: flex; flex-direction: column; gap: 20px; z-index: 1; position: relative; }

/* PRO CARD LUXURY */
.pro-card {
  background: var(--card-background);
  border: 1px solid var(--ion-color-primary);
  border-radius: 30px; padding: 25px;
  box-shadow: 0 20px 40px var(--shadow-color);
  position: relative; overflow: hidden;
}
.popular-badge {
  position: absolute; top: 0; right: 0;
  background: var(--ion-color-primary); color: white;
  padding: 6px 15px; border-radius: 0 0 0 20px;
  font-size: 10px; font-weight: 800; text-transform: uppercase;
}

.plan-info { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; }
.icon-circle {
  width: 50px; height: 50px; background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent);
  border-radius: 15px; display: flex; align-items: center; justify-content: center;
  font-size: 24px; color: var(--ion-color-primary);
}
.plan-name { font-size: 16px; color: var(--stat-label-color); font-weight: 600; margin: 0; }
.price { display: flex; align-items: baseline; gap: 2px; }
.amount { font-size: 32px; font-weight: 800; color: var(--ion-text-color); }
.duration { font-size: 14px; color: var(--stat-label-color); }

.features-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 25px; }
.feature-item { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--ion-text-color); font-weight: 500; }
.check-box {
  width: 18px; height: 18px; background: var(--ion-color-primary);
  border-radius: 5px; display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px;
}

.subscribe-btn {
  --background: linear-gradient(135deg, var(--ion-color-primary), #ff8b5e);
  --border-radius: 18px; height: 56px; font-weight: 700;
  box-shadow: 0 10px 20px rgba(var(--ion-color-primary-rgb), 0.3);
}

/* BASIC CARD */
.basic-card {
  background: var(--ion-item-background);
  border: 1px solid var(--card-border);
  border-radius: 20px; padding: 15px 20px;
  display: flex; justify-content: space-between; align-items: center;
}
.basic-header { display: flex; justify-content: space-between; width: 100%; align-items: center; }
.plan-name-small { font-size: 16px; font-weight: 700; margin: 0; }
.plan-desc { font-size: 12px; color: var(--stat-label-color); margin: 2px 0 0; }
.basic-price { font-size: 18px; font-weight: 800; }
.current-btn { --color: var(--stat-label-color); font-weight: 600; font-size: 13px; }

/* Footer */
.footer-note {
  display: flex; align-items: center; justify-content: center; gap: 6px;
  margin-top: 30px; color: var(--stat-label-color); font-size: 12px;
}
</style>