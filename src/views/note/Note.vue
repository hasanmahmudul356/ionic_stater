<template>
  <ion-page>
    <ion-header class="custom-header">
      <ion-toolbar class="header-toolbar">
        <ion-grid class="header-content">
          <ion-row class="ion-align-items-center ion-justify-content-between">
            <!-- Left: Back Button and Title -->
            <ion-col size="auto">
              <ion-row class="ion-align-items-center">
                <ion-col size="auto">
                  <ion-button fill="clear" class="back-button" @click="goBack">
                    <ion-icon :icon="arrowBack" slot="icon-only"></ion-icon>
                  </ion-button>
                </ion-col>
                <ion-col size="auto">
                  <ion-text class="page-title">ব্যবসার নোট</ion-text>
                </ion-col>
              </ion-row>
            </ion-col>

            <!-- Right: Actions -->
            <ion-col size="auto">
              <ion-row class="header-right-section ion-align-items-center">
                <ion-col size="auto">
                  <ion-button fill="clear" class="icon-button" @click="toggleViewMode">
                    <ion-icon
                        :icon="viewMode === 'grid' ? listOutline : gridOutline"
                        class="header-icon"
                    ></ion-icon>
                  </ion-button>
                </ion-col>
                <ion-col size="auto">
                  <ion-button fill="clear" class="icon-button" @click="openAddModal">
                    <ion-icon :icon="addOutline" class="header-icon"></ion-icon>
                  </ion-button>
                </ion-col>
              </ion-row>
            </ion-col>
          </ion-row>
        </ion-grid>
      </ion-toolbar>
    </ion-header>
    <ion-content :fullscreen="true" class="ion-content">
      <!-- Search and Filter Section -->
      <ion-card class="filter-section" :lines="'none'">
        <ion-card-content>
          <ion-grid>
            <ion-row class="ion-align-items-center">
              <ion-col size="9">
                <ion-item class="search-container" lines="none">
                  <ion-icon :icon="searchOutline" slot="start" class="search-icon"></ion-icon>
                  <ion-input
                      class="search-input"
                      placeholder="নোট খুঁজুন..."
                      v-model="searchQuery"
                  ></ion-input>
                </ion-item>
              </ion-col>
              <ion-col size="3">
                <ion-button fill="clear" class="filter-button" @click="openFilterModal">
                  <ion-icon :icon="filterOutline" class="filter-icon"></ion-icon>
                  <ion-badge color="danger" class="filter-label" v-if="filterCount > 0">{{ filterCount }}</ion-badge>
                </ion-button>
              </ion-col>
            </ion-row>
          </ion-grid>
        </ion-card-content>
      </ion-card>

      <!-- Active Filters Display -->
      <ion-grid v-if="activeFilters.length > 0" class="active-filters">
        <ion-row>
          <ion-col size="auto" v-for="filter in activeFilters" :key="filter.key">
            <ion-chip @click="removeFilter(filter.key)">
              <ion-label>{{ filter.label }}</ion-label>
              <ion-icon :icon="closeCircle" class="chip-close"></ion-icon>
            </ion-chip>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Notes Statistics -->
      <ion-grid class="stats-section">
        <ion-row>
          <ion-col size="4" v-for="stat in stats" :key="stat.id">
            <ion-card class="stat-card" button>
              <ion-card-content class="stat-card-content">
                <ion-text class="stat-value">{{ stat.value }}</ion-text>
                <ion-text class="stat-label">{{ stat.label }}</ion-text>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- Notes Grid View -->
      <ion-grid v-if="viewMode === 'grid'" class="notes-grid">
        <ion-row>
          <ion-col size="12" size-md="6" size-lg="4" v-for="note in filteredNotes" :key="note.id">
            <ion-card
                class="note-card"
                :class="{ 'pinned': note.pinned }"
                button
                @click="openNoteDetail(note)"
            >
              <ion-card-header class="note-card-header">
                <ion-card-title class="note-title">{{ note.title }}</ion-card-title>
                <ion-buttons slot="end" class="note-actions">
                  <ion-button
                      fill="clear"
                      class="note-action-btn"
                      @click.stop="togglePin(note)"
                  >
                    <ion-icon
                        :icon="note.pinned ? pin : pinOutline"
                        class="pin-icon"
                    ></ion-icon>
                  </ion-button>
                  <ion-button
                      fill="clear"
                      class="note-action-btn"
                      @click.stop="openNoteMenu(note, $event)"
                  >
                    <ion-icon :icon="ellipsisVertical" class="menu-icon"></ion-icon>
                  </ion-button>
                </ion-buttons>
              </ion-card-header>
              <ion-card-content class="note-card-content">
                <ion-text class="note-content">{{ truncateText(note.content, 100) }}</ion-text>
                <ion-grid class="note-footer">
                  <ion-row class="ion-justify-content-between ion-align-items-center">
                    <ion-col size="auto">
                      <ion-text class="note-date">{{ formatDate(note.date) }}</ion-text>
                    </ion-col>
                    <ion-col size="auto">
                      <ion-buttons class="note-tags">
                        <ion-chip
                            v-for="tag in note.tags.slice(0, 2)"
                            :key="tag"
                            class="note-tag"
                            :style="{ '--background': getTagColor(tag) }"
                        >
                          <ion-label>{{ tag }}</ion-label>
                        </ion-chip>
                        <ion-chip
                            v-if="note.tags.length > 2"
                            class="more-tags"
                        >
                          <ion-label>+{{ note.tags.length - 2 }}</ion-label>
                        </ion-chip>
                      </ion-buttons>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-card-content>
            </ion-card>
          </ion-col>
        </ion-row>
      </ion-grid>

      <!-- List View -->
      <ion-list v-else class="notes-list">
        <ion-item
            v-for="note in filteredNotes"
            :key="note.id"
            class="note-list-item"
            lines="none"
            button
            @click="openNoteDetail(note)"
        >
          <ion-avatar slot="start" class="note-avatar">
            <div class="avatar-content" :style="{ backgroundColor: getCategoryColor(note.category) }">
              <ion-icon :icon="getCategoryIcon(note.category)" class="note-icon"></ion-icon>
            </div>
          </ion-avatar>

          <ion-label class="note-list-content">
            <ion-grid>
              <ion-row class="ion-justify-content-between ion-align-items-center">
                <ion-col size="auto">
                  <ion-text class="note-list-title">{{ note.title }}</ion-text>
                </ion-col>
                <ion-col size="auto">
                  <ion-buttons class="list-actions">
                    <ion-button
                        fill="clear"
                        size="small"
                        @click.stop="togglePin(note)"
                    >
                      <ion-icon
                          :icon="note.pinned ? pin : pinOutline"
                          class="list-pin-icon"
                      ></ion-icon>
                    </ion-button>
                    <ion-button
                        fill="clear"
                        size="small"
                        @click.stop="openNoteMenu(note, $event)"
                    >
                      <ion-icon :icon="ellipsisVertical" class="list-menu-icon"></ion-icon>
                    </ion-button>
                  </ion-buttons>
                </ion-col>
              </ion-row>
              <ion-row>
                <ion-col>
                  <ion-text class="note-list-preview">{{ truncateText(note.content, 80) }}</ion-text>
                </ion-col>
              </ion-row>
              <ion-row class="ion-justify-content-between ion-align-items-center note-list-footer">
                <ion-col size="auto">
                  <ion-text class="note-list-date">{{ formatDate(note.date) }}</ion-text>
                </ion-col>
                <ion-col size="auto">
                  <ion-buttons class="note-list-tags">
                    <ion-chip
                        v-for="tag in note.tags.slice(0, 1)"
                        :key="tag"
                        class="note-list-tag"
                    >
                      <ion-label>{{ tag }}</ion-label>
                    </ion-chip>
                  </ion-buttons>
                </ion-col>
              </ion-row>
            </ion-grid>
          </ion-label>
        </ion-item>
      </ion-list>

      <!-- Empty State -->
      <ion-card v-if="filteredNotes.length === 0" class="empty-state">
        <ion-card-content>
          <ion-icon :icon="documentTextOutline" class="empty-icon"></ion-icon>
          <ion-text class="empty-title">কোন নোট পাওয়া যায়নি</ion-text>
          <ion-text class="empty-subtitle">{{ searchQuery ? 'অনুসন্ধানের সাথে মিলে যায় এমন কোন নোট নেই' : 'এখনও কোন নোট তৈরি করা হয়নি' }}</ion-text>
          <ion-button class="create-first-note-btn" @click="openAddModal">
            প্রথম নোট তৈরি করুন
          </ion-button>
        </ion-card-content>
      </ion-card>

      <!-- Floating Action Button -->
      <ion-fab vertical="bottom" horizontal="end" slot="fixed">
        <ion-fab-button class="fab-button" @click="openAddModal">
          <ion-icon :icon="addOutline" class="fab-icon"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Note Modal -->
      <ion-modal :is-open="showNoteModal" @didDismiss="closeNoteModal" class="note-modal">
        <ion-content class="modal-content">
          <ion-header class="modal-header">
            <ion-toolbar>
              <ion-title class="modal-title">{{ editingNote ? 'নোট এডিট করুন' : 'নতুন নোট যোগ করুন' }}</ion-title>
              <ion-buttons slot="end">
                <ion-button fill="clear" class="modal-close-btn" @click="closeNoteModal">
                  <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="modal-body">
            <ion-list>
              <!-- Title -->
              <ion-item class="form-group">
                <ion-label position="stacked" class="form-label">শিরোনাম *</ion-label>
                <ion-input
                    class="form-input"
                    v-model="noteForm.title"
                    placeholder="নোটের শিরোনাম লিখুন"
                    required
                ></ion-input>
              </ion-item>

              <!-- Content -->
              <ion-item class="form-group">
                <ion-label position="stacked" class="form-label">বিস্তারিত *</ion-label>
                <ion-textarea
                    class="form-textarea"
                    v-model="noteForm.content"
                    rows="5"
                    placeholder="নোটের বিস্তারিত লিখুন"
                    required
                ></ion-textarea>
              </ion-item>

              <!-- Category -->
              <ion-item class="form-group">
                <ion-label position="stacked" class="form-label">ক্যাটাগরি</ion-label>
                <ion-grid class="category-selector">
                  <ion-row>
                    <ion-col
                        size="auto"
                        v-for="category in categories"
                        :key="category.id"
                    >
                      <ion-card
                          class="category-option"
                          :class="{ 'active': noteForm.category === category.id }"
                          button
                          @click="noteForm.category = category.id"
                      >
                        <ion-card-content>
                          <div class="category-option-icon" :style="{ backgroundColor: category.color }">
                            <ion-icon :icon="category.icon"></ion-icon>
                          </div>
                          <ion-text class="category-option-label">{{ category.label }}</ion-text>
                        </ion-card-content>
                      </ion-card>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-item>

              <!-- Tags -->
              <ion-item class="form-group" lines="none">
                <ion-label position="stacked" class="form-label">ট্যাগ</ion-label>
                <div class="tags-input-container">
                  <ion-grid class="selected-tags">
                    <ion-row>
                      <ion-col size="auto" v-for="tag in noteForm.tags" :key="tag">
                        <ion-chip class="selected-tag" @click="removeTag(tag)">
                          <ion-label>{{ tag }}</ion-label>
                          <ion-icon :icon="closeCircle" class="chip-close"></ion-icon>
                        </ion-chip>
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                  <ion-item class="tag-input-wrapper" lines="none">
                    <ion-input
                        class="tag-input"
                        v-model="newTag"
                        placeholder="ট্যাগ যোগ করুন"
                        @keydown.enter="addTag"
                    ></ion-input>
                    <ion-button fill="clear" class="add-tag-btn" slot="end" @click="addTag">
                      <ion-icon :icon="addOutline"></ion-icon>
                    </ion-button>
                  </ion-item>
                  <ion-grid class="suggested-tags">
                    <ion-row>
                      <ion-col size="auto" v-for="tag in suggestedTags" :key="tag">
                        <ion-chip class="suggested-tag" @click="addTagFromSuggestion(tag)">
                          <ion-label>{{ tag }}</ion-label>
                        </ion-chip>
                      </ion-col>
                    </ion-row>
                  </ion-grid>
                </div>
              </ion-item>

              <!-- Priority -->
              <ion-item class="form-group">
                <ion-label position="stacked" class="form-label">গুরুত্ব</ion-label>
                <ion-grid class="priority-selector">
                  <ion-row>
                    <ion-col
                        size="3"
                        v-for="priority in priorities"
                        :key="priority.id"
                    >
                      <ion-card
                          class="priority-option"
                          :class="{ 'active': noteForm.priority === priority.id }"
                          button
                          @click="noteForm.priority = priority.id"
                      >
                        <ion-card-content>
                          <div class="priority-icon" :style="{ color: priority.color }">
                            <ion-icon :icon="priority.icon"></ion-icon>
                          </div>
                          <ion-text class="priority-label">{{ priority.label }}</ion-text>
                        </ion-card-content>
                      </ion-card>
                    </ion-col>
                  </ion-row>
                </ion-grid>
              </ion-item>

              <!-- Additional Options -->
              <ion-item-group class="form-group">
                <ion-list class="additional-options">
                  <ion-item class="option-item">
                    <ion-label>পিন করুন</ion-label>
                    <ion-toggle
                        slot="end"
                        v-model="noteForm.pinned"
                    ></ion-toggle>
                  </ion-item>
                  <ion-item class="option-item">
                    <ion-label>গুরুত্বপূর্ণ চিহ্নিত করুন</ion-label>
                    <ion-toggle
                        slot="end"
                        v-model="noteForm.important"
                    ></ion-toggle>
                  </ion-item>
                </ion-list>
              </ion-item-group>
            </ion-list>
          </ion-content>

          <ion-footer class="modal-footer">
            <ion-toolbar>
              <ion-buttons slot="start">
                <ion-button fill="clear" class="cancel-btn" @click="closeNoteModal">
                  বাতিল
                </ion-button>
              </ion-buttons>
              <ion-buttons slot="end">
                <ion-button class="save-btn" @click="saveNote">
                  {{ editingNote ? 'আপডেট করুন' : 'সংরক্ষণ করুন' }}
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-footer>
        </ion-content>
      </ion-modal>

      <!-- Filter Modal -->
      <ion-modal :is-open="showFilterModal" @didDismiss="showFilterModal = false" class="filter-modal">
        <ion-content class="modal-content">
          <ion-header class="modal-header">
            <ion-toolbar>
              <ion-title class="modal-title">ফিল্টার নোট</ion-title>
              <ion-buttons slot="end">
                <ion-button fill="clear" class="modal-close-btn" @click="showFilterModal = false">
                  <ion-icon :icon="closeOutline" slot="icon-only"></ion-icon>
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="modal-body">
            <!-- Category Filter -->
            <ion-item-group class="filter-group">
              <ion-item-divider>
                <ion-label class="filter-group-title">ক্যাটাগরি</ion-label>
              </ion-item-divider>
              <ion-grid class="category-grid">
                <ion-row>
                  <ion-col
                      size="3"
                      v-for="category in categories"
                      :key="category.id"
                  >
                    <ion-card
                        class="category-item"
                        :class="{ 'active': selectedCategories.includes(category.id) }"
                        button
                        @click="toggleCategory(category.id)"
                    >
                      <ion-card-content>
                        <div class="category-icon" :style="{ backgroundColor: category.color }">
                          <ion-icon :icon="category.icon"></ion-icon>
                        </div>
                        <ion-text class="category-label">{{ category.label }}</ion-text>
                      </ion-card-content>
                    </ion-card>
                  </ion-col>
                </ion-row>
              </ion-grid>
            </ion-item-group>

            <!-- Tag Filter -->
            <ion-item-group class="filter-group">
              <ion-item-divider>
                <ion-label class="filter-group-title">ট্যাগ</ion-label>
              </ion-item-divider>
              <ion-grid class="tags-container">
                <ion-row>
                  <ion-col size="auto" v-for="tag in allTags" :key="tag">
                    <ion-chip
                        class="tag-chip"
                        :class="{ 'active': selectedTags.includes(tag) }"
                        @click="toggleTag(tag)"
                    >
                      <ion-label>{{ tag }}</ion-label>
                    </ion-chip>
                  </ion-col>
                </ion-row>
              </ion-grid>
            </ion-item-group>

            <!-- Date Filter -->
            <ion-item-group class="filter-group">
              <ion-item-divider>
                <ion-label class="filter-group-title">তারিখ</ion-label>
              </ion-item-divider>
              <ion-grid class="date-filters">
                <ion-row>
                  <ion-col
                      size="6"
                      v-for="dateFilter in dateFilters"
                      :key="dateFilter.id"
                  >
                    <ion-card
                        class="date-filter-item"
                        :class="{ 'active': selectedDateFilter === dateFilter.id }"
                        button
                        @click="selectDateFilter(dateFilter.id)"
                    >
                      <ion-card-content>
                        <div class="date-filter-icon">
                          <ion-icon :icon="dateFilter.icon"></ion-icon>
                        </div>
                        <ion-text class="date-filter-label">{{ dateFilter.label }}</ion-text>
                      </ion-card-content>
                    </ion-card>
                  </ion-col>
                </ion-row>
              </ion-grid>
            </ion-item-group>

            <!-- Pinned Filter -->
            <ion-item-group class="filter-group">
              <ion-item-divider>
                <ion-label class="filter-group-title">স্ট্যাটাস</ion-label>
              </ion-item-divider>
              <ion-list class="status-filters">
                <ion-item class="status-item">
                  <ion-label>শুধু পিন করা নোট</ion-label>
                  <ion-toggle
                      slot="end"
                      :checked="filterPinned"
                      @ionChange="filterPinned = $event.detail.checked"
                  ></ion-toggle>
                </ion-item>
              </ion-list>
            </ion-item-group>
          </ion-content>

          <ion-footer class="modal-footer">
            <ion-toolbar>
              <ion-buttons slot="start">
                <ion-button fill="clear" class="reset-btn" @click="resetFilters">
                  রিসেট করুন
                </ion-button>
              </ion-buttons>
              <ion-buttons slot="end">
                <ion-button class="apply-btn" @click="applyFilters">
                  প্রয়োগ করুন
                </ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-footer>
        </ion-content>
      </ion-modal>

      <!-- Note Action Sheet -->
      <ion-action-sheet
          :is-open="showNoteActionSheet"
          :buttons="noteActionButtons"
          header="নোট অপশন"
          @didDismiss="showNoteActionSheet = false"
      ></ion-action-sheet>
    </ion-content>
  </ion-page>

</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonHeader, IonToolbar, IonContent, IonGrid, IonRow, IonCol,
  IonIcon, IonButton, IonButtons, IonFab, IonFabButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonItem, IonAvatar, IonLabel, IonModal, IonChip, IonToggle,
  IonActionSheet, IonList, IonTextarea, IonInput, IonText,
  IonTitle, IonBadge, IonFooter, IonItemGroup, IonItemDivider,IonPage
} from '@ionic/vue';
import {
  arrowBack, addOutline, searchOutline, filterOutline,
  documentTextOutline, pin, pinOutline, listOutline,
  gridOutline, timeOutline, flagOutline, folderOutline,
  cashOutline, receiptOutline, businessOutline, alertCircleOutline,
  closeOutline, closeCircle, ellipsisVertical, calendarOutline,
  starOutline, star, checkmarkCircleOutline, todayOutline,
  trashOutline, createOutline, shareOutline, copyOutline, archiveOutline
} from 'ionicons/icons';
const router = useRouter();

// State
const viewMode = ref<'grid' | 'list'>('grid');
const searchQuery = ref('');
const filterCount = ref(0);
const showFilterModal = ref(false);
const showNoteModal = ref(false);
const showNoteActionSheet = ref(false);
const editingNote = ref<any>(null);
const activeFilters = ref<any[]>([]);
const newTag = ref('');

// Filter States
const selectedCategories = ref<string[]>([]);
const selectedTags = ref<string[]>([]);
const selectedDateFilter = ref<string>('');
const filterPinned = ref(false);

// Note Form
const noteForm = ref({
  id: null as number | null,
  title: '',
  content: '',
  category: 'marketing',
  tags: [] as string[],
  priority: 'medium',
  pinned: false,
  important: false,
  date: new Date()
});

// Statistics
const stats = ref([
  { id: 1, label: 'মোট নোট', value: '১২৫' },
  { id: 2, label: 'পিন করা', value: '৮' },
  { id: 3, label: 'গুরুত্বপূর্ণ', value: '২৩' }
]);

// Categories
const categories = ref([
  { id: 'marketing', label: 'মার্কেটিং', color: '#4CAF50', icon: cashOutline },
  { id: 'inventory', label: 'স্টক', color: '#F44336', icon: folderOutline },
  { id: 'finance', label: 'আর্থিক', color: '#2196F3', icon: receiptOutline },
  { id: 'management', label: 'ম্যানেজমেন্ট', color: '#FF9800', icon: businessOutline },
  { id: 'purchase', label: 'ক্রয়', color: '#9C27B0', icon: alertCircleOutline },
  { id: 'sales', label: 'বিক্রয়', color: '#E91E63', icon: flagOutline },
  { id: 'other', label: 'অন্যান্য', color: '#607D8B', icon: documentTextOutline }
]);

// Date Filters
const dateFilters = ref([
  { id: 'today', label: 'আজ', icon: todayOutline },
  { id: 'week', label: 'এই সপ্তাহ', icon: calendarOutline },
  { id: 'month', label: 'এই মাস', icon: calendarOutline },
  { id: 'all', label: 'সব', icon: calendarOutline }
]);

// Priorities
const priorities = ref([
  { id: 'low', label: 'কম', color: '#4CAF50', icon: flagOutline },
  { id: 'medium', label: 'মধ্যম', color: '#FF9800', icon: flagOutline },
  { id: 'high', label: 'উচ্চ', color: '#F44336', icon: flagOutline },
  { id: 'critical', label: 'সমালোচনামূলক', color: '#D32F2F', icon: flagOutline }
]);

// Sample Notes Data
const notes = ref([
  {
    id: 1,
    title: 'নতুন গ্রাহকদের অফার',
    content: 'আগামী মাসে নতুন গ্রাহকদের জন্য ১০% ডিসকাউন্ট অফার চালু করতে হবে। পুরাতন গ্রাহকদের জন্য লয়্যালটি কার্ড সিস্টেম চালু করা যেতে পারে।',
    date: new Date('2024-01-15'),
    pinned: true,
    category: 'marketing',
    tags: ['অফার', 'গ্রাহক', 'মার্কেটিং'],
    priority: 'high',
    important: true
  },
  {
    id: 2,
    title: 'স্টক আপডেট',
    content: 'পণ্য A-এর স্টক কমে গেছে, আগামী সপ্তাহের মধ্যে রিঅর্ডার করতে হবে। পণ্য B ভালো চলছে, অতিরিক্ত স্টক রাখা যেতে পারে।',
    date: new Date('2024-01-14'),
    pinned: false,
    category: 'inventory',
    tags: ['স্টক', 'পণ্য', 'ইনভেন্টরি'],
    priority: 'medium',
    important: false
  },
  {
    id: 3,
    title: 'ক্যাশ ফ্লো ম্যানেজমেন্ট',
    content: 'মাসের শেষের দিকে ক্যাশ ফ্লো টাইট হয়ে আসছে। গ্রাহকদের কাছ থেকে বকেয়া আদায়ের উপর ফোকাস করতে হবে।',
    date: new Date('2024-01-13'),
    pinned: true,
    category: 'finance',
    tags: ['ক্যাশ', 'ফ্লো', 'বকেয়া'],
    priority: 'high',
    important: true
  },
  {
    id: 4,
    title: 'কর্মচারী মিটিং',
    content: 'আগামী শুক্রবার সকাল ১১টায় মাসিক কর্মচারী মিটিং। আলোচ্য বিষয়: পরিষেবা মান উন্নয়ন, গ্রাহক সেবা ট্রেনিং।',
    date: new Date('2024-01-12'),
    pinned: false,
    category: 'management',
    tags: ['মিটিং', 'কর্মচারী', 'ট্রেনিং'],
    priority: 'medium',
    important: false
  },
  {
    id: 5,
    title: 'সাপ্লায়ার নেগোশিয়েশন',
    content: 'সাপ্লায়ার X এর সাথে দাম নেগোশিয়েশন করতে হবে। বর্তমান দামে ১৫% ছাড়ের সম্ভাবনা আছে যদি আমরা বার্ষিক চুক্তি করি।',
    date: new Date('2024-01-11'),
    pinned: false,
    category: 'purchase',
    tags: ['সাপ্লায়ার', 'দাম', 'চুক্তি'],
    priority: 'low',
    important: false
  },
  {
    id: 6,
    title: 'ডিজিটাল মার্কেটিং প্ল্যান',
    content: 'সামাজিক মিডিয়ায় উপস্থিতি বৃদ্ধি করতে হবে। সাপ্তাহিক ২টি পোস্ট এবং মাসিক ১টি লাইভ সেশনের প্ল্যান তৈরি করতে হবে।',
    date: new Date('2024-01-10'),
    pinned: true,
    category: 'marketing',
    tags: ['ডিজিটাল', 'মার্কেটিং', 'সোশ্যাল মিডিয়া'],
    priority: 'medium',
    important: false
  }
]);

// Computed Properties
const allTags = computed(() => {
  const tags = new Set<string>();
  notes.value.forEach(note => {
    note.tags.forEach(tag => tags.add(tag));
  });
  return Array.from(tags);
});

const suggestedTags = computed(() => {
  return allTags.value.filter(tag => !noteForm.value.tags.includes(tag));
});

const filteredNotes = computed(() => {
  let result = [...notes.value];

  // Search filter
  if (searchQuery.value) {
    result = result.filter(note =>
        note.title.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
        note.tags.some(tag => tag.toLowerCase().includes(searchQuery.value.toLowerCase()))
    );
  }

  // Category filter
  if (selectedCategories.value.length > 0) {
    result = result.filter(note => selectedCategories.value.includes(note.category));
  }

  // Tag filter
  if (selectedTags.value.length > 0) {
    result = result.filter(note =>
        selectedTags.value.some(tag => note.tags.includes(tag))
    );
  }

  // Date filter
  if (selectedDateFilter.value) {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    result = result.filter(note => {
      const noteDate = new Date(note.date);

      switch (selectedDateFilter.value) {
        case 'today':
          return noteDate >= startOfToday;
        case 'week':
          const startOfWeek = new Date(now);
          startOfWeek.setDate(now.getDate() - now.getDay());
          return noteDate >= startOfWeek;
        case 'month':
          const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          return noteDate >= startOfMonth;
        default:
          return true;
      }
    });
  }

  // Pinned filter
  if (filterPinned.value) {
    result = result.filter(note => note.pinned);
  }

  // Show pinned notes first
  return result.sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    return b.date.getTime() - a.date.getTime();
  });
});

// Note Action Sheet Buttons
const noteActionButtons = ref([
  {
    text: 'এডিট করুন',
    icon: createOutline,
    handler: () => {
      if (selectedNote.value) {
        editNote(selectedNote.value);
      }
    }
  },
  {
    text: 'পিন/আনপিন',
    icon: pinOutline,
    handler: () => {
      if (selectedNote.value) {
        togglePin(selectedNote.value);
      }
    }
  },
  {
    text: 'শেয়ার করুন',
    icon: shareOutline,
    handler: () => {
      if (selectedNote.value) {
        shareNote(selectedNote.value);
      }
    }
  },
  {
    text: 'কপি করুন',
    icon: copyOutline,
    handler: () => {
      if (selectedNote.value) {
        copyNote(selectedNote.value);
      }
    }
  },
  {
    text: 'আর্কাইভ করুন',
    icon: archiveOutline,
    handler: () => {
      if (selectedNote.value) {
        archiveNote(selectedNote.value);
      }
    }
  },
  {
    text: 'ডিলিট করুন',
    icon: trashOutline,
    role: 'destructive',
    handler: () => {
      if (selectedNote.value) {
        deleteNote(selectedNote.value);
      }
    }
  },
  {
    text: 'বাতিল',
    role: 'cancel'
  }
]);

const selectedNote = ref<any>(null);

// Methods
const goBack = () => {
  router.back();
};

const toggleViewMode = () => {
  viewMode.value = viewMode.value === 'grid' ? 'list' : 'grid';
};

const openFilterModal = () => {
  console.log('Opening filter modal');
  showFilterModal.value = true;
};

const openAddModal = () => {
  console.log('Opening add modal');
  resetNoteForm();
  showNoteModal.value = true;
};

const closeNoteModal = () => {
  console.log('Closing note modal');
  showNoteModal.value = false;
  editingNote.value = null;
  resetNoteForm();
};

const openNoteDetail = (note: any) => {
  console.log('Open note detail:', note.id);
  // Navigate to note detail page
};

const togglePin = (note: any) => {
  note.pinned = !note.pinned;
  // Update in backend
};

const openNoteMenu = (note: any, event: Event) => {
  event.stopPropagation();
  selectedNote.value = note;
  showNoteActionSheet.value = true;
};

const truncateText = (text: string, length: number) => {
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

const formatDate = (date: Date) => {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'আজ';
  if (diffDays === 1) return 'গতকাল';
  if (diffDays < 7) return `${diffDays} দিন আগে`;

  return date.toLocaleDateString('bn-BD', {
    day: 'numeric',
    month: 'short'
  });
};

const getTagColor = (tag: string) => {
  const colors = [
    'var(--tag-color-1)',
    'var(--tag-color-2)',
    'var(--tag-color-3)',
    'var(--tag-color-4)',
    'var(--tag-color-5)'
  ];
  const index = tag.charCodeAt(0) % colors.length;
  return colors[index];
};

const getCategoryColor = (category: string) => {
  const categoryObj = categories.value.find(c => c.id === category);
  return categoryObj ? categoryObj.color : '#607D8B';
};

const getCategoryIcon = (category: string) => {
  const categoryObj = categories.value.find(c => c.id === category);
  return categoryObj ? categoryObj.icon : documentTextOutline;
};

// Filter Methods
const toggleCategory = (categoryId: string) => {
  const index = selectedCategories.value.indexOf(categoryId);
  if (index === -1) {
    selectedCategories.value.push(categoryId);
  } else {
    selectedCategories.value.splice(index, 1);
  }
};

const toggleTag = (tag: string) => {
  const index = selectedTags.value.indexOf(tag);
  if (index === -1) {
    selectedTags.value.push(tag);
  } else {
    selectedTags.value.splice(index, 1);
  }
};

const selectDateFilter = (filterId: string) => {
  selectedDateFilter.value = selectedDateFilter.value === filterId ? '' : filterId;
};

const applyFilters = () => {
  // Update active filters display
  activeFilters.value = [];

  if (selectedCategories.value.length > 0) {
    selectedCategories.value.forEach(catId => {
      const category = categories.value.find(c => c.id === catId);
      if (category) {
        activeFilters.value.push({
          key: `cat_${catId}`,
          label: category.label
        });
      }
    });
  }

  if (selectedTags.value.length > 0) {
    selectedTags.value.forEach(tag => {
      activeFilters.value.push({
        key: `tag_${tag}`,
        label: tag
      });
    });
  }

  if (selectedDateFilter.value) {
    const dateFilter = dateFilters.value.find(f => f.id === selectedDateFilter.value);
    if (dateFilter) {
      activeFilters.value.push({
        key: `date_${selectedDateFilter.value}`,
        label: dateFilter.label
      });
    }
  }

  if (filterPinned.value) {
    activeFilters.value.push({
      key: 'pinned',
      label: 'পিন করা'
    });
  }

  filterCount.value = activeFilters.value.length;
  showFilterModal.value = false;
};

const removeFilter = (filterKey: string) => {
  if (filterKey.startsWith('cat_')) {
    const catId = filterKey.replace('cat_', '');
    selectedCategories.value = selectedCategories.value.filter(id => id !== catId);
  } else if (filterKey.startsWith('tag_')) {
    const tag = filterKey.replace('tag_', '');
    selectedTags.value = selectedTags.value.filter(t => t !== tag);
  } else if (filterKey.startsWith('date_')) {
    selectedDateFilter.value = '';
  } else if (filterKey === 'pinned') {
    filterPinned.value = false;
  }

  activeFilters.value = activeFilters.value.filter(f => f.key !== filterKey);
  filterCount.value = activeFilters.value.length;
};

const resetFilters = () => {
  selectedCategories.value = [];
  selectedTags.value = [];
  selectedDateFilter.value = '';
  filterPinned.value = false;
  activeFilters.value = [];
  filterCount.value = 0;
  showFilterModal.value = false;
};

// Note Form Methods
const resetNoteForm = () => {
  noteForm.value = {
    id: null,
    title: '',
    content: '',
    category: 'marketing',
    tags: [],
    priority: 'medium',
    pinned: false,
    important: false,
    date: new Date()
  };
  newTag.value = '';
  console.log('Note form reset');
};

const editNote = (note: any) => {
  editingNote.value = note;
  noteForm.value = {
    id: note.id,
    title: note.title,
    content: note.content,
    category: note.category,
    tags: [...note.tags],
    priority: note.priority,
    pinned: note.pinned,
    important: note.important || false,
    date: note.date
  };
  showNoteModal.value = true;
  showNoteActionSheet.value = false;
  console.log('Editing note:', note.id);
};

const saveNote = () => {
  if (!noteForm.value.title.trim() || !noteForm.value.content.trim()) {
    alert('শিরোনাম এবং বিস্তারিত পূরণ করুন');
    return;
  }

  if (editingNote.value) {
    // Update existing note
    const index = notes.value.findIndex(n => n.id === editingNote.value.id);
    if (index !== -1) {
      notes.value[index] = {
        ...notes.value[index],
        ...noteForm.value,
        date: new Date() // Update date when editing
      };
      console.log('Note updated:', noteForm.value.id);
    }
  } else {
    // Add new note
    const newNote = {
      id: notes.value.length + 1,
      ...noteForm.value,
      date: new Date()
    };
    notes.value.unshift(newNote);
    console.log('Note added:', newNote.id);
  }

  closeNoteModal();
};

const addTag = () => {
  if (newTag.value.trim() && !noteForm.value.tags.includes(newTag.value.trim())) {
    noteForm.value.tags.push(newTag.value.trim());
    newTag.value = '';
    console.log('Tag added');
  }
};

const addTagFromSuggestion = (tag: string) => {
  if (!noteForm.value.tags.includes(tag)) {
    noteForm.value.tags.push(tag);
  }
};

const removeTag = (tag: string) => {
  noteForm.value.tags = noteForm.value.tags.filter(t => t !== tag);
};

// Note Action Methods
const shareNote = (note: any) => {
  console.log('Sharing note:', note.id);
  // Implement share functionality
  showNoteActionSheet.value = false;
};

const copyNote = (note: any) => {
  console.log('Copying note:', note.id);
  // Implement copy functionality
  showNoteActionSheet.value = false;
};

const archiveNote = (note: any) => {
  console.log('Archiving note:', note.id);
  // Implement archive functionality
  showNoteActionSheet.value = false;
};

const deleteNote = (note: any) => {
  const index = notes.value.findIndex(n => n.id === note.id);
  if (index !== -1) {
    notes.value.splice(index, 1);
    console.log('Note deleted:', note.id);
  }
  showNoteActionSheet.value = false;
};

onMounted(() => {
  console.log('Business Notes page mounted');
  // Load notes from backend
});
</script>

<style scoped>
/* Header Styles */
.header-toolbar {
  --background: var(--header-background);
  --color: white;
  --border-width: 0;
  --border-color: transparent;
  min-height: 88px;
  border-radius: 0 0 20px 20px;
}

.back-button {
  --color: white;
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
  width: 40px;
  height: 40px;
}

.page-title {
  font-size: 20px;
  font-weight: 700;
  color: white;
  margin-left: 8px;
}

/* Search and Filter */
.filter-section {
  --background: var(--card-background);
  border-radius: 16px;
  box-shadow: 0 2px 12px var(--shadow-color);
  margin: 10px;
  border: none;
}

.search-container {
  --background: transparent;
  --inner-padding-end: 0;
  --padding-start: 0;
}

.search-icon {
  font-size: 20px;
  color: var(--ion-text-color);
  opacity: 0.6;
  margin-right: 8px;
}

.search-input {
  --padding-start: 0;
  --padding-end: 0;
  --placeholder-color: var(--ion-text-color);
  --placeholder-opacity: 0.5;
}

.filter-button {
  --padding-start: 0;
  --padding-end: 0;
  --border-radius: 12px;
  --color: var(--ion-text-color);
  margin: 0;
  height: 44px;
  width: 100%;
  position: relative;
}

.filter-icon {
  font-size: 22px;
}

.filter-label {
  position: absolute;
  top: -5px;
  right: -5px;
  font-size: 10px;
  font-weight: 600;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Active Filters */
.active-filters {
  padding: 0 16px;
  margin-bottom: 16px;
}

.active-filters ion-chip {
  margin: 4px;
}

.chip-close {
  margin-left: 8px;
  cursor: pointer;
}

/* Statistics */
.stats-section {
  padding: 0 16px;
  margin: 16px 0;
}

.stat-card {
  --background: var(--card-background);
  border-radius: 12px;
  box-shadow: 0 1px 6px var(--shadow-color);
  height: 100%;
}

.stat-card-content {
  text-align: center;
  padding: 12px 8px !important;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: var(--ion-text-color);
  margin-bottom: 4px;
}

.stat-label {
  display: block;
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.8;
}

/* Notes Grid View */
.notes-grid {
  padding: 0 16px 16px;
}

.note-card {
  --background: var(--card-background);
  border-radius: 16px;
  box-shadow: 0 2px 8px var(--shadow-color);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  height: 100%;
  margin: 6px 0;
}

.note-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px var(--shadow-color);
}

.note-card.pinned {
  border-left: 4px solid var(--note-pinned-color);
}

.note-card-header {
  padding: 16px 16px 8px 16px;
}

.note-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.note-actions {
  margin: 0;
}

.note-action-btn {
  --padding-start: 4px;
  --padding-end: 4px;
  --color: var(--ion-text-color);
  opacity: 0.6;
  margin: 0;
}

.note-action-btn:hover {
  opacity: 1;
}

.pin-icon {
  font-size: 18px;
  color: var(--note-pinned-color);
}

.menu-icon {
  font-size: 18px;
  color: var(--icon-color);
}

.note-card-content {
  padding: 0 16px 16px 16px !important;
}

.note-content {
  display: block;
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.9;
  line-height: 1.5;
  margin-bottom: 16px;
}

.note-footer {
  padding: 0 !important;
}

.note-date {
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.6;
}

.note-tags {
  margin: 0;
}

.note-tag {
  --background: var(--tag-color-1);
  margin: 2px;
}

.more-tags {
  --background: var(--input-background);
  --color: var(--ion-text-color);
  opacity: 0.6;
  margin: 2px;
}

.more-tags ion-label {
  font-size: 11px;
}

/* Notes List View */
.notes-list {
  padding: 0 16px 16px;
  background: transparent;
}

.note-list-item {
  --background: var(--card-background);
  --inner-border-width: 0;
  --border-width: 0;
  --inner-padding-end: 0;
  --padding-start: 0;
  --padding-end: 0;
  --min-height: 80px;
  margin-bottom: 8px;
  border-radius: 12px;
  box-shadow: 0 1px 6px var(--shadow-color);
}

.avatar-content {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-icon {
  font-size: 20px;
  color: white;
}

.note-list-content {
  margin: 0;
}

.note-list-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0;
}

.list-actions {
  margin: 0;
}

.list-pin-icon {
  font-size: 18px;
  color: var(--note-pinned-color);
  opacity: 0.8;
}

.list-menu-icon {
  font-size: 18px;
  color: var(--icon-color);
  opacity: 0.8;
}

.note-list-preview {
  display: block;
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.8;
  line-height: 1.4;
  margin: 8px 0;
}

.note-list-footer {
  padding: 0 !important;
  margin-top: 8px;
}

.note-list-date {
  font-size: 12px;
  color: var(--ion-text-color);
  opacity: 0.6;
}

.note-list-tags {
  margin: 0;
}

.note-list-tag {
  --background: var(--tag-color-1);
  margin: 0;
}

.note-list-tag ion-label {
  font-size: 11px;
  color: white;
}

/* Empty State */
.empty-state {
  --background: var(--card-background);
  border-radius: 16px;
  margin: 16px;
  text-align: center;
}

.empty-state ion-card-content {
  padding: 48px 16px !important;
}

.empty-icon {
  font-size: 64px;
  color: var(--ion-text-color);
  opacity: 0.3;
  margin-bottom: 16px;
}

.empty-title {
  display: block;
  font-size: 18px;
  font-weight: 600;
  color: var(--ion-text-color);
  margin: 0 0 8px 0;
}

.empty-subtitle {
  display: block;
  font-size: 14px;
  color: var(--ion-text-color);
  opacity: 0.7;
  margin: 0 0 24px 0;
}

.create-first-note-btn {
  --background: var(--primary-color);
  --border-radius: 24px;
  --padding-start: 24px;
  --padding-end: 24px;
  font-weight: 600;
}

/* FAB Button */
.fab-button {
  --background: var(--fab-background);
  --background-activated: var(--fab-hover);
  --background-hover: var(--fab-hover);
  --box-shadow: 0 4px 16px var(--fab-shadow);
  margin-bottom: 20px;
  margin-right: 16px;
}

.fab-icon {
  font-size: 24px;
}

/* Modal Styles */
.filter-modal,
.note-modal {
  --width: 100%;
  --max-width: 500px;
  --height: auto;
  --max-height: 90vh;
  --border-radius: 20px;
  --box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
}

.modal-content {
  background: var(--modal-background);
  border-radius: 20px;
  overflow: hidden;
}

.modal-header {
  border-bottom: 1px solid var(--border-color);
}

.modal-header ion-toolbar {
  --background: transparent;
  --border-width: 0;
}

.modal-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--modal-title);
}

.modal-close-btn {
  --color: var(--icon-color);
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
}

.modal-body {
  padding: 20px;
  max-height: 60vh;
  overflow-y: auto;
}

.modal-footer {
  border-top: 1px solid var(--border-color);
}

.modal-footer ion-toolbar {
  --background: transparent;
  --border-width: 0;
  padding: 0 20px;
}

/* Filter Modal Specific */
.filter-group {
  margin-bottom: 24px;
}

.filter-group-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--modal-title);
  margin-bottom: 12px;
}

.category-grid {
  padding: 0;
}

.category-item {
  --background: var(--input-background);
  border: 2px solid transparent;
  border-radius: 12px;
  margin: 0;
  height: 100%;
}

.category-item.active {
  border-color: var(--action-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.category-item ion-card-content {
  padding: 12px !important;
  text-align: center;
}

.category-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 8px auto;
}

.category-icon ion-icon {
  font-size: 20px;
  color: white;
}

.category-label {
  font-size: 12px;
  color: var(--modal-text);
  text-align: center;
}

.tags-container {
  padding: 0;
}

.tag-chip {
  --background: var(--input-background);
  --color: var(--modal-text);
  cursor: pointer;
  margin: 4px;
}

.tag-chip.active {
  --background: var(--action-primary);
  --color: white;
}

.date-filters {
  padding: 0;
}

.date-filter-item {
  --background: var(--input-background);
  border: 2px solid transparent;
  border-radius: 12px;
  margin: 0;
  height: 100%;
}

.date-filter-item.active {
  border-color: var(--action-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.date-filter-item ion-card-content {
  padding: 12px !important;
  display: flex;
  align-items: center;
}

.date-filter-icon {
  margin-right: 12px;
}

.date-filter-icon ion-icon {
  font-size: 20px;
  color: var(--icon-color);
}

.date-filter-label {
  font-size: 14px;
  color: var(--modal-text);
}

.status-item {
  --background: var(--input-background);
  --border-radius: 12px;
  --padding-start: 12px;
  --padding-end: 12px;
}

/* Note Modal Specific */
.form-group {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: var(--modal-title);
  margin-bottom: 8px;
}

.form-input,
.form-textarea {
  --background: var(--input-background);
  --border-radius: 12px;
  --padding-start: 12px;
  --padding-end: 12px;
  --color: var(--modal-text);
  margin-top: 8px;
}

.form-textarea {
  --padding-top: 12px;
  --padding-bottom: 12px;
  min-height: 100px;
}

.category-selector {
  padding: 0;
  margin-top: 8px;
}

.category-option {
  --background: var(--input-background);
  border: 2px solid transparent;
  border-radius: 20px;
  margin: 0 8px 8px 0;
  display: inline-block;
}

.category-option.active {
  border-color: var(--action-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.category-option ion-card-content {
  padding: 8px 12px !important;
  display: flex;
  align-items: center;
}

.category-option-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8px;
}

.category-option-icon ion-icon {
  font-size: 14px;
  color: white;
}

.category-option-label {
  font-size: 12px;
  color: var(--modal-text);
}

.tags-input-container {
  background: var(--input-background);
  border-radius: 12px;
  padding: 12px;
  margin-top: 8px;
}

.selected-tags {
  margin-bottom: 12px;
}

.selected-tag {
  --background: var(--tag-color-1);
  --color: white;
  margin: 4px;
}

.chip-close {
  margin-left: 8px;
  cursor: pointer;
}

.tag-input-wrapper {
  --background: transparent;
  --inner-padding-end: 0;
  margin-bottom: 12px;
}

.tag-input {
  --padding-start: 0;
  --padding-end: 0;
}

.add-tag-btn {
  --color: var(--action-primary);
  --padding-start: 0;
  --padding-end: 0;
  margin: 0;
}

.suggested-tags {
  padding: 0;
}

.suggested-tag {
  --background: var(--input-background);
  --color: var(--modal-text);
  cursor: pointer;
  margin: 4px;
}

.priority-selector {
  padding: 0;
  margin-top: 8px;
}

.priority-option {
  --background: var(--input-background);
  border: 2px solid transparent;
  border-radius: 12px;
  margin: 0;
  height: 100%;
}

.priority-option.active {
  border-color: var(--action-primary);
  background: rgba(var(--ion-color-primary-rgb), 0.1);
}

.priority-option ion-card-content {
  padding: 12px !important;
  text-align: center;
}

.priority-icon {
  margin-bottom: 8px;
}

.priority-icon ion-icon {
  font-size: 20px;
}

.priority-label {
  font-size: 12px;
  color: var(--modal-text);
}

.additional-options {
  background: var(--input-background);
  border-radius: 12px;
  overflow: hidden;
}

.option-item {
  --background: transparent;
  --inner-padding-end: 12px;
}

/* Modal Buttons */
.reset-btn,
.cancel-btn {
  --color: var(--icon-color);
}

.apply-btn,
.save-btn {
  --background: var(--action-primary);
  --color: white;
}

/* Responsive */
@media (max-width: 360px) {
  .page-title {
    font-size: 18px;
  }

  .stat-value {
    font-size: 20px;
  }

  .category-grid ion-col {
    size: 6;
  }

  .date-filters ion-col {
    size: 12;
  }

  .priority-selector ion-col {
    size: 6;
  }
}
</style>