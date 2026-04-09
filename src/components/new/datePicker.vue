<template>
  <div class="input-field">
    <!-- Input field -->
    <ion-input
        :value="displayValue"
        :placeholder="placeholder"
        readonly
        @click="openDatePicker"
        class="datetime-input"
    >
      <ion-icon :icon="calendarOutline" slot="end" color="medium" />
    </ion-input>

    <!-- Custom modal (single instance) -->
    <ion-modal
        :is-open="isModalOpen"
        @did-dismiss="isModalOpen = false"
        :initial-breakpoint="0.9"
        :breakpoints="[0, 0.9]"
        :keyboard-close="true"
        :backdrop-dismiss="true"
    >
      <ion-header>
        <ion-toolbar>
          <ion-title>Select Date</ion-title>
          <ion-buttons slot="end">
            <ion-button @click="cancelSelection">Cancel</ion-button>
            <ion-button @click="saveSelection" strong>Done</ion-button>
          </ion-buttons>
        </ion-toolbar>
      </ion-header>

      <ion-content class="ion-padding">
        <ion-datetime
            presentation="date"
            :value="tempSelectedDate"
            @ion-change="handleDateSelect"
            show-default-buttons="false"
            :prefer-wheel="false"
        ></ion-datetime>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';
import {
  IonInput,
  IonIcon,
  IonModal,
  IonDatetime,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonContent
} from '@ionic/vue';
import { calendarOutline } from 'ionicons/icons';

// Props definition for JavaScript
const props = defineProps({
  modelValue: {
    type: String,
    default: null
  },
  placeholder: {
    type: String,
    default: 'Select date'
  },
  format: {
    type: String,
    default: 'dd/MM/yyyy'
  }
});

// Emits definition
const emit = defineEmits(['update:modelValue', 'change']);

// State
const isModalOpen = ref(false);
const selectedDate = ref(props.modelValue);
const tempSelectedDate = ref(props.modelValue);
let isSelecting = false;

// Format date for display
const displayValue = computed(() => {
  if (!selectedDate.value) return '';
  const date = new Date(selectedDate.value);
  if (isNaN(date.getTime())) return '';

  const day = date.getDate().toString().padStart(2, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const year = date.getFullYear();

  return props.format
      .replace('dd', day)
      .replace('MM', month)
      .replace('yyyy', year.toString())
      .replace('yy', year.toString().slice(-2));
});

// Open date picker
const openDatePicker = () => {
  if (isSelecting) return;

  // Reset temp value to current selected date
  tempSelectedDate.value = selectedDate.value;
  isModalOpen.value = true;
};

// Handle date selection (just updates temp value, doesn't close)
const handleDateSelect = (event) => {
  tempSelectedDate.value = event.detail.value;
};

// Save selection and close
const saveSelection = () => {
  if (isSelecting) return;
  isSelecting = true;

  selectedDate.value = tempSelectedDate.value;
  emit('update:modelValue', tempSelectedDate.value);
  emit('change', tempSelectedDate.value);

  // Close modal
  isModalOpen.value = false;

  setTimeout(() => {
    isSelecting = false;
  }, 300);
};

// Cancel selection
const cancelSelection = () => {
  isModalOpen.value = false;
};

// Watch external changes
watch(() => props.modelValue, (newValue) => {
  if (newValue !== selectedDate.value) {
    selectedDate.value = newValue;
  }
});

// Clean up on unmount
onUnmounted(() => {
  isModalOpen.value = false;
});
</script>
