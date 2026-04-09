<script setup>
import { ref, computed} from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonButton,
  IonIcon,
  IonButtons,
  IonSpinner,
  IonModal,
  IonSearchbar,
  IonImg,
  onIonViewWillEnter
} from '@ionic/vue';
import {storefrontOutline, callOutline, locationOutline, globeOutline, imageOutline, cameraOutline, pricetagOutline, documentTextOutline, mailOutline , checkmarkCircle, closeOutline ,chevronDown} from 'ionicons/icons';

import qb from '@/services';
import {useLocale, appStore, useAlert, useFunction, useCP} from '@/lib';
import {CustomHeader, MyImagePicker, MyInput, MyLocationInput, MyTextarea} from "@/components/index.js";


const router = useRouter();
const { t,LL } = useLocale();
const {showAlert} = useAlert();
const {uid ,getLocalFileUri  ,businessSync ,userSync ,getUserUid,getBusinessUid} = useFunction()
const CP = useCP()
const store = appStore();

const isCategoryModalOpen = ref(false)
const searchQuery = ref(null)

const logoPickerRef = ref(null);
const bannerPickerRef = ref(null);
const localLogoUri = ref(null);
const localBannerUri = ref(null);

const userUid = ref(null);
const businessUid = ref(null);

const businessCategories = ref([])



const initUids = async ()=>{
  userUid.value = await getUserUid()
  businessUid.value = await getBusinessUid()
}
// Category Methods
const selectCategory = async (cat) => {
  try {
    store.formData.category_id = cat.id;
    store.formData.category_uid = cat.uid;
    store.formData.category_name = LL(cat.name_en,cat.name_bn);

    isCategoryModalOpen.value = false;
  } catch (error) {
    console.error('Error updating category:', error);
  }
};

const handleSave = async () => {
  if (!store.formData.name || !store.formData.category_id) {
    await showAlert(
        t('businessSetup.validationFailed'),
        t('businessSetup.nameCategoryRequired')
    );
    return;
  }

  try {
    store.submitLoading = true;
    const selectedCat = businessCategories.value.find(c => c.uid === store.formData.category_uid);

    const businessData = {
      uid: uid(),
      user_uid: userUid.value,
      name: store.formData.name,
      category_id: store.formData.category_id,
      category_uid: selectedCat ? selectedCat.uid : '',
      currency: store.formData.currency || 'BDT',
      phone: store.formData.phone,
      logo: store.formData.logo,
      banner: store.formData.banner,
      email: store.formData.email,
      address: store.formData.address,
      description: store.formData.description,
      website: store.formData.website,
      latitude: store.formData.latitude,
      longitude: store.formData.longitude,
      location: `${store.formData.latitude},${store.formData.longitude}`,
    };

    await qb.table('businesses').insert(businessData);
    store.formData = {}
    await CP.remove('logo')
    await CP.remove('banner')
    localLogoUri.value = null
    localBannerUri.value = null


    await qb.table('users').update({
      current_shop_uid: businessData.uid
    });
    store.businessUid = businessData.uid

    const user = await qb.table('users').first()

    await businessSync(businessData,'insert')

    if(user){
       userSync(user)
    }
    router.push('/dashboard');
  } catch (error) {
    console.error("Error saving business:", error);
    await showAlert(
        t('businessSetup.error'),
        t('businessSetup.saveFailed')
    );
  } finally {
    store.submitLoading = false;
  }
};

const filteredCategories = computed(() => {
  if (!searchQuery.value) return businessCategories.value;
  return businessCategories.value.filter(cat =>
      cat.name_en.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      cat.name_bn.includes(searchQuery.value)
  );
});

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


// Image Picker Events
const onLogoSelected = async (relativePath) => {
  try {
    if (!logoPickerRef.value) return;
    // Update database with new image path

    // Load the local URI for display
    store.formData.logo = relativePath;
    localLogoUri.value = await getLocalFileUri(relativePath);

    const existLogo = await CP.has('logo');

    if (existLogo) {
      await CP.update('logo',relativePath)
    }else {
      await CP.set('logo',relativePath)
    }

  } catch(e) {
    console.error('Error setting image:', e);
  }
};
const onBannerSelected = async (relativePath) => {
  try {
    if (!bannerPickerRef.value) return;
    // Update database with new image path

    // Load the local URI for display
    store.formData.banner = relativePath;
    localBannerUri.value = await getLocalFileUri(relativePath);

    const existLogo = await CP.has('banner');

    if (existLogo) {
      await CP.update('banner',relativePath)
    }else {
      await CP.set('banner',relativePath)
    }

  } catch(e) {
    console.error('Error setting image:', e);
  }
};

const onLogoRemoved = async (success) => {
  if (!success) {
    await showAlert(t('messages.error'), t('messages.removeFailed'));
    return;
  }

  store.formData.logo = null;
  localLogoUri.value = null;
  const existLogo = await CP.has('logo');

  if (existLogo) {
    await CP.remove('logo')
  }
};

const onBannerRemoved = async (success) => {
  if (!success) {
    await showAlert(t('messages.error'), t('messages.removeFailed'));
    return;
  }

  store.formData.banner = null;
  localBannerUri.value = null;
  const existLogo = await CP.has('banner');

  if (existLogo) {
    await CP.remove('banner')
  }
};

onIonViewWillEnter(async () => {
  await initUids();

  const logo = await CP.get('logo')
  const banner = await CP.get('banner')

  if (logo) {
    store.formData.logo = logo
    localLogoUri.value = await getLocalFileUri(logo)
  }

  if (banner) {
    store.formData.banner = banner
    localBannerUri.value = await getLocalFileUri(banner)
  }

  businessCategories.value = await qb.table('business_categories').get()
})

</script>

<template>
  <ion-page>
    <custom-header :title="t('businessSetup.addNewBusiness')"/>

    <ion-content class="ion-padding custom-content" :fullscreen="true">
      <div class="form-container">

        <div class="visual-header">
          <div @click="openBannerPicker" class="banner-card">
            <div v-if="!localBannerUri" class="banner-placeholder">
              <div class="icon-circle"><ion-icon :icon="imageOutline"></ion-icon></div>
              <p>{{ t('businessSetup.addCoverPhoto') }}</p>
            </div>
            <ion-img v-else :src="localBannerUri" class="banner-img" />

            <my-image-picker
                ref="bannerPickerRef"
                :path="store.formData.banner"
                @image-selected="onBannerSelected"
                @image-removed="onBannerRemoved"
                style="display: none;"
            />
          </div>

          <div class="logo-wrapper" @click="openLogoPicker">
            <div class="logo-ring">
              <div class="logo-box">
                <ion-icon v-if="!localLogoUri" :icon="cameraOutline"></ion-icon>
                <ion-img v-else :src="localLogoUri" />
              </div>
            </div>
            <my-image-picker
                ref="logoPickerRef"
                :path="store.formData.logo"
                @image-selected="onLogoSelected"
                @image-removed="onLogoRemoved"
                style="display: none;"
            />
          </div>
        </div>

        <div class="form-section">
          <ion-list lines="none" class="transparent-list">

            <div class="input-group-card">
              <my-input
                  :icon="storefrontOutline"
                  v-model="store.formData.name"
                  :label="t('businessSetup.businessName')"
                  validate="required|max:100"
                  :placeholder="t('businessSetup.businessNamePlaceholder')"
              />
            </div>

            <div class="grid-inputs">
              <div class="input-group-card">
                <my-input
                    @click="isCategoryModalOpen =!isCategoryModalOpen"
                    :label="t('businessSetup.category')"
                    v-model="store.formData.category_name"
                    :options="businessCategories"
                    :icon="pricetagOutline"
                    :placeholder="t('businessSetup.selectCategory')"
                    validate="required"
                    :suffix-icon="chevronDown"
                    :readonly="true"
                />
              </div>
              <div class="input-group-card">
                <my-input
                    :label="t('businessSetup.phoneNumber')"
                    :icon="callOutline"
                    v-model="store.formData.phone"
                    type="tel"
                    validate="phone"
                    :placeholder="t('businessSetup.phonePlaceholder')"
                />
              </div>
            </div>

            <div class="input-group-card">
              <my-textarea
                  :label="t('businessSetup.address')"
                  :icon="locationOutline"
                  v-model="store.formData.address"
                  :placeholder="t('businessSetup.addressPlaceholder')"
              />

              <my-location-input
                  :label="t('businessSetup.businessLocation') + ' *'"
                  v-model="store.formData.location"
                  v-model:latitude="store.formData.latitude"
                  v-model:longitude="store.formData.longitude"
                  :error="store?.errors?.location"
              />
            </div>

            <div class="input-group-card">
              <my-textarea
                  :label="t('businessSetup.description')"
                  :icon="documentTextOutline"
                  v-model="store.formData.description"
                  :placeholder="t('businessSetup.descriptionPlaceholder')"
                  :maxlength="500"
              />
            </div>

          </ion-list>
        </div>

        <div class="grid-inputs">
          <div class="input-group-card">
            <my-input
                :label="t('businessSetup.email')"
                :icon="mailOutline"
                v-model="store.formData.email"
                type="email"
                validate="email"
                :placeholder="t('businessSetup.emailPlaceholder')"
            />
          </div>
          <div class="input-group-card">
            <my-input
                :label="t('businessSetup.website')"
                :icon="globeOutline"
                v-model="store.formData.website"
                :placeholder="t('businessSetup.websitePlaceholder')"
            />
          </div>
        </div>

        <div class="action-footer">
          <ion-button expand="block" class="main-submit-btn" @click="handleSave" :disabled="store.submitLoading">
            <div class="btn-content">
              <span v-if="!store.submitLoading">{{ t('businessSetup.createBusinessProfile') }}</span>
              <ion-spinner v-else name="crescent"></ion-spinner>
            </div>
          </ion-button>
        </div>

      </div>

      <ion-modal :is-open="isCategoryModalOpen" @didDismiss="isCategoryModalOpen = false">
        <ion-header class="ion-no-border">
          <ion-toolbar>
            <ion-buttons slot="start">
              <ion-button @click="isCategoryModalOpen = false">
                <ion-icon :icon="closeOutline" color="primary"></ion-icon>
              </ion-button>
            </ion-buttons>
            <ion-title>{{ t('businessSetup.selectCategory') }}</ion-title>
          </ion-toolbar>
          <ion-toolbar>
            <ion-searchbar
                v-model="searchQuery"
                :placeholder="t('businessSetup.searchCategory')"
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
                :class="{ 'active': store.formData.category_uid === cat.uid }"
                @click="selectCategory(cat)"
            >
              <div class="cat-icon" v-if="cat.icon">
                <i :class="`fas ${cat.icon}`"></i>
              </div>
              <div class="cat-info">
                <span class="cat-name">{{LL( cat.name_en,cat.name_bn) }}</span>
                <span class="cat-name-bn">{{ cat.description }}</span>
              </div>
              <ion-icon
                  v-if="store.formData.category_uid === cat.uid"
                  :icon="checkmarkCircle"
                  class="check-icon">
              </ion-icon>
            </div>
          </div>
        </ion-content>
      </ion-modal>

    </ion-content>
  </ion-page>
</template>

<style scoped>
/* Layout */
.form-container { max-width: 500px; margin: 0 auto; }
.grid-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
@media (max-width: 480px) { .grid-inputs { grid-template-columns: 1fr; gap: 0; } }

/* Visual Header */
.visual-header { position: relative; margin-bottom: 60px; }
.banner-card { width: 100%; height: 160px; background: var(--stat-background); border-radius: var(--radius-lg); overflow: hidden; display: flex; align-items: center; justify-content: center; border: 1px solid var(--ion-border-color); }
.banner-placeholder { text-align: center; color: var(--stat-label-color); margin-bottom: 15px }
.banner-placeholder .icon-circle { width: 50px; height: 50px; background: color-mix(in srgb, var(--ion-color-primary) 15%, transparent); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px; }
.banner-img { width: 100%; height: 100%; object-fit: cover; }
.logo-wrapper { position: absolute; bottom: -45px; left: 50%; transform: translateX(-50%); z-index: 10; }
.logo-ring { padding: 5px; background: var(--ion-background-color); border-radius: 25%; }
.logo-box { width: 90px; height: 90px; background: var(--ion-item-background); border-radius: 25%; display: flex; align-items: center; justify-content: center; border: 2px solid var(--ion-color-primary); box-shadow: var(--shadow-lg); overflow: hidden; }

/* Form Fields */
.input-group-card { margin-bottom: var(--space-xl); }
.transparent-list { background: transparent; }

/* Location Picker */
.location-picker { margin-top: 10px; padding: 0 5px; }
.geo-btn { --border-radius: 8px; font-size: 12px; height: 35px; text-transform: none; --color: var(--ion-color-secondary); --border-color: var(--ion-color-secondary); }
.coords-text { font-size: 11px; color: var(--ion-color-medium); margin-top: 5px; font-family: monospace; }

/* Footer Button */
.action-footer { margin-top: var(--space-xxl); padding-bottom: 40px; }
.main-submit-btn { --background: var(--ion-color-primary); --color: var(--ion-color-primary-contrast); --border-radius: var(--radius-xl); height: 58px; font-weight: var(--font-weight-bold); }
.btn-content { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; }
.back-btn { color: var(--header-text); }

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
</style>