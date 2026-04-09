<template>
  <ion-footer>
    <slot />
  </ion-footer>
</template>

<script setup>
import {IonFooter} from "@ionic/vue";
</script>

<style scoped>
ion-footer {
  padding-bottom: env(safe-area-inset-bottom);
  background: none;
  box-shadow: none;
  border-top: none;
}
</style>
