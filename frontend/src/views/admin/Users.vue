<template>
  <div class="admin-users">
    <h2 class="page-title">用户管理</h2>
    <el-card>
      <el-table :data="users" style="width: 100%" v-loading="loading">
        <el-table-column prop="username" label="用户名" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleType(row.role)" size="small">
              {{ getRoleText(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="注册时间" width="180" />
        <el-table-column label="操作" width="150">
          <template>
            <el-button type="primary" link size="small">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

const loading = ref(false)
const users = ref([
  { id: '1', username: 'admin', email: 'admin@example.com', role: 'ADMIN', createdAt: '2024-01-01' },
  { id: '2', username: 'instructor1', email: 'instructor1@example.com', role: 'INSTRUCTOR', createdAt: '2024-01-02' },
  { id: '3', username: 'student1', email: 'student1@example.com', role: 'STUDENT', createdAt: '2024-01-03' },
])

function getRoleType(role: string) {
  const map: Record<string, string> = {
    ADMIN: 'danger',
    INSTRUCTOR: 'warning',
    STUDENT: 'success',
  }
  return map[role] || ''
}

function getRoleText(role: string) {
  const map: Record<string, string> = {
    ADMIN: '管理员',
    INSTRUCTOR: '讲师',
    STUDENT: '学员',
  }
  return map[role] || role
}
</script>

<style lang="scss" scoped>
.admin-users {
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px 0;
  }
}
</style>
