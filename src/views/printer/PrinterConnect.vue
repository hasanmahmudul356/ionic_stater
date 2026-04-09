<template>
  <ion-page>
    <custom-header :title="$t('printer.title')">
      <template #endContent>
        <ion-buttons slot="end">
          <ion-button @click="refreshDevices" class="header-btn">
            <ion-icon :icon="refresh" :class="{ 'rotating': isRefreshing }"></ion-icon>
          </ion-button>
        </ion-buttons>
      </template>
    </custom-header>

    <!-- Printer Type Tabs - Modern Design -->
    <div class="tabs-container">
      <ion-segment v-model="printerType" @ionChange="onPrinterTypeChange" class="printer-segment modern-segment">
        <ion-segment-button value="bluetooth" class="segment-btn">
          <div class="segment-content">
            <ion-icon :icon="bluetooth" class="segment-icon"></ion-icon>
            <ion-label>{{ $t('printer.bluetooth') }}</ion-label>
          </div>
        </ion-segment-button>
        <ion-segment-button value="usb" class="segment-btn">
          <div class="segment-content">
            <ion-icon :icon="hardwareChip" class="segment-icon"></ion-icon>
            <ion-label>{{ $t('printer.usb') }}</ion-label>
          </div>
        </ion-segment-button>
        <ion-segment-button value="thermal" class="segment-btn">
          <div class="segment-content">
            <ion-icon :icon="thermometer" class="segment-icon"></ion-icon>
            <ion-label>{{ $t('printer.thermal') }}</ion-label>
          </div>
        </ion-segment-button>
      </ion-segment>
    </div>

    <ion-content class="ion-padding modern-content">
      <!-- Connection Status Card - Enhanced -->
      <transition name="slide-fade">
        <ion-card v-if="isConnected" class="connection-status success glass-card">
          <ion-card-content>
            <div class="status-row">
              <div class="status-icon-wrapper">
                <ion-icon :icon="checkmarkCircle" class="status-icon success"></ion-icon>
                <div class="pulse-ring"></div>
              </div>
              <div class="status-details">
                <h3>{{ $t('printer.connected') }}</h3>
                <p class="device-name">{{ connectedDeviceName }}</p>
                <p class="device-address">{{ connectedDeviceAddress }}</p>
                <span class="device-type-badge" :class="printerType">
                  <ion-icon :icon="getPrinterIcon()"></ion-icon>
                  {{ $t(`printer.${printerType}`) }}
                </span>
              </div>
              <ion-button fill="clear" class="disconnect-btn" @click="disconnectPrinter">
                <ion-icon :icon="close" slot="icon-only"></ion-icon>
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>
      </transition>

      <!-- Loading State - Animated -->
      <div v-if="isLoading" class="loading-container">
        <div class="loading-spinner">
          <ion-spinner name="crescent"></ion-spinner>
        </div>
        <p class="loading-text">{{ $t('common.loading') }}</p>
      </div>

      <!-- Bluetooth Section -->
      <div v-if="printerType === 'bluetooth'" class="printer-section">
        <!-- Scan Button - Modern -->
        <ion-button expand="block" @click="scanBluetooth" :disabled="isScanning"
                    class="scan-btn modern-btn gradient-primary">
          <ion-icon :icon="scan" slot="start"></ion-icon>
          <span>{{ isScanning ? $t('printer.scanning') : $t('printer.scanDevices') }}</span>
          <ion-spinner v-if="isScanning" name="dots" class="btn-spinner"></ion-spinner>
        </ion-button>

        <!-- Paired Devices Section -->
        <div v-if="pairedDevices.length > 0" class="device-section">
          <div class="section-header">
            <h4>{{ $t('printer.pairedDevices') }}</h4>
            <span class="device-count">{{ pairedDevices.length }}</span>
          </div>
          <div class="device-grid">
            <div v-for="device in pairedDevices" :key="device.address"
                 class="device-card"
                 :class="{ 'connected-card': isConnected && connectedDeviceAddress === device.address }"
                 @click="connectBluetooth(device.address)">
              <div class="device-card-inner">
                <div class="device-icon-wrapper" :class="{ 'connected-icon': isConnected && connectedDeviceAddress === device.address }">
                  <ion-icon :icon="print" class="device-icon"></ion-icon>
                </div>
                <div class="device-info">
                  <h5>{{ device.name || $t('printer.unknownDevice') }}</h5>
                  <p>{{ device.address }}</p>
                  <span v-if="device.rssi" class="signal-strength">
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi) + '%' }"></span>
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi - 10) + '%' }"></span>
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi - 20) + '%' }"></span>
                  </span>
                </div>
                <div class="device-status-badge">
                  <ion-badge v-if="isConnected && connectedDeviceAddress === device.address"
                             class="connected-badge" color="success">
                    {{ $t('printer.connected') }}
                  </ion-badge>
                  <ion-button v-else fill="clear" size="small" class="connect-mini-btn"
                              @click.stop="connectBluetooth(device.address)">
                    <ion-icon :icon="link" slot="icon-only"></ion-icon>
                  </ion-button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Available Devices Section -->
        <div v-if="availableDevices.length > 0" class="device-section">
          <div class="section-header">
            <h4>{{ $t('printer.availableDevices') }}</h4>
            <span class="device-count">{{ availableDevices.length }}</span>
          </div>
          <div class="device-grid">
            <div v-for="device in availableDevices" :key="device.address"
                 class="device-card available"
                 @click="connectBluetooth(device.address)">
              <div class="device-card-inner">
                <div class="device-icon-wrapper">
                  <ion-icon :icon="bluetooth" class="device-icon"></ion-icon>
                </div>
                <div class="device-info">
                  <h5>{{ device.name || $t('printer.unknownDevice') }}</h5>
                  <p>{{ device.address }}</p>
                  <span v-if="device.rssi" class="signal-strength">
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi) + '%' }"></span>
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi - 10) + '%' }"></span>
                    <span class="signal-bar" :style="{ height: getSignalStrength(device.rssi - 20) + '%' }"></span>
                  </span>
                </div>
                <ion-button fill="clear" size="small" class="connect-mini-btn"
                            @click.stop="connectBluetooth(device.address)">
                  <ion-icon :icon="link" slot="icon-only"></ion-icon>
                </ion-button>
              </div>
            </div>
          </div>
        </div>

        <!-- No Devices Found - Animated -->
        <div v-if="!isLoading && !isScanning && pairedDevices.length === 0 && availableDevices.length === 0"
             class="empty-state">
          <div class="empty-animation">
            <ion-icon :icon="bluetooth" class="empty-icon"></ion-icon>
          </div>
          <h4>{{ $t('printer.noDevices') }}</h4>
          <p>{{ $t('printer.noDevicesDesc') }}</p>
          <ion-button @click="scanBluetooth" class="empty-btn">
            <ion-icon :icon="scan" slot="start"></ion-icon>
            {{ $t('printer.scanNow') }}
          </ion-button>
        </div>
      </div>

      <!-- USB Section - Enhanced -->
      <!-- USB Section - Enhanced -->
      <div v-if="printerType === 'usb'" class="printer-section">
        <div class="connection-card glass-card">
          <div class="connection-card-content">
            <div class="icon-container">
              <ion-icon :icon="hardwareChip" class="connection-icon"></ion-icon>
              <div class="icon-bg-pulse"></div>
            </div>
            <h3>{{ $t('printer.usbPrinter') }}</h3>
            <p class="description">{{ $t('printer.connectUsbDesc') }}</p>

            <div class="usb-status-indicator" v-if="isConnected && printerType === 'usb'">
              <span class="status-dot connected"></span>
              <span>{{ $t('printer.ready') }}</span>
            </div>

            <ion-button expand="block" @click="connectUsb" :disabled="isConnecting || isConnected"
                        class="connect-action-btn" :class="{ 'connected': isConnected && printerType === 'usb' }">
              <ion-icon :icon="isConnected && printerType === 'usb' ? checkmarkCircle : link" slot="start"></ion-icon>
              <!-- ✅ ঠিক করা হয়েছে: () বাদ দেওয়া হয়েছে -->
              {{ getConnectButtonText }}
              <ion-spinner v-if="isConnecting" name="dots" class="btn-spinner"></ion-spinner>
            </ion-button>

            <transition name="fade">
              <div v-if="isConnected && printerType === 'usb'" class="success-message">
                <ion-icon :icon="checkmarkCircle"></ion-icon>
                <span>{{ $t('printer.usbConnected') }}</span>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Thermal Section - Enhanced -->
      <div v-if="printerType === 'thermal'" class="printer-section">
        <div class="connection-card glass-card">
          <div class="connection-card-content">
            <div class="icon-container">
              <ion-icon :icon="thermometer" class="connection-icon"></ion-icon>
              <div class="icon-bg-pulse"></div>
            </div>
            <h3>{{ $t('printer.thermalPrinter') }}</h3>
            <p class="description">{{ $t('printer.connectThermalDesc') }}</p>

            <div class="usb-status-indicator" v-if="isConnected && printerType === 'thermal'">
              <span class="status-dot connected"></span>
              <span>{{ $t('printer.ready') }}</span>
            </div>

            <ion-button expand="block" @click="connectThermal" :disabled="isConnecting || isConnected"
                        class="connect-action-btn" :class="{ 'connected': isConnected && printerType === 'thermal' }">
              <ion-icon :icon="isConnected && printerType === 'thermal' ? checkmarkCircle : link" slot="start"></ion-icon>
              {{ getConnectButtonText }}
              <ion-spinner v-if="isConnecting" name="dots" class="btn-spinner"></ion-spinner>
            </ion-button>

            <transition name="fade">
              <div v-if="isConnected && printerType === 'thermal'" class="success-message">
                <ion-icon :icon="checkmarkCircle"></ion-icon>
                <span>{{ $t('printer.thermalConnected') }}</span>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- Test Print Section - Enhanced -->
      <transition name="slide-up">
        <ion-card v-if="isConnected" class="test-print-card glass-card">
          <ion-card-header>
            <ion-card-title>{{ $t('printer.testPrint') }}</ion-card-title>
          </ion-card-header>
          <ion-card-content>
            <div class="test-print-area">
              <my-textarea v-model="testText" :placeholder="$t('printer.enterTestText')" :rows="4"/>
            </div>

            <div class="print-options-grid">
              <div class="option-item">
                <label>{{ $t('printer.fontSize') }}</label>
                <my-select label-key="label" value-key="value"
                           placeholder="Font Size"
                    v-model="printOptions.fontSize"
                    :options="[
    { label: 'Small', value: 16 },
    { label: 'Normal', value: 24 },
    { label: 'Large', value: 32 },
    { label: 'XL', value: 48 }
  ]"
                />
              </div>

              <div class="option-item">
                <label>{{ $t('printer.alignment') }}</label>
                <my-select
                    v-model="printOptions.align"
                    label-key="label" value-key="value"
                    placeholder="Alignment"
                    :options="[
  { label: 'Left', value: 'left' },
  { label: 'Center', value: 'center' },
  { label: 'Right', value: 'right' }
]"
                />
              </div>

              <div class="option-item toggle-item">
                <label>{{ $t('printer.bold') }}</label>
                <ion-toggle v-model="printOptions.isBold" ></ion-toggle>
              </div>
            </div>

            <div class="action-buttons">
              <ion-button expand="block" @click="printTest" :disabled="isPrinting"
                          class="print-action-btn gradient-success">
                <ion-icon :icon="print" slot="start"></ion-icon>
                <span>{{ isPrinting ? $t('printer.printing') : $t('printer.print') }}</span>
                <ion-spinner v-if="isPrinting" name="dots" class="btn-spinner"></ion-spinner>
              </ion-button>

              <ion-button expand="block" fill="outline" @click="cutPaper"
                          class="cut-action-btn" :disabled="printerType !== 'bluetooth'">
                <ion-icon :icon="cut" slot="start"></ion-icon>
                {{ $t('printer.cutPaper') }}
                <span v-if="printerType !== 'bluetooth'" class="disabled-note">
                  ({{ $t('printer.bluetoothOnly') }})
                </span>
              </ion-button>
            </div>
          </ion-card-content>
        </ion-card>
      </transition>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { ZPrinter } from "zprinter";
import {
  IonPage,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonBadge,
  IonSpinner,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonToggle
} from '@ionic/vue';

import {
  bluetooth,
  hardwareChip,
  thermometer,
  refresh,
  scan,
  print,
  link,
  checkmarkCircle,
  close,
  cut,
} from 'ionicons/icons';

import CustomHeader from "@/components/CustomHeader.vue";
import { useAlert } from "@/lib/index.js";
import MySelect from "@/components/MySelect.vue";
import {MyTextarea} from "@/components/index.js";

const { t } = useI18n();
const { toastAlert } = useAlert();

// State
const printerType = ref('bluetooth');
const isLoading = ref(false);
const isRefreshing = ref(false);
const isScanning = ref(false);
const isConnecting = ref(false);
const isPrinting = ref(false);
const isConnected = ref(false);
const connectedDeviceName = ref('');
const connectedDeviceAddress = ref('');
const testText = ref('Test Print\nPrinter Working\nThank You!');

// Devices
const pairedDevices = ref([]);
const availableDevices = ref([]);

// Test print
const printOptions = reactive({
  fontSize: 24,
  align: 'left',
  isBold: false
});

// Computed
const getConnectButtonText = computed(() => {
  if (isConnecting.value) return t('printer.connecting');
  if (isConnected.value) return t('printer.connected');
  return t('printer.connectPrinter');
});

// Methods
const onPrinterTypeChange = () => {
  disconnectPrinter();
};

const getPrinterIcon = () => {
  switch(printerType.value) {
    case 'bluetooth': return bluetooth;
    case 'usb': return hardwareChip;
    case 'thermal': return thermometer;
    default: return print;
  }
};

const getSignalStrength = (rssi) => {
  // RSSI is negative, closer to 0 = stronger signal
  // Range: -30 (excellent) to -90 (poor)
  const strength = Math.min(100, Math.max(0, 100 + (rssi || -50)));
  return Math.round(strength);
};

const scanBluetooth = async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  isScanning.value = true;
  pairedDevices.value = [];
  availableDevices.value = [];

  try {
    const result = await ZPrinter.scanBluetoothDevices();
    const devices = result.devices || [];

    devices.forEach(device => {
      if (device.isPaired) {
        pairedDevices.value.push(device);
      } else {
        availableDevices.value.push(device);
      }
    });

    if (devices.length === 0) {
      await toastAlert('info', t('printer.noDevicesFound'));
    }
  } catch (error) {
    console.error('Scan error:', error);
    await toastAlert('error', t('printer.scanFailed'));
  } finally {
    isScanning.value = false;
  }
};

const connectBluetooth = async (address) => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  isConnecting.value = true;

  try {
    const result = await ZPrinter.connectBluetooth({ address });
    isConnected.value = result.connected;
    connectedDeviceName.value = result.deviceName || t('printer.bluetoothPrinter');
    connectedDeviceAddress.value = result.deviceAddress || address;

    await toastAlert('success', t('printer.connectedSuccess'));
  } catch (error) {
    console.error('Connect error:', error);
    await toastAlert('error', t('printer.connectFailed'));
  } finally {
    isConnecting.value = false;
  }
};

const connectUsb = async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  isConnecting.value = true;

  try {
    await ZPrinter.connectUsbPrinter();
    isConnected.value = true;
    connectedDeviceName.value = t('printer.usbPrinter');
    connectedDeviceAddress.value = 'USB';

    await toastAlert('success', t('printer.usbConnected'));
  } catch (error) {
    console.error('USB connect error:', error);
    await toastAlert('error', t('printer.connectFailed'));
  } finally {
    isConnecting.value = false;
  }
};

const connectThermal = async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  isConnecting.value = true;

  try {
    await ZPrinter.connectThermalPrinter();
    isConnected.value = true;
    connectedDeviceName.value = t('printer.thermalPrinter');
    connectedDeviceAddress.value = 'Thermal';

    await toastAlert('success', t('printer.thermalConnected'));
  } catch (error) {
    console.error('Thermal connect error:', error);
    await toastAlert('error', t('printer.connectFailed'));
  } finally {
    isConnecting.value = false;
  }
};

const disconnectPrinter = async () => {
  if (!ZPrinter) return;

  try {
    if (printerType.value === 'bluetooth' && isConnected.value) {
      await ZPrinter.disconnectBluetooth();
    } else if (printerType.value === 'usb' && isConnected.value) {
      await ZPrinter.disconnectUsbPrinter();
    } else if (printerType.value === 'thermal' && isConnected.value) {
      await ZPrinter.disconnectThermalPrinter();
    }

    isConnected.value = false;
    connectedDeviceName.value = '';
    connectedDeviceAddress.value = '';

    await toastAlert('warning', t('printer.disconnected'));
  } catch (error) {
    console.error('Disconnect error:', error);
    await toastAlert('error', t('common.error'));
  }
};

const printTest = async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  if (!testText.value) {
    await toastAlert('warning', t('printer.enterText'));
    return;
  }

  isPrinting.value = true;

  try {
    if (printerType.value === 'bluetooth') {
      await ZPrinter.printBluetoothText({
        text: testText.value,
        fontSize: printOptions.fontSize,
        align: printOptions.align,
        isBold: printOptions.isBold
      });
    } else if (printerType.value === 'usb') {
      await ZPrinter.printUsbText({ text: testText.value });
    } else if (printerType.value === 'thermal') {
      await ZPrinter.printThermalText({ text: testText.value });
    }

    await toastAlert('success', t('printer.printSuccess'));
  } catch (error) {
    console.error('Print error:', error);
    await toastAlert('error', t('printer.printFailed'));
  } finally {
    isPrinting.value = false;
  }
};

const cutPaper = async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
    return;
  }

  try {
    if (printerType.value === 'bluetooth') {
      await ZPrinter.cutBluetoothPaper();
      await toastAlert('success', t('printer.cutSuccess'));
    } else {
      await toastAlert('info', t('printer.cutNotSupported'));
    }
  } catch (error) {
    console.error('Cut error:', error);
    await toastAlert('error', t('printer.cutFailed'));
  }
};

const refreshDevices = async () => {
  isRefreshing.value = true;

  if (printerType.value === 'bluetooth') {
    await scanBluetooth();
  }

  setTimeout(() => {
    isRefreshing.value = false;
  }, 1000);
};

// Lifecycle
onMounted(async () => {
  if (!ZPrinter) {
    await toastAlert('error', t('printer.pluginNotFound'));
  }
});

onUnmounted(() => {
  disconnectPrinter();
});
</script>

<style scoped>
/* Header Button */
.header-btn {
  --padding-start: 8px;
  --padding-end: 8px;
  --color: var(--ion-text-color);
}

/* Tabs Container */
.tabs-container {
  background: var(--card-background);
  padding: var(--space-md) var(--space-lg);
  border-bottom: 1px solid var(--card-border);
}

.modern-segment {
  background: var(--input-background);
  border-radius: var(--radius-xl);
  padding: 4px;
}

.segment-btn {
  --background-checked: var(--ion-color-primary);
  --color-checked: white;
  --border-radius: var(--radius-lg);
  --indicator-color: transparent;
  min-height: 44px;
}

.segment-content {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
}

.segment-icon {
  font-size: 18px;
}

/* Modern Content */
.modern-content {
  --background: var(--ion-background-color);
}

/* Glass Card Effect */
.glass-card {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-md);
  transition: all var(--transition-medium) var(--animation-easing-default);
}

.glass-card:hover {
  box-shadow: var(--shadow-lg);
  border-color: var(--ion-color-primary);
  transform: translateY(-2px);
}

/* Gradient Buttons */
.gradient-primary {
  --background: linear-gradient(135deg, var(--ion-color-primary), var(--primary-color));
  color: white;
  --box-shadow: 0 4px 12px rgba(var(--ion-color-primary-rgb), 0.3);
}

.gradient-success {
  --background: linear-gradient(135deg, var(--success-color), var(--ion-color-primary));
  color: white;
  --box-shadow: 0 4px 12px rgba(var(--success-color), 0.3);
}

/* Connection Status Card */
.connection-status {
  margin: var(--space-md) 0;
  overflow: hidden;
}

.status-row {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.status-icon-wrapper {
  position: relative;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-icon {
  font-size: 32px;
  position: relative;
  z-index: 2;
}

.status-icon.success {
  color: var(--success-color);
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--success-color);
  opacity: 0.3;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 0.3;
  }
  70% {
    transform: scale(1.5);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}

.status-details {
  flex: 1;
}

.status-details h3 {
  margin: 0;
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

.device-name {
  margin: 4px 0 2px;
  font-size: var(--font-size-md);
  color: var(--ion-text-color);
  font-weight: var(--font-weight-medium);
}

.device-address {
  margin: 0;
  font-size: var(--font-size-xs);
  color: var(--medium-color);
}

.disconnect-btn {
  --color: var(--danger-color);
  --padding-start: 8px;
  --padding-end: 8px;
}

/* Device Type Badge */
.device-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: 10px;
  font-weight: var(--font-weight-medium);
  margin-top: 4px;
}

.device-type-badge.bluetooth {
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  color: var(--ion-color-primary);
}

.device-type-badge.usb {
  background: rgba(76, 175, 80, 0.1);
  color: #4CAF50;
}

.device-type-badge.thermal {
  background: rgba(255, 152, 0, 0.1);
  color: #FF9800;
}

.device-type-badge ion-icon {
  font-size: 12px;
}

/* Loading Container */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  gap: var(--space-md);
}

.loading-spinner {
  width: 48px;
  height: 48px;
  color: var(--ion-color-primary);
}

.loading-text {
  color: var(--medium-color);
  font-size: var(--font-size-md);
}

/* Modern Button */
.modern-btn {
  --border-radius: var(--radius-lg);
  --box-shadow: var(--shadow-md);
  height: 48px;
  font-weight: var(--font-weight-medium);
  letter-spacing: 0.5px;
}

.btn-spinner {
  margin-left: var(--space-sm);
  width: 16px;
  height: 16px;
}

/* Section Header */
.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: var(--space-lg) 0 var(--space-md);
}

.section-header h4 {
  margin: 0;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--medium-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.device-count {
  background: var(--input-background);
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  color: var(--ion-text-color);
}

/* Device Grid */
.device-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-md);
}

.device-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--transition-fast) var(--animation-easing-default);
  overflow: hidden;
}

.device-card:hover {
  transform: translateX(4px);
  border-color: var(--ion-color-primary);
  box-shadow: var(--shadow-md);
}

.device-card.connected-card {
  border-color: var(--success-color);
  background: var(--transaction-income-bg);
}

.device-card-inner {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  position: relative;
}

.device-icon-wrapper {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-lg);
  background: var(--input-background);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.device-icon-wrapper.connected-icon {
  background: var(--success-color);
}

.device-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.connected-icon .device-icon {
  color: white;
}

.device-info {
  flex: 1;
  min-width: 0;
  position: relative;
}

.device-info h5 {
  margin: 0 0 4px;
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.device-info p {
  margin: 0;
  font-size: var(--font-size-xs);
  color: var(--medium-color);
}

/* Signal Strength */
.signal-strength {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  gap: 2px;
  height: 16px;
  align-items: flex-end;
}

.signal-bar {
  width: 3px;
  background: var(--ion-color-primary);
  border-radius: 1px;
  transition: height 0.3s ease;
}

.device-status-badge {
  display: flex;
  align-items: center;
}

.connected-badge {
  padding: 4px 8px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
}

.connect-mini-btn {
  --color: var(--ion-color-primary);
  --padding-start: 8px;
  --padding-end: 8px;
}

/* Connection Card */
.connection-card {
  padding: var(--space-xl);
  text-align: center;
}

.connection-card-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-lg);
}

.icon-container {
  position: relative;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.connection-icon {
  font-size: 48px;
  color: var(--ion-color-primary);
  position: relative;
  z-index: 2;
}

.icon-bg-pulse {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--ion-color-primary);
  opacity: 0.1;
  animation: pulse 2s infinite;
}

.connection-card h3 {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

.description {
  margin: 0;
  color: var(--medium-color);
  font-size: var(--font-size-md);
  line-height: 1.5;
}

/* USB Status Indicator */
.usb-status-indicator {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 0;
  padding: 8px 12px;
  background: var(--input-background);
  border-radius: var(--radius-lg);
  width: 100%;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.status-dot.connected {
  background: var(--success-color);
  box-shadow: 0 0 0 2px rgba(var(--success-color), 0.2);
  animation: pulse 2s infinite;
}

.connect-action-btn {
  width: 100%;
  height: 48px;
  --border-radius: var(--radius-lg);
}

.connect-action-btn.connected {
  --background: var(--success-color);
  opacity: 0.8;
  pointer-events: none;
}

.disabled-note {
  font-size: 10px;
  margin-left: 4px;
  opacity: 0.7;
}

/* Success Message */
.success-message {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: var(--transaction-income-bg);
  border: 1px solid var(--success-color);
  border-radius: var(--radius-lg);
  color: var(--success-color);
  animation: slideUp 0.3s ease;
}

.success-message ion-icon {
  font-size: 20px;
}

/* Test Print Card */
.test-print-card {
  margin-top: var(--space-xl);
}

.test-print-card ion-card-header {
  padding: var(--space-lg);
  border-bottom: 1px solid var(--card-border);
}

.test-print-card ion-card-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

.test-print-area {
  margin-bottom: var(--space-lg);
}

.modern-textarea {
  --background: var(--input-background);
  --color: var(--ion-text-color);
  --padding-start: var(--space-md);
  --padding-end: var(--space-md);
  --padding-top: var(--space-md);
  --padding-bottom: var(--space-md);
  --border-radius: var(--radius-lg);
  --border-width: 1px;
  --border-style: solid;
  --border-color: var(--card-border);
  font-size: var(--font-size-md);
}

.modern-textarea.has-content {
  --border-color: var(--ion-color-primary);
}

/* Print Options Grid */
.print-options-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: var(--space-md);
  margin-bottom: var(--space-xl);
}

.option-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.option-item label {
  font-size: var(--font-size-xs);
  color: var(--medium-color);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.modern-select {
  --background: var(--input-background);
  --border-radius: var(--radius-md);
  --border-width: 1px;
  --border-style: solid;
  --border-color: var(--card-border);
  --placeholder-color: var(--medium-color);
  --color: var(--ion-text-color);
  width: 100%;
  min-height: 40px;
}

.toggle-item {
  align-items: flex-start;
}


/* Action Buttons */
.action-buttons {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.print-action-btn,
.cut-action-btn {
  height: 48px;
  --border-radius: var(--radius-lg);
  font-weight: var(--font-weight-medium);
}

.cut-action-btn {
  --border-color: var(--warning-color);
  --color: var(--warning-color);
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 300px;
  text-align: center;
  padding: var(--space-xl);
}

.empty-animation {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: var(--input-background);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-lg);
  animation: float 3s infinite ease-in-out;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.empty-icon {
  font-size: 48px;
  color: var(--empty-icon-color);
}

.empty-state h4 {
  margin: 0 0 var(--space-sm);
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  color: var(--ion-text-color);
}

.empty-state p {
  margin: 0 0 var(--space-xl);
  color: var(--empty-text-color);
  font-size: var(--font-size-md);
  max-width: 280px;
}

.empty-btn {
  --background: var(--empty-button-background);
  --color: var(--empty-button-text);
  --border-radius: var(--radius-lg);
  height: 48px;
}

/* Animations */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all var(--transition-medium) var(--animation-easing-default);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-20px);
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all var(--transition-medium) var(--animation-easing-default);
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-fast) ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Rotating Animation */
.rotating {
  animation: rotate var(--animation-duration-slow) linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

/* Responsive Design */
@media (min-width: 768px) {
  .device-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .action-buttons {
    flex-direction: row;
  }

  .print-action-btn,
  .cut-action-btn {
    flex: 1;
  }
}

@media (max-width: 480px) {
  .segment-content {
    padding: 4px 8px;
    gap: 4px;
  }

  .segment-icon {
    font-size: 16px;
  }

  .segment-label {
    font-size: var(--font-size-xs);
  }

  .device-card-inner {
    padding: var(--space-sm);
  }

  .device-icon-wrapper {
    width: 40px;
    height: 40px;
  }

  .device-icon {
    font-size: 20px;
  }

  .print-options-grid {
    grid-template-columns: 1fr;
  }

  .signal-strength {
    display: none;
  }
}
</style>