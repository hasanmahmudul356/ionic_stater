<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>ZPrinter Pro</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <!-- Platform & Connection Info -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>System Information</ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-grid>
            <ion-row>
              <ion-col size="6">
                <ion-item lines="none">
                  <ion-label>
                    <h3>Platform</h3>
                    <p>{{ platform }}</p>
                  </ion-label>
                </ion-item>
              </ion-col>
              <ion-col size="6">
                <ion-item lines="none">
                  <ion-label>
                    <h3>Status</h3>
                    <ion-badge :color="getConnectionStatusColor">
                      {{ getConnectionStatusText }}
                    </ion-badge>
                  </ion-label>
                </ion-item>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>

      <!-- Connection Status Cards -->
      <ion-grid>
        <ion-row>
          <ion-col size="4">
            <ion-card :color="connectionStatus.bluetooth ? 'success' : 'light'">
              <ion-card-content class="ion-text-center">
                <ion-icon :icon="bluetooth" size="large"></ion-icon>
                <p>Bluetooth</p>
                <ion-badge :color="connectionStatus.bluetooth ? 'light' : 'medium'">
                  {{ connectionStatus.bluetooth ? 'Connected' : 'Disconnected' }}
                </ion-badge>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="4">
            <ion-card :color="connectionStatus.usb ? 'success' : 'light'">
              <ion-card-content class="ion-text-center">
                <ion-icon :icon="usb" size="large"></ion-icon>
                <p>USB</p>
                <ion-badge :color="connectionStatus.usb ? 'light' : 'medium'">
                  {{ connectionStatus.usb ? 'Connected' : 'Disconnected' }}
                </ion-badge>
              </ion-card-content>
            </ion-card>
          </ion-col>
          <ion-col size="4">
            <ion-card :color="connectionStatus.thermal ? 'success' : 'light'">
              <ion-card-content class="ion-text-center">
                <ion-icon :icon="thermometer" size="large"></ion-icon>
                <p>Thermal</p>
                <ion-badge :color="connectionStatus.thermal ? 'light' : 'medium'">
                  {{ connectionStatus.thermal ? 'Connected' : 'Disconnected' }}
                </ion-badge>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Bluetooth Section -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>
            <ion-icon :icon="bluetooth" style="margin-right: 8px"></ion-icon>
            Bluetooth Printer
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <!-- Scan Button -->
          <ion-button
              expand="block"
              @click="scanBluetooth"
              :disabled="isScanning"
              class="ion-margin-bottom"
          >
            <ion-spinner v-if="isScanning" name="crescent" slot="start"></ion-spinner>
            {{ isScanning ? 'Scanning...' : 'Scan for Bluetooth Devices' }}
          </ion-button>

          <!-- Device List -->
          <ion-list v-if="bluetoothDevices.length > 0" class="ion-margin-bottom">
            <ion-list-header>
              <ion-label>Available Devices</ion-label>
            </ion-list-header>
            <ion-item
                v-for="device in bluetoothDevices"
                :key="device.address"
                @click="connectBluetooth(device.address)"
                :disabled="connectionStatus.bluetooth"
                button
                detail
            >
              <ion-icon :icon="phone-portrait" slot="start"></ion-icon>
              <ion-label>
                <h2>{{ device.name || 'Unknown Device' }}</h2>
                <p>{{ device.address }}</p>
              </ion-label>
              <ion-badge color="primary" slot="end">Connect</ion-badge>
            </ion-item>
          </ion-list>

          <!-- Connected Device Info -->
          <ion-item v-if="connectionStatus.bluetooth" class="ion-margin-bottom">
            <ion-icon :icon="checkmark-circle" color="success" slot="start"></ion-icon>
            <ion-label>
              <h2>Connected to:</h2>
              <p>{{ connectedBluetoothDevice }}</p>
            </ion-label>
          </ion-item>

          <!-- Print Input -->
          <ion-item>
            <ion-label position="stacked">Text to Print</ion-label>
            <ion-textarea
                v-model="bluetoothText"
                placeholder="Enter text to print..."
                :rows="4"
                :counter="true"
                :maxlength="500"
                class="ion-margin-bottom"
            ></ion-textarea>
          </ion-item>

          <!-- Print Options -->
          <ion-grid class="ion-margin-bottom">
            <ion-row>
              <ion-col>
                <ion-button
                    expand="block"
                    @click="openPrintOptions('bluetooth')"
                    :disabled="!connectionStatus.bluetooth"
                    fill="outline"
                >
                  <ion-icon :icon="options" slot="start"></ion-icon>
                  Options
                </ion-button>
              </ion-col>
              <ion-col>
                <ion-button
                    expand="block"
                    @click="previewPrint('bluetooth')"
                    :disabled="!bluetoothText"
                    fill="outline"
                >
                  <ion-icon :icon="eye" slot="start"></ion-icon>
                  Preview
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>

          <!-- Action Buttons -->
          <ion-grid>
            <ion-row>
              <ion-col size="6">
                <ion-button
                    expand="block"
                    @click="printBluetooth"
                    :disabled="!connectionStatus.bluetooth || !bluetoothText"
                >
                  <ion-icon :icon="print" slot="start"></ion-icon>
                  Print
                </ion-button>
              </ion-col>
              <ion-col size="6">
                <ion-button
                    expand="block"
                    @click="cutBluetooth"
                    :disabled="!connectionStatus.bluetooth"
                    color="warning"
                >
                  <ion-icon :icon="cut" slot="start"></ion-icon>
                  Cut
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>

          <!-- Disconnect Button -->
          <ion-button
              expand="block"
              color="danger"
              @click="disconnectBluetooth"
              :disabled="!connectionStatus.bluetooth"
              class="ion-margin-top"
          >
            Disconnect Bluetooth
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- USB Section -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>
            <ion-icon :icon="usb" style="margin-right: 8px"></ion-icon>
            USB Printer
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-button
              expand="block"
              @click="connectUSB"
              :disabled="connectionStatus.usb"
              :color="connectionStatus.usb ? 'success' : 'primary'"
              class="ion-margin-bottom"
          >
            <ion-icon :icon="connectionStatus.usb ? 'checkmark-circle' : usb" slot="start"></ion-icon>
            {{ connectionStatus.usb ? 'USB Connected' : 'Connect USB Printer' }}
          </ion-button>

          <ion-item class="ion-margin-bottom">
            <ion-label position="stacked">Text to Print</ion-label>
            <ion-textarea
                v-model="usbText"
                placeholder="Enter text to print..."
                :rows="4"
                :counter="true"
                :maxlength="500"
            ></ion-textarea>
          </ion-item>

          <ion-button
              expand="block"
              @click="printUSB"
              :disabled="!connectionStatus.usb || !usbText"
              class="ion-margin-bottom"
          >
            <ion-icon :icon="print" slot="start"></ion-icon>
            Print via USB
          </ion-button>

          <ion-button
              expand="block"
              color="danger"
              @click="disconnectUSB"
              :disabled="!connectionStatus.usb"
          >
            <ion-icon :icon="close-circle" slot="start"></ion-icon>
            Disconnect USB
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Thermal Section -->
      <ion-card>
        <ion-card-header>
          <ion-card-title>
            <ion-icon :icon="thermometer" style="margin-right: 8px"></ion-icon>
            Thermal Printer
          </ion-card-title>
        </ion-card-header>
        <ion-card-content>
          <ion-button
              expand="block"
              @click="connectThermal"
              :disabled="connectionStatus.thermal"
              :color="connectionStatus.thermal ? 'success' : 'primary'"
              class="ion-margin-bottom"
          >
            <ion-icon :icon="connectionStatus.thermal ? 'checkmark-circle' : thermometer" slot="start"></ion-icon>
            {{ connectionStatus.thermal ? 'Thermal Connected' : 'Connect Thermal Printer' }}
          </ion-button>

          <ion-item class="ion-margin-bottom">
            <ion-label position="stacked">Text to Print</ion-label>
            <ion-textarea
                v-model="thermalText"
                placeholder="Enter text to print..."
                :rows="4"
                :counter="true"
                :maxlength="500"
            ></ion-textarea>
          </ion-item>

          <ion-button
              expand="block"
              @click="printThermal"
              :disabled="!connectionStatus.thermal || !thermalText"
              class="ion-margin-bottom"
          >
            <ion-icon :icon="print" slot="start"></ion-icon>
            Print via Thermal
          </ion-button>

          <ion-button
              expand="block"
              color="danger"
              @click="disconnectThermal"
              :disabled="!connectionStatus.thermal"
          >
            <ion-icon :icon="close-circle" slot="start"></ion-icon>
            Disconnect Thermal
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Print Options Modal -->
      <ion-modal :is-open="showPrintOptions" @didDismiss="showPrintOptions = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>Print Options</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="showPrintOptions = false">Close</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <ion-list>
            <ion-item>
              <ion-label>Font Size</ion-label>
              <ion-select v-model="printSettings.fontSize" interface="popover">
                <ion-select-option value="small">Small</ion-select-option>
                <ion-select-option value="normal">Normal</ion-select-option>
                <ion-select-option value="large">Large</ion-select-option>
                <ion-select-option value="xlarge">Extra Large</ion-select-option>
              </ion-select>
            </ion-item>

            <ion-item>
              <ion-label>Alignment</ion-label>
              <ion-select v-model="printSettings.alignment" interface="popover">
                <ion-select-option value="left">Left</ion-select-option>
                <ion-select-option value="center">Center</ion-select-option>
                <ion-select-option value="right">Right</ion-select-option>
              </ion-select>
            </ion-item>

            <ion-item>
              <ion-label>Bold Text</ion-label>
              <ion-toggle v-model="printSettings.bold"></ion-toggle>
            </ion-item>

            <ion-item>
              <ion-label>Double Width</ion-label>
              <ion-toggle v-model="printSettings.doubleWidth"></ion-toggle>
            </ion-item>

            <ion-item>
              <ion-label>Double Height</ion-label>
              <ion-toggle v-model="printSettings.doubleHeight"></ion-toggle>
            </ion-item>

            <ion-item>
              <ion-label>Underline</ion-label>
              <ion-toggle v-model="printSettings.underline"></ion-toggle>
            </ion-item>
          </ion-list>

          <ion-button expand="block" @click="savePrintOptions" class="ion-margin-top">
            Save Options
          </ion-button>
        </ion-content>
      </ion-modal>

      <!-- Print Preview Modal -->
      <ion-modal :is-open="showPreview" @didDismiss="showPreview = false">
        <ion-header>
          <ion-toolbar>
            <ion-title>Print Preview</ion-title>
            <ion-buttons slot="end">
              <ion-button @click="showPreview = false">Close</ion-button>
            </ion-buttons>
          </ion-toolbar>
        </ion-header>
        <ion-content class="ion-padding">
          <div class="print-preview">
            <div
                class="preview-content"
                :style="{
                fontSize: previewFontSize,
                textAlign: printSettings.alignment,
                fontWeight: printSettings.bold ? 'bold' : 'normal',
                textDecoration: printSettings.underline ? 'underline' : 'none'
              }"
            >
              {{ previewText }}
            </div>
          </div>
          <ion-button expand="block" @click="showPreview = false" class="ion-margin-top">
            Close Preview
          </ion-button>
        </ion-content>
      </ion-modal>

      <!-- Toast for notifications -->
      <ion-toast
          :is-open="showToast"
          :message="toastMessage"
          :duration="3000"
          @didDismiss="showToast = false"
          :color="toastColor"
          :position="'bottom'"
      ></ion-toast>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { Capacitor } from '@capacitor/core';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonButton, IonList, IonItem, IonLabel, IonTextarea,
  IonGrid, IonRow, IonCol, IonCard, IonCardHeader,
  IonCardTitle, IonCardContent, IonListHeader, IonBadge,
  IonSpinner, IonToast, IonIcon, IonModal, IonButtons,
  IonSelect, IonSelectOption, IonToggle,
  toastController
} from '@ionic/vue';
import {
  bluetooth, thermometer, print, cut, closeCircle,
  checkmarkCircle, phonePortrait, options, eye,
  arrowBack, arrowForward
} from 'ionicons/icons';
import {ZPrinter} from "zprinter";

// Types
interface BluetoothDevice {
  name: string;
  address: string;
}

interface ConnectionStatus {
  bluetooth: boolean;
  usb: boolean;
  thermal: boolean;
}

interface PrintSettings {
  fontSize: 'small' | 'normal' | 'large' | 'xlarge';
  alignment: 'left' | 'center' | 'right';
  bold: boolean;
  doubleWidth: boolean;
  doubleHeight: boolean;
  underline: boolean;
}

// --------------------
// State
// --------------------
const platform = ref(Capacitor.getPlatform());
const isScanning = ref(false);
const bluetoothDevices = ref<BluetoothDevice[]>([]);
const bluetoothText = ref('');
const usbText = ref('');
const thermalText = ref('');
const connectedBluetoothDevice = ref('');

const connectionStatus = reactive<ConnectionStatus>({
  bluetooth: false,
  usb: false,
  thermal: false
});

// Print settings
const printSettings = reactive<PrintSettings>({
  fontSize: 'normal',
  alignment: 'left',
  bold: false,
  doubleWidth: false,
  doubleHeight: false,
  underline: false
});

// Modal states
const showPrintOptions = ref(false);
const showPreview = ref(false);
const previewText = ref('');
const activePrinterType = ref<'bluetooth' | 'usb' | 'thermal'>('bluetooth');

// Toast state
const showToast = ref(false);
const toastMessage = ref('');
const toastColor = ref('success');

// --------------------
// Computed Properties
// --------------------
const getConnectionStatusColor = computed(() => {
  if (connectionStatus.bluetooth || connectionStatus.usb || connectionStatus.thermal) {
    return 'success';
  }
  return 'medium';
});

const getConnectionStatusText = computed(() => {
  const connected = [];
  if (connectionStatus.bluetooth) connected.push('Bluetooth');
  if (connectionStatus.usb) connected.push('USB');
  if (connectionStatus.thermal) connected.push('Thermal');

  if (connected.length === 0) return 'No Connection';
  return `Connected: ${connected.join(', ')}`;
});

const previewFontSize = computed(() => {
  switch (printSettings.fontSize) {
    case 'small': return '12px';
    case 'normal': return '16px';
    case 'large': return '20px';
    case 'xlarge': return '24px';
    default: return '16px';
  }
});

// --------------------
// Utility Functions
// --------------------
const showNotification = async (message: string, isError: boolean = false) => {
  toastMessage.value = message;
  toastColor.value = isError ? 'danger' : 'success';
  showToast.value = true;
};

const openPrintOptions = (type: 'bluetooth' | 'usb' | 'thermal') => {
  activePrinterType.value = type;
  showPrintOptions.value = true;
};

const previewPrint = (type: 'bluetooth' | 'usb' | 'thermal') => {
  activePrinterType.value = type;
  switch (type) {
    case 'bluetooth':
      previewText.value = bluetoothText.value;
      break;
    case 'usb':
      previewText.value = usbText.value;
      break;
    case 'thermal':
      previewText.value = thermalText.value;
      break;
  }
  showPreview.value = true;
};

const savePrintOptions = () => {
  showPrintOptions.value = false;
  showNotification('Print options saved');
};

// --------------------
// Bluetooth Functions
// --------------------
const scanBluetooth = async () => {
  isScanning.value = true;
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.scanBluetoothDevices();

    if (result && result.devices) {
      bluetoothDevices.value = result.devices;
      await showNotification(`Found ${result.devices.length} devices`);
    }
  } catch (err: any) {
    console.error('Scan error:', err);
    await showNotification('Scan failed: ' + (err.message || err), true);
  } finally {
    isScanning.value = false;
  }
};

const connectBluetooth = async (address: string) => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.connectBluetooth({ address });
    connectionStatus.bluetooth = true;
    connectedBluetoothDevice.value = address;
    await showNotification('Bluetooth connected successfully!');
    console.log('Connection result:', result);
  } catch (err: any) {
    console.error('Connect error:', err);
    await showNotification('Connect failed: ' + (err.message || err), true);
  }
};

const printBluetooth = async () => {
  if (!bluetoothText.value) {
    await showNotification('Please enter text to print', true);
    return;
  }

  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.printBluetoothText({ text: bluetoothText.value });
    await showNotification('Bluetooth Printed successfully!');
    console.log('Print result:', result);
  } catch (err: any) {
    console.error('Print error:', err);
    await showNotification('Print failed: ' + (err.message || err), true);
  }
};

const cutBluetooth = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.cutBluetoothPaper();
    await showNotification('Paper cut successfully!');
    console.log('Cut result:', result);
  } catch (err: any) {
    console.error('Cut error:', err);
    await showNotification('Cut failed: ' + (err.message || err), true);
  }
};

const disconnectBluetooth = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.disconnectBluetooth();
    connectionStatus.bluetooth = false;
    connectedBluetoothDevice.value = '';
    await showNotification('Bluetooth disconnected!');
    console.log('Disconnect result:', result);
  } catch (err: any) {
    console.error('Disconnect error:', err);
    await showNotification('Disconnect failed: ' + (err.message || err), true);
  }
};

// --------------------
// USB Functions
// --------------------
const connectUSB = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.connectUsbPrinter();
    connectionStatus.usb = true;
    await showNotification('USB connected successfully!');
    console.log('USB connection result:', result);
  } catch (err: any) {
    console.error('USB connect error:', err);
    await showNotification('USB connect failed: ' + (err.message || err), true);
  }
};

const printUSB = async () => {
  if (!usbText.value) {
    await showNotification('Please enter text to print', true);
    return;
  }

  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.printUsbText({ text: usbText.value });
    await showNotification('USB Printed successfully!');
    console.log('USB print result:', result);
  } catch (err: any) {
    console.error('USB print error:', err);
    await showNotification('USB print failed: ' + (err.message || err), true);
  }
};

const disconnectUSB = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.disconnectUsbPrinter();
    connectionStatus.usb = false;
    await showNotification('USB disconnected!');
    console.log('USB disconnect result:', result);
  } catch (err: any) {
    console.error('USB disconnect error:', err);
    await showNotification('USB disconnect failed: ' + (err.message || err), true);
  }
};

// --------------------
// Thermal Functions
// --------------------
const connectThermal = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.connectThermalPrinter();
    connectionStatus.thermal = true;
    await showNotification('Thermal connected successfully!');
    console.log('Thermal connection result:', result);
  } catch (err: any) {
    console.error('Thermal connect error:', err);
    await showNotification('Thermal connect failed: ' + (err.message || err), true);
  }
};

const printThermal = async () => {
  if (!thermalText.value) {
    await showNotification('Please enter text to print', true);
    return;
  }

  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.printThermalText({ text: thermalText.value });
    await showNotification('Thermal Printed successfully!');
    console.log('Thermal print result:', result);
  } catch (err: any) {
    console.error('Thermal print error:', err);
    await showNotification('Thermal print failed: ' + (err.message || err), true);
  }
};

const disconnectThermal = async () => {
  try {
    // @ts-ignore - ZPrinter plugin methods
    const result = await ZPrinter.disconnectThermalPrinter();
    connectionStatus.thermal = false;
    await showNotification('Thermal disconnected!');
    console.log('Thermal disconnect result:', result);
  } catch (err: any) {
    console.error('Thermal disconnect error:', err);
    await showNotification('Thermal disconnect failed: ' + (err.message || err), true);
  }
};
</script>

<style scoped>
ion-card {
  margin-bottom: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

ion-button {
  margin: 4px 0;
  --border-radius: 8px;
}

ion-textarea {
  --padding-start: 12px;
  --padding-end: 12px;
  --padding-top: 12px;
  --padding-bottom: 12px;
  border: 1px solid var(--ion-color-light);
  border-radius: 8px;
  margin: 8px 0;
  background: var(--ion-color-light-tint);
}

ion-list {
  margin: 12px 0;
  border-radius: 8px;
}

ion-badge {
  cursor: pointer;
  padding: 6px 12px;
}

ion-spinner {
  margin-right: 8px;
}

ion-item {
  --border-radius: 8px;
  margin: 4px 0;
}

ion-card-header {
  padding-bottom: 8px;
}

ion-card-title {
  display: flex;
  align-items: center;
  font-size: 1.2rem;
}

ion-icon {
  font-size: 1.4rem;
}

.ion-margin-bottom {
  margin-bottom: 16px;
}

.ion-margin-top {
  margin-top: 16px;
}

/* Status Cards */
ion-col ion-card {
  margin: 0;
  transition: all 0.3s ease;
}

ion-col ion-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

/* Print Preview */
.print-preview {
  background: white;
  border-radius: 12px;
  padding: 20px;
  min-height: 200px;
  border: 2px dashed var(--ion-color-medium);
  margin: 16px 0;
}

.preview-content {
  font-family: 'Courier New', monospace;
  line-height: 1.5;
  white-space: pre-wrap;
  word-wrap: break-word;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  ion-grid {
    padding: 0;
  }

  ion-col {
    padding: 4px;
  }
}

/* Custom animations */
@keyframes pulse {
  0% { opacity: 1; }
  50% { opacity: 0.7; }
  100% { opacity: 1; }
}

.ion-spinner {
  animation: pulse 1.5s infinite;
}
</style>