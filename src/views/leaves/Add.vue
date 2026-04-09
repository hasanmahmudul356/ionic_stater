<script setup>
import {reactive, onMounted, ref} from 'vue';
import { useRouter } from 'vue-router';
import {IonPage,  IonHeader,  IonToolbar,  IonTitle,  IonButtons,  IonButton,  IonContent,  IonInput,  IonIcon,  IonItem,  IonCheckbox,  IonLabel,  IonSpinner,  IonText} from '@ionic/vue';

import { Preferences } from '@capacitor/preferences';
import {Loader} from "@/components";
import {useI18n} from "vue-i18n";
import {useStore} from 'vuex';
const store = useStore();

import {useBase, useAlert, useHttp, useValidator, appStore, useTheme} from "@/lib";
import {CustomHeader} from "@/components/index.js";
const {httpReq, toastAlert, validate, reset, loadConfigurations, httpRequest} = {
  ...useBase(),
  ...useHttp(),
  ...useAlert(),
  ...useValidator(),
  ...appStore().useGetters('httpRequest'),
  ...useTheme()
}

const {t} = useI18n();

const router = useRouter();

const loginData = reactive({
  email: '3385',
  password: '123456',
  remember: false
});

const handleLogin = async () => {
  try {

    const isValid = await validate();

    if (isValid){
      const response = await httpReq({
        url: '/admin/login',
        method: 'POST',
        data: loginData,
      });

      if (parseInt(response.status) === 2000) {
        toastAlert('success', 'Successfully logged in', null, 500);

        const access_token = response?.result?.access_token;
        const user = response?.result?.user;

        store.commit('user', user);
        store.commit('access_token', access_token);

        loadConfigurations(response);

        await router.push('/dashboard');
      }else{
        toastAlert('error', response.result);
      }

    }

  } catch (error) {
    console.log(error)
  }
};

const logo = ref(null);
const appInfo = async () => {
  try {

    const response = await httpReq({
      url: '/admin/app_info',
      method: 'POST',
      data: loginData,
      loader:false
    });

    if (parseInt(response.status) === 2000) {
      logo.value = response.result;
    }

  } catch (error) {
    console.log(error)
  }
};

onMounted(async () => {
  appInfo()
  const { value: rememberMe } = await Preferences.get({ key: 'remember_me' });
  if (rememberMe === 'true') {
    loginData.remember = true;
  }
});
</script>
<template>
  <ion-page>
    <custom-header :title="'asasA'">
      <template #endContent>
        <ion-button>
          <ion-icon slot="icon-only" :icon="helpCircleOutline" color="medium"></ion-icon>
        </ion-button>
      </template>
    </custom-header>
    <ion-content class="ion-padding" :fullscreen="true">
      <loader :text="t('signingIn')"/>
      <div class="form-container">
        <form class="login-form" @submit.prevent="handleLogin">
          <div class="input-group">
            <div class="input-field">
              <ion-label>{{ t('pin_number') }}</ion-label>
              <div class="form-item-wrapper">
                <ion-input name="email" v-validate="'required|numeric'" type="text" :placeholder="t('enterEmail')" class="custom-input" v-model="loginData.email">
                </ion-input>
              </div>
            </div>
            <div class="input-field">
              <ion-label>{{ t('password') }}</ion-label>
              <div class="form-item-wrapper">
                <ion-input v-validate="'required'" v-model="loginData.password" :placeholder="t('enterPassword')" class="custom-input" name="password"></ion-input>
              </div>
            </div>
          </div>
          <ion-button expand="block" type="submit"  class="submit-btn">
            <span class="btn-content">
              <span>{{ t('signIn') }}</span>
              <ion-spinner v-if="httpRequest" name="crescent" class="btn-spinner"></ion-spinner>
            </span>
          </ion-button>
        </form>

      </div>
    </ion-content>
  </ion-page>
</template>