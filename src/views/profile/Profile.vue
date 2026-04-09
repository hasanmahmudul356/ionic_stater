<template>
  <ion-page>
    <custom-header :title="t('profile.title')" />

    <ion-content class="ion-padding custom-content">
      <div class="header-section">
        <div class="avatar-container">
          <div class="avatar-ring">
            <ion-avatar class="main-avatar">
              <ion-img :src="localImageUri || 'https://api.dicebear.com/7.x/avataaars/svg?seed=Zakir'" alt="Profile" />
            </ion-avatar>
            <div class="camera-btn" @click="openImagePicker">
              <ion-icon :icon="cameraOutline"></ion-icon>
            </div>
          </div>
        </div>
        <h2 class="user-display-name">{{ profile.name }}</h2>
        <p class="user-display-bio">{{ profile.bio || t('profile.bio_placeholder') }}</p>
      </div>

      <!-- Image Picker Component (Hidden in UI, accessed via ref) -->
      <my-image-picker
          ref="imagePickerRef"
          :path="profile.image"
          @image-selected="onImageSelected"
          @image-removed="onImageRemoved"
          style="display: none;"
      />
      <div class="content-body">
        <p class="section-title">{{ t('profile.basic_info') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openEditModal('name')">
            <div class="icon-box color-blue">
              <ion-icon :icon="personOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('profile.name') }}</span>
              <span class="item-value">{{ profile.name }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="openEditModal('bio')">
            <div class="icon-box color-purple">
              <ion-icon :icon="documentTextOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('profile.bio') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !profile.bio }">
                {{ profile.bio || t('profile.bio_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>

        <p class="section-title mt-25">{{ t('profile.contact_security') }}</p>
        <div class="premium-card">
          <div class="premium-item" @click="openPhoneModal">
            <div class="icon-box color-green">
              <ion-icon :icon="callOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('profile.phone') }}</span>
              <span class="item-value">{{ profile.phone || t('profile.phone_placeholder') }}</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item" @click="openEmailModal">
            <div class="icon-box color-orange">
              <ion-icon :icon="mailOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('profile.email') }}</span>
              <span class="item-value" :class="{ 'placeholder-text': !profile.email }">
                {{ profile.email || t('profile.email_placeholder') }}
              </span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>

          <div class="premium-item no-border" @click="goToChangePassword">
            <div class="icon-box color-red">
              <ion-icon :icon="lockClosedOutline"></ion-icon>
            </div>
            <div class="item-details">
              <span class="item-label">{{ t('profile.password') }}</span>
              <span class="item-value">••••••••••••</span>
            </div>
            <ion-icon :icon="chevronForward" class="chevron"></ion-icon>
          </div>
        </div>
      </div>

      <!-- Modals -->
      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" :initial-breakpoint="0.4" :breakpoints="[0, 0.4]" class="premium-bottom-modal">
        <div class="modal-wrapper ion-padding">
          <div class="modal-handle"></div>
          <h2 class="modal-title-text">{{ editMode === 'name' ? t('profile.edit_name') : t('profile.edit_bio') }}</h2>
          <div class="modal-input-box">
            <my-textarea
                :label="editMode === 'name' ? t('profile.name') : t('profile.bio')"
                :rows="editMode === 'name' ? 1 : 3"
                v-model="tempValue"
                :maxlength="editMode === 'name' ? 50 : 250"
            />
          </div>
          <ion-button expand="block" class="gradient-btn" @click="saveData">{{ t('profile.save') }}</ion-button>
        </div>
      </ion-modal>

      <ion-modal :is-open="isPhoneModalOpen" @didDismiss="isPhoneModalOpen = false" :initial-breakpoint="0.4" :breakpoints="[0, 0.4]" class="premium-bottom-modal">
        <div class="modal-wrapper ion-padding">
          <div class="modal-handle"></div>
          <h2 class="modal-title-text">{{ t('profile.edit_phone') }}</h2>
          <div class="modal-input-box">
            <my-input :label="t('profile.new_phone_label')" v-model="tempPhone" type="tel" />
          </div>
          <ion-button expand="block" class="gradient-btn" @click="savePhoneDirect">{{ t('profile.update_phone') }}</ion-button>
        </div>
      </ion-modal>

      <ion-modal :is-open="isEmailModalOpen" @didDismiss="isEmailModalOpen = false" :initial-breakpoint="0.5" :breakpoints="[0, 0.5, 0.8]" class="premium-bottom-modal">
        <div class="modal-wrapper ion-padding">
          <div class="modal-handle"></div>
          <div v-if="emailStep === 1">
            <h2 class="modal-title-text">{{ t('profile.edit_email') }}</h2>
            <div class="modal-input-box">
              <my-input :label="t('profile.new_email_label')" v-model="tempEmail" type="email" />
            </div>
            <ion-button expand="block" class="gradient-btn" @click="sendOtpEmail">{{ t('profile.send_code') }}</ion-button>
          </div>
          <div v-if="emailStep === 2">
            <h2 class="modal-title-text">{{ t('profile.verification') }}</h2>
            <p class="otp-helper"><b>{{ tempEmail }}</b> {{ t('profile.otp_helper') }}</p>
            <div class="otp-box">
              <ion-input-otp v-model="otpCode" shape="round" length="6" class="custom-otp-input" />
            </div>
            <ion-button expand="block" class="gradient-btn" @click="verifyAndSaveEmail" style="margin-top: 25px;">{{ t('profile.verify_save') }}</ion-button>
          </div>
        </div>
      </ion-modal>

    </ion-content>

    <my-footer/>
  </ion-page>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage, IonContent, IonAvatar, IonIcon,
  IonModal, IonButton,
  IonInputOtp, IonImg
} from '@ionic/vue';
import {
  cameraOutline, personOutline, callOutline,
  documentTextOutline, chevronForward,
  mailOutline, lockClosedOutline
} from 'ionicons/icons';


import {CustomHeader, MyImagePicker, MyInput, MyTextarea} from "@/components/index.js";
import {useAlert, useFunction, useLocale} from "@/lib/index.js";
import qb from "@/services/index.js";
import MyFooter from "@/components/MyFooter.vue";

const { t } = useLocale();
const { toastAlert } = useAlert();
const router = useRouter();



// Image Picker Ref
const imagePickerRef = ref(null);

// Profile State
const profile = reactive({
  id: null,
  name: '',
  bio: '',
  email: '',
  phone: '',
  image: null
});

// Modal Controls
const isModalOpen = ref(false);
const isEmailModalOpen = ref(false);
const isPhoneModalOpen = ref(false);

// Form Temp Values
const editMode = ref('name');
const tempValue = ref('');
const tempEmail = ref('');
const tempPhone = ref('');
const otpCode = ref('');
const emailStep = ref(1);

const { getLocalFileUri,userSync } = useFunction();

const localImageUri = ref(null);

const loadProfileImage = async () => {
  try {
    if (profile.image) {
      localImageUri.value = await getLocalFileUri(profile.image);
    } else {
      localImageUri.value = null;
    }
  } catch (e) {
    console.error("Error loading image:", e);
    localImageUri.value = null;
  }
};



// Image Picker Events
const onImageSelected = async (relativePath) => {
  try {
    if (!imagePickerRef.value) return;
    // Update database with new image path
    await qb.table('users').where('id', 1).update({
      image: relativePath,
    });

    // Load the local URI for display
    localImageUri.value = await getLocalFileUri(relativePath);
    profile.image = relativePath; // keep database reference
    await userSync(profile)
   await toastAlert('success', t('messages.photo_updated'));
  } catch(e) {
    console.error('Error setting image:', e);
    // toastAlert('error', t('messages.update_failed'));
  }
};

const onImageRemoved = async (success) => {
  console.log('emit success', success);

  if (!success) {
    await toastAlert('error', t('messages.remove_failed'));
    return;
  }

  await qb.table('users').where('id', 1).update({
    image: null,
  });

  profile.image = null;
  localImageUri.value = null;
  await userSync(profile)

  await toastAlert('success', t('messages.photo_removed'));
};


const openImagePicker = () => {
  if (imagePickerRef.value) {
    imagePickerRef.value.selectImage();
  }
};

// Load user profile from SQLite
const loadUserProfile = async () => {
  try {
    const user = await qb.table('users').where('id', 1).first();

    if (user) {
      profile.id = user.id;
      profile.name = user.name || '';
      profile.bio = user.bio || '';
      profile.email = user.email || '';
      profile.phone = user.phone || '';
      profile.image = user.image || null;

      // Load image from file system if path exists
      if (profile.image) {
        await loadProfileImage();
      }
    } else {
      // Create default user if not exists
      await createDefaultUser();
    }
  } catch (error) {
    console.error("Error loading user profile:", error);
    await createDefaultUser();
  }
};

// Create default user
const createDefaultUser = async () => {
  try {
    await qb.table('users').insert({
      name: '',
      email: '',
      phone: '',
      bio: '',
      image: null,

    });

    await loadUserProfile();
  } catch (error) {
    console.error("Error creating default user:", error);
  }
};


onMounted(async () => {
  await loadUserProfile();
});


const openEditModal = (mode) => {
  editMode.value = mode;
  tempValue.value = profile[mode];
  isModalOpen.value = true;
};

const saveData = async () => {
  try {
    // Update in SQLite database
    await qb.table('users').where('id', 1).update({
      [editMode.value]: tempValue.value,
    });

    // Update local profile state
    profile[editMode.value] = tempValue.value;
    isModalOpen.value = false;

    await userSync(profile)
    await toastAlert('success', t('messages.updated_success'));
  } catch (error) {
    console.error("Error saving data:", error);
    await toastAlert('error', t('messages.update_failed'));
  }
};

const openPhoneModal = () => {
  tempPhone.value = profile.phone;
  isPhoneModalOpen.value = true;
};

const savePhoneDirect = async () => {
  try {
    if (tempPhone.value.length >= 11) {
      // Update in SQLite database
      await qb.table('users').where('id', 1).update({
        phone: tempPhone.value,
      });

      // Update local profile state
      profile.phone = tempPhone.value;
      isPhoneModalOpen.value = false;

      await userSync(profile)
      await toastAlert('success', t('messages.phone_updated'));
    } else {
      await toastAlert('error', t('messages.invalid_phone'));
    }
  } catch (error) {
    console.error("Error saving phone:", error);
    await toastAlert('error', t('messages.update_failed'));
  }
};

const openEmailModal = () => {
  emailStep.value = 1;
  tempEmail.value = profile.email;
  otpCode.value = '';
  isEmailModalOpen.value = true;
};

const sendOtpEmail = async () => {
  if (tempEmail.value.includes('@')) {
    emailStep.value = 2;
    await toastAlert('success', t('messages.otp_sent'));
  }
};

const verifyAndSaveEmail = async () => {
  try {
    if (otpCode.value.length === 6) {
      // Update in SQLite database
      await qb.table('users').where('id', 1).update({
        email: tempEmail.value,
      });

      // Update local profile state
      profile.email = tempEmail.value;
      isEmailModalOpen.value = false;

      await toastAlert('success', t('messages.email_updated'));
    } else {
      await toastAlert('error', t('messages.invalid_otp'));
    }
  } catch (error) {
    console.error("Error saving email:", error);
    await  toastAlert('error', t('messages.update_failed'));
  }
};

const goToChangePassword = () => router.push('/change-password');
</script>

<style scoped>
.custom-content {
  --background: var(--ion-background-color);
}
.header-section {
  text-align: center;
  padding: 40px 0 30px;
  background: var(--ion-item-background);
  border-radius: 0 0 40px 40px;
  box-shadow: var(--shadow-sm);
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

.user-display-name {
  font-size: 24px;
  font-weight: 800;
  color: var(--ion-text-color);
  margin: 15px 0 5px;
}
.user-display-bio {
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
  padding: 18px 0;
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
.color-blue {
  background: color-mix(in srgb, var(--tag-color-2) 15%, transparent);
  color: var(--tag-color-2);
}
.color-purple {
  background: color-mix(in srgb, var(--tag-color-4) 15%, transparent);
  color: var(--tag-color-4);
}
.color-green {
  background: color-mix(in srgb, var(--tag-color-1) 15%, transparent);
  color: var(--tag-color-1);
}
.color-orange {
  background: color-mix(in srgb, var(--tag-color-3) 15%, transparent);
  color: var(--tag-color-3);
}
.color-red {
  background: color-mix(in srgb, var(--tag-color-5) 15%, transparent);
  color: var(--tag-color-5);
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
.placeholder-text {
  color: var(--stat-label-color);
  opacity: 0.7;
}

.chevron {
  color: var(--icon-color);
  font-size: 18px;
  opacity: 0.5;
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
  --background: linear-gradient(90deg, var(--ion-color-primary), #ff8b5e);
  --color: white;
  --border-radius: 16px;
  height: 56px;
  font-weight: 700;
  margin-top: 15px;
}

.otp-box {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
.otp-helper {
  text-align: center;
  color: var(--stat-label-color);
  font-size: 14px;
  margin-bottom: 20px;
}

.mt-25 {
  margin-top: 25px;
}

/* Action Sheet Styles */
:global(.vibrant-action-sheet .action-sheet-container) {
  background: var(--ion-item-background) !important;
  border-radius: 28px 28px 0 0 !important;
}

:global(.vibrant-action-sheet .action-sheet-title) {
  color: var(--ion-text-color) !important;
  font-weight: 800 !important;
  font-size: 16px !important;
  padding: 20px 0 10px 15px !important;
}

:global(.vibrant-action-sheet .action-sheet-button-inner) {
  justify-content: flex-start !important;
  gap: 12px;
}

:global(.vibrant-action-sheet .btn-blue) {
  color: #3880ff !important;
  font-weight: 600 !important;
}

:global(.vibrant-action-sheet .btn-blue ion-icon) {
  color: #3880ff !important;
}

:global(.vibrant-action-sheet .btn-orange) {
  color: #ff9500 !important;
  font-weight: 600 !important;
}

:global(.vibrant-action-sheet .btn-orange ion-icon) {
  color: #ff9500 !important;
}

:global(.vibrant-action-sheet .btn-red),
:global(.vibrant-action-sheet .action-sheet-button.role-destructive) {
  color: #eb445a !important;
  font-weight: 600 !important;
}

:global(.vibrant-action-sheet .btn-red ion-icon) {
  color: #eb445a !important;
}

:global(.vibrant-action-sheet .btn-cancel) {
  color: var(--ion-text-color) !important;
  font-weight: 700 !important;
  opacity: 0.8;
}
</style>