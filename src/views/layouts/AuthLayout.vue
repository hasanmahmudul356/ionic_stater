<script setup>
import {ref} from 'vue';
import {IonContent, IonPage, IonRouterOutlet} from '@ionic/vue';

</script>
<template>
  <ion-page>
    <ion-content class="ion-padding">
      <ion-router-outlet></ion-router-outlet>
    </ion-content>
  </ion-page>
</template>

