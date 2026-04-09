<!-- components/ContactSearch.vue -->
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar color="primary">
        <ion-title>Contacts</ion-title>
        <ion-buttons slot="end">
          <ion-button @click="refreshContacts" :disabled="isLoading">
            <ion-icon :icon="refreshOutline" slot="icon-only" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>

      <!-- Search Bar -->
      <ion-toolbar>
        <ion-searchbar
            v-model="searchQuery"
            @ion-input="handleSearch"
            @ion-clear="clearSearch"
            placeholder="Search contacts..."
            :debounce="300"
            :disabled="isLoading || !hasPermission"
            animated
            clear-icon="close-circle"
        />
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true">
      <!-- Loading State -->
      <div v-if="isLoading && contacts.length === 0" class="loading-container">
        <ion-spinner name="crescent" />
        <p>Loading contacts...</p>
      </div>

      <!-- Permission Denied -->
      <div v-else-if="hasPermission === false" class="error-container">
        <ion-icon :icon="warningOutline" size="large" color="warning" />
        <h2>Permission Required</h2>
        <p>Contacts permission is required to access your contacts</p>
        <ion-button @click="initializeContacts" expand="block">
          Grant Permission
        </ion-button>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="error-container">
        <ion-icon :icon="alertCircleOutline" size="large" color="danger" />
        <h2>Error</h2>
        <p>{{ error }}</p>
        <ion-button @click="initializeContacts" expand="block">
          Retry
        </ion-button>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading && filteredContacts.length === 0" class="empty-container">
        <ion-icon :icon="peopleOutline" size="large" color="medium" />
        <h2 v-if="searchQuery">No contacts found</h2>
        <h2 v-else>No contacts available</h2>
        <p v-if="searchQuery">Try a different search term</p>
        <p v-else-if="serviceStatus.totalContacts === 0">You have no contacts</p>
        <p v-else>Start typing to search contacts</p>
      </div>

      <!-- Contacts List -->
      <ion-list v-else lines="full">
        <ion-item-sliding v-for="contact in filteredContacts" :key="contact.id">
          <ion-item>
            <ion-avatar slot="start" class="contact-avatar">
              <img v-if="contact.thumbnail" :src="contact.thumbnail" />
              <div v-else class="avatar-placeholder">
                {{ contact.name.charAt(0).toUpperCase() }}
              </div>
            </ion-avatar>

            <ion-label>
              <h2>{{ contact.name }}</h2>
              <p v-if="contact.phone">
                <ion-icon :icon="callOutline" size="small" />
                {{ contact.displayPhone }}
              </p>
              <p v-if="contact.email">
                <ion-icon :icon="mailOutline" size="small" />
                {{ contact.displayEmail }}
              </p>
              <p class="contact-meta" v-if="contact.phones.length > 1 || contact.emails.length > 1">
                <small>
                  {{ contact.phones.length }} phone{{ contact.phones.length !== 1 ? 's' : '' }},
                  {{ contact.emails.length }} email{{ contact.emails.length !== 1 ? 's' : '' }}
                </small>
              </p>
            </ion-label>
          </ion-item>
        </ion-item-sliding>
      </ion-list>

      <!-- Pagination -->
      <ion-footer v-if="pagination.totalPages > 1">
        <ion-toolbar>
          <ion-grid>
            <ion-row class="ion-justify-content-center ion-align-items-center">
              <ion-col size="auto">
                <ion-button
                    @click="prevPage"
                    :disabled="!pagination.hasPrevPage || isLoading"
                    fill="clear"
                    size="small"
                >
                  <ion-icon slot="start" :icon="chevronBackOutline" />
                  Previous
                </ion-button>
              </ion-col>

              <ion-col size="auto">
                <ion-text color="medium">
                  Page {{ pagination.page }} of {{ pagination.totalPages }}
                </ion-text>
              </ion-col>

              <ion-col size="auto">
                <ion-button
                    @click="nextPage"
                    :disabled="!pagination.hasNextPage || isLoading"
                    fill="clear"
                    size="small"
                >
                  Next
                  <ion-icon slot="end" :icon="chevronForwardOutline" />
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-toolbar>
      </ion-footer>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue';
import {  IonPage,  IonHeader,  IonToolbar,  IonTitle,  IonContent,  IonSearchbar,  IonList,  IonItem,  IonLabel,  IonAvatar,  IonIcon,  IonButton,  IonButtons,  IonItemSliding,  IonItemOptions,  IonItemOption,  IonFooter,  IonSpinner,  IonText,  IonGrid,  IonRow,  IonCol,  toastController} from '@ionic/vue';
import {  callOutline,  mailOutline,  refreshOutline,  warningOutline,  alertCircleOutline,  peopleOutline,  chevronBackOutline,  chevronForwardOutline} from 'ionicons/icons';
import { useContactService } from '@/services/contact';

// Component state
const searchQuery = ref('');
const filteredContacts = ref([]);
const isLoading = ref(false);
const hasPermission = ref(null);
const error = ref(null);

// Pagination state
const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false
});

// Use contact service
const contactService = useContactService();

// Service status computed
const serviceStatus = contactService.serviceStatus;

// Initialize contacts
const initializeContacts = async () => {
  isLoading.value = true;
  error.value = null;

  try {
    await contactService.initialize();
    hasPermission.value = serviceStatus.hasPermission;

    // Load initial contacts
    await performSearch();

    // Show success toast
    const toast = await toastController.create({
      message: `Loaded ${serviceStatus.totalContacts} contacts`,
      duration: 2000,
      position: 'bottom'
    });
    await toast.present();
  } catch (err) {
    error.value = err.message;
    console.error('Initialization error:', err);
  } finally {
    isLoading.value = false;
  }
};

// Perform search
const performSearch = async (page = 1) => {
  isLoading.value = true;

  try {
    const result = await contactService.search({
      query: searchQuery.value,
      page,
      pageSize: pagination.pageSize
    });

    if (result.success) {
      filteredContacts.value = result.data;

      // Update pagination
      Object.assign(pagination, {
        page: result.pagination.page,
        total: result.pagination.total,
        totalPages: result.pagination.totalPages,
        hasNextPage: result.pagination.hasNextPage,
        hasPrevPage: result.pagination.hasPrevPage
      });
    } else {
      error.value = result.error;
      filteredContacts.value = [];
    }
  } catch (err) {
    error.value = err.message;
    filteredContacts.value = [];
  } finally {
    isLoading.value = false;
  }
};

// Handle search input
const handleSearch = () => {
  pagination.page = 1;
  performSearch(1);
};

// Clear search
const clearSearch = () => {
  searchQuery.value = '';
  pagination.page = 1;
  performSearch(1);
};

// Pagination handlers
const nextPage = () => {
  if (pagination.hasNextPage) {
    pagination.page++;
    performSearch(pagination.page);
  }
};

const prevPage = () => {
  if (pagination.hasPrevPage) {
    pagination.page--;
    performSearch(pagination.page);
  }
};

// Refresh contacts
const refreshContacts = async () => {
  contactService.clearCache();
  await initializeContacts();
};

// Watch service status changes
watch(() => contactService.error,
    (newError) => {
      error.value = newError;
    }
);

watch(() =>
        contactService.isLoading,
    (newLoading) => {
      isLoading.value = newLoading;
    }
);

// Initialize on mount
onMounted(() => {
  initializeContacts();
});
</script>

<style scoped>
.loading-container,
.error-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  text-align: center;
  padding: 20px;
}

.loading-container ion-spinner {
  margin-bottom: 16px;
}

.error-container ion-icon,
.empty-container ion-icon {
  margin-bottom: 16px;
}

.contact-avatar {
  width: 48px;
  height: 48px;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: var(--ion-color-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 18px;
}

.contact-meta {
  font-size: 12px;
  color: var(--ion-color-medium);
  margin-top: 4px;
}

ion-footer ion-toolbar {
  --background: var(--ion-color-light);
}

ion-list {
  background: transparent;
}

ion-item {
  --background: transparent;
}
</style>