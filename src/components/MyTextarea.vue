<template>
  <div class="form-group">
    <div class="input-field">
      <!-- Label -->
<!--      <div class="input-label">-->
<!--        <span>{{ label }}</span>-->
<!--        <span v-if="required" class="required-star">*</span>-->
<!--      </div>-->

      <!-- Textarea -->

      <ion-textarea
          class="custom-input"
          :label="label"
          label-placement="floating"
          fill="outline"
          ref="textareaRef"
          @ionInput="onInput"
          :model-value="modelValue"
          @ionBlur="onBlur"
          @ionFocus="onFocus"
          :placeholder="placeholder"
          :disabled="disabled || loading"
          :rows="rows"
          :name="name"
          :autocomplete="autocomplete"
          :auto-grow="autoGrow"
          :wrap="wrap"
          :counter="showCounter"
          :counter-formatter="counterFormatter"
          :class="{
            'has-error': hasError,
            'touched': isTouched,
            'has-store-error': hasStoreError
          }"
      ></ion-textarea>

      <!-- Character counter -->
      <div v-if="showCounter && maxlength"
           class="character-count"
           :class="{ 'near-limit': isNearLimit, 'over-limit': isOverLimit }">
        {{ currentLength }} / {{ maxlength }}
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
import { IonTextarea, IonIcon } from '@ionic/vue'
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
  rows?: number
  maxlength?: number
  loading?: boolean
  disabled?: boolean
  enterkeyhint?: 'enter' | 'done' | 'go' | 'next' | 'previous' | 'search' | 'send'
  validate?: string // required|min:10|max:500|etc
  validateOn?: 'input' | 'blur' | 'submit' | 'store'
  debounceMs?: number
  helperText?: string
  name?: string
  autocomplete?: string
  storeErrorKey?: string
  autoGrow?: boolean
  wrap?: 'soft' | 'hard' | 'off'
  showCounter?: boolean
  counterPosition?: 'bottom' | 'end'
  counterFormatter?: (inputLength: number, maxLength: number) => string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: '',
  placeholder: '',
  rows: 4,
  maxlength: undefined,
  loading: false,
  disabled: false,
  enterkeyhint: 'next',
  validate: '',
  validateOn: 'blur',
  debounceMs: 300,
  autocomplete: 'off',
  autoGrow: false,
  wrap: 'soft',
  showCounter: true,
  counterPosition: 'bottom',
  counterFormatter: undefined
})

const defaultCounterFormatter = (inputLength: number, maxLength: number) => {
  return `${inputLength} / ${maxLength}`
}

const emit = defineEmits<{
  'update:modelValue': [value: string | number | null]
  'change': [value: string | number | null]
  'blur': []
  'focus': []
  'valid': [isValid: boolean]
  'error': [error: string]
  'clear-store-error': [fieldName: string]
}>()

// Refs
const textareaRef: Ref<InstanceType<typeof IonTextarea> | null> = ref(null)
const internalError = ref('')
const isTouched = ref(false)
const internalValue = ref(props.modelValue)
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
    } else {
      return ''
    }
  }

  if (Array.isArray(errorObj)) {
    return errorObj[0] || ''
  }

  return errorObj || ''
})

const hasStoreError = computed(() => !!storeError.value)

// Validators
type Validator = (value: any, param?: any) => boolean | string
type Validators = Record<string, Validator>

const validators: Validators = {
  required: (v: any) =>
      (v !== undefined && v !== null && v !== '') || t('validation.required'),

  min: (v: any, n: number) =>
      !v || (String(v).length >= n) || t('validation.min', { n }),

  max: (v: any, n: number) =>
      !v || (String(v).length <= n) || t('validation.max', { n }),

  alpha: (v: any) =>
      !v || /^[A-Za-z\s]+$/.test(String(v)) || t('validation.alpha'),

  alpha_num: (v: any) =>
      !v || /^[A-Za-z0-9\s]+$/.test(String(v)) || t('validation.alpha_num'),

  // Textarea specific validators
  no_html: (v: any) =>
      !v || !/<[^>]*>/.test(String(v)) || t('validation.no_html'),

  no_emojis: (v: any) =>
      !v || !/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/u.test(String(v)) || t('validation.no_emojis'),

  url: (v: any) =>
      !v || /^(https?:\/\/)?([\w-])+\.{1}([a-zA-Z]{2,63})([/\w-._~:%?#[\]@!$&'()*+,;=]*)?$/.test(String(v)) || t('validation.url'),

  match: (v: any, param: string) =>
      !v || v === param || t('validation.match'),

  regex: (v: any, pattern: string) => {
    try {
      const regex = new RegExp(pattern)
      return !v || regex.test(String(v)) || t('validation.regex')
    } catch {
      return true
    }
  }
}

// Computed
const required = computed(() => props.validate.includes('required'))

const currentLength = computed(() => {
  if (props.modelValue === null || props.modelValue === undefined) return 0
  return String(props.modelValue).length
})

const isNearLimit = computed(() => {
  if (!props.maxlength) return false
  const remaining = props.maxlength - currentLength.value
  return remaining <= 20 && remaining > 0
})

const isOverLimit = computed(() => {
  if (!props.maxlength) return false
  return currentLength.value > props.maxlength
})

const hasError = computed(() => !!storeError.value || !!internalError.value || isOverLimit.value)

const displayError = computed(() => {
  if (storeError.value) return storeError.value
  if (internalError.value) return internalError.value
  if (isOverLimit.value) return t('validation.max', { n: props.maxlength })
  return ''
})

const showError = computed(() => {
  return hasError.value && (isTouched.value || hasStoreError.value || props.validateOn === 'store')
})

const counterFormatter = computed(() => {
  return props.counterFormatter || defaultCounterFormatter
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

    if (rule.includes(':')) {
      const parts = rule.split(':')
      validatorName = parts[0]
      param = parts.slice(1).join(':')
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

// Clear store error
const clearStoreError = () => {
  if (storeErrorKey.value && store.clearError) {
    store.clearError(storeErrorKey.value)
    emit('clear-store-error', storeErrorKey.value)
  }
}

// Debounced validation
const debouncedValidation = debounce((value: any) => {
  if (props.validateOn === 'input') {
    runValidation(value)
  }
}, props.debounceMs)

// Event handlers
const onInput = (event: any) => {
  let value = event.target.value || ''

  // Enforce maxlength if set
  if (props.maxlength && value.length > props.maxlength) {
    value = value.substring(0, props.maxlength)
    // Update the textarea value
    if (textareaRef.value && textareaRef.value.$el) {
      const nativeElement = textareaRef.value.$el.querySelector('textarea')
      if (nativeElement) {
        nativeElement.value = value
      }
    }
  }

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

  if (hasStoreError.value) {
    clearStoreError()
  }

  emit('focus')
}

const focus = () => {
  if (textareaRef.value && textareaRef.value.$el) {
    const nativeElement = textareaRef.value.$el.querySelector('textarea')
    if (nativeElement) {
      nativeElement.focus()
    }
  }
}

const reset = () => {
  internalError.value = ''
  isTouched.value = false
  isFocused.value = false
  emit('update:modelValue', '')
  emit('valid', true)

  clearStoreError()
}

const validate = (): boolean => {
  isTouched.value = true
  return runValidation(internalValue.value)
}

// Watch for external value changes
watch(() => props.modelValue, (newValue) => {
  internalValue.value = newValue

  if (isTouched.value && props.validateOn !== 'store') {
    runValidation(newValue)
  }
}, { immediate: true })

// Watch for store errors
watch(storeError, (newError) => {
  if (newError && props.validateOn === 'store') {
    isTouched.value = true
    emit('error', newError)
    emit('valid', false)
  }
})

// Initial validation
onMounted(() => {
  if (props.modelValue && props.validate && props.validateOn !== 'store') {
    nextTick(() => {
      runValidation(props.modelValue)
    })
  }

  if (storeError.value && props.validateOn === 'store') {
    isTouched.value = true
  }

  // ✅ Ensure placeholder is set
  if (textareaRef.value && textareaRef.value.$el) {
    const nativeElement = textareaRef.value.$el.querySelector('textarea')
    if (nativeElement && props.placeholder) {
      nativeElement.placeholder = props.placeholder
    }
  }
})

// Clean up
onUnmounted(() => {
  debouncedValidation.cancel()
})

// Expose methods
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
.form-group {
  margin-bottom: var(--space-xl);
}

.custom-input {
  --border-color: var(--ion-color-primary); --border-radius: 12px; --color: var(--ion-text-color); width: 100%;
}
.input-field {
  position: relative;
}


.character-count {
  text-align: right;
  font-size: 12px;
  margin-top: 4px;
  color: var(--placeholder-color);
  transition: color 0.2s ease;
}

.character-count.near-limit {
  color: var(--warning-color);
}

.character-count.over-limit {
  color: var(--danger-color);
  font-weight: bold;
}

.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--danger-color);
  font-size: 13px;
  margin-top: 6px;
  animation: slideDown 0.2s ease;
}

.helper-text {
  color: var(--placeholder-color);
  font-size: 12px;
  margin-top: 4px;
}

.has-error {
  --border-color: var(--danger-color) !important;
}

.has-store-error {
  --border-color: var(--warning-color) !important;
}

.touched.has-error,
.touched.has-store-error {
  --highlight-color: var(--danger-color) !important;
}
</style>