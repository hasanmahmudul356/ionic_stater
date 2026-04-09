<template>
  <ion-app v-if="isReady">
    <ion-router-outlet />
  </ion-app>

  <!-- Loading state -->
  <div v-else class="loading-screen">
    <ion-spinner name="lines" />
    <p>Loading...</p>
  </div>
</template>

<script setup>
import { IonApp, IonRouterOutlet, IonSpinner } from '@ionic/vue'
import { ref, onMounted } from 'vue'
import { useTheme, useLocale } from '@/lib'

const { initTheme } = useTheme()
const { loadSavedLanguage } = useLocale()

const isReady = ref(false)

onMounted(async () => {
  try {
    // Sob async task ekshathe promise.all diye run
    await Promise.all([
      initTheme(),
      loadSavedLanguage(),
    ])

    // Sob complete hoile UI render hobe
    isReady.value = true
  } catch (error) {
    console.error('App init error:', error)
  }
})
</script>



<!--<script setup>-->
<!--import { onMounted, onUnmounted } from 'vue'-->
<!--import {useTheme, useLocale, useFunction} from '@/lib'-->

<!--import { IonApp, IonRouterOutlet } from '@ionic/vue'-->

<!--import { ZToast } from 'ztoast'-->
<!--import { ZScheduler } from 'zscheduler'-->

<!--const { initTheme } = useTheme()-->
<!--const { loadSavedLanguage } = useLocale()-->
<!--const {getUserUid,getBusinessUid} = useFunction()-->

<!--onMounted(async () => {-->
<!--  try {-->
<!--    await initTheme()-->
<!--    await loadSavedLanguage()-->
<!--    await getUserUid()-->
<!--    await getBusinessUid()-->

<!--    // ===============================-->
<!--    // Event listener register-->
<!--    // ===============================-->
<!--    const handleEvent = () => {-->
<!--      ZToast.show({ message: 'Hello Jarir!', duration: 2000 })-->
<!--    }-->

<!--    await ZScheduler.addListener('schedulerEvent', handleEvent)-->

<!--    // ===============================-->
<!--    // Start periodic every 30 seconds-->
<!--    // ===============================-->
<!--    await ZScheduler.startPeriodic({ interval: 30000, eventName: 'schedulerEvent' })-->
<!--  } catch (error) {-->
<!--    console.error('App init error:', error)-->
<!--  }-->
<!--})-->

<!--onUnmounted(async () => {-->
<!--  // Component unmount hole periodic stop-->
<!--  await ZScheduler.stopPeriodic()-->
<!--})-->
<!--</script>-->


<style scoped>
.loading-screen {
  display: flex;
  flex-direction: column; /* Spinner & text vertically stack hobe */
  justify-content: center;
  align-items: center;
  height: 100vh;
  font-size: 20px;
  color: var(--ion-color-primary);
  gap: 15px; /* Spinner ar text er moddhe gap */
}
</style>
