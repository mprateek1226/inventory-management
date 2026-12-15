<template>
  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ collapsed, 'mobile-open': mobileOpen }"
    :aria-label="appName"
  >
    <div class="sidebar-header">
      <div class="logo">
        <span class="logo-icon" aria-hidden="true">{{ appName.charAt(0) }}</span>
        <div class="logo-text sidebar-label">
          <span class="logo-title">{{ appName }}</span>
          <span v-if="subtitle" class="logo-subtitle">{{ subtitle }}</span>
        </div>
      </div>
      <button
        class="collapse-btn"
        type="button"
        :aria-label="collapseLabel"
        :aria-expanded="!collapsed"
        @click="$emit('toggle-collapse')"
      >
        <component :is="navIcons.ChevronLeft" />
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Primary">
      <router-link
        v-for="item in routes"
        :key="item.path"
        :to="item.path"
        class="nav-link"
        :class="{ active: route.path === item.path }"
        :title="collapsed ? item.label : undefined"
        @click="$emit('close-mobile')"
      >
        <span class="nav-icon">
          <component :is="navIcons[item.icon]" />
        </span>
        <span class="nav-label sidebar-label">{{ item.label }}</span>
      </router-link>
    </nav>

    <div class="sidebar-footer">
      <button
        class="profile-btn"
        type="button"
        aria-haspopup="menu"
        :aria-expanded="showMenu"
        :title="collapsed ? currentUser.name : undefined"
        @click="showMenu = !showMenu"
        @blur="handleBlur"
      >
        <span class="profile-avatar">{{ getInitials(currentUser.name) }}</span>
        <span class="profile-info sidebar-label">
          <span class="profile-name">{{ currentUser.name }}</span>
          <span class="profile-role">{{ currentUser.jobTitle }}</span>
        </span>
      </button>

      <div v-if="showMenu" class="profile-dropdown" role="menu">
        <div class="dropdown-header">
          <div class="user-name">{{ currentUser.name }}</div>
          <div class="user-email">{{ currentUser.email }}</div>
        </div>
        <button class="dropdown-item" role="menuitem" @mousedown.prevent="emitAndClose('show-profile-details')">
          {{ t('profile.profileDetails') }}
        </button>
        <button class="dropdown-item" role="menuitem" @mousedown.prevent="emitAndClose('show-tasks')">
          {{ t('profile.myTasks') }}
          <span v-if="pendingTaskCount > 0" class="task-badge">{{ pendingTaskCount }}</span>
        </button>
        <button class="dropdown-item logout" role="menuitem" @mousedown.prevent="handleLogout">
          {{ t('profile.logout') }}
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useI18n } from '../composables/useI18n'
import { navIcons } from '../utils/navIcons'

const props = defineProps({
  appName: { type: String, default: 'Factory Inventory' },
  subtitle: { type: String, default: '' },
  routes: { type: Array, required: true },
  currentUser: { type: Object, required: true },
  collapsed: { type: Boolean, default: false },
  mobileOpen: { type: Boolean, default: false }
})

const emit = defineEmits([
  'toggle-collapse',
  'close-mobile',
  'show-profile-details',
  'show-tasks'
])

const route = useRoute()
const { logout, getInitials } = useAuth()
const { t } = useI18n()

const showMenu = ref(false)

const collapseLabel = computed(() => t('nav.collapse'))

const pendingTaskCount = computed(
  () => (props.currentUser.tasks || []).filter(task => task.status === 'pending').length
)

const handleBlur = () => {
  setTimeout(() => {
    showMenu.value = false
  }, 200)
}

const emitAndClose = (event) => {
  showMenu.value = false
  emit('close-mobile')
  emit(event)
}

const handleLogout = () => {
  showMenu.value = false
  logout()
}

const onKeydown = (e) => {
  if (e.key === 'Escape') {
    showMenu.value = false
    if (props.mobileOpen) emit('close-mobile')
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.sidebar {
  position: fixed;
  left: 0;
  top: 0;
  height: 100vh;
  width: 250px;
  background: #ffffff;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  z-index: 999;
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar.collapsed {
  width: 80px;
}

.sidebar-header {
  height: 70px;
  padding: 0 1rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-shrink: 0;
}

.sidebar.collapsed .sidebar-header {
  flex-direction: column;
  justify-content: center;
  height: auto;
  min-height: 70px;
  padding: 0.75rem 0;
  gap: 0.5rem;
}

.logo {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}

.logo-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 1.125rem;
  flex-shrink: 0;
}

.logo-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.logo-title {
  font-size: 0.938rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.025em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.logo-subtitle {
  font-size: 0.688rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.collapse-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  color: #0f172a;
}

.collapse-btn :deep(svg) {
  width: 16px;
  height: 16px;
  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.sidebar.collapsed .collapse-btn :deep(svg) {
  transform: rotate(180deg);
}

.sidebar-nav {
  flex: 1;
  padding: 1rem 0.75rem;
  overflow-y: auto;
  overflow-x: hidden;
}

.nav-link {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: 44px;
  padding: 0 0.75rem;
  margin-bottom: 0.25rem;
  border-radius: 8px;
  color: #475569;
  font-size: 0.938rem;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.2s ease, color 0.2s ease;
}

.nav-link::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 0;
  background: #2563eb;
  border-radius: 0 2px 2px 0;
  transition: height 0.2s ease;
}

.nav-link:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.nav-link:hover::before {
  height: 12px;
}

.nav-link.active {
  background: #eff6ff;
  color: #1d4ed8;
  font-weight: 600;
}

.nav-link.active::before {
  height: 24px;
}

.nav-link:focus-visible,
.collapse-btn:focus-visible,
.profile-btn:focus-visible,
.dropdown-item:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}

.nav-icon {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sidebar-label {
  transition: opacity 0.2s ease;
}

.sidebar.collapsed .sidebar-label {
  display: none;
}

.sidebar.collapsed .nav-link {
  justify-content: center;
  padding: 0;
}

.sidebar-footer {
  position: relative;
  padding: 0.75rem;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}

.profile-btn {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.5rem 0.75rem;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
  transition: background 0.2s ease;
}

.profile-btn:hover {
  background: #f1f5f9;
}

.sidebar.collapsed .profile-btn {
  justify-content: center;
  padding: 0.5rem 0;
}

.profile-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.75rem;
  letter-spacing: 0.025em;
  flex-shrink: 0;
}

.profile-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  text-align: left;
}

.profile-name {
  font-weight: 600;
  color: #0f172a;
  font-size: 0.875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-role {
  font-size: 0.75rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-dropdown {
  position: absolute;
  bottom: calc(100% - 0.25rem);
  left: 0.75rem;
  min-width: 240px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  overflow: hidden;
}

.dropdown-header {
  padding: 0.875rem 1rem;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.user-name {
  font-weight: 600;
  color: #0f172a;
  font-size: 0.875rem;
}

.user-email {
  font-size: 0.75rem;
  color: #64748b;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: none;
  border: none;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
  transition: background 0.15s ease;
}

.dropdown-item:hover {
  background: #f8fafc;
}

.dropdown-item.logout {
  color: #dc2626;
}

.dropdown-item.logout:hover {
  background: #fef2f2;
}

.task-badge {
  margin-left: auto;
  background: #2563eb;
  color: white;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.125rem 0.5rem;
  border-radius: 12px;
  min-width: 20px;
  text-align: center;
}

/* Tablet: always icon-only */
@media (max-width: 1024px) and (min-width: 769px) {
  .sidebar {
    width: 80px;
  }

  .sidebar .sidebar-label {
    display: none;
  }

  .sidebar .sidebar-header {
    flex-direction: column;
    justify-content: center;
    height: auto;
    min-height: 70px;
    padding: 0.75rem 0;
    gap: 0.5rem;
  }

  .sidebar .collapse-btn {
    display: none;
  }

  .sidebar .nav-link {
    justify-content: center;
    padding: 0;
  }

  .sidebar .profile-btn {
    justify-content: center;
    padding: 0.5rem 0;
  }
}

/* Mobile: off-canvas drawer */
@media (max-width: 768px) {
  .sidebar,
  .sidebar.collapsed {
    width: 250px;
    transform: translateX(-100%);
    z-index: 2000;
    box-shadow: none;
  }

  .sidebar.mobile-open {
    transform: translateX(0);
    box-shadow: 0 0 40px rgba(15, 23, 42, 0.25);
  }

  .sidebar.collapsed .sidebar-label {
    display: flex;
  }

  .sidebar.collapsed .nav-label {
    display: inline;
  }

  .sidebar.collapsed .sidebar-header {
    flex-direction: row;
    justify-content: space-between;
    height: 70px;
    padding: 0 1rem;
  }

  .sidebar.collapsed .nav-link {
    justify-content: flex-start;
    padding: 0 0.75rem;
  }

  .sidebar.collapsed .profile-btn {
    justify-content: flex-start;
    padding: 0.5rem 0.75rem;
  }

  .collapse-btn {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sidebar,
  .nav-link,
  .collapse-btn :deep(svg) {
    transition: none;
  }
}
</style>
