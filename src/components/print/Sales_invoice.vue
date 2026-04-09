<!--<script setup>-->
<!--import { computed } from 'vue'-->

<!--// Props define-->
<!--const props = defineProps({-->
<!--  divId: { type: String, required: true },-->
<!--  customer: {-->
<!--    type: Object,-->
<!--    default: () => ({})-->
<!--  },-->
<!--  sales_items: {-->
<!--    type: Array,-->
<!--    default: () => []-->
<!--  },-->
<!--  invoice: {-->
<!--    type: Object,-->
<!--    default: () => ({})-->
<!--  },-->
<!--  payment: {-->
<!--    type: Object,-->
<!--    default: () => ({-->
<!--      method: 'Cash',-->
<!--      paid: 0-->
<!--    })-->
<!--  }-->
<!--})-->

<!--// 🧮 Calculations-->
<!--const subtotal = computed(() => {-->
<!--  return props.sales_items.reduce((sum, item) => {-->
<!--    return sum + (item.qty * item.price)-->
<!--  }, 0)-->
<!--})-->

<!--const discount = computed(() => props.invoice.discount || 0)-->

<!--const total = computed(() => subtotal.value - discount.value)-->

<!--const due = computed(() => total.value - props.payment.paid)-->

<!--const paymentStatus = computed(() => {-->
<!--  if (due.value <= 0) return 'Paid'-->
<!--  if (props.payment.paid > 0) return 'Partial'-->
<!--  return 'Due'-->
<!--})-->
<!--</script>-->

<!--<template>-->
<!--  <div class="body">-->
<!--    <div class="invoice" :id="divId">-->

<!--      &lt;!&ndash; Title &ndash;&gt;-->
<!--      <div class="title">SALES INVOICE</div>-->

<!--      &lt;!&ndash; Header &ndash;&gt;-->
<!--      <div class="header">-->
<!--        <div class="customer">-->
<!--          <p><strong>Customer:</strong> {{ customer.name || 'Walk-in Customer' }}</p>-->
<!--          <p><strong>Phone:</strong> {{ customer.phone || '-' }}</p>-->
<!--          <p><strong>Invoice No:</strong> #{{ invoice.number || '0000' }}</p>-->
<!--          <p><strong>Date:</strong> {{ invoice.date || new Date().toLocaleDateString() }}</p>-->
<!--        </div>-->

<!--        <div class="shop-info">-->
<!--          <strong>{{ invoice.shop_name || 'Your Shop' }}</strong><br>-->
<!--          Phone: {{ invoice.shop_phone || '-' }}<br>-->
<!--          Email: {{ invoice.shop_email || '-' }}<br>-->
<!--          Address: {{ invoice.shop_address || '-' }}-->
<!--        </div>-->
<!--      </div>-->

<!--      <div class="divider"></div>-->

<!--      &lt;!&ndash; Payment Info &ndash;&gt;-->
<!--      <div class="payment">-->
<!--        <p><strong>Payment Method:</strong> {{ payment.method }}</p>-->
<!--        <p>-->
<!--          <strong>Status:</strong>-->
<!--          <span :class="'status-' + paymentStatus.toLowerCase()">-->
<!--            {{ paymentStatus }}-->
<!--          </span>-->
<!--        </p>-->
<!--        <p><strong>Paid:</strong> {{ payment.paid }}</p>-->
<!--        <p><strong>Due:</strong> {{ due }}</p>-->
<!--      </div>-->

<!--      <div class="divider"></div>-->

<!--      &lt;!&ndash; Product Table &ndash;&gt;-->
<!--      <table>-->
<!--        <thead>-->
<!--        <tr>-->
<!--          <th>Item</th>-->
<!--          <th class="right">Qty</th>-->
<!--          <th class="right">Price</th>-->
<!--          <th class="right">Total</th>-->
<!--        </tr>-->
<!--        </thead>-->

<!--        <tbody>-->
<!--        <tr v-for="(item, index) in sales_items" :key="index">-->
<!--          <td>{{ item.name }}</td>-->
<!--          <td class="right">{{ item.qty }}</td>-->
<!--          <td class="right">{{ item.price }}</td>-->
<!--          <td class="right">{{ item.qty * item.price }}</td>-->
<!--        </tr>-->
<!--        </tbody>-->
<!--      </table>-->

<!--      &lt;!&ndash; Summary &ndash;&gt;-->
<!--      <div class="summary">-->
<!--        <div>-->
<!--          <span>Subtotal</span>-->
<!--          <span>{{ subtotal }}</span>-->
<!--        </div>-->
<!--        <div>-->
<!--          <span>Discount</span>-->
<!--          <span>-{{ discount }}</span>-->
<!--        </div>-->
<!--        <div class="total">-->
<!--          <span>Total</span>-->
<!--          <span>{{ total }}</span>-->
<!--        </div>-->
<!--      </div>-->

<!--      &lt;!&ndash; Footer &ndash;&gt;-->
<!--      <div class="footer">-->
<!--        Thank you for your purchase <br>-->
<!--        Powered by HisabPOS-->
<!--      </div>-->

<!--    </div>-->
<!--  </div>-->
<!--</template>-->

<!--<style scoped>-->
<!--.body {-->
<!--  font-family: monospace;-->
<!--  font-size: 13px;-->
<!--  color: #000000 !important;-->
<!--  background: white !important;-->
<!--}-->

<!--.invoice {-->
<!--  width: 100%;-->
<!--  max-width: 700px;-->
<!--  margin: auto;-->
<!--  padding: 12px;-->
<!--  border: 1px solid #000;-->
<!--}-->

<!--.title {-->
<!--  text-align: center;-->
<!--  font-size: 18px;-->
<!--  font-weight: bold;-->
<!--  margin-bottom: 10px;-->
<!--  border-bottom: 2px solid #000;-->
<!--  padding-bottom: 5px;-->
<!--}-->

<!--.header {-->
<!--  display: flex;-->
<!--  justify-content: space-between;-->
<!--  gap: 10px;-->
<!--  margin-bottom: 10px;-->
<!--}-->

<!--.shop-info {-->
<!--  text-align: right;-->
<!--}-->

<!--.customer p {-->
<!--  margin: 2px 0;-->
<!--}-->

<!--.divider {-->
<!--  border-top: 1px dashed #000;-->
<!--  margin: 8px 0;-->
<!--}-->

<!--.payment p {-->
<!--  margin: 2px 0;-->
<!--}-->

<!--/* Status styles */-->
<!--.status-paid {-->
<!--  font-weight: bold;-->
<!--}-->
<!--.status-due {-->
<!--  font-weight: bold;-->
<!--}-->
<!--.status-partial {-->
<!--  font-weight: bold;-->
<!--}-->

<!--table {-->
<!--  width: 100%;-->
<!--  border-collapse: collapse;-->
<!--}-->

<!--th {-->
<!--  text-align: left;-->
<!--  border-bottom: 2px solid #000;-->
<!--  padding: 5px 0;-->
<!--}-->

<!--td {-->
<!--  padding: 5px 0;-->
<!--  border-bottom: 1px dashed #ccc;-->
<!--}-->

<!--.right {-->
<!--  text-align: right;-->
<!--}-->

<!--.summary {-->
<!--  margin-top: 10px;-->
<!--  border-top: 1px dashed #000;-->
<!--  padding-top: 5px;-->
<!--}-->

<!--.summary div {-->
<!--  display: flex;-->
<!--  justify-content: space-between;-->
<!--}-->

<!--.total {-->
<!--  border-top: 2px solid #000;-->
<!--  font-weight: bold;-->
<!--  font-size: 15px;-->
<!--  padding-top: 6px;-->
<!--}-->

<!--.footer {-->
<!--  text-align: center;-->
<!--  margin-top: 12px;-->
<!--  border-top: 1px dashed #000;-->
<!--  padding-top: 6px;-->
<!--  font-size: 12px;-->
<!--}-->

<!--@media print {-->
<!--  body, .invoice {-->
<!--    -webkit-print-color-adjust: exact !important; /* Chrome, Safari */-->
<!--    print-color-adjust: exact !important;        /* Firefox, others */-->
<!--    background: white !important;-->
<!--    color: #000 !important;-->
<!--    font-family: monospace !important;-->
<!--  }-->
<!--}-->
<!--</style>-->


<script setup lang="ts">
import { computed } from 'vue'
import { ZPrinter } from 'zprinter'

const props = defineProps({
  divId: { type: String, required: true },
  customer: { type: Object, default: () => ({}) },
  sales_items: { type: Array, default: () => [] },
  invoice: { type: Object, default: () => ({}) },
  payment: { type: Object, default: () => ({ method: 'Cash', paid: 0 }) }
})

// 🧮 Calculations
const subtotal = computed(() => props.sales_items.reduce((sum, item) => sum + item.qty * item.price, 0))
const discount = computed(() => props.invoice.discount || 0)
const total = computed(() => subtotal.value - discount.value)
const due = computed(() => total.value - props.payment.paid)
const paymentStatus = computed(() => {
  if (due.value <= 0) return 'Paid'
  if (props.payment.paid > 0) return 'Partial'
  return 'Due'
})

// -------------------------
// 1️⃣ Prepare invoice text
// -------------------------
function getInvoiceText() {
  const invoiceEl = document.getElementById(props.divId)
  if (!invoiceEl) return ''
  let text = ''
  const lines = invoiceEl.innerText.split('\n')
  lines.forEach(line => { if (line.trim() !== '') text += line.trim() + '\n' })
  return text
}

// -------------------------
// 2️⃣ Print functions
// -------------------------
async function printBluetooth(deviceAddress: string) {
  try {
    await ZPrinter.connectBluetooth({ address: deviceAddress })
    const text = getInvoiceText()
    await ZPrinter.printBluetoothText({ text, fontSize: 24, align: 'left', isBold: false })
    await ZPrinter.cutBluetoothPaper()
    await ZPrinter.disconnectBluetooth()
    alert('Printed via Bluetooth!')
  } catch (err) {
    console.error(err)
    alert('Bluetooth printing failed!')
  }
}

async function printThermal() {
  try {
    await ZPrinter.connectThermalPrinter()
    const text = getInvoiceText()
    await ZPrinter.printThermalText({ text })
    await ZPrinter.disconnectThermalPrinter()
    alert('Printed via Thermal!')
  } catch (err) {
    console.error(err)
    alert('Thermal printing failed!')
  }
}

async function printUSB() {
  try {
    await ZPrinter.connectUsbPrinter()
    const text = getInvoiceText()
    await ZPrinter.printUsbText({ text })
    await ZPrinter.disconnectUsbPrinter()
    alert('Printed via USB!')
  } catch (err) {
    console.error(err)
    alert('USB printing failed!')
  }
}

// -------------------------
// 3️⃣ Scan Bluetooth devices
// -------------------------
import { ref } from 'vue'
const devices = ref<any[]>([])

async function scanBluetooth() {
  try {
    const res = await ZPrinter.scanBluetoothDevices()
    devices.value = res.devices
  } catch (err) {
    console.error(err)
    alert('Bluetooth scan failed')
  }
}
</script>

<template>
  <div>
    <div :id="divId" class="invoice">
      <!-- Title -->
      <div class="title">SALES INVOICE</div>
      <!-- Header -->
      <div class="header">
        <div class="customer">
          <p><strong>Customer:</strong> {{ customer.name || 'Walk-in Customer' }}</p>
          <p><strong>Phone:</strong> {{ customer.phone || '-' }}</p>
          <p><strong>Invoice No:</strong> #{{ invoice.number || '0000' }}</p>
          <p><strong>Date:</strong> {{ invoice.date || new Date().toLocaleDateString() }}</p>
        </div>
        <div class="shop-info">
          <strong>{{ invoice.shop_name || 'Your Shop' }}</strong><br>
          Phone: {{ invoice.shop_phone || '-' }}<br>
          Email: {{ invoice.shop_email || '-' }}<br>
          Address: {{ invoice.shop_address || '-' }}
        </div>
      </div>

      <div class="divider"></div>

      <!-- Payment Info -->
      <div class="payment">
        <p><strong>Payment Method:</strong> {{ payment.method }}</p>
        <p><strong>Status:</strong> <span :class="'status-' + paymentStatus.toLowerCase()">{{ paymentStatus }}</span></p>
        <p><strong>Paid:</strong> {{ payment.paid }}</p>
        <p><strong>Due:</strong> {{ due }}</p>
      </div>

      <div class="divider"></div>

      <!-- Product Table -->
      <table>
        <thead>
        <tr>
          <th>Item</th><th class="right">Qty</th><th class="right">Price</th><th class="right">Total</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="(item,index) in sales_items" :key="index">
          <td>{{ item.name }}</td>
          <td class="right">{{ item.qty }}</td>
          <td class="right">{{ item.price }}</td>
          <td class="right">{{ item.qty*item.price }}</td>
        </tr>
        </tbody>
      </table>

      <div class="summary">
        <div><span>Subtotal</span><span>{{ subtotal }}</span></div>
        <div><span>Discount</span><span>-{{ discount }}</span></div>
        <div class="total"><span>Total</span><span>{{ total }}</span></div>
      </div>

      <div class="footer">Thank you for your purchase<br>Powered by HisabPOS</div>
    </div>

    <!-- Buttons -->
    <div class="buttons" style="margin-top:15px;">
      <button @click="scanBluetooth()">Scan Bluetooth</button>
      <div v-for="d in devices" :key="d.address">
        <button @click="printBluetooth(d.address)">Print to {{ d.name || d.address }}</button>
      </div>
      <button @click="printThermal()">Print Thermal</button>
      <button @click="printUSB()">Print USB</button>
    </div>
  </div>
</template>

<style scoped>
.invoice { font-family: monospace; font-size: 13px; color: #000; background: #fff; padding:12px; border:1px solid #000; max-width:700px; margin:auto; }
.title { text-align:center; font-weight:bold; font-size:18px; margin-bottom:10px; border-bottom:2px solid #000; padding-bottom:5px; }
.header { display:flex; justify-content:space-between; gap:10px; margin-bottom:10px; }
.shop-info { text-align:right; }
.customer p, .payment p { margin:2px 0; }
.divider { border-top:1px dashed #000; margin:8px 0; }
.table { width:100%; border-collapse:collapse; }
th { text-align:left; border-bottom:2px solid #000; padding:5px 0; }
td { padding:5px 0; border-bottom:1px dashed #ccc; }
.right { text-align:right; }
.summary { margin-top:10px; border-top:1px dashed #000; padding-top:5px; }
.summary div { display:flex; justify-content:space-between; }
.total { font-weight:bold; font-size:15px; border-top:2px solid #000; padding-top:6px; }
.footer { text-align:center; margin-top:12px; border-top:1px dashed #000; padding-top:6px; font-size:12px; }
</style>