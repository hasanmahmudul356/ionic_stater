<template>
  <ion-page>
    <custom-header :title="t('dataRecovery.title')" />

    <ion-content class="ion-padding" :style="{ '--background': 'var(--ion-background-color)' }">
      <!-- Completed Recovery Message -->
      <div v-if="hasCompletedRecovery && !isRestoring" class="success-banner">
        <ion-icon :icon="checkmarkCircle" color="success"></ion-icon>
        <span>
          {{ t('dataRecovery.completed_recovery_msg', {
          date: formatDate(completedRecoveryDate)
        }) }}
        </span>
        <ion-button fill="clear" size="small" @click="goToDashboard">
          {{ t('dataRecovery.go_dashboard') }}
        </ion-button>
      </div>

      <!-- Pending Recovery Warning -->
      <div v-else-if="pendingRecovery && !isRestoring" class="warning-banner">
        <ion-icon :icon="alertCircleOutline" color="warning"></ion-icon>
        <span>
          {{ t('dataRecovery.pending_recovery_msg', {
          table: pendingRecovery.table_name,
          current: pendingRecovery.offset,
          total: pendingRecovery.total_records
        }) }}
        </span>
        <ion-button fill="clear" size="small" @click="resumePendingRecovery">
          {{ t('dataRecovery.resume') }}
        </ion-button>
        <ion-button fill="clear" size="small" @click="clearPendingRecovery">
          {{ t('dataRecovery.discard') }}
        </ion-button>
      </div>

      <div class="welcome-header">
        <h1 :style="{ color: 'var(--ion-text-color)' }">{{ t('dataRecovery.hero_title') }}</h1>
        <p :style="{ color: 'var(--medium-color)' }">{{ t('dataRecovery.hero_desc') }}</p>
      </div>

      <!-- Overall Progress Bar -->
      <div v-if="isRestoring" class="overall-progress">
        <div class="progress-info">
          <span>{{ t('dataRecovery.overall_progress') }}</span>
          <span class="progress-percent">{{ overallProgress }}%</span>
        </div>
        <div class="progress-bar-container">
          <div class="progress-bar-fill" :style="{ width: overallProgress + '%' }"></div>
        </div>
        <p class="current-table" v-if="currentTable">
          {{ t('dataRecovery.restoring_table', { table: currentTable.label }) }}
        </p>
      </div>

      <!-- Completed Recovery Info -->
      <div v-else-if="hasCompletedRecovery && !isRestoring" class="completed-info-card">
        <ion-icon :icon="checkmarkCircle" color="success" class="completed-icon"></ion-icon>
        <h2>{{ t('dataRecovery.recovery_complete') }}</h2>
        <p>{{ t('dataRecovery.completed_on', { date: formatDate(completedRecoveryDate) }) }}</p>
        <p class="completed-stats">{{ t('dataRecovery.total_restored', { count: completedRecoveryTotal }) }}</p>

        <ion-button expand="block" class="dashboard-btn" @click="goToDashboard">
          {{ t('dataRecovery.go_dashboard') }}
        </ion-button>
      </div>

      <!-- Table List - Hide when completed recovery -->
      <div class="modern-list" v-if="!hasCompletedRecovery || isRestoring">
        <div v-for="(item, index) in tableData" :key="index"
             class="sync-card"
             :class="{
               'sync-active': item.status === 'processing',
               'sync-complete': item.status === 'completed',
               'sync-disabled': (!item.selected && !isRestoring) || hasCompletedRecovery,
               'sync-partial': item.status === 'partial'
             }"
             @click="toggleItem(item)">

          <div class="card-main">
            <div class="icon-circle" :style="{ background: item.color + '15', color: item.color }">
              <ion-icon :icon="item.icon"></ion-icon>
            </div>

            <div class="label-box">
              <h3 :style="{ color: 'var(--ion-text-color)' }">
                {{ item.label }}
                <span v-if="item.status === 'partial'" class="partial-badge">
                  {{ t('dataRecovery.partial') }}
                </span>
                <span v-else-if="item.status === 'completed'" class="completed-badge">
                  {{ t('dataRecovery.done') }}
                </span>
              </h3>

              <p class="medium-text">
                {{ item.count }} {{ t('dataRecovery.records') }}
                <span v-if="item.restoredCount" class="restored-count">
                  ({{ item.restoredCount }} {{ t('dataRecovery.restored') }})
                </span>
              </p>

              <!-- Batch Progress -->
              <p v-if="item.status === 'processing' && item.batchProgress" class="batch-progress">
                {{ item.batchProgress }}
              </p>
            </div>

            <div class="status-area">
              <div v-if="isRestoring || item.status === 'partial'">
                <ion-spinner v-if="item.status === 'processing'" name="crescent" color="primary" size="small"></ion-spinner>
                <ion-icon v-else-if="item.status === 'completed'" :icon="checkmarkCircle" color="success" class="pop-icon"></ion-icon>
                <ion-icon v-else-if="item.status === 'partial'" :icon="timeOutline" color="warning" class="pop-icon"></ion-icon>
                <ion-badge v-else color="light" mode="ios" class="mini-badge">{{ t('dataRecovery.pending') }}</ion-badge>
              </div>
              <ion-checkbox v-else v-model="item.selected" mode="ios" class="custom-check"
                            :disabled="hasCompletedRecovery" @click.stop></ion-checkbox>
            </div>
          </div>

          <div v-if="item.status === 'processing' || item.status === 'partial'" class="sync-progress">
            <div class="sync-bar" :style="{ width: item.tableProgress + '%', background: item.color }"></div>
          </div>
        </div>
      </div>

      <!-- Dashboard Button for Completed Recovery -->
      <div v-else-if="hasCompletedRecovery && !isRestoring" class="dashboard-section">
        <ion-button expand="block" class="dashboard-large-btn" @click="goToDashboard">
          <ion-icon :icon="appsOutline" slot="start"></ion-icon>
          {{ t('dataRecovery.go_to_dashboard') }}
        </ion-button>
      </div>

      <!-- Action Dock - Hide when completed recovery -->
      <div class="action-dock" v-if="!hasCompletedRecovery">
        <div class="total-status" v-if="!isFinished">
          <span v-if="!isRestoring">
            {{ t('dataRecovery.selected_count', { count: selectedCount }) }}
          </span>
          <span v-else>
            {{ t('dataRecovery.total_progress') }}:
            <b>{{ totalRestoredRecords }} / {{ totalSelectedRecords }}</b>
          </span>
        </div>

        <ion-button expand="block" mode="ios" class="glow-btn"
                    @click="handleRestore"
                    :disabled="isRestoring || isFinished || selectedCount === 0 || hasCompletedRecovery">
          <span v-if="hasCompletedRecovery && !isRestoring">
            {{ t('dataRecovery.already_completed') }}
          </span>
          <span v-else-if="!isRestoring && !isFinished">
            {{ pendingRecovery ? t('dataRecovery.resume_recovery') : t('dataRecovery.start_restore') }}
          </span>
          <span v-else-if="isRestoring">
            {{ t('dataRecovery.restoring_with_count', { current: totalRestoredRecords, total: totalSelectedRecords }) }}
          </span>
          <span v-else>{{ t('dataRecovery.complete') }}</span>
        </ion-button>

        <ion-button fill="clear" color="medium" @click="goHome" :disabled="isRestoring">
          {{ isFinished ? t('dataRecovery.go_dashboard') : t('dataRecovery.skip_now') }}
        </ion-button>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup>
/**
 * Data Recovery Component
 * Handles data recovery from server to local database with checkpoint and resume functionality
 */

import { ref, computed, onUnmounted } from 'vue';
import {
  IonPage, IonContent, IonButton, IonIcon, IonSpinner,
  IonCheckbox, IonBadge, onIonViewWillEnter
} from '@ionic/vue';
import {
  cubeOutline, peopleOutline, cartOutline, cashOutline,
  checkmarkCircle, documentTextOutline, timeOutline,
  scaleOutline, folderOutline, alertCircleOutline,
  appsOutline
} from 'ionicons/icons';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { CustomHeader } from "@/components/index.js";
import { useAlert, useFunction, appStore } from "@/lib/index.js";
import qb from "@/services/index.js";
import { format } from 'date-fns';

// Initialize composables
const { toastAlert } = useAlert();
const router = useRouter();
const { t } = useI18n();
const store = appStore();
const { httpReq, uid } = useFunction();

// ==================== STATE MANAGEMENT ====================

// Recovery states
const isRestoring = ref(false);           // Is recovery in progress
const isFinished = ref(false);             // Is recovery finished
const recoveryData = ref([]);               // Raw recovery data from API
const currentTable = ref(null);             // Currently restoring table
const totalRestoredRecords = ref(0);        // Total records restored so far
const totalSelectedRecords = ref(0);        // Total records selected for restore
const pendingRecovery = ref(null);          // Pending recovery checkpoint
const currentRecoveryUid = ref(null);       // Current recovery session UID

// Completed recovery states
const hasCompletedRecovery = ref(false);    // Whether a recovery has been completed
const completedRecoveryDate = ref(null);    // Date when recovery was completed
const completedRecoveryTotal = ref(0);      // Total records restored in completed recovery

// Auto redirect timer
const autoRedirectTimer = ref(null);

// ==================== TABLE CONFIGURATION ====================

// Primary keys for each table to prevent duplicates
const tablePrimaryKeys = {
  products: 'id',
  sales: 'id',
  customers: 'id',
  orders: 'id',
  product_categories: 'id',
  product_units: 'id'
};

// Table display configuration
const tableConfig = {
  products: {
    label: 'dataRecovery.tables.products',
    icon: cubeOutline,
    color: '#3880ff',
    apiEndpoint: '/mobil/get_table_data/products'
  },
  sales: {
    label: 'dataRecovery.tables.sales',
    icon: cashOutline,
    color: '#eb445a',
    apiEndpoint: '/mobil/get_table_data/sales'
  },
  product_categories: {
    label: 'dataRecovery.tables.categories',
    icon: folderOutline,
    color: '#2dd36f',
    apiEndpoint: '/mobil/get_table_data/product_categories'
  },
  product_units: {
    label: 'dataRecovery.tables.units',
    icon: scaleOutline,
    color: '#ffc409',
    apiEndpoint: '/mobil/get_table_data/product_units'
  },
  customers: {
    label: 'dataRecovery.tables.customers',
    icon: peopleOutline,
    color: '#2dd36f',
    apiEndpoint: '/mobil/get_table_data/customers'
  },
  orders: {
    label: 'dataRecovery.tables.orders',
    icon: cartOutline,
    color: '#ffc409',
    apiEndpoint: '/mobil/get_table_data/orders'
  }
};

// Table data array
const tableData = ref([]);

// ==================== COMPUTED PROPERTIES ====================

// Number of selected tables
const selectedCount = computed(() => tableData.value.filter(t => t.selected).length);

// Overall progress percentage
const overallProgress = computed(() => {
  if (totalSelectedRecords.value === 0) return 0;
  return Math.round((totalRestoredRecords.value / totalSelectedRecords.value) * 100);
});

// ==================== HELPER FUNCTIONS ====================

/**
 * Format number with commas
 */
const formatCount = (count) => {
  return count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

/**
 * Format date for display
 */
const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    return format(new Date(dateString), 'dd/MM/yyyy hh:mm a');
  } catch {
    return dateString;
  }
};

/**
 * Navigate to dashboard
 */
const goToDashboard = () => {
  if (autoRedirectTimer.value) {
    clearTimeout(autoRedirectTimer.value);
    autoRedirectTimer.value = null;
  }
  router.push('/dashboard');
};

/**
 * Toggle item selection
 */
const toggleItem = (item) => {
  if (!isRestoring.value && !isFinished.value && !hasCompletedRecovery.value) {
    item.selected = !item.selected;
  }
};

// ==================== RECOVERY CHECK FUNCTIONS ====================

/**
 * Check if there's a completed recovery
 */
const checkCompletedRecovery = async () => {
  try {
    const completed = await qb.table('recovery_tracking')
        .where('status', '=', 'completed')
        .orderBy('completed_at', 'desc')
        .limit(1)
        .first();

    if (completed) {
      hasCompletedRecovery.value = true;
      completedRecoveryDate.value = completed.completed_at || completed.restored_at;
      completedRecoveryTotal.value = completed.total_records || 0;

      // Mark tables as completed
      if (completed.restored_tables) {
        const restoredTables = completed.restored_tables.split(',');
        tableData.value.forEach(table => {
          if (restoredTables.includes(table.table)) {
            table.status = 'completed';
            table.restoredCount = table.count;
          }
        });
      }

      // Auto redirect to dashboard after 5 seconds
      autoRedirectTimer.value = setTimeout(() => {
        goToDashboard();
      }, 5000);
    } else {
      hasCompletedRecovery.value = false;
      completedRecoveryDate.value = null;
      completedRecoveryTotal.value = 0;
    }
  } catch (error) {
    console.error('Error checking completed recovery:', error);
  }
};

/**
 * Check for pending recovery
 */
const checkPendingRecovery = async () => {
  try {
    console.log('Checking for pending recovery...');

    const pending = await qb.table('recovery_tracking')
        .where('status', '=', 'processing')
        .orWhere('status', '=', 'pending')
        .orderBy('restored_at', 'desc')
        .limit(1)
        .first();

    console.log('Pending recovery found:', pending);

    if (pending && pending.table_name) {
      // Validate that the table exists in tableData
      const tableExists = tableData.value.some(t => t.table === pending.table_name);

      if (tableExists) {
        pendingRecovery.value = pending;
        console.log('Pending recovery set:', pendingRecovery.value);
      } else {
        console.log('Invalid pending recovery (table not found), deleting...');
        await qb.table('recovery_tracking')
            .where('uid', '=', pending.uid)
            .delete();
        pendingRecovery.value = null;
      }
    } else {
      pendingRecovery.value = null;
    }
  } catch (error) {
    console.error('Error checking pending recovery:', error);
    pendingRecovery.value = null;
  }
};

// ==================== RECOVERY ACTIONS ====================

/**
 * Resume pending recovery
 */
const resumePendingRecovery = async () => {
  console.log('Resume pending recovery called with:', pendingRecovery.value);

  if (!pendingRecovery.value) {
    // If no checkpoint, start new recovery
    console.log('No checkpoint found, starting new recovery');
    await handleRestore();
    return;
  }

  // Validate pending recovery object
  if (!pendingRecovery.value.table_name || !pendingRecovery.value.uid) {
    console.error('Invalid pending recovery object:', pendingRecovery.value);

    if (pendingRecovery.value.uid) {
      await qb.table('recovery_tracking')
          .where('uid', '=', pendingRecovery.value.uid)
          .delete();
    }
    pendingRecovery.value = null;

    // If checkpoint invalid, start new recovery
    console.log('Invalid checkpoint, starting new recovery');
    await handleRestore();
    return;
  }

  const table = tableData.value.find(t => t.table === pendingRecovery.value.table_name);
  if (table) {
    // Make sure offset and total_records are valid numbers
    const offset = Number(pendingRecovery.value.offset) || 0;
    const total = Number(pendingRecovery.value.total_records) || 1;

    table.status = 'processing';
    table.tableProgress = Math.round((offset / total) * 100);
    table.currentBatch = Math.ceil(offset / 50);
    table.totalBatches = Math.ceil(total / 50);

    currentRecoveryUid.value = pendingRecovery.value.uid;

    console.log('Resuming with:', {
      table: table.table,
      offset: offset,
      total: total,
      uid: pendingRecovery.value.uid
    });

    // Resume with checkpoint
    await handleRestore(true, pendingRecovery.value);
  } else {
    console.log('Table not found, starting new recovery');
    await handleRestore();
  }
};

/**
 * Clear pending recovery
 */
const clearPendingRecovery = async () => {
  if (pendingRecovery.value) {
    await qb.table('recovery_tracking')
        .where('uid', '=', pendingRecovery.value.uid)
        .delete();
    pendingRecovery.value = null;

    toastAlert('success', t('dataRecovery.pending_cleared'));
  }
};

// ==================== CHECKPOINT MANAGEMENT ====================

/**
 * Save recovery checkpoint - FIXED VERSION with delete before insert
 */
const saveCheckpoint = async (table, offset, total, lastId, completed = false) => {
  try {
    // First delete any existing checkpoint for this table in this session
    await qb.table('recovery_tracking')
        .where('uid', '=', currentRecoveryUid.value)
        .where('table_name', '=', table.table)
        .delete();

    // Then insert new checkpoint
    const data = {
      uid: currentRecoveryUid.value,
      table_name: table.table,
      offset: offset,
      total_records: total,
      last_synced_id: lastId || null,
      restored_at: new Date().toISOString(),
      status: completed ? 'completed' : 'processing'
    };

    if (completed) {
      data.completed_at = new Date().toISOString();
    }

    await qb.table('recovery_tracking').insert(data);
    console.log(`Checkpoint saved for ${table.table} at offset ${offset}/${total}`);
  } catch (error) {
    console.error('Error saving checkpoint:', error);
  }
};

// ==================== DATABASE OPERATIONS ====================

/**
 * Check if record already exists in local database
 */
const checkExistingRecord = async (tableName, primaryKey, value) => {
  try {
    const existing = await qb.table(tableName)
        .where(primaryKey, '=', value)
        .first();
    return existing;
  } catch (error) {
    console.error('Error checking existing record:', error);
    return null;
  }
};

/**
 * Restore table with duplicate protection
 */
const restoreTable = async (table, resumeOffset = 0) => {
  return new Promise(async (resolve, reject) => {
    try {
      let offset = resumeOffset;
      const batchSize = 50;
      let totalRestored = 0;
      let hasMore = true;
      let totalRecords = 0;
      let lastId = null;

      // Get total records count
      const firstRes = await httpReq({
        url: table.apiEndpoint,
        method: 'get',
        params: { limit: 1, offset: 0 }
      });

      if (parseInt(firstRes.status) === 2000 && firstRes.result) {
        totalRecords = firstRes.result.total || 0;
      }

      if (totalRecords === 0) {
        return resolve({ restored: 0, total: 0 });
      }

      const totalBatches = Math.ceil(totalRecords / batchSize);
      table.totalBatches = totalBatches;

      while (hasMore) {
        table.currentBatch = Math.ceil(offset / batchSize) + 1;

        const res = await httpReq({
          url: table.apiEndpoint,
          method: 'get',
          params: { limit: batchSize, offset: offset }
        });

        if (parseInt(res.status) === 2000 && res.result) {
          const { data, total } = res.result;

          if (data && data.length > 0) {
            const primaryKey = tablePrimaryKeys[table.table] || 'id';
            let batchRestored = 0;

            for (const record of data) {
              const keyValue = record[primaryKey];
              const existing = await checkExistingRecord(table.table, primaryKey, keyValue);

              if (!existing) {
                // Insert new record
                await qb.table(table.table).insert({
                  ...record
                });
                batchRestored++;
                lastId = keyValue;
              } else {
                // Check if update needed
                const needsUpdate = JSON.stringify(existing) !== JSON.stringify(record);
                if (needsUpdate) {
                  await qb.table(table.table)
                      .where(primaryKey, '=', keyValue)
                      .update({
                        ...record
                      });
                  batchRestored++;
                }
              }
            }

            totalRestored += batchRestored;
            offset += data.length;

            // Update progress
            table.tableProgress = Math.round((offset / total) * 100);
            table.batchProgress = t('dataRecovery.batch_progress', {
              current: offset,
              total: total,
              new: batchRestored
            });

            totalRestoredRecords.value += batchRestored;
            await saveCheckpoint(table, offset, total, lastId);

            hasMore = offset < total;
            await new Promise(resolve => setTimeout(resolve, 100));
          } else {
            hasMore = false;
          }
        } else {
          hasMore = false;
        }
      }

      await saveCheckpoint(table, offset, totalRecords, lastId, true);
      resolve({ restored: totalRestored, total: totalRecords });

    } catch (error) {
      console.error(`Error restoring table ${table.table}:`, error);
      reject(error);
    }
  });
};

// ==================== DATA FETCHING ====================

/**
 * Get recovery data from API
 */
const getRecoveryData = async () => {
  store.loading = true;
  try {
    const res = await httpReq({
      url: '/mobil/get_recovery_data',
      method: 'get'
    });

    if (parseInt(res.status) === 2000 && res.result) {
      recoveryData.value = res.result;

      // Transform API data to table format
      tableData.value = res.result.map(item => {
        const config = tableConfig[item.table] || {
          label: 'dataRecovery.tables.default',
          icon: documentTextOutline,
          color: '#92949c'
        };

        return {
          ...item,
          label: t(config.label),
          icon: config.icon,
          color: config.color,
          count: formatCount(item.count),
          status: 'pending',
          selected: true,
          apiEndpoint: config.apiEndpoint || `/mobil/get_table_data/${item.table}`,
          tableProgress: 0,
          batchProgress: '',
          currentBatch: 0,
          totalBatches: 0
        };
      });

      totalSelectedRecords.value = tableData.value
          .filter(t => t.selected)
          .reduce((sum, t) => sum + (parseInt(t.count.toString().replace(/,/g, '')) || 0), 0);

      // First check for completed recovery
      await checkCompletedRecovery();

      // Then check for pending recovery (only if no completed recovery)
      if (!hasCompletedRecovery.value) {
        await checkPendingRecovery();
      }
    }
  } catch (error) {
    console.error('Error fetching recovery data:', error);
    toastAlert('danger', t('dataRecovery.load_error'));
  } finally {
    store.loading = false;
  }
};

// ==================== MAIN RESTORE HANDLER ====================

/**
 * Handle restore button click
 */
const handleRestore = async (isResume = false, checkpoint = null) => {
  console.log('handleRestore called:', { isResume, checkpoint });

  // Clear any existing auto-redirect timer
  if (autoRedirectTimer.value) {
    clearTimeout(autoRedirectTimer.value);
    autoRedirectTimer.value = null;
  }

  // Handle click event
  if (typeof isResume === 'object' && isResume !== null) {
    console.log('Click event detected, starting new recovery');
    isResume = false;
    checkpoint = null;
  }

  // If resume called without checkpoint, start new recovery
  if (isResume && !checkpoint) {
    console.log('Resume called without checkpoint, starting new recovery');
    isResume = false;
    checkpoint = null;
  }

  // If already completed, don't allow restore
  if (hasCompletedRecovery.value && !isResume) {
    toastAlert('warning', t('dataRecovery.already_completed'));
    // Redirect to dashboard after 2 seconds
    setTimeout(() => {
      goToDashboard();
    }, 2000);
    return;
  }

  isRestoring.value = true;

  if (!isResume) {
    // Start new recovery session
    currentRecoveryUid.value = uid();
    totalRestoredRecords.value = 0;

    const selectedTables = tableData.value.filter(t => t.selected);
    totalSelectedRecords.value = selectedTables.reduce((sum, t) => {
      return sum + (parseInt(t.count.toString().replace(/,/g, '')) || 0);
    }, 0);

    // Check if any tables selected
    if (selectedTables.length === 0) {
      isRestoring.value = false;
      toastAlert('warning', t('dataRecovery.no_tables_selected'));
      return;
    }

    console.log('Starting new recovery with UID:', currentRecoveryUid.value);

    // Delete any existing records with same UID first
    await qb.table('recovery_tracking')
        .where('uid', '=', currentRecoveryUid.value)
        .delete();

    // Save initial recovery record
    await qb.table('recovery_tracking').insert({
      uid: currentRecoveryUid.value,
      table_name: selectedTables[0]?.table || 'unknown',
      restored_tables: selectedTables.map(t => t.table).join(','),
      total_records: totalSelectedRecords.value,
      offset: 0,
      restored_at: new Date().toISOString(),
      status: 'processing'
    });
  }

  // Determine which tables to restore
  let tablesToRestore = [];
  if (isResume && checkpoint) {
    tablesToRestore = tableData.value.filter(t => t.table === checkpoint.table_name);
    console.log('Resuming table:', checkpoint.table_name, 'Found:', tablesToRestore.length);
  } else {
    tablesToRestore = tableData.value.filter(t => t.selected);
    console.log('Starting new with tables:', tablesToRestore.length);
  }

  // Check if any tables to restore
  if (tablesToRestore.length === 0) {
    isRestoring.value = false;
    toastAlert('warning', t('dataRecovery.no_tables_selected'));
    return;
  }

  let completedCount = 0;

  try {
    // Restore each table sequentially
    for (const table of tablesToRestore) {
      currentTable.value = table;
      table.status = 'processing';
      table.tableProgress = 0;

      try {
        // Calculate resume offset if resuming
        let resumeOffset = 0;
        if (isResume && checkpoint && checkpoint.table_name === table.table) {
          resumeOffset = Number(checkpoint.offset) || 0;
          console.log('Resuming from offset:', resumeOffset);
        }

        await restoreTable(table, resumeOffset);
        table.status = 'completed';
        table.tableProgress = 100;

      } catch (error) {
        console.error(`Failed to restore ${table.label}:`, error);
        table.status = 'pending';

        toastAlert('danger', t('dataRecovery.table_error', { table: table.label }));
        break;
      }

      completedCount++;
    }

    // If all tables restored successfully
    if (completedCount === tablesToRestore.length) {
      await qb.table('recovery_tracking')
          .where('uid', '=', currentRecoveryUid.value)
          .update({
            status: 'completed',
            completed_at: new Date().toISOString()
          });

      isRestoring.value = false;
      isFinished.value = true;
      currentTable.value = null;
      pendingRecovery.value = null;

      // Set completed recovery
      hasCompletedRecovery.value = true;
      completedRecoveryDate.value = new Date().toISOString();
      completedRecoveryTotal.value = totalRestoredRecords.value;

      toastAlert('success', t('dataRecovery.success_msg', { count: totalRestoredRecords.value }));

      // Auto redirect to dashboard after 5 seconds
      autoRedirectTimer.value = setTimeout(() => {
        goToDashboard();
      }, 5000);
    }

  } catch (error) {
    console.error('Recovery failed:', error);
    isRestoring.value = false;
    toastAlert('danger', t('dataRecovery.failed_msg'));
  }
};

/**
 * Go to home/dashboard
 */
const goHome = () => {
  if (autoRedirectTimer.value) {
    clearTimeout(autoRedirectTimer.value);
    autoRedirectTimer.value = null;
  }
  router.push('/dashboard');
};

// ==================== LIFECYCLE HOOKS ====================

// Cleanup timer on component unmount
onUnmounted(() => {
  if (autoRedirectTimer.value) {
    clearTimeout(autoRedirectTimer.value);
    autoRedirectTimer.value = null;
  }
});

// Load data when entering view
onIonViewWillEnter(() => {
  getRecoveryData();
});
</script>

<style scoped>
/* All existing styles remain the same */
.welcome-header {
  margin: 15px 0 25px 5px;
}

h1 {
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 6px;
  letter-spacing: -0.5px;
}

p {
  font-size: 15px;
  opacity: 0.7;
  line-height: 1.4;
}

.medium-text {
  color: var(--medium-color);
  margin: 0;
  font-size: 13px;
  margin-top: 3px;
}

.restored-count {
  color: var(--ion-color-success);
  font-size: 11px;
  margin-left: 5px;
}

.warning-banner, .success-banner {
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
}

.warning-banner {
  background: rgba(var(--ion-color-warning-rgb), 0.1);
  border: 1px solid var(--ion-color-warning);
}

.success-banner {
  background: rgba(var(--ion-color-success-rgb), 0.1);
  border: 1px solid var(--ion-color-success);
}

.warning-banner ion-icon,
.success-banner ion-icon {
  font-size: 24px;
  flex-shrink: 0;
}

.warning-banner span,
.success-banner span {
  flex: 1;
}

.completed-info-card {
  background: var(--card-background);
  border-radius: 20px;
  padding: 32px 24px;
  margin-bottom: 20px;
  text-align: center;
  border: 1px solid var(--card-border);
  box-shadow: 0 8px 25px rgba(var(--ion-color-success-rgb), 0.15);
}

.completed-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: scaleIn 0.5s ease;
}

.completed-info-card h2 {
  font-size: 28px;
  font-weight: 800;
  margin: 0 0 12px 0;
  color: var(--ion-color-success);
  letter-spacing: -0.5px;
}

.completed-info-card p {
  margin: 8px 0;
  color: var(--medium-color);
  font-size: 16px;
}

.completed-stats {
  font-size: 20px !important;
  font-weight: 700;
  color: var(--ion-text-color) !important;
  margin: 20px 0 30px !important;
  padding: 15px;
  background: rgba(var(--ion-color-success-rgb), 0.05);
  border-radius: 12px;
}

.dashboard-btn {
  --background: var(--ion-color-success);
  --border-radius: 14px;
  height: 52px;
  font-weight: 600;
  font-size: 16px;
  margin-top: 10px;
}

.dashboard-section {
  margin: 30px 0;
  text-align: center;
}

.dashboard-large-btn {
  --background: var(--ion-color-success);
  --border-radius: 20px;
  height: 64px;
  font-weight: 700;
  font-size: 18px;
  --box-shadow: 0 10px 25px rgba(var(--ion-color-success-rgb), 0.35);
}

.completed-badge {
  font-size: 11px;
  background: rgba(var(--ion-color-success-rgb), 0.2);
  color: var(--ion-color-success);
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
}

.overall-progress {
  background: var(--card-background);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 20px;
  border: 1px solid var(--card-border);
}

.progress-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 14px;
}

.progress-percent {
  font-weight: 700;
  color: var(--ion-color-primary);
}

.progress-bar-container {
  height: 8px;
  background: rgba(var(--ion-color-primary-rgb), 0.1);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-bar-fill {
  height: 100%;
  background: var(--ion-color-primary);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.current-table {
  font-size: 13px;
  color: var(--medium-color);
  margin: 0;
  text-align: center;
}

.modern-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.sync-card {
  background: var(--card-background);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  padding: 16px;
  position: relative;
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 4px 15px var(--card-shadow);
}

.card-main {
  display: flex;
  align-items: center;
  gap: 16px;
}

.icon-circle {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
}

.label-box {
  flex: 1;
}

.label-box h3 {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
}

.label-box p {
  margin: 0;
  font-size: 13px;
  margin-top: 3px;
}

.partial-badge {
  font-size: 11px;
  background: rgba(var(--ion-color-warning-rgb), 0.2);
  color: var(--ion-color-warning);
  padding: 2px 6px;
  border-radius: 4px;
  margin-left: 8px;
}

.batch-progress {
  font-size: 11px !important;
  color: var(--ion-color-primary) !important;
  font-weight: 600;
  margin-top: 4px !important;
}

.sync-active {
  border-color: var(--ion-color-primary);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(var(--ion-color-primary-rgb), 0.15);
}

.sync-partial {
  border-color: var(--ion-color-warning);
}

.sync-disabled {
  opacity: 0.5;
  filter: grayscale(0.4);
  transform: scale(0.98);
}

.sync-complete {
  border-color: transparent;
  background: var(--customer-item-hover);
}

.sync-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 5px;
  background: rgba(var(--ion-text-color-rgb), 0.05);
}

.sync-bar {
  height: 100%;
  transition: width 0.3s ease-out;
}

.custom-check {
  --border-radius: 8px;
  --size: 24px;
}

.mini-badge {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.action-dock {
  margin-top: 40px;
  padding-bottom: 20px;
  text-align: center;
}

.total-status {
  font-size: 14px;
  color: var(--medium-color);
  margin-bottom: 15px;
  font-weight: 500;
}

.total-status b {
  color: var(--ion-color-primary);
}

.glow-btn {
  --background: var(--ion-color-primary);
  --color: white;
  --border-radius: 18px;
  height: 58px;
  font-weight: 700;
  font-size: 17px;
  --box-shadow: 0 10px 25px rgba(var(--ion-color-primary-rgb), 0.35);
  margin-bottom: 8px;
}

.glow-btn[disabled] {
  opacity: 0.5;
  --box-shadow: none;
}

.pop-icon {
  font-size: 28px;
  animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

@keyframes popIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  70% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes scaleIn {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>