<template>
  <div class="learning-paths">
    <div class="hero-section">
      <div class="container">
        <div class="hero-content">
          <h1 class="hero-title">学习路径</h1>
          <p class="hero-desc">为你规划系统化的学习路线，循序渐进提升技能</p>
        </div>
      </div>
    </div>

    <div class="content-section">
      <div class="container">
        <div class="paths-grid" v-loading="loading">
          <div
            v-for="path in learningPaths"
            :key="path.id"
            class="path-card"
            @click="goToPathDetail(path.id)"
          >
            <div class="path-header">
              <div class="path-icon" :style="{ background: path.color }">
                <el-icon :size="28"><Guide /></el-icon>
              </div>
              <div class="path-info">
                <h3 class="path-title">{{ path.name }}</h3>
                <p class="path-meta">
                  {{ path.courses?.length || 0 }} 门课程 · 适合
                  {{ path.targetLevel === 'BEGINNER' ? '初学者' : path.targetLevel === 'INTERMEDIATE' ? '进阶者' : '高级用户' }}
                </p>
              </div>
            </div>
            <p class="path-desc">{{ path.description }}</p>
            <div class="path-footer">
              <div class="course-preview">
                <span v-if="path.courses && path.courses.length > 0" class="preview-text">
                  包含课程: {{ path.courses[0].title }}{{ path.courses.length > 1 ? ' 等' : '' }}
                </span>
              </div>
              <el-button type="primary" size="small" text>
                查看详情
                <el-icon><ArrowRight /></el-icon>
              </el-button>
            </div>
          </div>

          <el-empty v-if="learningPaths.length === 0 && !loading" description="暂无学习路径" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { get } from '@/utils/request'
import type { LearningPath } from '@/types'

const router = useRouter()

const loading = ref(false)
const learningPaths = ref<LearningPath[]>([])

async function fetchPaths() {
  loading.value = true
  try {
    const data = await get<LearningPath[]>('/learning-paths')
    learningPaths.value = data
  } catch (error) {
    console.error('Failed to fetch learning paths:', error)
    mockData()
  } finally {
    loading.value = false
  }
}

function mockData() {
  learningPaths.value = [
    {
      id: 'path1',
      name: '前端开发工程师',
      description: '从零基础到成为前端开发工程师，系统学习 HTML、CSS、JavaScript、Vue/React 等主流技术栈',
      targetLevel: 'BEGINNER',
      sort: 1,
      isActive: true,
      color: 'linear-gradient(135deg, #409eff, #66b1ff)',
      courses: [
        { id: 'c1', title: 'HTML+CSS 基础入门' } as any,
        { id: 'c2', title: 'JavaScript 从入门到精通' } as any,
        { id: 'c3', title: 'Vue3 + TypeScript 实战开发' } as any,
      ],
    } as any,
    {
      id: 'path2',
      name: '后端开发工程师',
      description: '系统学习 Node.js/NestJS 后端开发，掌握数据库设计、API 开发、微服务架构等技能',
      targetLevel: 'INTERMEDIATE',
      sort: 2,
      isActive: true,
      color: 'linear-gradient(135deg, #67c23a, #85ce61)',
      courses: [
        { id: 'c4', title: 'Node.js 基础入门' } as any,
        { id: 'c5', title: 'NestJS 框架实战' } as any,
      ],
    } as any,
    {
      id: 'path3',
      name: '数据分析师',
      description: '学习 Python、数据分析、机器学习，成为数据驱动决策的专家',
      targetLevel: 'BEGINNER',
      sort: 3,
      isActive: true,
      color: 'linear-gradient(135deg, #e6a23c, #ebb563)',
      courses: [
        { id: 'c6', title: 'Python 编程基础' } as any,
        { id: 'c7', title: 'Python 数据分析入门' } as any,
      ],
    } as any,
  ]
}

function goToPathDetail(pathId: string) {
  router.push(`/learning-paths/${pathId}`)
}

onMounted(() => {
  fetchPaths()
})
</script>

<style lang="scss" scoped>
.learning-paths {
  .hero-section {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 60px 0;

    .hero-content {
      text-align: center;
      color: #fff;

      .hero-title {
        font-size: 36px;
        font-weight: 700;
        margin: 0 0 16px 0;
      }

      .hero-desc {
        font-size: 16px;
        opacity: 0.9;
        margin: 0;
      }
    }
  }

  .content-section {
    padding: 40px 0;
  }

  .paths-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;
  }

  .path-card {
    background: #fff;
    border-radius: 16px;
    padding: 24px;
    cursor: pointer;
    transition: all 0.3s;
    border: 1px solid #eee;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
    }

    .path-header {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      margin-bottom: 16px;

      .path-icon {
        width: 64px;
        height: 64px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        flex-shrink: 0;
      }

      .path-info {
        flex: 1;

        .path-title {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
          margin: 0 0 8px 0;
        }

        .path-meta {
          font-size: 13px;
          color: #909399;
          margin: 0;
        }
      }
    }

    .path-desc {
      font-size: 14px;
      color: #606266;
      line-height: 1.6;
      margin: 0 0 20px 0;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .path-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid #f0f0f0;

      .preview-text {
        font-size: 13px;
        color: #909399;
      }
    }
  }
}

@media (max-width: 768px) {
  .paths-grid {
    grid-template-columns: 1fr;
  }
}
</style>
