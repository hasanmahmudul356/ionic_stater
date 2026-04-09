<template>
  <!-- Main Header -->
  <ion-header class="app-header">
    <ion-toolbar>
      <ion-buttons slot="start">
        <ion-back-button class="custom-back-button" :text="''" :default-href="defaultHref"></ion-back-button>
      </ion-buttons>
      <ion-title >{{ props.title }}</ion-title>
      <ion-buttons slot="end" class="end_content">
        <slot name="endContent"></slot>
      </ion-buttons>
    </ion-toolbar>
  </ion-header>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton
} from '@ionic/vue'
import { defineProps } from "vue";

const router = useRouter()

const props = defineProps({
  title: { type: String, default: 'Hello' },
  defaultHref: { type: String, default: '/' }
});

</script>

<style scoped>
.app-header {
  background: var(--header-background);
}

ion-toolbar {
  --background: var(--header-background);
  --color: var(--header-text);
  --border-color: transparent;
  --min-height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-md);
}
.end_content{
  margin-right: var(--space-xl);
}
/* Custom Back Button Styling */
.custom-back-button {
  --color: var(--header-text) !important;
  --icon-color: var(--header-text) !important;
  --background-hover: rgba(var(--ion-color-primary-contrast-rgb, 255, 255, 255), 0.1);
  --background-hover-opacity: 1;
  --border-radius: var(--radius-full);
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
  width: 40px;
  height: 40px;
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
}

.custom-back-button::part(native) {
  padding: 0;
  width: 40px;
  height: 40px;
  border-radius: var(--radius-full);
}

.custom-back-button::part(icon) {
  font-size: 20px;
  color: var(--header-text) !important;
  transition: transform var(--transition-fast) var(--animation-easing-default);
}

.custom-back-button:hover::part(icon) {
  transform: translateX(-2px);
}

/* Fix for iOS back button */
.ios .custom-back-button::part(icon) {
  font-size: 22px;
  font-weight: var(--font-weight-semibold);
}

/* Fix for Android back button */
.md .custom-back-button::part(icon) {
  font-size: 20px;
}

/* End content button styling */
:slotted(.lang-button) {
  --color: var(--header-text);
  --background-hover: var(--button-background);
  --background-hover-opacity: 1;
  --border-radius: var(--radius-md);
  --padding-start: var(--space-sm);
  --padding-end: var(--space-sm);
  margin: 0;
  min-width: 60px;
  height: 36px;
  position: relative;
  z-index: 10;
}

:slotted(.lang-icon) {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  color: var(--header-text);
}

/* Header Title */
.header-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--header-text);
  letter-spacing: -0.3px;
  padding: 0;
  margin: 0;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  max-width: 60%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  ion-toolbar {
    --min-height: 56px;
    padding: 0 var(--space-sm);
  }

  .custom-back-button {
    width: 36px;
    height: 36px;
  }

  .custom-back-button::part(native) {
    width: 36px;
    height: 36px;
  }

  .custom-back-button::part(icon) {
    font-size: 18px;
  }

  :slotted(.lang-button) {
    min-width: 50px;
    height: 32px;
    margin-right: 0;
  }

  :slotted(.lang-icon) {
    font-size: var(--font-size-xs);
  }

  .header-title {
    font-size: var(--font-size-md);
    max-width: 50%;
  }
}

@media (max-width: 480px) {
  ion-toolbar {
    --min-height: 52px;
    padding: 0 var(--space-xs);
  }

  .custom-back-button {
    width: 32px;
    height: 32px;
  }

  .custom-back-button::part(native) {
    width: 32px;
    height: 32px;
  }

  :slotted(.lang-button) {
    min-width: 45px;
    height: 30px;
    margin-right: 0;
    --padding-start: var(--space-xs);
    --padding-end: var(--space-xs);
  }

  :slotted(.lang-icon) {
    font-size: 10px;
  }

  .header-title {
    font-size: var(--font-size-sm);
    max-width: 45%;
  }
}

/* Very small screens */
@media (max-width: 360px) {
  .header-title {
    font-size: var(--font-size-xs);
    max-width: 40%;
  }

  :slotted(.lang-button) {
    min-width: 40px;
  }
}

/* RTL support */
:root[dir="rtl"] .custom-back-button:hover::part(icon) {
  transform: translateX(2px);
}

/* Theme-specific adjustments */
:root[theme="light"] .app-header,
.light .app-header {
  box-shadow: var(--shadow-md);
  border-bottom: 1px solid var(--divider-color);
}

:root[theme="dark"] .app-header,
.dark .app-header {
  box-shadow: var(--shadow-lg);
  border-bottom: 1px solid var(--border-color);
}

/* iOS specific styling */
.ios ion-toolbar {
  --min-height: 44px;
}

.ios .header-title {
  font-weight: var(--font-weight-semibold);
}

.ios .custom-back-button::part(icon) {
  margin-left: 4px;
}

/* Android specific styling */
.md ion-toolbar {
  --min-height: 56px;
}

.md .header-title {
  font-weight: var(--font-weight-medium);
}

.md .custom-back-button {
  --border-radius: var(--radius-md);
}

/* Windows specific styling */
.windows ion-toolbar {
  --min-height: 48px;
}

.windows .header-title {
  font-weight: var(--font-weight-semibold);
}

/* Print styles */
@media print {
  .app-header {
    background: white !important;
    color: black !important;
  }

  .custom-back-button {
    display: none !important;
  }

  :slotted(.lang-button) {
    display: none !important;
  }
}

/* Fix for Ionic default title styles */
:deep(ion-title.title-ios),
:deep(ion-title.title-md),
:deep(ion-title.title-default) {
  position: absolute !important;
  left: 0 !important;
  right: 0 !important;
  top: 50% !important;
  transform: translateY(-50%) !important;
  text-align: center !important;
  padding: 0 60px !important;
  margin: 0 !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  white-space: nowrap !important;
}


/* Ensure icon inherits color from button */
.custom-back-button::part(icon) {
  color: inherit !important;
}
</style>