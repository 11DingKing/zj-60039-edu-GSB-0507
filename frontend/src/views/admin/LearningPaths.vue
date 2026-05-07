<template>
  <div class="admin-learning-paths">
    <div class="page-header">
      <h2 class="page-title">学习路径管理</h2>
      <el-button type="primary">
        <el-icon><Plus /></el-icon>添加路径
      </el-button>
    </div>
    <el-card>
      <el-table :data="paths" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="路径名称" min-width="200" />
        <el-table-column prop="description" label="描述" min-width="300" show-overflow-tooltip />
        <el-table-column prop="targetLevel" label="目标人群" width="120">
          <template #default="{ row }">
            <el-tag size="small">
              {{ getLevelText(row.targetLevel) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isActive" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isActive ? 'success' : 'info'" size="small">
              {{ row.isActive ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template>
            <el-button type="primary" link size="small">编辑</el-button>
            <el-button type="danger" link size="small">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const loading = ref(false)
const paths = ref([
  { id: '1', name: '前端开发工程师', description: '从零开始学习前端开发，掌握 HTML、CSS、JavaScript、Vue3 等技术栈', targetLevel: 'BEGINNER', isActive: true },
  { id: '2', name: '后端开发工程师', description: '系统学习 Node.js、NestJS、数据库设计等后端技能', targetLevel: 'INTERMEDIATE', isActive: true },
])

function getLevelText(level: string) {
  const map: Record<string, string> = {
    BEGINNER: '初学者',
    INTERMEDIATE: '进阶者',
    ADVANCED: '高级用户',
  }
  return map[level] || level
}
</script>

<style lang="scss" scoped>
.admin-learning-paths {
  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      font-size: 20px;
      font-weight: 600;
      color: #303133;
      margin: 0;
    }
  }
}
</style>
