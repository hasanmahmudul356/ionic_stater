<template>
  <ion-page>
    <custom-header title="EMI ক্যালকুলেটর"/>

    <ion-content class="ion-padding">
      <!-- Simple Input Form -->
      <ion-card class="input-card">
        <ion-card-header>
          <ion-card-title>
            <ion-icon :icon="calculatorOutline" :style="{ color: 'var(--ion-color-primary)' }"></ion-icon>
            <ion-label class="input_prams">ইনপুট প্যারামিটার</ion-label>
          </ion-card-title>
        </ion-card-header>

        <ion-card-content>
          <!-- Loan Amount -->
          <my-input v-model="loanAmount" label="ঋণের পরিমাণ (টাকা)" type="number" placeholder="যেমন: ৮২০০০০"/>

          <!-- Interest Rate -->
          <my-input v-model="interestRate" label="সুদের হার (% বার্ষিক)" type="number" placeholder="যেমন: ১০"/>

          <!-- Tenure -->
          <my-input v-model="tenureYears" label="মেয়াদ (বছর)" type="number" placeholder="যেমন: ১০"/>

          <!-- Calculate Button -->
          <ion-button
              expand="block"
              class="calculate-btn"
              @click="calculateEMI"
              :disabled="!isValidInput"
          >
            <ion-icon :icon="syncOutline" slot="start"></ion-icon>
            হিসাব করুন
          </ion-button>

          <!-- Error Message if needed -->
          <ion-text color="danger" class="error-text" v-if="!isValidInput">
            <p>সঠিক মান দিন (ঋণ > ০, সুদের হার > ০, মেয়াদ > ০)</p>
          </ion-text>
        </ion-card-content>
      </ion-card>

      <!-- Bottom Sheet Modal for Results -->
      <ion-modal
          :is-open="showResults"
          @didDismiss="showResults = false"
      >
        <div class="modal-content-wrapper">
          <!-- Modal Header -->
          <div class="modal-header">
            <div class="modal-header-content">
              <div class="modal-title">
                <ion-icon :icon="calculatorOutline" class="modal-header-icon"></ion-icon>
                <ion-title size="small" class="modal-header-title">আপনার EMI বিবরণী</ion-title>
              </div>
              <ion-button fill="clear" @click="showResults = false" class="close-button">
                <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
              </ion-button>
            </div>
          </div>

          <ion-content class="ion-padding modal-body">
            <!-- Main EMI Result -->
            <div class="emi-main-result" v-if="hasValidInputs">
              <ion-text color="medium">
                <p>মাসিক কিস্তি (EMI)</p>
              </ion-text>
              <ion-text>
                <h1>{{ formattedEMI }}</h1>
              </ion-text>
            </div>

            <!-- Detailed Results -->
            <template v-if="hasValidInputs">
              <ion-grid class="result-grid">
                <ion-row>
                  <ion-col size="6">
                    <ion-card class="result-item-card">
                      <ion-card-content class="ion-text-center">
                        <ion-icon :icon="homeOutline" class="result-icon principal"></ion-icon>
                        <ion-label class="result-label">মূলধন</ion-label>
                        <ion-text class="result-value">{{ formatNumber(loanAmount) }} ৳</ion-text>
                      </ion-card-content>
                    </ion-card>
                  </ion-col>

                  <ion-col size="6">
                    <ion-card class="result-item-card">
                      <ion-card-content class="ion-text-center">
                        <ion-icon :icon="trendingUpOutline" class="result-icon interest"></ion-icon>
                        <ion-label class="result-label">মোট সুদ</ion-label>
                        <ion-text class="result-value">{{ formatNumber(totalInterest) }} ৳</ion-text>
                      </ion-card-content>
                    </ion-card>
                  </ion-col>
                </ion-row>

                <ion-row>
                  <ion-col size="12">
                    <ion-card class="result-item-card total-card">
                      <ion-card-content class="ion-text-center">
                        <ion-icon :icon="walletOutline" class="result-icon total"></ion-icon>
                        <ion-label class="result-label">মোট পরিশোধযোগ্য</ion-label>
                        <ion-text class="result-value total-value">{{ formattedTotalPayment }}</ion-text>
                      </ion-card-content>
                    </ion-card>
                  </ion-col>
                </ion-row>
              </ion-grid>

              <!-- Pie Chart -->
              <div class="pie-chart-container">
                <div class="pie-chart">
                  <svg viewBox="0 0 100 100" class="pie-svg">
                    <!-- Principal Segment -->
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        :stroke="principalColor"
                        stroke-width="20"
                        :stroke-dasharray="pieChartSegments.principalDasharray"
                        stroke-dashoffset="0"
                        transform="rotate(-90 50 50)"
                    />
                    <!-- Interest Segment -->
                    <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="transparent"
                        :stroke="interestColor"
                        stroke-width="20"
                        :stroke-dasharray="pieChartSegments.interestDasharray"
                        :stroke-dashoffset="pieChartSegments.interestOffset"
                        transform="rotate(-90 50 50)"
                    />
                  </svg>
                </div>

                <!-- Chart Legend -->
                <div class="pie-legend">
                  <div class="legend-item">
                    <span class="legend-color" :style="{ backgroundColor: principalColor }"></span>
                    <span class="legend-label">মূলধন</span>
                    <span class="legend-value">{{ principalPercentage }}%</span>
                  </div>
                  <div class="legend-item">
                    <span class="legend-color" :style="{ backgroundColor: interestColor }"></span>
                    <span class="legend-label">মোট সুদ</span>
                    <span class="legend-value">{{ interestPercentage }}%</span>
                  </div>
                </div>
              </div>
            </template>

            <!-- No Data Message -->
            <div class="no-data-message" v-else>
              <ion-icon :icon="calculatorOutline" class="no-data-icon"></ion-icon>
              <p>ক্যালকুলেট করার জন্য সঠিক মান দিন</p>
            </div>

            <!-- Action Buttons -->
            <div class="action-buttons">
              <ion-button
                  fill="outline"
                  @click="shareResults"
                  class="action-btn"
                  :disabled="!hasValidInputs"
              >
                <ion-icon :icon="shareOutline" slot="start"></ion-icon>
                শেয়ার
              </ion-button>
              <ion-button
                  fill="outline"
                  @click="resetToDefault"
                  class="action-btn"
              >
                <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
                রিসেট
              </ion-button>
            </div>
          </ion-content>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { ref, computed } from 'vue';
import {
  IonPage, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonButton, IonIcon, IonText, IonModal,
  IonGrid, IonRow, IonCol, IonLabel
} from '@ionic/vue';
import {
  calculatorOutline, syncOutline,
  homeOutline, trendingUpOutline, walletOutline,
  shareOutline, refreshOutline, closeOutline
} from 'ionicons/icons';

import MyInput from '@/components/MyInput.vue';
import { CustomHeader } from "@/components/index.js";

// State - ডিফল্ট ভ্যালু undefined/null
const loanAmount = ref(null);
const interestRate = ref(null);
const tenureYears = ref(null);
const showResults = ref(false);

// Colors
const principalColor = '#2dd36f';
const interestColor = '#eb445a';

// Validation
const isValidInput = computed(() => {
  const loan = Number(loanAmount.value);
  const rate = Number(interestRate.value);
  const tenure = Number(tenureYears.value);

  return loan > 0 && rate > 0 && tenure > 0;
});

const hasValidInputs = computed(() => {
  return isValidInput.value;
});

// Computed values
const months = computed(() => {
  if (!hasValidInputs.value) return 0;
  return Number(tenureYears.value) * 12;
});

const monthlyRate = computed(() => {
  if (!hasValidInputs.value) return 0;
  return Number(interestRate.value) / 100 / 12;
});

const emi = computed(() => {
  if (!hasValidInputs.value) return 0;

  const P = Number(loanAmount.value);
  const r = Number(monthlyRate.value);
  const n = Number(months.value);

  if (P <= 0 || n <= 0) return 0;
  if (r <= 0) return P / n;

  const numerator = P * r * Math.pow(1 + r, n);
  const denominator = Math.pow(1 + r, n) - 1;
  return numerator / denominator;
});

const totalPayment = computed(() => {
  if (!hasValidInputs.value) return 0;
  return emi.value * months.value;
});

const totalInterest = computed(() => {
  if (!hasValidInputs.value) return 0;
  return totalPayment.value - Number(loanAmount.value);
});

const principalPercentage = computed(() => {
  if (!hasValidInputs.value) return 0;

  const principal = Number(loanAmount.value);
  const interest = Number(totalInterest.value);
  const total = principal + interest;

  if (total === 0 || isNaN(total)) return 0;
  return ((principal / total) * 100).toFixed(1);
});

const interestPercentage = computed(() => {
  if (!hasValidInputs.value) return 0;

  const principal = Number(loanAmount.value);
  const interest = Number(totalInterest.value);
  const total = principal + interest;

  if (total === 0 || isNaN(total)) return 0;
  return ((interest / total) * 100).toFixed(1);
});

// Pie chart segments
const pieChartSegments = computed(() => {
  if (!hasValidInputs.value) {
    return {
      principalDasharray: '0 251.2',
      interestDasharray: '0 251.2',
      interestOffset: 0
    };
  }

  const principal = Number(loanAmount.value);
  const interest = Number(totalInterest.value);
  const total = principal + interest;

  if (total === 0 || isNaN(total) || !isFinite(total)) {
    return {
      principalDasharray: '0 251.2',
      interestDasharray: '0 251.2',
      interestOffset: 0
    };
  }

  const circumference = 2 * Math.PI * 40; // 251.2

  // পাই চার্টের জন্য সঠিক অনুপাত বের করা
  let principalLength = (principal / total) * circumference;
  let interestLength = (interest / total) * circumference;

  // নিশ্চিত করা যে দৈর্ঘ্য circumference এর বেশি না হয়
  principalLength = Math.min(principalLength, circumference);
  interestLength = Math.min(interestLength, circumference);

  // যদি principalLength প্রায় পুরো circumference এর সমান হয়
  if (principalLength >= circumference - 0.1) {
    return {
      principalDasharray: `${circumference} 0`,
      interestDasharray: `0 ${circumference}`,
      interestOffset: 0
    };
  }

  // যদি interestLength প্রায় পুরো circumference এর সমান হয়
  if (interestLength >= circumference - 0.1) {
    return {
      principalDasharray: `0 ${circumference}`,
      interestDasharray: `${circumference} 0`,
      interestOffset: 0
    };
  }

  return {
    principalDasharray: `${principalLength} ${circumference}`,
    interestDasharray: `${interestLength} ${circumference}`,
    interestOffset: -principalLength
  };
});

// Formatters
const formatNumber = (value) => {
  if (value === undefined || value === null || value === '' || isNaN(value) || !isFinite(value)) return '০';
  return new Intl.NumberFormat('bn-BD').format(Math.round(value));
};

const formattedEMI = computed(() => {
  if (!hasValidInputs.value || isNaN(emi.value) || !isFinite(emi.value)) return '৳ ০';
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(emi.value);
});

const formattedTotalPayment = computed(() => {
  if (!hasValidInputs.value || isNaN(totalPayment.value) || !isFinite(totalPayment.value)) return '৳ ০';
  return new Intl.NumberFormat('bn-BD', {
    style: 'currency',
    currency: 'BDT',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(totalPayment.value);
});

// Methods
const calculateEMI = () => {
  if (isValidInput.value) {
    showResults.value = true;
  }
};

const resetToDefault = () => {
  loanAmount.value = null;
  interestRate.value = null;
  tenureYears.value = null;
  showResults.value = false;
};

const shareResults = () => {
  console.log('শেয়ার করা হচ্ছে...');
};
</script>

<style scoped>
/* Input Card */
.input-card {
  border-radius: 16px;
  margin-bottom: 16px;
  background: var(--ion-card-background);
  border: 1px solid var(--ion-background-color);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.input_prams {
  color: var(--ion-text-color);
  margin-left: 8px;
}

.calculate-btn {
  --border-radius: 8px;
  --padding-top: 14px;
  --padding-bottom: 14px;
  margin-top: 16px;
  font-weight: 600;
  text-transform: none;
  --background: var(--ion-color-primary);
  --color: var(--ion-color-primary-contrast);
}

.calculate-btn[disabled] {
  opacity: 0.6;
  --background: var(--ion-color-medium);
}

.error-text {
  display: block;
  text-align: center;
  margin-top: 8px;
  font-size: 12px;
}

/* Modal Styles */
.modal-content-wrapper {
  background: var(--ion-background-color);
  height: 90vh;
  border-radius: 25px 25px 0 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--ion-color-light);
  background: var(--ion-background-color);
}

.modal-header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.modal-header-icon {
  font-size: 24px;
  color: var(--ion-color-primary);
}

.modal-header-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
  padding: 0;
}

.close-button {
  --padding-start: 8px;
  --padding-end: 8px;
  margin: 0;
  --color: var(--ion-color-medium);
}

.modal-body {
  --background: var(--ion-background-color);
  flex: 1;
  overflow-y: auto;
}

/* Main EMI Result */
.emi-main-result {
  text-align: center;
  padding: 20px 0;
  background: var(--ion-background-color);
  border-radius: 16px;
  margin-bottom: 20px;
  border: 1px solid var(--ion-color-primary);
}

.emi-main-result h1 {
  font-size: 32px;
  font-weight: 700;
  margin: 8px 0 0;
  color: var(--ion-color-primary);
}

.emi-main-result p {
  margin: 0;
  font-size: 14px;
  color: var(--ion-color-medium);
}

/* Result Grid */
.result-grid {
  margin-bottom: 20px;
}

.result-item-card {
  margin: 0;
  border-radius: 12px;
  background: var(--ion-background-color);
  border: 1px solid var(--ion-color-primary);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.result-item-card ion-card-content {
  padding: 16px 8px;
}

.result-icon {
  font-size: 28px;
  margin-bottom: 8px;
}

.result-icon.principal {
  color: #2dd36f;
}

.result-icon.interest {
  color: #eb445a;
}

.result-icon.total {
  color: #ffc409;
}

.result-label {
  display: block;
  font-size: 12px;
  color: var(--ion-color-medium);
  margin-bottom: 4px;
}

.result-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.total-value {
  font-size: 18px;
  color: #ffc409;
}

/* Pie Chart */
.pie-chart-container {
  margin: 24px 0;
  padding: 16px;
  background: var(--ion-background-color);
  border-radius: 16px;
  border: 1px solid var(--ion-color-primary);
}

.pie-chart {
  position: relative;
  width: 180px;
  height: 180px;
  margin: 0 auto 20px;
}

.pie-svg {
  width: 100%;
  height: 100%;
  transform: rotate(0deg);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.pie-legend {
  display: flex;
  justify-content: center;
  gap: 30px;
  flex-wrap: wrap;
  margin-top: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--ion-color-light);
  padding: 6px 12px;
  border-radius: 20px;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}

.legend-label {
  font-size: 14px;
  color: var(--ion-color-medium);
}

.legend-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
}

/* No Data Message */
.no-data-message {
  text-align: center;
  padding: 40px 20px;
  color: var(--ion-color-medium);
}

.no-data-icon {
  font-size: 64px;
  margin-bottom: 16px;
  color: var(--ion-color-medium);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  margin-bottom: 20px;
}

.action-btn {
  flex: 1;
  --border-radius: 30px;
  --border-color: var(--ion-color-primary);
  --color: var(--ion-text-color);
  text-transform: none;
  margin: 0;
}

.action-btn[disabled] {
  opacity: 0.5;
  --border-color: var(--ion-color-medium);
}

.action-btn:hover {
  --background: var(--ion-background-color);
}

/* Animation */
@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.modal-content-wrapper {
  animation: slideUp 0.3s ease-out;
}

/* Responsive */
@media (max-width: 400px) {
  .emi-main-result h1 {
    font-size: 28px;
  }

  .result-value {
    font-size: 14px;
  }

  .pie-chart {
    width: 150px;
    height: 150px;
  }

  .legend-item {
    padding: 4px 8px;
  }
}
</style>