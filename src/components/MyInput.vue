<template>
  <div class="form-group">
    <div class="input-field">
      <!-- Input with icons -->
      <div class="input-with-icons" :class="{
        'has-prefix-icon': icon,
        'has-suffix': suffixIcon || suffixButton
      }">
        <!-- Prefix Icon -->
        <div v-if="icon" class="prefix-icon">
          <ion-icon :icon="icon" />
        </div>

        <!-- Input -->
        <ion-input
            ref="inputRef"
            :model-value="modelValue"
            @ionInput="onInput"
            @ionBlur="onBlur"
            @ionFocus="onFocus"
            :label="required ? `${label} *` : label"
            :type="type"
            label-placement="floating"
            fill="outline"
            :placeholder="placeholder"
            :disabled="disabled || loading"
            :enterkeyhint="enterkeyhint"
            :clear-input="clearable"
            :readonly="readonly"
            :class="{
              'has-error': hasError,
              'touched': isTouched,
              'has-store-error': hasStoreError,
              'has-suffix-button': suffixButton
            }"
            :name="name"
            :autocomplete="autocomplete"
        />

        <!-- Suffix section -->
        <div v-if="suffixIcon || suffixButton" class="suffix-container">
          <!-- Custom button (not IonButton) -->
          <button
              v-if="suffixButton"
              @click="onSuffixClick"
              :disabled="suffixDisabled || disabled || suffixLoading"
              class="custom-suffix-button"
              :class="[
                suffixColorClass,
                {
                  'loading': suffixLoading,
                  'has-label': suffixLabel,
                  'disabled': suffixDisabled || disabled
                }
              ]"
              type="button"
          >
            <!-- Loading spinner -->
            <ion-spinner
                v-if="suffixLoading"
                name="crescent"
                class="button-spinner"
            />
            <!-- Icon with/without label -->
            <template v-else>
              <ion-icon
                  v-if="suffixIcon"
                  :icon="suffixIcon"
                  class="button-icon"
              />
              <span v-if="suffixLabel" class="button-label">{{ suffixLabel }}</span>
            </template>
          </button>

          <!-- Icon only (non-button) -->
          <div
              v-else-if="suffixIcon"
              class="suffix-icon"
              :class="{ 'clickable': suffixButton, 'disabled': suffixDisabled || disabled }"
              @click="!suffixDisabled && !disabled ? onSuffixIconClick($event) : null"
          >
            <ion-icon :icon="suffixIcon" />
          </div>
        </div>
      </div>

      <!-- Error -->
      <div v-if="showError" class="error-message">
        <ion-icon :icon="alertCircleOutline" />
        <span>{{ displayError }}</span>
      </div>

      <!-- Helper text -->
      <div v-if="helperText && !hasError" class="helper-text">
        {{ helperText }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IonInput, IonIcon, IonSpinner } from '@ionic/vue'
import { alertCircleOutline } from 'ionicons/icons'
import { ref, computed, watch, onMounted, nextTick, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { debounce } from 'lodash-es'
import type { Ref } from 'vue'
import { appStore } from '@/lib'

const store = appStore()
const { t } = useI18n()

interface Props {
  modelValue?: string | number | null
  label?: string
  placeholder?: string
  type?: 'text' | 'password' | 'email' | 'tel' | 'number' | 'url' | 'search'
  error?: string
  validate?: string // required|email|min:6|max:20|etc
  loading?: boolean
  disabled?: boolean
  enterkeyhint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  validateOn?: 'input' | 'blur' | 'submit' | 'store' // When to validate
  debounceMs?: number // Debounce time for validation
  clearable?: boolean
  helperText?: string
  name?: string // For store errors and form submission
  autocomplete?: string
  storeErrorKey?: string // Alternative key for store errors (if different from name)
  icon?: any // Prefix icon
  readonly?: boolean

  // ✅ Suffix section props
  suffixIcon?: any // Suffix icon
  suffixButton?: boolean // Whether suffix should be a button
  suffixLabel?: string // Button text if any
  suffixColor?: string // Button color
  suffixDisabled?: boolean // Disable suffix button
  suffixLoading?: boolean // Loading state for suffix button
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  error: '',
  validate: '',
  loading: false,
  disabled: false,
  enterkeyhint: 'next',
  validateOn: 'blur',
  debounceMs: 300,
  clearable: false,
  autocomplete: 'off',
  icon: null,
  suffixIcon: null,
  suffixButton: false,
  suffixLabel: '',
  suffixColor: 'primary',
  suffixDisabled: false,
  suffixLoading: false
})

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
  'change': [value: string | number | null]
  'blur': []
  'focus': []
  'valid': [isValid: boolean]
  'error': [error: string]
  'clear-store-error': [fieldName: string]
  'suffix-click': [] // ✅ New event for suffix click
}>()

// Refs
const inputRef: Ref<InstanceType<typeof IonInput> | null> = ref(null)
const internalError = ref('')
const isTouched = ref(false)
const internalValue = ref(props.modelValue)
const isFocused = ref(false)

// Store error handling
const storeErrorKey = computed(() => props.storeErrorKey || props.name)

const storeError = computed(() => {
  if (!storeErrorKey.value || !store.errors) return ''

  // Support nested error keys like 'user.email'
  const keys = storeErrorKey.value.split('.')
  let errorObj: any = store.errors

  for (const key of keys) {
    if (errorObj && typeof errorObj === 'object' && key in errorObj) {
      errorObj = errorObj[key]
    } else {
      return ''
    }
  }

  // Handle array of errors (Laravel style)
  if (Array.isArray(errorObj)) {
    return errorObj[0] || ''
  }

  // Handle string error
  return errorObj || ''
})

const hasStoreError = computed(() => !!storeError.value)

// Suffix color class
const suffixColorClass = computed(() => {
  if (!props.suffixButton) return ''

  const colors = ['primary', 'secondary', 'success', 'warning', 'danger', 'medium', 'dark', 'light']
  if (colors.includes(props.suffixColor)) {
    return props.suffixColor
  }

  return 'primary' // default
})

// Validator types
type Validator = (value: any, param?: any) => boolean | string
type Validators = Record<string, Validator>

/**
 * Validators (i18n based)
 */
const validators: Validators = {
  required: (v: any) =>
      (v !== undefined && v !== null && v !== '') || t('validation.required'),

  email: (v: any) =>
      !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || t('validation.email'),

  min: (v: any, n: number) =>
      !v || (String(v).length >= n) || t('validation.min', { n }),

  max: (v: any, n: number) =>
      !v || (String(v).length <= n) || t('validation.max', { n }),

  numeric: (v: any) =>
      !v || /^[0-9]+$/.test(String(v)) || t('validation.numeric'),

  integer: (v: any) =>
      !v || /^-?\d+$/.test(String(v)) || t('validation.integer'),

  alpha: (v: any) =>
      !v || /^[A-Za-z]+$/.test(String(v)) || t('validation.alpha'),

  alpha_num: (v: any) =>
      !v || /^[A-Za-z0-9]+$/.test(String(v)) || t('validation.alpha_num'),

  username: (v: any) =>
      !v || /^[a-zA-Z0-9._-]+$/.test(String(v)) || t('validation.username'),

  phone: (v: any) => {
    if (!v) return true

    // Remove all non-digit characters
    const digits = String(v).replace(/\D/g, '')

    // Check total length: 8-15 digits is valid for most countries
    if (digits.length >= 8 && digits.length <= 15) {
      // Make sure it doesn't start with 0 (except for country codes)
      if (digits.startsWith('0')) {
        // Allow if it's like 017... (Bangladesh) or 01... patterns
        return /^0[1-9]\d{7,13}$/.test(digits) || t('validation.phone')
      }
      // For non-zero starting numbers
      return /^[1-9]\d{7,14}$/.test(digits) || t('validation.phone')
    }

    return t('validation.phone')
  },

  url: (v: any) =>
      !v || /^(https?:\/\/)?([\w-])+\.{1}([a-zA-Z]{2,63})([/\w-._~:%?#[\]@!$&'()*+,;=]*)?$/.test(String(v)) || t('validation.url'),

  password: (v: any) =>
      !v || /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d@$!%*?&]{8,}$/.test(String(v)) || t('validation.password'),

  match: (v: any, param: string) =>
      !v || v === param || t('validation.match'),

  regex: (v: any, pattern: string) => {
    try {
      const regex = new RegExp(pattern)
      return !v || regex.test(String(v)) || t('validation.regex')
    } catch {
      return true // Invalid regex, skip validation
    }
  },

  // Custom validators that check store
  unique: (v: any, param: string) => {
    // This would be a custom validator that checks against store
    return true // Placeholder
  }
}

const required = computed(() => props.validate.includes('required'))


const hasError = computed(() => !!props.error || !!internalError.value || hasStoreError.value)

const displayError = computed(() => {
  // Priority: props.error > store.error > internalError
  if (props.error) return props.error
  if (storeError.value) return storeError.value
  return internalError.value
})

const showError = computed(() => {
  // Show error if:
  // 1. We have an error AND
  // 2. (Field is touched OR has store error OR validateOn is 'store')
  return hasError.value && (isTouched.value || hasStoreError.value || props.validateOn === 'store')
})

// Methods
const runValidation = (value: any): boolean => {
  internalError.value = ''

  if (!props.validate) {
    emit('valid', true)
    return true
  }

  const rules = props.validate.split('|').filter(Boolean)

  for (const rule of rules) {
    let validatorName = rule
    let param: any = undefined

    // Parse rule with parameters
    if (rule.includes(':')) {
      const parts = rule.split(':')
      validatorName = parts[0]
      param = parts.slice(1).join(':') // Support multiple params
    }

    const validator = validators[validatorName]
    if (!validator) {
      console.warn(`Unknown validator: ${validatorName}`)
      continue
    }

    const result = validator(value, param)
    if (result !== true) {
      internalError.value = result as string
      emit('error', internalError.value)
      emit('valid', false)
      return false
    }
  }

  emit('valid', true)
  return true
}

// Clear store error when user starts typing
const clearStoreError = () => {
  if (storeErrorKey.value && store.clearError) {
    store.clearError(storeErrorKey.value)
    emit('clear-store-error', storeErrorKey.value)
  }
}

// Suffix click handler - REMOVED input focus
const onSuffixClick = (event: Event) => {
  event.preventDefault()
  event.stopPropagation()

  if (!props.suffixDisabled && !props.disabled && !props.suffixLoading) {
    emit('suffix-click')
    // ❌ REMOVED the input focus here
  }
}

// Suffix icon click handler
const onSuffixIconClick = (event: Event) => {
  event.preventDefault()
  event.stopPropagation()

  if (!props.suffixDisabled && !props.disabled) {
    emit('suffix-click')
    // ❌ REMOVED the input focus here
  }
}

// Debounced validation for input events
const debouncedValidation = debounce((value: any) => {
  if (props.validateOn === 'input') {
    runValidation(value)
  }
}, props.debounceMs)

// Event handlers
const onInput = (event: any) => {
  const value = event.target.value
  internalValue.value = value

  // Clear store error on input
  if (hasStoreError.value) {
    clearStoreError()
  }

  emit('update:modelValue', value)
  emit('change', value)

  if (props.validateOn === 'input') {
    debouncedValidation(value)
  }
}

const onBlur = () => {
  isTouched.value = true
  isFocused.value = false

  if (props.validateOn === 'blur') {
    runValidation(internalValue.value)
  }

  emit('blur')
}

const onFocus = () => {
  isFocused.value = true

  // Clear store error on focus
  if (hasStoreError.value) {
    clearStoreError()
  }

  emit('focus')
}

const focus = () => {
  inputRef.value?.$el.setFocus?.()
}

const reset = () => {
  internalError.value = ''
  isTouched.value = false
  isFocused.value = false
  emit('update:modelValue', '')
  emit('valid', true)

  // Clear store error on reset
  clearStoreError()
}

const validate = (): boolean => {
  isTouched.value = true
  return runValidation(internalValue.value)
}

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  internalValue.value = newValue

  // Validate if value changes externally and field is touched
  if (isTouched.value && props.validateOn !== 'store') {
    runValidation(newValue)
  }
}, { immediate: true })

// Watch for store errors
watch(storeError, (newError) => {
  if (newError && props.validateOn === 'store') {
    // Automatically mark as touched when store error appears
    isTouched.value = true
    emit('error', newError)
    emit('valid', false)
  }
})

// Initial validation for existing values
onMounted(() => {
  if (props.modelValue && props.validate && props.validateOn !== 'store') {
    nextTick(() => {
      runValidation(props.modelValue)
    })
  }

  // Check for initial store errors
  if (storeError.value && props.validateOn === 'store') {
    isTouched.value = true
  }
})

// Clean up debounce on unmount
onUnmounted(() => {
  debouncedValidation.cancel()
})

// Expose methods to parent
defineExpose({
  focus,
  reset,
  validate,
  clearStoreError,
  getStoreError: () => storeError.value,
  hasStoreError: () => hasStoreError.value
})
</script>

<style scoped>


.custom-input {
  --border-color: var(--ion-color-primary); --border-radius: 12px; --color: var(--ion-text-color); width: 100%;
}
.form-group {
  margin-bottom: var(--space-xl);
}

.input-field {
  position: relative;
}

.input-with-icons {
  position: relative;
  display: flex;
  align-items: center;
}

/* Prefix icon styling */
.input-with-icons.has-prefix-icon :deep(ion-input) {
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

/* Suffix container styling */
.suffix-container {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2; /* ✅ Increased z-index to be above input */
  display: flex;
  align-items: center;
}

/* Suffix icon (non-button) */
.suffix-icon {
  color: var(--icon-color, #64748b);
  display: flex;
  align-items: center;
}

.suffix-icon.clickable:not(.disabled) {
  cursor: pointer;
}

.suffix-icon.clickable:not(.disabled):hover {
  color: var(--action-primary, #3b82f6);
}

.suffix-icon.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.suffix-icon ion-icon {
  font-size: 20px;
}

/* Custom suffix button styling */
.custom-suffix-button {
  background: transparent;
  border: none;
  padding: 6px 8px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-color-primary, #3880ff);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 32px;
  margin: 0;
  user-select: none;
  font-family: inherit;
  z-index: 2; /* ✅ Increased z-index */
  position: relative; /* ✅ Added for z-index to work */
}

.custom-suffix-button:hover:not(.disabled):not(:disabled) {
  background: rgba(var(--ion-color-primary-rgb, 56, 128, 255), 0.08);
  color: var(--ion-color-primary-shade, #3171e0);
}

.custom-suffix-button:active:not(.disabled):not(:disabled) {
  background: rgba(var(--ion-color-primary-rgb, 56, 128, 255), 0.12);
  transform: translateY(1px);
}

.custom-suffix-button.disabled,
.custom-suffix-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.custom-suffix-button.loading {
  opacity: 0.7;
  cursor: wait;
}

.custom-suffix-button.has-label {
  padding: 6px 12px;
}

.button-icon {
  font-size: 18px;
}

.button-label {
  white-space: nowrap;
}

.button-spinner {
  width: 16px;
  height: 16px;
  color: currentColor;
}

/* Adjust input padding when suffix is present */
.input-with-icons.has-suffix :deep(ion-input) {
  --padding-end: 40px !important;
}

/* When suffix is a button, adjust padding more */
.input-with-icons.has-suffix :deep(ion-input.has-suffix-button) {
  --padding-end: 70px !important;
}

/* When input is focused, change icon colors */
.input-with-icons.has-prefix-icon :deep(ion-input.ion-focused) ~ .prefix-icon {
  color: var(--action-primary, #3b82f6);
}

/* When input has error, change icon colors */
.input-with-icons.has-prefix-icon :deep(ion-input.has-error) ~ .prefix-icon,
.input-with-icons.has-suffix :deep(ion-input.has-error) ~ .suffix-container .suffix-icon {
  color: var(--danger-color, #ef4444);
}

/* When input has store error, change icon colors */
.input-with-icons.has-prefix-icon :deep(ion-input.has-store-error) ~ .prefix-icon,
.input-with-icons.has-suffix :deep(ion-input.has-store-error) ~ .suffix-container .suffix-icon {
  color: var(--warning-color, #f59e0b);
}

/* When input is disabled, change icon colors */
.input-with-icons.has-prefix-icon :deep(ion-input.ion-disabled) ~ .prefix-icon,
.input-with-icons.has-suffix :deep(ion-input.ion-disabled) ~ .suffix-container .suffix-icon {
  color: var(--divider-color, #e2e8f0);
}

/* Color variants for suffix button */
.custom-suffix-button.primary {
  color: var(--ion-color-primary, #3880ff);
}

.custom-suffix-button.secondary {
  color: var(--ion-color-secondary, #0cd1e8);
}

.custom-suffix-button.success {
  color: var(--ion-color-success, #10dc60);
}

.custom-suffix-button.warning {
  color: var(--ion-color-warning, #ffce00);
}

.custom-suffix-button.danger {
  color: var(--ion-color-danger, #f04141);
}

.custom-suffix-button.medium {
  color: var(--ion-color-medium, #92949c);
}

.custom-suffix-button.dark {
  color: var(--ion-color-dark, #222428);
}

.custom-suffix-button.light {
  color: var(--ion-color-light, #f4f5f8);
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

.has-error {
  --border-color: var(--danger-color, #ef4444) !important;
}

.has-store-error {
  --border-color: var(--warning-color, #f59e0b) !important;
}

.touched.has-error,
.touched.has-store-error {
  --highlight-color: var(--danger-color, #ef4444) !important;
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