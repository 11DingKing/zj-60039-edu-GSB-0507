<template>
  <div class="learning-path-detail" v-loading="loading">
    <div class="hero-section" v-if="learningPath">
      <div class="container">
        <div class="hero-content">
          <div class="path-badge">学习路径</div>
          <h1 class="path-title">{{ learningPath.name }}</h1>
          <p class="path-desc">{{ learningPath.description }}</p>
          <div class="path-meta">
            <span class="meta-item">
              <el-icon><Notebook /></el-icon>
              {{ learningPath.courses?.length || 0 }} 门课程
            </span>
            <span class="meta-item">
              <el-icon><User /></el-icon>
              适合
              {{ learningPath.targetLevel === 'BEGINNER' ? '初学者' : learningPath.targetLevel === 'INTERMEDIATE' ? '进阶者' : '高级用户' }}
            </span>
          </div>
          <el-button type="primary" size="large" @click="startLearning">
            开始学习路径
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
      </div>
    </div>

    <div class="content-section">
      <div class="container">
        <div class="section-header">
          <h2 class="section-title">学习路线图</h2>
          <p class="section-subtitle">按顺序完成以下课程，掌握完整技能栈</p>
        </div>

        <div class="timeline">
          <div
            v-for="(course, index) in learningPath?.courses || []"
            :key="course.id"
            class="timeline-item"
          >
            <div class="timeline-left">
              <div class="timeline-dot" :class="{ 'is-first': index === 0 }">
                {{ index + 1 }}
              </div>
              <div class="timeline-line" v-if="index < (learningPath?.courses?.length || 0) - 1"></div>
            </div>
            <div class="timeline-content">
              <el-card class="course-card">
                <div class="course-info">
                  <el-image
                    :src="course.coverUrl || defaultCover"
                    fit="cover"
                    class="course-cover"
                  />
                  <div class="course-detail">
                    <h3 class="course-title">{{ course.title }}</h3>
                    <p class="course-desc">{{ course.description }}</p>
                    <div class="course-meta">
                      <span class="difficulty">
                        <el-tag :type="getDifficultyType(course.difficulty)" size="small">
                          {{ getDifficultyText(course.difficulty) }}
                        </el-tag>
                      </span>
                      <span class="chapters">
                        {{ course.chapters?.length || 0 }} 章节
                      </span>
                      <span class="price" :class="course.price > 0 ? 'paid' : 'free'">
                        {{ course.price > 0 ? `¥${course.price}` : '免费' }}
                      </span>
                    </div>
                  </div>
                </div>
                <template #footer>
                  <div class="card-footer">
                    <el-button type="primary" text @click="goToCourse(course.id)">
                      查看课程详情
                    </el-button>
                  </div>
                </template>
              </el-card>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { get } from '@/utils/request'
import type { LearningPath, Course } from '@/types'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const learningPath = ref<LearningPath | null>(null)

const defaultCover = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern&image_size=landscape_16_9'

function getDifficultyType(difficulty: string) {
  const map: Record<string, string> = {
    BEGINNER: 'success',
    INTERMEDIATE: 'warning',
    ADVANCED: 'danger',
  }
  return map[difficulty] || ''
}

function getDifficultyText(difficulty: string) {
  const map: Record<string, string> = {
    BEGINNER: '初级',
    INTERMEDIATE: '中级',
    ADVANCED: '高级',
  }
  return map[difficulty] || difficulty
}

async function fetchPathDetail() {
  const pathId = route.params.id as string
  loading.value = true
  try {
    const data = await get<LearningPath>(`/learning-paths/${pathId}`)
    learningPath.value = data
  } catch (error) {
    console.error('Failed to fetch path detail:', error)
    mockData()
  } finally {
    loading.value = false
  }
}

function mockData() {
  learningPath.value = {
    id: 'path1',
    name: '前端开发工程师',
    description: '从零基础到成为前端开发工程师，系统学习 HTML、CSS、JavaScript、Vue3 等主流技术栈。本路径包含多门课程，循序渐进，助你掌握完整的前端开发技能。',
    targetLevel: 'BEGINNER',
    sort: 1,
    isActive: true,
    courses: [
      {
        id: 'c1',
        title: 'HTML+CSS 基础入门',
        description: '从零开始学习网页开发基础，掌握 HTML 语义化标签和 CSS 样式设计',
        coverUrl: defaultCover,
        difficulty: 'BEGINNER',
        price: 0,
        chapters: [{}, {}, {}],
      } as any,
      {
        id: 'c2',
        title: 'JavaScript 从入门到精通',
        description: '全面学习 JavaScript 核心概念、ES6+ 新特性、异步编程等',
        coverUrl: defaultCover,
        difficulty: 'INTERMEDIATE',
        price: 99,
        chapters: [{}, {}, {}, {}],
      } as any,
      {
        id: 'c3',
        title: 'Vue3 + TypeScript 实战开发',
        description: '使用 Vue3 组合式 API + TypeScript 开发企业级应用',
        coverUrl: defaultCover,
        difficulty: 'INTERMEDIATE',
        price: 159,
        chapters: [{}, {}, {}, {}, {}],
      } as any,
    ],
  }
}

function goToCourse(courseId: string) {
  router.push(`/courses/${courseId}`)
}

function startLearning() {
  if (learningPath.value?.courses && learningPath.value.courses.length > 0) {
    const firstCourse = learningPath.value.courses[0]
    router.push(`/courses/${firstCourse.id}`)
  } else {
    ElMessage.warning('该学习路径暂无课程')
  }
}

onMounted(() => {
  fetchPathDetail()
})
</script>

<style lang="scss" scoped>
.learning-path-detail {
  .hero-section {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    padding: 60px 0;

    .hero-content {
      color: #fff;
      max-width: 700px;

      .path-badge {
        display: inline-block;
        background: rgba(255, 255, 255, 0.2);
        padding: 4px 12px;
        border-radius: 4px;
        font-size: 12px;
        margin-bottom: 16px;
      }

      .path-title {
        font-size: 36px;
        font-weight: 700;
        margin: 0 0 16px 0;
      }

      .path-desc {
        font-size: 16px;
        line-height: 1.8;
        opacity: 0.9;
        margin: 0 0 24px 0;
      }

      .path-meta {
        display: flex;
        gap: 24px;
        margin-bottom: 32px;

        .meta-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          opacity: 0.9;
        }
      }
    }
  }

  .content-section {
    padding: 48px 0;
  }

  .section-header {
    text-align: center;
    margin-bottom: 40px;

    .section-title {
      font-size: 24px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 8px 0;
    }

    .section-subtitle {
      font-size: 14px;
      color: #909399;
      margin: 0;
    }
  }

  .timeline {
    max-width: 900px;
    margin: 0 auto;

    .timeline-item {
      display: flex;
      gap: 24px;

      .timeline-left {
        display: flex;
        flex-direction: column;
        align-items: center;
        width: 60px;
        flex-shrink: 0;

        .timeline-dot {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #409eff;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 16px;
          flex-shrink: 0;

          &.is-first {
            background: linear-gradient(135deg, #409eff, #67c23a);
            box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
          }
        }

        .timeline-line {
          width: 2px;
          flex: 1;
          background: linear-gradient(180deg, #409eff, #e4e7ed);
          margin: 8px 0;
        }
      }

      .timeline-content {
        flex: 1;
        padding-bottom: 24px;

        .course-card {
          :deep(.el-card__body) {
            padding: 20px;
          }

          .course-info {
            display: flex;
            gap: 20px;

            .course-cover {
              width: 200px;
              height: 112px;
              border-radius: 8px;
              flex-shrink: 0;
            }

            .course-detail {
              flex: 1;

              .course-title {
                font-size: 16px;
                font-weight: 600;
                color: #303133;
                margin: 0 0 8px 0;
              }

              .course-desc {
                font-size: 13px;
                color: #606266;
                margin: 0 0 12px 0;
                line-height: 1.6;
              }

              .course-meta {
                display: flex;
                gap: 16px;
                align-items: center;

                .chapters {
                  font-size: 13px;
                  color: #909399;
                }

                .price {
                  font-weight: 600;

                  &.paid {
                    color: #f59e0b;
                  }

                  &.free {
                    color: #67c23a;
                  }
                }
              }
            }
          }

          .card-footer {
            display: flex;
            justify-content: flex-end;
          }
        }
      }
    }
  }
}
</style>
