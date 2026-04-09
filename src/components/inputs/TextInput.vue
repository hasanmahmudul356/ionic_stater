<!-- TextInput.vue -->
<template>
  <div class="form-item-wrapper">
    <ion-input
        ref="inputRef"
        v-validate="rules"
        :name="name"
        :type="type"
        :placeholder="placeholder"
        :disabled="disabled"
        :value="modelValue"
        @ionInput="handleInput"
        @ionBlur="handleBlur"
    />

    <div v-if="error" class="error-text">{{ error }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { validationManager } from '@/plugins/validator/manager.js'

const props = defineProps({
  name: { type: String, required: true },
  rules: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  modelValue: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue'])
const inputRef = ref(null)

const error = computed(() => validationManager.errors[props.name])

// Split rules string into array for validation manager
const rulesArray = computed(() => {
  if (!props.rules) return []
  return props.rules.split('|').filter(r => r.trim())
})

const handleInput = (event) => {
  const value = event.detail?.value || event.target?.value || ''

  // Update v-model
  emit('update:modelValue', value)

  // Update the input element's _value for validation manager
  if (inputRef.value && inputRef.value.$el) {
    const nativeInput = inputRef.value.$el.querySelector('input')
    if (nativeInput) {
      nativeInput._value = value
      nativeInput.value = value
    }
  }
}

const handleBlur = async () => {
  // Trigger validation on blur
  if (inputRef.value && inputRef.value.$el) {
    const nativeInput = inputRef.value.$el.querySelector('input')
    if (nativeInput && rulesArray.value.length) {
      await validationManager.validateField(nativeInput, rulesArray.value)
    }
  }
}

// Register field with validation manager
onMounted(() => {
  if (inputRef.value && inputRef.value.$el) {
    const nativeInput = inputRef.value.$el.querySelector('input')
    if (nativeInput) {
      nativeInput._value = props.modelValue
      nativeInput.value = props.modelValue

      validationManager.addField({
        el: nativeInput,
        rules: rulesArray.value
      })
    }
  }
})

// Update validation manager when value changes
onBeforeUnmount(() => {
  if (inputRef.value && inputRef.value.$el) {
    const nativeInput = inputRef.value.$el.querySelector('input')
    if (nativeInput) {
      validationManager.removeField(nativeInput)
    }
  }
})
</script>

<style scoped>
.error-text {
  color: var(--ion-color-danger);
  font-size: 12px;
  margin-top: 4px;
}
</style>