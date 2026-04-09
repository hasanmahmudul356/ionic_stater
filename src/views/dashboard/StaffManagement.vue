<!-- StaffManagement.vue - Clean Design Using Your Theme Variables -->
<template>
  <div v-if="!store.isOnline">
    <no-internet/>
  </div>
 <div v-else>
   <ion-page>
     <custom-header title="Staff Management">
       <template #endContent>
         <ion-button @click="openPermissionManager">
           <ion-icon :icon="settingsOutline" slot="icon-only" />
         </ion-button>
       </template>
     </custom-header>

     <ion-content :fullscreen="true">
       <ion-refresher slot="fixed" @ionRefresh="handleRefresh">
         <ion-refresher-content />
       </ion-refresher>

       <!-- Stats Cards -->
       <div class="stats-grid">
         <div class="stat-card" style="--stat-color: var(--success-color)">
           <div class="stat-icon">
             <ion-icon :icon="peopleOutline" />
           </div>
           <div class="stat-info">
             <span class="stat-value">{{ staffList.length }}</span>
             <span class="stat-label">Total Staff</span>
           </div>
         </div>

         <div class="stat-card" style="--stat-color: var(--info-color)">
           <div class="stat-icon">
             <ion-icon :icon="checkmarkCircleOutline" />
           </div>
           <div class="stat-info">
             <span class="stat-value">{{ activeStaffCount }}</span>
             <span class="stat-label">Active</span>
           </div>
         </div>

         <div class="stat-card" style="--stat-color: var(--warning-color)">
           <div class="stat-icon">
             <ion-icon :icon="shieldCheckmarkOutline" />
           </div>
           <div class="stat-info">
             <span class="stat-value">{{ roles.length }}</span>
             <span class="stat-label">Roles</span>
           </div>
         </div>
       </div>

       <!-- Search Bar -->
       <div class="search-container">
         <ion-searchbar
             v-model="searchQuery"
             placeholder="Search by name, email, or role"
             animated
             class="custom-searchbar"
         />
       </div>

       <!-- Staff List -->
       <div v-if="filteredStaffList.length > 0" class="staff-list">
         <div
             v-for="staff in filteredStaffList"
             :key="staff.id"
             class="staff-item"
             :class="{ inactive: !staff.status }"
         >
           <div class="staff-avatar">
             <ion-avatar>
               <img :src="staff.avatar || 'https://ionicframework.com/docs/img/demos/avatar.svg'" />
             </ion-avatar>
             <span class="status-dot" :class="staff.status ? 'active' : 'inactive'"></span>
           </div>

           <div class="staff-info">
             <h3 class="staff-name">{{ staff.name }}</h3>
             <p class="staff-email">{{ staff.email }}</p>
             <div class="staff-meta">
              <span class="role-badge" :style="{ background: getRoleColor(staff.role) + '20', color: getRoleColor(staff.role) }">
                <ion-icon :icon="getRoleIcon(staff.role)" size="small" />
                {{ staff.role }}
              </span>
               <span v-if="staff.phone" class="staff-phone">
                <ion-icon :icon="callOutline" size="small" />
                {{ staff.phone }}
              </span>
             </div>
           </div>

           <div class="staff-actions">
             <ion-button fill="clear" size="small" @click="editStaff(staff)" class="action-btn edit-btn">
               <ion-icon :icon="createOutline" />
             </ion-button>
             <ion-button fill="clear" size="small" @click="confirmDelete(staff)" class="action-btn delete-btn">
               <ion-icon :icon="trashOutline" />
             </ion-button>
           </div>
         </div>
       </div>

       <!-- Empty State -->
       <div v-else class="empty-state">
         <ion-icon :icon="peopleOutline" class="empty-icon" />
         <h3>No Staff Members</h3>
         <p>Tap the + button to add team members</p>
       </div>

       <!-- FAB Button -->
       <ion-fab vertical="bottom" horizontal="end" slot="fixed">
         <ion-fab-button @click="openAddStaffModal">
           <ion-icon :icon="personAddOutline" />
         </ion-fab-button>
       </ion-fab>
     </ion-content>

     <!-- Add/Edit Staff Modal -->
     <ion-modal :is-open="isModalOpen" @didDismiss="closeModal">
       <ion-header>
         <ion-toolbar>
           <ion-buttons slot="start">
             <ion-button @click="closeModal">
               <ion-icon :icon="arrowBackOutline" />
             </ion-button>
           </ion-buttons>
           <ion-title>{{ editingStaff ? 'Edit Staff' : 'Add Staff' }}</ion-title>
         </ion-toolbar>
       </ion-header>

       <ion-content class="ion-padding">
         <div class="form-container">
           <my-input label="Full Name" v-model="staffForm.name" placeholder="Enter full name" validate="required" />

           <my-input label="Email" v-model="staffForm.email" type="email" placeholder="Enter email address"/>

           <my-input label="Phone Number" v-model="staffForm.phone" type="tel" placeholder="Enter phone number"/>

           <my-select label="Role" v-model="staffForm.role" placeholder="Select a role" :options="roles" value-key="name" label-key="name" key="name"/>

           <ion-item>
             <ion-toggle color="primary" v-model="staffForm.status">
               <ion-label>Active Status</ion-label>
             </ion-toggle>
           </ion-item>

           <!-- Permissions Preview -->
           <div class="permissions-preview" v-if="selectedRolePermissions.length">
             <div class="preview-title">
               <ion-icon :icon="keyOutline" />
               <span>Role Permissions</span>
             </div>
             <div class="permissions-tags">
              <span v-for="perm in selectedRolePermissions" :key="perm" class="permission-tag">
                {{ formatPermissionName(perm) }}
              </span>
             </div>
           </div>
         </div>

         <div class="modal-actions">
           <ion-button expand="block" @click="saveStaff" :disabled="!isFormValid" class="save-btn">
             {{ editingStaff ? 'Update Staff' : 'Add Staff' }}
           </ion-button>
         </div>
       </ion-content>
     </ion-modal>

     <!-- Role Management Modal -->
     <ion-modal :is-open="isPermissionModalOpen" @didDismiss="closePermissionModal">
       <ion-header>
         <ion-toolbar>
           <ion-buttons slot="start">
             <ion-button @click="closePermissionModal">
               <ion-icon :icon="arrowBackOutline" />
             </ion-button>
           </ion-buttons>
           <ion-title>Roles & Permissions</ion-title>
         </ion-toolbar>
       </ion-header>

       <ion-content class="ion-padding">
         <ion-segment v-model="activeSegment">
           <ion-segment-button value="roles">
             <ion-label>Roles</ion-label>
           </ion-segment-button>
           <ion-segment-button value="permissions">
             <ion-label>Permissions</ion-label>
           </ion-segment-button>
         </ion-segment>

         <!-- Roles Tab -->
         <div v-if="activeSegment === 'roles'" class="roles-container">
           <div v-for="role in roles" :key="role.name" class="role-card">
             <div class="role-header">
               <div class="role-icon" :style="{ background: getRoleColor(role.name) + '20' }">
                 <ion-icon :icon="getRoleIcon(role.name)" :style="{ color: getRoleColor(role.name) }" />
               </div>
               <div class="role-info">
                 <h4>{{ role.name }}</h4>
                 <p>{{ role.description }}</p>
                 <span class="perm-count">{{ role.permissions.length }} permissions</span>
               </div>
               <div class="role-actions">
                 <ion-button fill="clear" size="small" @click="editRole(role)">
                   <ion-icon :icon="createOutline" />
                 </ion-button>
                 <ion-button fill="clear" size="small" @click="deleteRole(role)" v-if="role.name !== 'Admin'">
                   <ion-icon :icon="trashOutline" />
                 </ion-button>
               </div>
             </div>
           </div>

           <ion-button expand="block" @click="addNewRole" class="add-role-btn">
             <ion-icon :icon="personAddOutline" slot="start" />
             Create New Role
           </ion-button>
         </div>

         <!-- Permissions Tab -->
         <div v-if="activeSegment === 'permissions'" class="permissions-container">
           <div v-for="role in roles" :key="role.name" class="perm-card">
             <div class="perm-header">
               <span class="perm-role-name">{{ role.name }}</span>
               <ion-button fill="clear" size="small" @click="editRolePermissions(role)">
                 Configure
               </ion-button>
             </div>
             <div class="perm-list">
              <span v-for="perm in role.permissions.slice(0, 3)" :key="perm" class="perm-badge">
                {{ formatPermissionName(perm) }}
              </span>
               <span v-if="role.permissions.length > 3" class="perm-badge more">
                +{{ role.permissions.length - 3 }}
              </span>
             </div>
           </div>
         </div>
       </ion-content>
     </ion-modal>

     <!-- Role Edit Modal -->
     <ion-modal :is-open="isRoleModalOpen" @didDismiss="closeRoleModal">
       <ion-header>
         <ion-toolbar>
           <ion-buttons slot="start">
             <ion-button @click="closeRoleModal">
               <ion-icon :icon="arrowBackOutline" />
             </ion-button>
           </ion-buttons>
           <ion-title>{{ editingRole ? 'Edit Role' : 'Create Role' }}</ion-title>
         </ion-toolbar>
       </ion-header>

       <ion-content class="ion-padding">
         <my-input label="Role Name" v-model="roleForm.name" placeholder="Enter role name" validate="required"/>

         <my-textarea label="Description" v-model="roleForm.description" placeholder="Describe the role's responsibilities"
                      :auto-grow="true"/>

         <div class="permissions-section">
           <h4>Permissions</h4>
           <div class="permissions-grid">
             <div v-for="permission in allPermissions" :key="permission" class="permission-checkbox">
               <ion-checkbox v-model="roleForm.permissions" :value="permission" justify="start">
                 {{ formatPermissionName(permission) }}
               </ion-checkbox>
             </div>
           </div>
         </div>

         <ion-button expand="block" @click="saveRole" class="save-role-btn">
           {{ editingRole ? 'Update Role' : 'Create Role' }}
         </ion-button>
       </ion-content>
     </ion-modal>
   </ion-page>
 </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton,
  IonIcon,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonAvatar,
  IonModal,
  IonToggle,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonCheckbox,
  IonItem,
  IonFab,
  IonFabButton,
  toastController,
  alertController
} from '@ionic/vue'

import {
  personAddOutline,
  peopleOutline,
  shieldCheckmarkOutline,
  createOutline,
  trashOutline,
  checkmarkCircleOutline,
  addOutline,
  settingsOutline,
  callOutline,
  keyOutline,
  personOutline,
  briefcaseOutline,
  starOutline,
  arrowBackOutline
} from 'ionicons/icons'
import {MyInput, MyTextarea, MySelect, CustomHeader, NoInternet} from "@/components/index.js";
import {appStore} from "@/lib/index.js";

const store = appStore();
// Data
const staffList = ref([])
const roles = ref([
  {
    name: 'Admin',
    description: 'Full system access',
    permissions: ['manage_staff', 'manage_roles', 'manage_inventory', 'manage_orders', 'view_reports', 'manage_settings']
  },
  {
    name: 'Manager',
    description: 'Manage team and operations',
    permissions: ['manage_staff', 'view_reports', 'manage_orders', 'manage_inventory']
  },
  {
    name: 'Staff',
    description: 'Basic operations',
    permissions: ['manage_orders', 'view_inventory']
  }
])

const allPermissions = [
  'manage_staff', 'manage_roles', 'manage_inventory', 'manage_orders', 'view_reports', 'view_inventory', 'manage_settings'
]

// UI State
const isModalOpen = ref(false)
const isPermissionModalOpen = ref(false)
const isRoleModalOpen = ref(false)
const editingStaff = ref(null)
const editingRole = ref(null)
const searchQuery = ref('')
const activeSegment = ref('roles')

// Form Data
const staffForm = ref({
  name: '',
  email: '',
  phone: '',
  role: 'Staff',
  status: true
})

const roleForm = ref({
  name: '',
  description: '',
  permissions: []
})

// Computed
const filteredStaffList = computed(() => {
  if (!searchQuery.value) return staffList.value
  const query = searchQuery.value.toLowerCase()
  return staffList.value.filter(staff =>
      staff.name.toLowerCase().includes(query) ||
      staff.email.toLowerCase().includes(query) ||
      staff.role.toLowerCase().includes(query)
  )
})

const activeStaffCount = computed(() => {
  return staffList.value.filter(s => s.status).length
})

const selectedRolePermissions = computed(() => {
  const role = roles.value.find(r => r.name === staffForm.value.role)
  return role ? role.permissions : []
})

const isFormValid = computed(() => {
  return staffForm.value.name && staffForm.value.email && staffForm.value.role
})

// Helper Functions
const getRoleColor = (role) => {
  const colors = {
    Admin: '#F44336',
    Manager: '#FF9800',
    Staff: '#4CAF50'
  }
  return colors[role] || '#6c757d'
}

const getRoleIcon = (role) => {
  const icons = {
    Admin: starOutline,
    Manager: briefcaseOutline,
    Staff: personOutline
  }
  return icons[role] || personOutline
}

const formatPermissionName = (permission) => {
  return permission.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ')
}

const openAddStaffModal = () => {
  editingStaff.value = null
  staffForm.value = {
    name: '',
    email: '',
    phone: '',
    role: 'Staff',
    status: true
  }
  isModalOpen.value = true
}

const editStaff = (staff) => {
  editingStaff.value = staff
  staffForm.value = { ...staff }
  isModalOpen.value = true
}

const saveStaff = async () => {
  if (!isFormValid.value) return

  const newStaff = {
    id: editingStaff.value ? editingStaff.value.id : Date.now(),
    ...staffForm.value,
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(staffForm.value.name)}&background=4CAF50&color=fff`
  }

  if (editingStaff.value) {
    const index = staffList.value.findIndex(s => s.id === editingStaff.value.id)
    staffList.value[index] = newStaff
    const toast = await toastController.create({
      message: 'Staff updated successfully',
      duration: 2000,
      color: 'success',
      position: 'top'
    })
    await toast.present()
  } else {
    staffList.value.push(newStaff)
    const toast = await toastController.create({
      message: 'Staff added successfully',
      duration: 2000,
      color: 'success',
      position: 'top'
    })
    await toast.present()
  }

  closeModal()
}

const confirmDelete = async (staff) => {
  const alert = await alertController.create({
    header: 'Delete Staff',
    message: `Remove ${staff.name} from the team?`,
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      {
        text: 'Delete',
        role: 'destructive',
        handler: async () => {
          const index = staffList.value.findIndex(s => s.id === staff.id)
          staffList.value.splice(index, 1)
          const toast = await toastController.create({
            message: 'Staff removed',
            duration: 2000,
            color: 'danger',
            position: 'top'
          })
          await toast.present()
        }
      }
    ]
  })
  await alert.present()
}

const handleRefresh = async (event) => {
  setTimeout(() => {
    event.target.complete()
  }, 1000)
}

const closeModal = () => {
  isModalOpen.value = false
  editingStaff.value = null
}

const openPermissionManager = () => {
  isPermissionModalOpen.value = true
}

const closePermissionModal = () => {
  isPermissionModalOpen.value = false
}

const addNewRole = () => {
  editingRole.value = null
  roleForm.value = {
    name: '',
    description: '',
    permissions: []
  }
  isRoleModalOpen.value = true
}

const editRole = (role) => {
  editingRole.value = role
  roleForm.value = {
    name: role.name,
    description: role.description,
    permissions: [...role.permissions]
  }
  isRoleModalOpen.value = true
}

const editRolePermissions = (role) => {
  editingRole.value = role
  roleForm.value = {
    name: role.name,
    description: role.description,
    permissions: [...role.permissions]
  }
  isRoleModalOpen.value = true
}

const saveRole = async () => {
  if (!roleForm.value.name) return

  const newRole = {
    name: roleForm.value.name,
    description: roleForm.value.description,
    permissions: roleForm.value.permissions
  }

  if (editingRole.value) {
    const index = roles.value.findIndex(r => r.name === editingRole.value.name)
    roles.value[index] = newRole

    if (editingRole.value.name !== newRole.name) {
      staffList.value.forEach(staff => {
        if (staff.role === editingRole.value.name) {
          staff.role = newRole.name
        }
      })
    }

    const toast = await toastController.create({
      message: 'Role updated',
      duration: 2000,
      color: 'success',
      position: 'top'
    })
    await toast.present()
  } else {
    if (!roles.value.find(r => r.name === newRole.name)) {
      roles.value.push(newRole)
      const toast = await toastController.create({
        message: 'Role created',
        duration: 2000,
        color: 'success',
        position: 'top'
      })
      await toast.present()
    }
  }

  closeRoleModal()
}

const deleteRole = async (role) => {
  if (role.name === 'Admin') return

  const alert = await alertController.create({
    header: 'Delete Role',
    message: `Delete "${role.name}"? Staff will be reassigned to "Staff".`,
    buttons: [
      { text: 'Cancel', role: 'cancel' },
      {
        text: 'Delete',
        role: 'destructive',
        handler: async () => {
          const index = roles.value.findIndex(r => r.name === role.name)
          roles.value.splice(index, 1)

          staffList.value.forEach(staff => {
            if (staff.role === role.name) {
              staff.role = 'Staff'
            }
          })

          const toast = await toastController.create({
            message: 'Role deleted',
            duration: 2000,
            color: 'danger',
            position: 'top'
          })
          await toast.present()
        }
      }
    ]
  })
  await alert.present()
}

const closeRoleModal = () => {
  isRoleModalOpen.value = false
  editingRole.value = null
}

// Load sample data
onMounted(() => {
  staffList.value = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@business.com',
      phone: '+1 234 567 890',
      role: 'Admin',
      status: true
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@business.com',
      phone: '+1 234 567 891',
      role: 'Manager',
      status: true
    },
    {
      id: 3,
      name: 'Mike Johnson',
      email: 'mike@business.com',
      phone: '+1 234 567 892',
      role: 'Staff',
      status: false
    }
  ]
})
</script>

<style scoped>
/* Stats Grid */
.stats-grid {
  display: flex;
  gap: 12px;
  padding: 16px;
  background: transparent;
}

.stat-card {
  flex: 1;
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--card-border);
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  background: var(--stat-color, var(--primary-color));
  opacity: 0.85;
  display: flex;
  align-items: center;
  justify-content: center;
}

.stat-icon ion-icon {
  font-size: 24px;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: var(--stat-value-color);
}

.stat-label {
  display: block;
  font-size: 12px;
  color: var(--stat-label-color);
}

/* Search */
.search-container {
  padding: 0 16px 16px;
}

.custom-searchbar {
  --border-radius: var(--radius-full);
  --background: var(--search-background);
  --box-shadow: none;
  --placeholder-color: var(--search-placeholder);
  --color: var(--search-text);
}

/* Staff List */
.staff-list {
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 80px;
}

.staff-item {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid var(--card-border);
  transition: var(--transition-fast);
}

.staff-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.staff-item.inactive {
  opacity: 0.7;
}

.staff-avatar {
  position: relative;
}

.staff-avatar ion-avatar {
  width: 56px;
  height: 56px;
}

.status-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid var(--card-background);
}

.status-dot.active {
  background: var(--success-color);
}

.status-dot.inactive {
  background: var(--danger-color);
}

.staff-info {
  flex: 1;
}

.staff-name {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.staff-email {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--stat-label-color);
}

.staff-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.role-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 11px;
  font-weight: 500;
}

.staff-phone {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--stat-label-color);
}

.staff-actions {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.action-btn {
  --border-radius: var(--radius-full);
  margin: 0;
}

.edit-btn {
  --color: var(--info-color);
}

.delete-btn {
  --color: var(--danger-color);
}

/* Empty State */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 24px;
  margin-top: 40px;
}

.empty-icon {
  font-size: 80px;
  color: var(--empty-icon-color);
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px;
  font-size: 20px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.empty-state p {
  margin: 0 0 24px;
  color: var(--empty-text-color);
}

/* FAB Button */
ion-fab {
  margin-bottom: 16px;
  margin-right: 16px;
}

ion-fab-button {
  --background: var(--success-color);
  --background-activated: var(--success-color);
  --box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

ion-fab-button:hover {
  transform: scale(1.05);
}

/* Modal Header with Back Button */
ion-modal ion-header ion-toolbar {
  --background: var(--card-background);
}

ion-modal ion-buttons[slot="start"] ion-button {
  --color: var(--ion-text-color);
  font-weight: 500;
}

ion-modal ion-buttons[slot="start"] ion-icon {
  font-size: 20px;
  margin-right: 4px;
}

/* Modal Styles */
.form-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

ion-item {
  --background: var(--card-background);
  --border-color: var(--card-border);
  margin-bottom: 8px;
  border-radius: var(--radius-md);
}

.permissions-preview {
  background: var(--input-background);
  border-radius: var(--radius-md);
  padding: 12px;
  margin-top: 16px;
}

.preview-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 500;
  color: var(--ion-text-color);
}

.permissions-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.permission-tag {
  background: var(--success-color);
  color: white;
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 11px;
}

.modal-actions {
  margin-top: 24px;
  padding: 16px 0;
}

.save-btn {
  --border-radius: var(--radius-full);
  --background: var(--success-color);
}

/* Role Cards */
.roles-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0;
}

.role-card {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 16px;
  border: 1px solid var(--card-border);
}

.role-header {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.role-icon {
  width: 48px;
  height: 48px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
}

.role-icon ion-icon {
  font-size: 24px;
}

.role-info {
  flex: 1;
}

.role-info h4 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.role-info p {
  margin: 0 0 6px;
  font-size: 12px;
  color: var(--stat-label-color);
}

.perm-count {
  font-size: 11px;
  color: var(--success-color);
}

.role-actions {
  display: flex;
  gap: 4px;
}

.add-role-btn {
  --border-radius: var(--radius-full);
  margin: 16px 0;
}

/* Permissions Container */
.permissions-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0;
}

.perm-card {
  background: var(--card-background);
  border-radius: var(--radius-lg);
  padding: 16px;
  border: 1px solid var(--card-border);
}

.perm-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.perm-role-name {
  font-weight: 600;
  color: var(--ion-text-color);
}

.perm-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.perm-badge {
  background: var(--input-background);
  padding: 4px 10px;
  border-radius: var(--radius-full);
  font-size: 11px;
  color: var(--ion-text-color);
}

.perm-badge.more {
  background: var(--primary-color);
  color: white;
}

/* Permissions Section */
.permissions-section {
  margin: 24px 0;
}

.permissions-section h4 {
  margin: 0 0 16px;
  font-size: 16px;
  font-weight: 600;
  color: var(--ion-text-color);
}

.permissions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

.permission-checkbox {
  background: var(--input-background);
  padding: 8px 12px;
  border-radius: var(--radius-md);
}

.save-role-btn {
  --border-radius: var(--radius-full);
  --background: var(--success-color);
  margin-top: 16px;
}

/* Responsive */
@media (max-width: 480px) {
  .stats-grid {
    flex-direction: column;
  }

  .staff-item {
    flex-wrap: wrap;
  }

  .staff-actions {
    flex-direction: row;
    margin-left: auto;
  }

  .permissions-grid {
    grid-template-columns: 1fr;
  }
}
</style>