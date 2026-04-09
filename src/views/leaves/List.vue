<script setup>
import {ref, onMounted} from 'vue';
import {  IonPage,  IonContent,  IonIcon,  IonButton,  IonModal,  IonSpinner,  IonFab,  IonFabButton,  IonInput,  IonInfiniteScroll,  IonInfiniteScrollContent,  IonRefresherContent,  IonRefresher,  IonTitle} from '@ionic/vue';
import {  peopleOutline,  addOutline,  closeOutline,  searchOutline,  syncOutline,  calendarOutline,  calendarNumber,  optionsOutline, reloadOutline} from 'ionicons/icons';
import {CustomHeader} from "@/components";
import {useAlert, appStore, useHttp, useBase} from "@/lib";

const {getDataList, httpRequest, httpRequestMore, dataList, getAvatarColor, getInitials, toastAlert, _l, dataFilter, resetStateItems} = {
  ...useHttp(), ...appStore(), ...useBase(), ...useAlert(),
  ...appStore().useGetters('httpRequest', 'httpRequestMore')
};
import {useRouter} from 'vue-router';
import DatePicker from "@/components/new/datePicker.vue";

const router = useRouter();

const goToAdd = () => {
  router.push('/leaves/add');
};
const isFilterModalOpen = ref(false);
onMounted(() => {
  getDataList({url: '/admin/leave_list?type=own'})
});

</script>

<template>
  <ion-page>
    <custom-header :title="_l('title')" :back-button="true"/>
    <ion-content class="oneui-content" :fullscreen="true" scroll-events="true">
      <div class="oneui-container">
        <!-- Search Bar -->
        <div class="sticky-search">
          <ion-refresher slot="fixed" @ionRefresh="(event) => getDataList({ url : '/admin/leave_list?type=own', event : event})">
            <ion-refresher-content refreshing-spinner="circles" refreshing-text="Refreshing..."></ion-refresher-content>
          </ion-refresher>
          <div class="search-section">
            <div class="search-wrapper">
              <ion-button fill="clear" class="filter-btn" @click="() => {isFilterModalOpen=true}">
                <ion-icon :icon="optionsOutline"></ion-icon>
              </ion-button>
              <div class="search-input-wrapper">
                <ion-input :placeholder="_l('search')" v-model="dataFilter.keyword" @keyup.enter="getDataList({url : '/admin/leave_list?type=own'})" class="search-input"></ion-input>
              </div>
              <ion-button fill="clear" class="search-btn-icon" @click="getDataList({url : '/admin/leave_list?type=own'})">
                <ion-icon :icon="searchOutline"></ion-icon>
              </ion-button>
            </div>
          </div>
        </div>
        <ion-modal :is-open="isFilterModalOpen" @didDismiss="() => { resetStateItems(dataFilter, ['start_date', 'end_date']); isFilterModalOpen=false}" class="bottom-sheet-modal filter-modal" :initial-breakpoint="0.5" :breakpoints="[0, 0.5]" :backdrop-dismiss="true">
          <div class="modal-container">
            <ion-content class="modal-content">
              <div class="modal-header">
                <div class="modal-title-section">
                  <ion-title>{{ _l('filter') }}</ion-title>
                  <ion-button fill="clear" class="close-button" @click="() => {resetStateItems(dataFilter,['start_date', 'end_date']);isFilterModalOpen=false}">
                    <ion-icon :icon="closeOutline"></ion-icon>
                  </ion-button>
                </div>
              </div>
              <div class="modal-body">
                <div class="filter-section">
                  <div class="input-group">
                    <div class="input-field">
                      <date-picker v-model="dataFilter.start_date" :placeholder="_l('from_date')"/>
                    </div>
                    <div class="input-field">
                      <date-picker v-model="dataFilter.end_date" :placeholder="_l('to_date')"/>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <div class="button-container">
                  <ion-button class="search-button" expand="block" @click="(event) => getDataList({ url : '/admin/leave_list?type=own', event : event})" :disabled="httpRequest" :class="{ 'button-loading': httpRequest }">
                    <ion-icon :icon="httpRequest ? reloadOutline : searchOutline" slot="start" :class="{ 'button-loading-icon': httpRequest }"/>
                    {{ httpRequest ? _l('searching...') : _l('search') }}
                  </ion-button>
                </div>

              </div>
            </ion-content>
          </div>
        </ion-modal>

        <div class="loading-state" v-if="httpRequest">
          <ion-spinner name="crescent" color="primary"></ion-spinner>
          <p>{{ _l('loading') }}</p>
        </div>

        <div class="empty-state" v-if="dataList.length !== undefined && dataList.length === 0">
          <div class="empty-icon-wrapper">
            <ion-icon :icon="peopleOutline"></ion-icon>
          </div>
          <h3>{{ _l('noResults') }}</h3>
        </div>

        <div class="list-container">
          <div class="customer-grid">
            <div v-for="(data, cIndex) in dataList" :key="data.id" class="customer-card">
              <div class="card-body">
                <div class="avatar-section">
                  <div class="avatar" :style="{ background: getAvatarColor(cIndex) }">
                    <span>{{ getInitials(data.note) }}</span>
                  </div>
                </div>
                <div class="content-section">
                  <div class="header-row">
                    <div class="title-wrapper">
                      <h4>{{ data.note }} ({{ data.title }})</h4>
                      <span class="sync-tag">
                        <ion-icon :icon="syncOutline"></ion-icon>
                        {{ _l('pending') }}
                      </span>
                    </div>

                    <div class="action-buttons">
                      <div v-if="data.leave_to" class="info-row">
                        <ion-icon :icon="calendarNumber"></ion-icon>
                        <span>{{ data.no_of_days }} days</span>
                      </div>
                    </div>
                  </div>

                  <div class="contact-info">
                    <div v-if="data.leave_from" class="info-row">
                      <ion-icon :icon="calendarOutline"></ion-icon>
                      <span>{{ data.leave_from }}</span> - <span>{{ data.leave_to }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <ion-infinite-scroll v-if="httpRequestMore !== 2 && dataList?.length > 0"
                               @ionInfinite="(event) => {getDataList({
                               url: '/admin/leave_list?type=own',
                                loadingMore: true,clearList: false,event: event
                               })}" threshold="100px">
            <ion-infinite-scroll-content :loading-text="_l('loadingMore')" :loading-spinner="'crescent'"></ion-infinite-scroll-content>
          </ion-infinite-scroll>

          <div v-if="httpRequestMore === 2" class="end-message">
            <p>{{ _l('endOfList') }}</p>
          </div>
        </div>
      </div>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button class="custom-fab" @click="goToAdd">
          <ion-icon :icon="addOutline"></ion-icon>
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<style scoped>
.modal-container {
  height: 100vh;
}

.oneui-content {
  --background: var(--ion-background-color);
}

.oneui-container {
  padding: var(--space-lg);
  max-width: 800px;
  margin: 0 auto;
}

/* Search Section */
.search-section {
  margin-bottom: var(--space-lg);
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: var(--input-background);
  border-radius: 10px;
  border: 1px solid var(--card-border);
  padding: 0 12px;
}

.search-input {
  --padding-start: 0;
  --padding-end: 8px;
  --background: transparent;
  flex: 1;
}

.clear-search {
  --color: var(--medium-color);
  margin: 0;
  --padding-start: 4px;
  --padding-end: 4px;
}

/* Customer Grid */
.customer-grid {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.customer-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-xl);
  padding: var(--space-md);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease;
}

.customer-card:active {
  transform: scale(0.98);
}

.card-body {
  display: flex;
  gap: var(--space-md);
  align-items: flex-start;
}

/* Avatar Section */
.avatar-section {
  flex-shrink: 0;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: var(--radius-lg);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: var(--font-weight-bold);
  font-size: 20px;
  overflow: hidden;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Content Section */
.content-section {
  flex: 1;
  min-width: 0;
}

.title-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start; /* Align all children to left */
  width: 100%;
}

.title-wrapper h4 {
  margin: 0;
  text-align: left; /* Left align text */
  width: 100%;
}

.sync-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  background: var(--warning-light);
  color: var(--ion-color-warning);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  align-self: flex-start; /* Ensure tag stays left */
  margin: 0; /* Remove any auto margins */
}

/* Action Buttons */


/* Contact Info */
.contact-info {
  margin: 8px 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: var(--font-size-sm);
  color: var(--medium-color);
}

.info-row ion-icon {
  font-size: 16px;
  color: var(--ion-color-primary);
}

.info-row span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.loading-more ion-spinner {
  width: 32px;
  height: 32px;
}

.sheet-header h3 {
  margin: 0;
  font-weight: var(--font-weight-bold);
  color: var(--modal-title);
}

.delete-text h4 {
  font-size: 20px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin: 0 0 10px;
}

.delete-text p {
  font-size: 15px;
  color: var(--medium-color);
  margin: 0;
  line-height: 1.5;
}

/* FAB */
.custom-fab {
  --background: var(--fab-background);
  --box-shadow: 0 4px 16px var(--fab-shadow);
}

ion-fab {
  margin-bottom: 80px;
  margin-right: 16px;
  z-index: 1000;
}

ion-fab-button {
  --background: var(--ion-color-primary);
  --background-hover: var(--background-hover);
  --background-activated: var(--background-hover);
  --box-shadow: 0 4px 16px rgba(var(--ion-color-primary-rgb), 0.3);
  transition: all 0.3s ease;
  --size: 56px;
}

/* States */
.loading-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon-wrapper {
  font-size: 64px;
  color: var(--empty-icon-color);
  margin-bottom: var(--space-lg);
}

/* Modal */
ion-modal.oneui-sheet,
ion-modal.delete-sheet {
  --border-radius: 20px;
  --overflow: hidden;
}

/* Responsive */
@media (max-width: 480px) {
  .oneui-container {
    padding: var(--space-md);
  }

  .avatar {
    width: 48px;
    height: 48px;
    font-size: 18px;
  }

  .header-row h4 {
    font-size: var(--font-size-md);
  }

  .action-buttons ion-button {
    height: 32px;
    width: 32px;
  }

  ion-fab-button {
    --size: 48px;
  }
}

@media (min-width: 768px) {
  .oneui-container {
    padding: var(--space-xl);
  }
}
</style>