<template>
  <header class="header">
    <div class="header-content">
      <router-link to="/" class="logo">
        <el-icon :size="28"><VideoCamera /></el-icon>
        <span class="logo-text">在线学习平台</span>
      </router-link>

      <nav class="nav">
        <router-link to="/" class="nav-item" :class="{ active: $route.path === '/' }">首页</router-link>
        <router-link to="/courses" class="nav-item" :class="{ active: $route.path.startsWith('/courses') }">课程</router-link>
        <router-link to="/learning-paths" class="nav-item" :class="{ active: $route.path.startsWith('/learning-paths') }">学习路径</router-link>
      </nav>

      <div class="header-right">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索课程"
          style="width: 200px"
          @keyup.enter="handleSearch"
          clearable
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>

        <template v-if="userStore.isLoggedIn">
          <el-dropdown trigger="click" class="user-dropdown">
            <div class="user-info">
              <el-avatar :size="32" :src="userStore.user?.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span class="username">{{ userStore.user?.username }}</span>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <router-link to="/profile">
                  <el-dropdown-item>
                    <el-icon><User /></el-icon>
                    <span>个人中心</span>
                  </el-dropdown-item>
                </router-link>
                <el-dropdown-item divided v-if="userStore.isInstructor || userStore.isAdmin" @click="$router.push('/instructor')">
                  <el-icon><Notebook /></el-icon>
                  <span>讲师后台</span>
                </el-dropdown-item>
                <el-dropdown-item v-if="userStore.isAdmin" @click="$router.push('/admin')">
                  <el-icon><Setting /></el-icon>
                  <span>管理后台</span>
                </el-dropdown-item>
                <el-dropdown-item divided @click="handleLogout">
                  <el-icon><SwitchButton /></el-icon>
                  <span>退出登录</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </template>
        <template v-else>
          <el-button type="primary" @click="$router.push('/login')">登录</el-button>
          <el-button @click="$router.push('/register')">注册</el-button>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const searchKeyword = ref('')

function handleSearch() {
  if (searchKeyword.value.trim()) {
    router.push({
      path: '/courses',
      query: { keyword: searchKeyword.value },
    })
  } else {
    ElMessage.warning('请输入搜索关键词')
  }
}

function handleLogout() {
  userStore.logout()
  router.push('/')
  ElMessage.success('已退出登录')
}
</script>

<style lang="scss" scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border-bottom: 1px solid #eee;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  gap: 40px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
  text-decoration: none;

  .logo-text {
    background: linear-gradient(135deg, #409eff, #67c23a);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
}

.nav {
  display: flex;
  gap: 24px;

  .nav-item {
    color: #606266;
    font-size: 15px;
    text-decoration: none;
    transition: color 0.2s;
    padding: 8px 0;

    &:hover,
    &.active {
      color: #409eff;
    }

    &.active {
      font-weight: 500;
    }
  }
}

.header-right {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-dropdown {
  .user-info {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;

    .username {
      font-size: 14px;
      color: #606266;
    }
  }
}
</style>
