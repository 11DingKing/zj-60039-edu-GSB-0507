<template>
  <div class="instructor-layout">
    <el-container>
      <el-aside width="240px" class="sidebar">
        <div class="logo">
          <el-icon :size="28"><VideoCamera /></el-icon>
          <span class="logo-text">讲师后台</span>
        </div>
        <el-menu
          :default-active="activeMenu"
          background-color="#001529"
          text-color="#a4b0c3"
          active-text-color="#fff"
          router
        >
          <el-menu-item index="/instructor/courses">
            <el-icon><Notebook /></el-icon>
            <span>我的课程</span>
          </el-menu-item>
        </el-menu>
      </el-aside>

      <el-container>
        <el-header class="header">
          <div class="header-left">
            <el-breadcrumb separator="/">
              <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
              <el-breadcrumb-item>讲师后台</el-breadcrumb-item>
              <el-breadcrumb-item v-if="currentPage">{{ currentPage }}</el-breadcrumb-item>
            </el-breadcrumb>
          </div>
          <div class="header-right">
            <el-button type="primary" size="small" @click="goToCreateCourse">
              <el-icon><Plus /></el-icon>创建课程
            </el-button>
            <el-dropdown @command="handleCommand">
              <span class="user-info">
                <el-avatar :size="32" :src="userStore.user?.avatar">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <span class="username">{{ userStore.user?.username }}</span>
                <el-icon><ArrowDown /></el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                  <el-dropdown-item command="home">返回首页</el-dropdown-item>
                  <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </el-header>

        <el-main class="main-content">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const currentPage = computed(() => {
  if (route.path === '/instructor/courses') return '我的课程'
  if (route.path === '/instructor/courses/create') return '创建课程'
  if (route.path.includes('/edit')) return '编辑课程'
  if (route.path.includes('/chapters')) return '章节管理'
  return ''
})

function goToCreateCourse() {
  router.push('/instructor/courses/create')
}

function handleCommand(command: string) {
  switch (command) {
    case 'profile':
      router.push('/profile')
      break
    case 'home':
      router.push('/')
      break
    case 'logout':
      userStore.logout()
      router.push('/login')
      break
  }
}
</script>

<style lang="scss" scoped>
.instructor-layout {
  min-height: 100vh;
}

.sidebar {
  background: #001529;
  height: 100vh;
  position: fixed;
  left: 0;
  top: 0;
  overflow-y: auto;

  .logo {
    height: 64px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);

    .el-icon {
      color: #409eff;
    }

    .logo-text {
      font-size: 18px;
      font-weight: 600;
      color: #fff;
    }
  }

  :deep(.el-menu) {
    border-right: none;

    .el-menu-item {
      height: 50px;
      line-height: 50px;

      &:hover {
        background-color: rgba(64, 158, 255, 0.1);
      }

      &.is-active {
        background-color: #409eff;
      }
    }
  }
}

.el-container {
  margin-left: 240px;
}

.header {
  background: #fff;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);

  .header-left {
    :deep(.el-breadcrumb) {
      .el-breadcrumb__inner {
        &.is-link {
          cursor: pointer;
          color: #409eff;
        }
      }
    }
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 16px;

    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;

      .username {
        font-size: 14px;
        color: #303133;
      }

      .el-icon {
        font-size: 12px;
        color: #909399;
      }
    }
  }
}

.main-content {
  background: #f5f7fa;
  min-height: calc(100vh - 64px);
  padding: 24px;
}
</style>
