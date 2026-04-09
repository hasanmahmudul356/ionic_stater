<template>
  <div class="form-group">
    <div class="input-field">
      <div class="select-with-icons" :class="{
        'has-prefix-icon': icon,
        'has-error': hasError,
        'touched': isTouched,
        'has-store-error': hasStoreError,
        'disabled': disabled || loading
      }">
        <div v-if="icon" class="prefix-icon">
          <ion-icon :icon="icon" />
        </div>

        <ion-select
            class="custom-input"
            ref="selectRef"
            :model-value="modelValue"
            @ionChange="onChange"
            @ionBlur="onBlur"
            @ionFocus="onFocus"
            :label="label"
            label-placement="floating"
            fill="outline"
            :placeholder="placeholder"
            :disabled="disabled || loading"
            :interface="interface"
            :multiple="multiple"
            :compare-with="compareWith"
            :name="name"
            :ok-text="okText"
            :cancel-text="cancelText"
            :class="{
              'has-error': hasError,
              'has-store-error': hasStoreError
            }"
        >
          <slot>
            <ion-select-option
                v-for="(option, index) in options"
                :key="index"
                :value="getOptionValue(option)"
                :disabled="option.disabled"
            >
              {{ getOptionLabel(option) }}
            </ion-select-option>
          </slot>
        </ion-select>

        <div v-if="loading" class="select-loading">
          <ion-spinner name="crescent" />
        </div>
      </div>

      <div v-if="multiple && selectedItems.length > 0" class="selected-items">
        <div class="selected-item" v-for="item in selectedItems" :key="getOptionValue(item)">
          <span>{{ getOptionLabel(item) }}</span>
          <button
              type="button"
              class="remove-item"
              @click="removeItem(getOptionValue(item))"
              :disabled="disabled"
          >
            <ion-icon :icon="closeCircle" />
          </button>
        </div>
      </div>

      <div v-if="showError" class="error-message">
        <ion-icon :icon="alertCircleOutline" />
        <span>{{ displayError }}</span>
      </div>

      <div v-if="helperText && !hasError" class="helper-text">
        {{ helperText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonSelect, IonSelectOption, IonIcon, IonSpinner } from '@ionic/vue'
import { alertCircleOutline, chevronDown, closeCircle } from 'ionicons/icons'
import { ref, computed, watch, onMounted, nextTick, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { appStore } from '@/lib'
import type { SelectInterface } from '@ionic/core'

const store = appStore()
const { t } = useI18n()

interface Props {
  modelValue?: any
  label?: string
  placeholder?: string
  options?: any[]         // Updated to allow any object array
  valueKey?: string       // Key to use for value (e.g., 'id', 'uid')
  labelKey?: string       // Key to use for label (e.g., 'name', 'name_bn')
  returnObject?: boolean  // Return full object instead of just the value key
  error?: string
  validate?: string
  loading?: boolean
  disabled?: boolean
  interface?: SelectInterface
  multiple?: boolean
  compareWith?: (currentValue: any, compareValue: any) => boolean
  validateOn?: 'change' | 'blur' | 'submit' | 'store'
  helperText?: string
  name?: string
  storeErrorKey?: string
  icon?: any
  okText?: string
  cancelText?: string
}

const props = withDefaults(defineProps<Props>(), {
  options: () => [],
  valueKey: 'id',
  labelKey: 'label',
  returnObject: false,
  error: '',
  validate: '',
  loading: false,
  disabled: false,
  interface: 'popover',
  multiple: false,
  validateOn: 'change',
  okText: 'OK',
  cancelText: 'Cancel'
})

const emit = defineEmits<{
  'update:modelValue': [value: any]
  'change': [value: any]
  'selected-data': [data: any] // Emits the full object/data
  'blur': []
  'focus': []
  'valid': [isValid: boolean]
  'error': [error: string]
  'clear-store-error': [fieldName: string]
}>()

// --- Logic Helpers ---

const getOptionValue = (option: any) => {
  if (typeof option !== 'object' || option === null) return option;
  return props.returnObject ? option : option[props.valueKey];
}

const getOptionLabel = (option: any) => {
  if (typeof option !== 'object' || option === null) return option;
  return option[props.labelKey] || option.name || option.title || option.name_bn || 'Unknown';
}

// Refs
const selectRef: Ref<InstanceType<typeof IonSelect> | null> = ref(null)
const internalError = ref('')
const isTouched = ref(false)
const isFocused = ref(false)

// Store error handling
const storeErrorKey = computed(() => props.storeErrorKey || props.name)

const storeError = computed(() => {
  if (!storeErrorKey.value || !store.errors) return ''
  const keys = storeErrorKey.value.split('.')
  let errorObj: any = store.errors
  for (const key of keys) {
    if (errorObj && typeof errorObj === 'object' && key in errorObj) {
      errorObj = errorObj[key]
    } else { return '' }
  }
  return Array.isArray(errorObj) ? errorObj[0] || '' : errorObj || ''
})

const hasStoreError = computed(() => !!storeError.value)

// Selected items for display
const selectedItems = computed(() => {
  if (!props.modelValue || props.options.length === 0) return []

  if (props.multiple && Array.isArray(props.modelValue)) {
    return props.options.filter(opt => {
      const val = getOptionValue(opt);
      return props.modelValue.includes(val);
    })
  } else if (!props.multiple) {
    const found = props.options.find(opt => {
      const val = getOptionValue(opt);
      if (props.compareWith) return props.compareWith(val, props.modelValue);
      return val === props.modelValue;
    })
    return found ? [found] : []
  }
  return []
})

const hasError = computed(() => !!props.error || !!internalError.value || hasStoreError.value)
const displayError = computed(() => props.error || storeError.value || internalError.value)
const showError = computed(() => hasError.value && (isTouched.value || hasStoreError.value || props.validateOn === 'store'))

// Validation
const runValidation = (value: any): boolean => {
  internalError.value = ''
  if (!props.validate) { emit('valid', true); return true; }

  const rules = props.validate.split('|').filter(Boolean)
  for (const rule of rules) {
    if (rule === 'required') {
      const isValid = props.multiple ? (Array.isArray(value) && value.length > 0) : (value !== undefined && value !== null && value !== '');
      if (!isValid) {
        internalError.value = t('validation.required');
        emit('valid', false);
        return false;
      }
    }
  }
  emit('valid', true);
  return true;
}

const onChange = (event: any) => {
  const value = event.target.value
  isTouched.value = true
  if (hasStoreError.value && storeErrorKey.value) {
    store.clearError?.(storeErrorKey.value);
  }

  emit('update:modelValue', value)
  emit('change', value)

  // Emit full data object
  const fullData = props.options.find(opt => getOptionValue(opt) === value);
  emit('selected-data', fullData);

  if (props.validateOn === 'change') runValidation(value)
}

const onBlur = () => {
  isTouched.value = true
  isFocused.value = false
  if (props.validateOn === 'blur') runValidation(props.modelValue)
  emit('blur')
}

const onFocus = () => {
  isFocused.value = true
  if (hasStoreError.value && storeErrorKey.value) store.clearError?.(storeErrorKey.value);
  emit('focus')
}

const removeItem = (value: any) => {
  if (props.disabled || !props.multiple || !Array.isArray(props.modelValue)) return
  const newValue = props.modelValue.filter(v => v !== value)
  emit('update:modelValue', newValue);
  emit('change', newValue);
  runValidation(newValue);
}

// Expose methods
defineExpose({
  open: () => selectRef.value?.$el.open(),
  validate: () => { isTouched.value = true; return runValidation(props.modelValue); },
  reset: () => {
    internalError.value = ''; isTouched.value = false;
    emit('update:modelValue', props.multiple ? [] : null);
  }
})
</script>

<style scoped>

ion-select-option{
  color: var(--ion-text-color) !important;
}
.form-group {
  margin-bottom: var(--space-xl);
}

.input-field {
  position: relative;
}

.select-with-icons {
  position: relative;
}

/* Prefix icon styling */
.select-with-icons.has-prefix-icon :deep(ion-select) {
  --padding-start: 48px !important;
}

.prefix-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  color: var(--icon-color, #64748b);
  display: flex;
  align-items: center;
  pointer-events: none;
}

.prefix-icon ion-icon {
  font-size: 20px;
}

/* Select arrow */
.select-arrow {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  color: var(--icon-color, #64748b);
  pointer-events: none;
}

.select-arrow ion-icon {
  font-size: 16px;
  transition: transform 0.2s ease;
}

.select-with-icons:deep(ion-select.ion-focused) ~ .select-arrow ion-icon {
  transform: rotate(180deg);
}

.custom-input {
  --border-color: var(--ion-color-primary); --border-radius: 12px; --color: var(--ion-text-color); width: 100%;
}
/* Loading spinner */
.select-loading {
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1;
  color: var(--icon-color, #64748b);
}

.select-loading ion-spinner {
  width: 20px;
  height: 20px;
}

/* Disabled state */
.select-with-icons.disabled .prefix-icon,
.select-with-icons.disabled .select-arrow {
  color: var(--divider-color, #e2e8f0);
}

/* Selected items (multiple) */
.selected-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 4px;
  background: var(--ion-color-secondary, #f1f5f9);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 13px;
  color: var(--ion-color-primary, #334155);
}

.remove-item {
  background: transparent;
  border: none;
  padding: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: var(--medium-color, #64748b);
  transition: color 0.2s ease;
  border-radius: 50%;
}

.remove-item:hover:not(:disabled) {
  color: var(--danger-color, #ef4444);
  background: rgba(239, 68, 68, 0.1);
}

.remove-item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.remove-item ion-icon {
  font-size: 14px;
}

/* Error states */
.select-with-icons.has-prefix-icon :deep(ion-select.has-error) ~ .prefix-icon,
.select-with-icons :deep(ion-select.has-error) ~ .select-arrow {
  color: var(--danger-color, #ef4444);
}

.select-with-icons.has-prefix-icon :deep(ion-select.has-store-error) ~ .prefix-icon,
.select-with-icons :deep(ion-select.has-store-error) ~ .select-arrow {
  color: var(--warning-color, #f59e0b);
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--danger-color, #ef4444);
  font-size: 13px;
  margin-top: 6px;
  animation: slideDown 0.2s ease;
}

.helper-text {
  color: var(--medium-color, #64748b);
  font-size: 12px;
  margin-top: 4px;
}

/* Ionic Select custom styling */
:deep(ion-select) {
  --highlight-color: var(--action-primary, #3b82f6) !important;
}

:deep(ion-select.has-error) {
  --border-color: var(--danger-color, #ef4444) !important;
}

:deep(ion-select.has-store-error) {
  --border-color: var(--warning-color, #f59e0b) !important;
}

:deep(ion-select.ion-focused) {
  --border-color: var(--action-primary, #3b82f6) !important;
}

/* When select is disabled */
:deep(ion-select.ion-disabled) {
  opacity: 0.5;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>