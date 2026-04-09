<template>
  <div class="date-picker-wrapper">
    <!-- Read-only input field that opens the modal -->
    <div class="date-field-container" @click="openModal" :class="{ 'disabled': disabled }">
      <my-input :readonly="true" :label="label" :placeholder="placeholder || t('common.selectDate')" :suffix-icon="calendarOutline" @suffix-click="openModal" :model-value="formattedDate" :name="name" :disabled="disabled" :required="required" :error="error" :helper-text="helperText"/>
    </div>

    <!-- Date Selection Modal -->
    <ion-modal :is-open="isModalOpen" @didDismiss="closeModal" :initial-breakpoint="0.9" :breakpoints="[0.9]" class="date-picker-modal">
      <ion-content>
        <div class="modal-content">
          <!-- Modal Header -->
          <div class="modal-header">
            <h3>{{ modalTitle || t('selectDate') }}</h3>
          </div>

          <!-- Modal Body -->
          <div class="modal-body ion-padding">
            <!-- Date Picker -->
            <div class="date-picker-container">
              <ion-datetime ref="datetimeRef" :presentation="presentation" v-model="tempDate" :min="minDate" :max="maxDate" @ionChange="onDateChange" class="custom-datetime" :locale="locale" :first-day-of-week="1" :prefer-wheel="true"></ion-datetime>
            </div>
            <!-- Action Buttons -->
            <div class="modal-actions">
              <ion-button expand="block" @click="confirmDate" class="confirm-btn" :disabled="!tempDate">
                {{ t('confirm') }}
              </ion-button>
              <ion-button expand="block" fill="clear" @click="closeModal" class="cancel-btn">
                {{ t('cancel') }}
              </ion-button>
            </div>
          </div>
        </div>
      </ion-content>
    </ion-modal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  IonModal,
  IonContent,
  IonDatetime,
  IonButton
} from '@ionic/vue';
import { calendarOutline } from 'ionicons/icons';
import { format, parseISO, addDays, addMonths, addYears, subDays, isValid, startOfDay } from 'date-fns';
import MyInput from './MyInput.vue';

const { t } = useI18n();

// Props
const props = defineProps({
  modelValue: {
    type: [String, Date, null],
    default: null
  },
  label: {
    type: String,
    default: ''
  },
  name: {
    type: String,
    default: 'date'
  },
  placeholder: {
    type: String,
    default: ''
  },
  presentation: {
    type: String,
    default: 'date',
    validator: (value) => ['date', 'date-time', 'time', 'month', 'year'].includes(value)
  },
  min: {
    type: [String, Date, null],
    default: null
  },
  max: {
    type: [String, Date, null],
    default: null
  },
  displayFormat: {
    type: String,
    default: 'dd/MM/yyyy'
  },
  modalTitle: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  },
  required: {
    type: Boolean,
    default: false
  },
  showQuickSelect: {
    type: Boolean,
    default: false
  },
  quickSelectOptions: {
    type: Array,
    default: () => []
  },
  error: {
    type: String,
    default: ''
  },
  helperText: {
    type: String,
    default: ''
  },
  minFromToday: {
    type: Number,
    default: null
  },
  maxFromToday: {
    type: Number,
    default: null
  },
  clearable: {
    type: Boolean,
    default: false
  },
  locale: {
    type: String,
    default: 'en-US'
  }
});

// Emits
const emit = defineEmits([
  'update:modelValue',
  'change',
  'confirm',
  'cancel',
  'clear'
]);

// Refs
const isModalOpen = ref(false);
const tempDate = ref('');
const datetimeRef = ref(null);

// Computed properties
const formattedDate = computed(() => {
  if (!props.modelValue) return '';

  try {
    let date;
    if (props.modelValue instanceof Date) {
      date = props.modelValue;
    } else {
      date = parseISO(props.modelValue);
    }

    if (!isValid(date)) return props.modelValue;

    return format(date, props.displayFormat);
  } catch {
    return props.modelValue;
  }
});

// FIXED: minDate computation - handle null values properly
const minDate = computed(() => {
  if (props.min) {
    return props.min instanceof Date ? props.min.toISOString().split('T')[0] : props.min;
  }
  if (props.minFromToday !== null) {
    // Negative value means past dates
    const date = subDays(new Date(), Math.abs(props.minFromToday));
    return date.toISOString().split('T')[0];
  }
  // Default to year 1900 to allow all past dates
  return '1900-01-01';
});

// FIXED: maxDate computation - handle null values properly
const maxDate = computed(() => {
  if (props.max) {
    return props.max instanceof Date ? props.max.toISOString().split('T')[0] : props.max;
  }
  if (props.maxFromToday !== null) {
    const date = addDays(new Date(), props.maxFromToday);
    return date.toISOString().split('T')[0];
  }
  // Default to year 2100 to allow future dates
  return '2100-12-31';
});

const quickOptions = computed(() => {
  // Use custom options if provided
  if (props.quickSelectOptions.length > 0) {
    return props.quickSelectOptions;
  }

  // Default quick options based on presentation
  if (props.presentation === 'date') {
    return [
      { label: t('datePicker.today'), value: 'today' },
      { label: t('datePicker.tomorrow'), value: 'tomorrow' },
      { label: t('datePicker.nextWeek'), value: 'nextWeek' },
      { label: t('datePicker.nextMonth'), value: 'nextMonth' }
    ];
  } else if (props.presentation === 'month') {
    return [
      { label: t('datePicker.thisMonth'), value: 'thisMonth' },
      { label: t('datePicker.nextMonth'), value: 'nextMonth' }
    ];
  } else if (props.presentation === 'year') {
    return [
      { label: t('datePicker.thisYear'), value: 'thisYear' },
      { label: t('datePicker.nextYear'), value: 'nextYear' }
    ];
  }

  return [];
});

// Helper function to check if date is within min/max bounds
const isOutOfBounds = (date) => {
  const dateStr = date.toISOString().split('T')[0];
  if (minDate.value && dateStr < minDate.value) return true;
  if (maxDate.value && dateStr > maxDate.value) return true;
  return false;
};

// Methods
const openModal = () => {
  if (props.disabled) return;

  // Set temp date to current value or today
  if (props.modelValue) {
    if (props.modelValue instanceof Date) {
      tempDate.value = props.modelValue.toISOString().split('T')[0];
    } else {
      // Ensure it's in YYYY-MM-DD format
      tempDate.value = props.modelValue.split('T')[0];
    }
  } else {
    tempDate.value = new Date().toISOString().split('T')[0];
  }

  isModalOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  tempDate.value = '';
  emit('cancel');
};

const onDateChange = (event) => {
  tempDate.value = event.detail.value;
};

const confirmDate = () => {
  if (tempDate.value) {
    let finalDate = tempDate.value;

    // For month/year presentations, format appropriately
    if (props.presentation === 'month') {
      finalDate = tempDate.value.substring(0, 7);
    } else if (props.presentation === 'year') {
      finalDate = tempDate.value.substring(0, 4);
    }

    emit('update:modelValue', finalDate);
    emit('change', finalDate);
    emit('confirm', finalDate);
  }
  closeModal();
};

const setQuickDate = (option) => {
  const now = new Date();
  let date;
  let formattedValue;

  switch(option) {
    case 'today':
      date = now;
      tempDate.value = date.toISOString().split('T')[0];
      break;
    case 'tomorrow':
      date = addDays(now, 1);
      tempDate.value = date.toISOString().split('T')[0];
      break;
    case 'nextWeek':
      date = addDays(now, 7);
      tempDate.value = date.toISOString().split('T')[0];
      break;
    case 'nextMonth':
      date = addMonths(now, 1);
      tempDate.value = date.toISOString().split('T')[0];
      break;
    case 'nextQuarter':
      date = addMonths(now, 3);
      tempDate.value = date.toISOString().split('T')[0];
      break;
    case 'thisMonth':
      formattedValue = format(now, 'yyyy-MM');
      tempDate.value = formattedValue;
      break;
    case 'thisYear':
      formattedValue = format(now, 'yyyy');
      tempDate.value = formattedValue;
      break;
    case 'nextYear':
      date = addYears(now, 1);
      if (props.presentation === 'year') {
        tempDate.value = format(date, 'yyyy');
      } else {
        tempDate.value = date.toISOString().split('T')[0];
      }
      break;
    default:
      tempDate.value = now.toISOString().split('T')[0];
  }

  // If we're in month/year mode and got a full date, convert it
  if (props.presentation === 'month' && tempDate.value.includes('-') && tempDate.value.length > 7) {
    tempDate.value = tempDate.value.substring(0, 7);
  } else if (props.presentation === 'year' && tempDate.value.includes('-')) {
    tempDate.value = tempDate.value.substring(0, 4);
  }
};

const clearDate = () => {
  emit('update:modelValue', null);
  emit('change', null);
  emit('clear');
};

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    if (newVal instanceof Date) {
      tempDate.value = newVal.toISOString().split('T')[0];
    } else {
      tempDate.value = newVal.split('T')[0];
    }
  }
});

// On mounted, validate initial value
onMounted(() => {
  // Ensure min/max are properly set
  console.log('DatePicker mounted with min:', minDate.value, 'max:', maxDate.value);
});

// Expose methods for parent components
defineExpose({
  openModal,
  closeModal,
  clearDate
});
</script>

<style scoped>
.date-picker-wrapper {
  width: 100%;
}

.date-field-container {
  cursor: pointer;
  transition: opacity 0.2s ease;
  width: 100%;
}

.date-field-container:hover:not(.disabled) {
  opacity: 0.8;
}

.date-field-container.disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* Modal Styles */
.date-picker-modal {
  --border-radius: 20px 20px 0 0;
}

.modal-content {
  background: var(--modal-background, #ffffff);
  color: var(--modal-text, #000000);
  border-radius: 20px 20px 0 0;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.modal-header {
  text-align: center;
  padding: 8px 16px 16px;
  border-bottom: 1px solid var(--modal-border, #e0e0e0);
  margin-top: 20px;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--modal-title, #000000);
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.date-picker-container {
  margin-bottom: 10px;
}

.custom-datetime {
  --background: var(--card-background);
  --title-color: var(--ion-text-color);
  border-radius: 12px;
  border: 1px solid var(--card-border);
  width: 100%;
}

/* Quick Select Section */
.quick-select-section {
  margin-bottom: 20px;
}

.quick-select-label {
  display: block;
  font-size: 12px;
  color: var(--icon-color, #666666);
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.quick-select-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.quick-select-btn {
  flex: 1;
  min-width: 80px;
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
  font-size: 12px;
  --padding-start: 8px;
  --padding-end: 8px;
  height: 36px;
}

/* Modal Actions */
.modal-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 16px;
  margin-bottom: 10px;
}

.confirm-btn {
  --background: var(--ion-color-primary);
  --border-radius: 12px;
  height: 48px;
  font-weight: 600;
  margin: 0;
}

.cancel-btn {
  --color: var(--icon-color);
  --border-radius: 12px;
  height: 48px;
  margin: 0;
}

/* Responsive Design */
@media (max-width: 320px) {
  .quick-select-btn {
    min-width: 60px;
    font-size: 11px;
  }
}

/* Animation */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Accessibility */
@media (prefers-reduced-motion: reduce) {
  .date-field-container,
  .modal-content,
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>