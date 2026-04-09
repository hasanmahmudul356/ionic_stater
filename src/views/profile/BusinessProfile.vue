<template>
  <ion-page>
    <custom-header :title="t('business.title')" />

    <ion-content class="ion-padding custom-content">
      <!-- Logo & Banner Section -->
      <div class="header-section">
        <!-- Banner Image -->
        <div @click="openBannerPicker" class="banner-container">
          <div v-if="!localBannerUri" class="banner-placeholder">
            <div class="icon-circle">
              <ion-icon :icon="imageOutline"></ion-icon>
            </div>
            <p>{{ t('business.add_banner') }}</p>
          </div>
          <ion-img v-else :src="localBannerUri" class="banner-image" />
        </div>

        <!-- Logo Avatar -->
        <div class="avatar-container">
          <div class="avatar-ring">
            <ion-avatar class="main-avatar" @click="openLogoPicker">
              <img :src="localLogoUri || 'https://api.dicebear.com/7.x/avataaars/svg?seed=business'" alt="Logo" />
              <div class="camera-btn">
                <ion-icon :icon="cameraOutline"></ion-icon>
              </div>
            </ion-avatar>
          </div>
        </div>

        <h2 class="business-display-name">{{ business.name }}</h2>
        <p class="business-display-cat">{{ LL(displayBusinessCategory.name_en, displayBusinessCategory.name_bn) || t('business.category_placeholder') }}</p>
      </div>

      <!-- Image Pickers (Hidden in UI, accessed via ref) -->
      <my-image-picker
          ref="logoPickerRef"
          :path="business.logo"
          @image-selected="onLogoSelected"
          @image-removed="onLogoRemoved"
          style="display: none;"
      />

      <my-image-picker
          ref="bannerPickerRef"
          :path="business.banner"
          @image-selected="onBannerSelected"
          @image-removed="onBannerRemoved"
          style="display: none;"
      />

      <div class="content-body">
        <!-- Basic Information -->
        <p class="section-title">{{ t('business.basic_info') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openEditModal('name')">
            <div class="icon-box color-blue">
              <ion-icon :icon="storefrontOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.name') }}</span>
              <span class="item-value">{{ business.name }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item" @click="isCategoryModalOpen = true">
            <div class="icon-box color-purple">
              <ion-icon :icon="pricetagOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.category') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !displayBusinessCategory?.name_en && !displayBusinessCategory.name_bn }">
                {{ LL( displayBusinessCategory.name_en,displayBusinessCategory.name_bn) || t('business.category_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="openEditModal('trade_license')">
            <div class="icon-box color-orange">
              <ion-icon :icon="documentTextOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.trade_license') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !business.trade_license }">
                {{ business.trade_license || t('business.trade_license_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>

        <!-- Contact Information -->
        <p class="section-title mt-25">{{ t('business.contact_info') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openEditModal('phone')">
            <div class="icon-box color-green">
              <ion-icon :icon="callOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.phone') }}</span>
              <span class="item-value">{{ business.phone || t('business.phone_placeholder') }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item" @click="openEditModal('email')">
            <div class="icon-box color-pink">
              <ion-icon :icon="mailOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.email') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !business.email }">
                {{ business.email || t('business.email_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="openEditModal('address')">
            <div class="icon-box color-teal">
              <ion-icon :icon="locationOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.address') }}</span>
              <span class="item-value multi-line" :class="{ 'placeholder-text': !business.address }">
                {{ business.address || t('business.address_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>

        <!-- Business Details -->
        <p class="section-title mt-25">{{ t('business.business_details') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openEditModal('tagline')">
            <div class="icon-box color-yellow">
              <ion-icon :icon="sparklesOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.tagline') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !business.tagline }">
                {{ business.tagline || t('business.tagline_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item" @click="openEditModal('description')">
            <div class="icon-box color-indigo">
              <ion-icon :icon="documentTextOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.description') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !business.description }">
                {{ truncateText(business.description, 40) || t('business.description_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="openEditModal('about')">
            <div class="icon-box color-cyan">
              <ion-icon :icon="informationCircleOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.about') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !business.about }">
                {{ truncateText(business.about, 40) || t('business.about_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>

        <!-- Settings -->
        <p class="section-title mt-25">{{ t('business.settings') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openEditModal('currency')">
            <div class="icon-box color-lime">
              <ion-icon :icon="cashOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.currency') }}</span>
              <span class="item-value">{{ business.currency || 'BDT' }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item" @click="openLocationPicker()">
            <div class="icon-box color-deep-orange">
              <ion-icon :icon="navigateOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.location') }}</span>
              <span class="item-value">{{ getLocationStatusText() }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="openEditModal('website')">
            <div class="icon-box color-deep-purple">
              <ion-icon :icon="globeOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('business.website') }}</span>
              <span class="item-value link" :class="{ 'placeholder-text': !business.website }">
                {{ business.website || t('business.website_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>
      </div>

      <!-- Danger Zone -->
      <p class="section-title mt-25 text-danger">
        {{ t('business.danger_zone') }}
      </p>

      <div @click="deleteBusiness" class="premium-card danger-card">
        <div class="premium-item no-border danger-item" @click="confirmDeleteBusiness">
          <div class="icon-box color-red">
            <ion-icon :icon="trashOutline"></ion-icon>
          </div>
          <div class="item-details">
            <span class="item-value text-danger-light">
        {{ t('business.delete_business') }}
      </span>
          </div>
        </div>
      </div>
      <my-footer/>

      <!-- Modals -->
      <ion-modal
          :is-open="isModalOpen"
          @didDismiss="isModalOpen = false"
          :initial-breakpoint="getModalBreakpoint()"
          :breakpoints="[0, 0.4, 0.6, 0.8]"
          class="premium-bottom-modal"
      >
        <div class="modal-wrapper ion-padding">
          <div class="modal-handle"></div>
          <h2 class="modal-title-text">{{ getModalTitle() }}</h2>

          <div v-if="editMode === 'description' || editMode === 'about' || editMode === 'address'" class="modal-input-box">
            <my-textarea
                :label="getLabel()"
                :rows="editMode === 'address' ? 3 : 4"
                v-model="tempValue"
                :maxlength="editMode === 'address' ? 200 : 500"
                :placeholder="getPlaceholder()"
            />
          </div>

          <div v-else-if="editMode === 'phone'" class="modal-input-box">
            <my-input
                :label="t('business.phone')"
                v-model="tempValue"
                type="tel"
                :placeholder="t('business.phone_placeholder')"
            />
          </div>

          <div v-else-if="editMode === 'email'" class="modal-input-box">
            <my-input
                :label="t('business.email')"
                v-model="tempValue"
                type="email"
                :placeholder="t('business.email_placeholder')"
            />
          </div>

          <div v-else-if="editMode === 'website'" class="modal-input-box">
            <my-input
                :label="t('business.website')"
                v-model="tempValue"
                type="url"
                :placeholder="t('business.website_placeholder')"
            />
          </div>

          <div v-else class="modal-input-box">
            <my-input
                :label="getLabel()"
                v-model="tempValue"
                :placeholder="getPlaceholder()"
            />
          </div>

          <ion-button expand="block" class="gradient-btn" @click="saveBusinessData">
            {{ t('business.save') }}
          </ion-button>
        </div>
      </ion-modal>

      <!-- Category Modal -->
      <ion-modal :is-open="isCategoryModalOpen" @didDismiss="isCategoryModalOpen = false">
        <ion-header class="ion-no-border">
          <ion-toolbar>
            <ion-buttons slot="start">
              <ion-button @click="isCategoryModalOpen = false">
                <ion-icon :icon="closeOutline" color="primary"></ion-icon>
              </ion-button>
            </ion-buttons>
            <ion-title>{{ t('business.select_category') }}</ion-title>
          </ion-toolbar>
          <ion-toolbar>
            <ion-searchbar
                v-model="searchQuery"
                :placeholder="t('business.search_category')"
                mode="ios"
                class="custom-searchbar"
            ></ion-searchbar>
          </ion-toolbar>
        </ion-header>
        <ion-content>
          <div class="category-list">
            <div
                v-for="cat in filteredCategories"
                :key="cat.id"
                class="category-card"
                :class="{ 'active': business.category_id === cat.id }"
                @click="selectCategory(cat)"
            >
              <div class="cat-icon" v-if="cat.icon">
                <i :class="`fas ${cat.icon}`"></i>
              </div>
              <div class="cat-info">
                <span class="cat-name">{{ LL(cat.name_en,cat.name_bn) }}</span>
                <span class="cat-name-bn">{{ cat.description }}</span>
              </div>
              <ion-icon v-if="business.category_id === cat.id" :icon="checkmarkCircle" class="check-icon"></ion-icon>
            </div>
          </div>
        </ion-content>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import {
  IonPage, IonContent, IonAvatar, IonIcon, IonModal, IonButton,
  IonHeader, IonToolbar, IonTitle, IonButtons, IonSearchbar,
  alertController, loadingController, IonImg
} from '@ionic/vue';
import {
  cameraOutline, storefrontOutline, pricetagOutline, locationOutline,
  globeOutline, documentTextOutline, chevronForward, closeOutline,
  checkmarkCircle, callOutline, mailOutline, cashOutline, navigateOutline,
  informationCircleOutline, sparklesOutline, imageOutline,trashOutline
} from 'ionicons/icons';

import { Geolocation } from '@capacitor/geolocation';
import { CustomHeader, MyImagePicker, MyInput, MyTextarea } from "@/components/index.js";
import { useLocale, useAlert, useFunction } from "@/lib/index.js";
import { useRoute } from "vue-router";
import qb from "@/services/index.js";
import router from "@/router/index.js";
import MyFooter from "@/components/MyFooter.vue";

const { t, LL } = useLocale();
const { toastAlert,showConfirm } = useAlert();
const { getLocalFileUri ,businessSync} = useFunction();
const route = useRoute();

// UI States
const isModalOpen = ref(false);
const isCategoryModalOpen = ref(false);
const editMode = ref('');
const tempValue = ref('');
const searchQuery = ref('');
const localLogoUri = ref('');
const localBannerUri = ref('');

// Image Picker Refs
const logoPickerRef = ref(null);
const bannerPickerRef = ref(null);

const businessCategories = ref([]);

// Business Data
const business = reactive({});
const displayBusinessCategory = ref({});

// Image Picker Methods
const openLogoPicker = () => {
  if (logoPickerRef.value) {
    logoPickerRef.value.selectImage();
  }
};

const openBannerPicker = () => {
  if (bannerPickerRef.value) {
    bannerPickerRef.value.selectImage();
  }
};

// Load Business Data
const getBusinessData = async () => {
  const data = await qb.table('businesses')
      .where('uid', route.params.uid)
      .first();

  Object.assign(business, data || {});

  if (business.category_uid) {
    viewBusinessCategory();
  }

  // Load logo and banner images
  if (business.logo) {
    await loadBusinessLogo();
  }

  if (business.banner) {
    await loadBusinessBanner();
  }
};

const viewBusinessCategory = () => {
  displayBusinessCategory.value = {
    name_en: businessCategories.value.find(
        b => business.category_uid === b.uid
    )?.name_en || '',
    name_bn: businessCategories.value.find(
        b => business.category_uid === b.uid
    )?.name_bn || '',
  };
};

// Load Images
const loadBusinessLogo = async () => {
  try {
    if (business.logo) {
      localLogoUri.value = await getLocalFileUri(business.logo);
    } else {
      localLogoUri.value = null;
    }
  } catch (e) {
    console.error("Error loading logo:", e);
    localLogoUri.value = null;
  }
};

const loadBusinessBanner = async () => {
  try {
    if (business.banner) {
      localBannerUri.value = await getLocalFileUri(business.banner);
    } else {
      localBannerUri.value = null;
    }
  } catch (e) {
    console.error("Error loading banner:", e);
    localBannerUri.value = null;
  }
};

// Image Picker Events
const onLogoSelected = async (relativePath) => {
  try {
    if (!logoPickerRef.value) return;

    // Update database with new logo path
    await qb.table('businesses').where('uid', route?.params?.uid).update({
      logo: relativePath,
    });

    // Load the local URI for display
    localLogoUri.value = await getLocalFileUri(relativePath);
    business.logo = relativePath;

    await businessSync(business)
    await toastAlert('success', t('messages.logo_updated'));
  } catch (e) {
    console.error('Error setting logo:', e);
    await toastAlert('error', t('messages.update_failed'));
  }
};

const onLogoRemoved = async (success) => {
  if (!success) {
    await toastAlert('error', t('messages.remove_failed'));
    return;
  }

  await qb.table('businesses').where('uid', route?.params?.uid).update({
    logo: null
  });

  business.logo = null;
  localLogoUri.value = null;
  await businessSync(business)
  await toastAlert('success', t('messages.logo_removed'));
};

const onBannerSelected = async (relativePath) => {
  try {
    if (!bannerPickerRef.value) return;

    // Update database with new banner path
    await qb.table('businesses').where('uid', route?.params?.uid).update({
      banner: relativePath
    });

    // Load the local URI for display
    localBannerUri.value = await getLocalFileUri(relativePath);
    business.banner = relativePath;

    await businessSync(business)
    await toastAlert('success', t('messages.banner_updated'));
  } catch (e) {
    console.error('Error setting banner:', e);
    await toastAlert('error', t('messages.update_failed'));
  }
};

const onBannerRemoved = async (success) => {
  if (!success) {
    await toastAlert('error', t('messages.remove_failed'));
    return;
  }

  await qb.table('businesses').where('uid', route?.params?.uid).update({
    banner: null
  });

  business.banner = null;
  localBannerUri.value = null;

  await businessSync(business)
  await toastAlert('success', t('messages.banner_removed'));
};

// Computed
const filteredCategories = computed(() => {
  if (!searchQuery.value) return businessCategories.value;
  return businessCategories.value.filter(cat =>
      cat.name_en.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      cat.name_bn.includes(searchQuery.value)
  );
});

// Methods
const truncateText = (text, length) => {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
};

// Modal Methods
const openEditModal = (mode) => {
  editMode.value = mode;
  tempValue.value = business[mode] || '';
  isModalOpen.value = true;
};

const getModalBreakpoint = () => {
  const largeTextFields = ['description', 'about', 'address'];
  return largeTextFields.includes(editMode.value) ? 0.6 : 0.4;
};

const getModalTitle = () => {
  const titles = {
    name: t('business.edit_name'),
    tagline: t('business.edit_tagline'),
    description: t('business.edit_description'),
    phone: t('business.edit_phone'),
    email: t('business.edit_email'),
    address: t('business.edit_address'),
    website: t('business.edit_website'),
    trade_license: t('business.edit_trade_license'),
    about: t('business.edit_about'),
    currency: t('business.edit_currency')
  };
  return titles[editMode.value] || t('business.edit_field');
};

const getLabel = () => t(`business.${editMode.value}`);
const getPlaceholder = () => {
  const placeholder = t(`business.${editMode.value}_placeholder`);
  return placeholder?.includes('business.') ? '' : placeholder;
};

const saveBusinessData = async () => {
  try {
    business[editMode.value] = tempValue.value;

    await qb.table('businesses').where('uid', route.params.uid).update(business);

    isModalOpen.value = false;

    await businessSync(business)
    toastAlert('success', t('messages.business_updated'));
  } catch (error) {
    console.error('Error saving business data:', error);
    await toastAlert('error', t('messages.save_error'));
  }
};

const selectCategory = async (cat) => {
  try {
    business.category_id = cat.id;
    business.category_uid = cat.uid;

    await qb.table('businesses').where('uid', route.params.uid).update(business);

    if (business.category_uid) {
      viewBusinessCategory();
    }

    isCategoryModalOpen.value = false;
    await businessSync(business)
    await toastAlert('success', t('messages.category_updated'));
  } catch (error) {
    console.error('Error updating category:', error);
  }
};

// Location Methods
const openLocationPicker = async () => {
  const alert = await alertController.create({
    header: t('business.select_location'),
    message: t('business.location_message'),
    buttons: [
      {
        text: t('common.cancel'),
        role: 'cancel'
      },
      {
        text: t('business.use_current_location'),
        handler: getCurrentLocation
      },
      {
        text: t('business.enter_manually'),
        handler: () => openEditModal('address')
      }
    ]
  });
  await alert.present();
};

const getCurrentLocation = async () => {
  const loading = await loadingController.create({
    message: t('business.getting_location'),
  });

  try {
    await loading.present();

    // Check permissions
    const permission = await Geolocation.checkPermissions();

    if (permission.location !== 'granted') {
      const request = await Geolocation.requestPermissions();
      if (request.location !== 'granted') {
        await loading.dismiss();
        await toastAlert('error', t('messages.location_permission_denied'));
        return;
      }
    }

    // Get current position
    const coordinates = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000
    });

    business.latitude = coordinates.coords.latitude.toString();
    business.longitude = coordinates.coords.longitude.toString();
    business.location = `${business.latitude},${business.longitude}`;


    await qb.table('businesses').where('uid', route.params.uid).update(business);

    await loading.dismiss();

    await businessSync(business)
    await toastAlert('success', t('messages.location_updated'));

  } catch (error) {
    await loading.dismiss();
    console.error('Error getting location:', error);
    await toastAlert('error', t('messages.location_error'));
  }
};

const getLocationStatusText = () => {
  if (business.latitude && business.longitude) {
    return `${business.latitude}, ${business.longitude}`;
  }
  return t('business.location_not_set');
};

const deleteBusiness = async () => {

  const result = await showConfirm(
      t('common.confirm'),
      t('business.delete_warning')
  );

  if (!result) return; // If cancel, stop here

  const loading = await loadingController.create({
    message: t('business.deleting')
  });

  try {
    await loading.present();

    await qb.table('businesses')
        .where('uid', route.params.uid)
        .delete();

    await loading.dismiss();

    await toastAlert('success', t('business.business_deleted'));

    router.push('/dashboard');

  } catch (error) {
    await loading.dismiss();
    console.error('Delete error:', error);
    await toastAlert('error', t('business.business_delete_fail'));
  }
};


let interval = null;

onMounted(() => {
  interval = setInterval(async () => {
    try {
      const categories = await qb.table('business_categories').get();
      businessCategories.value = categories;
      await getBusinessData();

      if ((categories && categories.length && businessCategories?.value?.length) && business) {
        clearInterval(interval);
        interval = null;
        console.log('✅ Data found. Polling stopped.');
      }
    } catch (err) {
      console.log('Polling error:', err);
    }
  }, 1000);
});

onUnmounted(() => {
  if (interval) clearInterval(interval);
});
</script>

<style scoped>
.content-body {
  margin-bottom: 25px;
}
.custom-content {
  --background: var(--ion-background-color);
}

/* Header Section with Banner and Logo */
.header-section {
  position: relative;
  text-align: center;
  background: var(--ion-item-background);
  border-radius: 0 0 40px 40px;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
}

/* Banner Container */
.banner-container {
  width: 100%;
  height: 180px;
  background: var(--stat-background);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.banner-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--stat-label-color);
}

.banner-placeholder .icon-circle {
  width: 60px;
  height: 60px;
  background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
}

.banner-placeholder .icon-circle ion-icon {
  font-size: 28px;
  color: var(--ion-color-primary);
}

.banner-placeholder p {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 30px;
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Logo/Avatar Container */
.avatar-container {
  position: relative;
  margin-top: -50px;
  z-index: 10;
}

.avatar-ring {
  position: relative;
  display: inline-block;
  padding: 6px;
  border: 2px solid var(--ion-color-primary);
  border-radius: 35px;
}
.main-avatar {
  width: 100px;
  height: 100px;
  --border-radius: 28px;
  overflow: hidden;
}
.main-avatar img {
  object-fit: cover;
  width: 100%;
  height: 100%;
}

.camera-btn {
  position: absolute;
  bottom: -5px;
  right: -5px;
  background: var(--ion-color-primary);
  color: white;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
  border: 3px solid var(--ion-item-background);
  cursor: pointer;
}

.business-display-name {
  font-size: 24px;
  font-weight: 800;
  color: var(--ion-text-color);
  margin: 15px 0 5px;
}
.business-display-cat {
  font-size: 14px;
  color: var(--stat-label-color);
  font-weight: 500;
}

.section-title {
  font-size: 11px;
  font-weight: 700;
  color: var(--stat-label-color);
  text-transform: uppercase;
  letter-spacing: 1.2px;
  margin: 25px 0 12px 10px;
}

.premium-card {
  background: var(--card-background);
  border-radius: 24px;
  border: 1px solid var(--card-border);
  padding: 5px 18px;
  margin-bottom: 10px;
}
.premium-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid var(--divider-color);
  cursor: pointer;
}
.premium-item.no-border {
  border-bottom: none;
}

.icon-box {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  font-size: 20px;
}

/* Color variations matching profile page style */
.color-blue {
  background: color-mix(in srgb, var(--tag-color-2) 15%, transparent);
  color: var(--tag-color-2);
}
.color-purple {
  background: color-mix(in srgb, var(--tag-color-4) 15%, transparent);
  color: var(--tag-color-4);
}
.color-orange {
  background: color-mix(in srgb, var(--tag-color-3) 15%, transparent);
  color: var(--tag-color-3);
}
.color-green {
  background: color-mix(in srgb, var(--tag-color-1) 15%, transparent);
  color: var(--tag-color-1);
}
.color-pink {
  background: color-mix(in srgb, #e91e63 15%, transparent);
  color: #e91e63;
}
.color-teal {
  background: color-mix(in srgb, #009688 15%, transparent);
  color: #009688;
}
.color-yellow {
  background: color-mix(in srgb, #ffc107 15%, transparent);
  color: #ffc107;
}
.color-indigo {
  background: color-mix(in srgb, #3f51b5 15%, transparent);
  color: #3f51b5;
}
.color-cyan {
  background: color-mix(in srgb, #00bcd4 15%, transparent);
  color: #00bcd4;
}
.color-lime {
  background: color-mix(in srgb, #cddc39 15%, transparent);
  color: #cddc39;
}
.color-deep-orange {
  background: color-mix(in srgb, #ff5722 15%, transparent);
  color: #ff5722;
}
.color-deep-purple {
  background: color-mix(in srgb, #673ab7 15%, transparent);
  color: #673ab7;
}

.item-details {
  flex: 1;
}
.item-label {
  display: block;
  font-size: 11px;
  color: var(--stat-label-color);
  font-weight: 700;
  text-transform: uppercase;
}
.item-value {
  display: block;
  font-size: 16px;
  color: var(--ion-text-color);
  font-weight: 600;
  margin-top: 3px;
}
.item-value.multi-line {
  white-space: pre-line;
  line-height: 1.4;
}
.placeholder-text {
  color: var(--stat-label-color);
  opacity: 0.7;
}

.chevron {
  color: var(--icon-color);
  font-size: 18px;
  opacity: 0.5;
}

/* Link style */
.link {
  color: var(--ion-color-primary);
}
.link:hover {
  text-decoration: underline;
}

.premium-bottom-modal {
  --background: var(--modal-background);
  --border-radius: 25px 25px 0 0;
}
.modal-title-text {
  font-size: 20px;
  font-weight: 800;
  text-align: center;
  margin: 25px 0;
  color: var(--ion-text-color);
}
.modal-input-box {
  margin-bottom: 20px;
}

.gradient-btn {
  --background: linear-gradient(90deg, var(--ion-color-primary), color-mix(in srgb, var(--ion-color-primary) 70%, white));
  --color: white;
  --border-radius: 16px;
  height: 56px;
  font-weight: 700;
  margin-top: 15px;
}

.mt-25 {
  margin-top: 25px;
}

/* Category List */
.category-list {
  padding: 16px;
}

.category-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  margin: 0 0 var(--space-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.category-card:hover {
  border-color: var(--ion-color-primary);
  background: var(--customer-item-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}

.category-card.active {
  border-color: var(--ion-color-primary);
  background: color-mix(in srgb, var(--ion-color-primary) 10%, transparent);
}

.cat-icon {
  width: 44px;
  height: 44px;
  background: var(--button-background);
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: var(--space-md);
  font-size: var(--font-size-xl);
  color: var(--icon-color);
  flex-shrink: 0;
  transition: all var(--transition-fast);
}

.category-card.active .cat-icon {
  background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent);
  color: var(--ion-color-primary);
}

.category-card:hover .cat-icon {
  transform: scale(1.05);
}

.cat-info {
  flex: 1;
  min-width: 0;
}

.cat-name {
  display: block;
  color: var(--ion-text-color);
  font-weight: var(--font-weight-semibold);
  font-size: var(--font-size-lg);
  margin-bottom: var(--space-xs);
}

.cat-name-bn {
  display: block;
  font-size: var(--font-size-sm);
  color: var(--stat-label-color);
}

.check-icon {
  font-size: var(--font-size-xl);
  color: var(--ion-color-primary);
  margin-left: var(--space-md);
  flex-shrink: 0;
  opacity: 0;
  transition: opacity var(--transition-fast);
}

.category-card.active .check-icon {
  opacity: 1;
}

/* Searchbar */
.custom-searchbar {
  --background: var(--search-background);
  --border-radius: var(--radius-lg);
  --color: var(--search-text);
  --placeholder-color: var(--search-placeholder);
  --box-shadow: none;
  padding: var(--space-md) var(--space-lg);
}

.custom-searchbar ion-searchbar {
  padding: 0;
}


.text-danger {
  color: #e53935;
}

.text-danger-light {
  color: #e53935;
  opacity: 0.7;
}

.color-red {
  background: color-mix(in srgb, #e53935 15%, transparent);
  color: #e53935;
}

.danger-card {
  border: 1px solid rgba(229, 57, 53, 0.2);
}

.danger-item:hover {
  background: rgba(229, 57, 53, 0.05);
}

/* Responsive */
@media (max-width: 360px) {
  .banner-container {
    height: 150px;
  }

  .main-avatar {
    width: 90px;
    height: 90px;
  }

  .business-display-name {
    font-size: 20px;
  }

  .icon-box {
    width: 40px;
    height: 40px;
    margin-right: 12px;
  }

  .item-value {
    font-size: 15px;
  }

  .premium-item {
    padding: var(--space-md);
  }
}

@media (max-width: 320px) {
  .section-title {
    font-size: 10px;
  }

  .business-display-name {
    font-size: var(--font-size-lg);
  }

  .cat-name {
    font-size: var(--font-size-md);
  }

  .banner-placeholder .icon-circle {
    width: 50px;
    height: 50px;
  }

  .banner-placeholder p {
    font-size: 12px;
  }
}
</style>