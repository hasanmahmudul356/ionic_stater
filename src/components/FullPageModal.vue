<template>
  <!-- Trigger Button Slot - Only renders when there's a trigger slot -->
  <slot v-if="$slots.trigger" name="trigger" :openModal="open" :closeModal="close" :toggleModal="toggle"></slot>

<!--  &lt;!&ndash; Fallback trigger if no slot provided &ndash;&gt;-->
<!--  <ion-button v-else expand="block" @click="open">-->
<!--    {{ triggerText }}-->
<!--  </ion-button>-->

  <!-- Modal -->
  <ion-modal
      :is-open="isOpen"
      @didDismiss="close"
      @willPresent="onWillPresent"
      @didPresent="onDidPresent"
      @willDismiss="onWillDismiss"
      :css-class="computedClasses"
      :handle="false"
      :can-dismiss="canDismiss"
      :presenting-element="presentingElement"
      class="full-page-modal"
  >
    <ion-header>
      <ion-toolbar>
        <!-- Modal Header Slot -->
        <slot name="header">
          <ion-title>{{ title }}</ion-title>
        </slot>

        <!-- Close Button Slot -->
        <ion-buttons slot="end">
          <slot name="closeButton">
            <ion-button @click="close">
              <ion-icon :icon="closeOutline" slot="icon-only" />
            </ion-button>
          </slot>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" :scroll-y="scrollContent" :fullscreen="true">
      <!-- Modal Content Slot -->
      <slot name="content">
        <p>Default modal content goes here.</p>
      </slot>
    </ion-content>

    <!-- Footer Slot with safe area -->
    <div v-if="$slots.actions" class="modal-footer-safe">
      <slot name="actions" :closeModal="close" :openModal="open" :toggleModal="toggle"></slot>
    </div>

    <!-- Alternative: Use ion-footer -->
    <ion-footer class="footer-section" v-if="$slots.footer">
      <ion-toolbar>
        <slot name="footer" :closeModal="close" :openModal="open" :toggleModal="toggle"></slot>
      </ion-toolbar>
    </ion-footer>
  </ion-modal>
</template>

<script setup lang="ts">
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonIcon,
  IonFooter
} from '@ionic/vue';
import { closeOutline } from 'ionicons/icons';
import { ref, computed } from 'vue';

// Props
interface Props {
  title?: string;
  customClass?: string | string[];
  triggerText?: string;
  isOpen?: boolean;
  canDismiss?: boolean | ((data?: any, role?: string) => Promise<boolean>);
  presentingElement?: HTMLElement | string;
  scrollContent?: boolean;
  backdropDismiss?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Modal',
  customClass: '',
  triggerText: 'Open Modal',
  isOpen: undefined,
  canDismiss: true,
  presentingElement: undefined,
  scrollContent: true,
  backdropDismiss: true
});

// Emits
const emit = defineEmits<{
  'update:isOpen': [value: boolean];
  'open': [];
  'close': [];
  'willPresent': [];
  'didPresent': [];
  'willDismiss': [];
  'didDismiss': [];
}>();

// State
const internalIsOpen = ref(false);

// Computed
const isOpen = computed({
  get() {
    return props.isOpen !== undefined ? props.isOpen : internalIsOpen.value;
  },
  set(value: boolean) {
    if (props.isOpen !== undefined) {
      emit('update:isOpen', value);
    } else {
      internalIsOpen.value = value;
    }
  }
});

// Compute CSS classes
const computedClasses = computed(() => {
  const classes = ['fullscreen-modal'];

  // Add custom classes
  if (typeof props.customClass === 'string') {
    if (props.customClass) classes.push(props.customClass);
  } else if (Array.isArray(props.customClass)) {
    classes.push(...props.customClass.filter(Boolean));
  }

  return classes;
});

// Methods
const open = () => {
  isOpen.value = true;
  emit('open');
};

const close = () => {
  isOpen.value = false;
  emit('close');
};

const toggle = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    emit('open');
  } else {
    emit('close');
  }
};

// Modal lifecycle methods
const onWillPresent = () => {
  emit('willPresent');
};

const onDidPresent = () => {
  emit('didPresent');
};

const onWillDismiss = () => {
  emit('willDismiss');
};

const onDidDismiss = () => {
  emit('didDismiss');
};

// Expose methods to parent
defineExpose({
  open,
  close,
  toggle,
  isOpen: isOpen
});
</script>

<style scoped>
/* Safe area footer */
.modal-footer-safe {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--ion-background-color);
  padding: var(--space-md) var(--space-lg);
  padding-bottom: calc(var(--space-md) + env(safe-area-inset-bottom));
  backdrop-filter: blur(10px);
  z-index: 10;
}


/* Fullscreen modal styles */
:deep(.fullscreen-modal) {
  --width: 100%;
  --height: 100%;
  --border-radius: 0;
  --box-shadow: none;
}

:deep(.fullscreen-modal .modal-wrapper) {
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  max-height: 100% !important;
  border-radius: 0 !important;
  transform: none !important;
}

:deep(.fullscreen-modal ion-content) {
  --padding-top: 0;
  --padding-bottom: 0;
  --padding-start: 0;
  --padding-end: 0;
  height: 100%;
}

/* Safe area for iOS */
:deep(.fullscreen-modal) {
  --ion-safe-area-top: env(safe-area-inset-top);
  --ion-safe-area-bottom: env(safe-area-inset-bottom);
  --ion-safe-area-left: env(safe-area-inset-left);
  --ion-safe-area-right: env(safe-area-inset-right);
}

:deep(.fullscreen-modal .modal-wrapper) {
  padding-top: env(safe-area-inset-top);
  padding-bottom: env(safe-area-inset-bottom);
}

/* For ion-footer */
:deep(.fullscreen-modal ion-footer) {
  padding-bottom: env(safe-area-inset-bottom);
}

/* Dark theme support */
:host(.dark) :deep(ion-modal) {
  --background: var(--ion-color-dark);
  --color: var(--ion-color-dark-contrast);
}
</style>