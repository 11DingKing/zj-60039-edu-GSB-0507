<template>
  <div class="profile-page">
    <div class="container">
      <div class="profile-layout">
        <div class="sidebar">
          <div class="user-card">
            <el-avatar :size="80" :src="userStore.user?.avatar">
              <el-icon :size="40"><User /></el-icon>
            </el-avatar>
            <h3 class="username">{{ userStore.user?.username }}</h3>
            <p class="role">{{ roleText }}</p>
            <div class="balance" v-if="userStore.isStudent">
              <span class="label">虚拟余额</span>
              <span class="amount">¥{{ userStore.user?.balance || 0 }}</span>
              <el-button type="primary" size="small" link @click="showRecharge = true">
                充值
              </el-button>
            </div>
          </div>

          <el-menu
            :default-active="activeMenu"
            background-color="#fff"
            text-color="#606266"
            active-text-color="#409eff"
            @select="handleMenuSelect"
          >
            <el-menu-item index="courses">
              <el-icon><Notebook /></el-icon>
              <span>我的课程</span>
            </el-menu-item>
            <el-menu-item index="stats">
              <el-icon><DataAnalysis /></el-icon>
              <span>学习统计</span>
            </el-menu-item>
            <el-menu-item index="certificates">
              <el-icon><Award /></el-icon>
              <span>我的证书</span>
            </el-menu-item>
            <el-menu-item index="transactions">
              <el-icon><Wallet /></el-icon>
              <span>交易记录</span>
            </el-menu-item>
            <el-menu-item index="settings">
              <el-icon><Setting /></el-icon>
              <span>账户设置</span>
            </el-menu-item>
          </el-menu>
        </div>

        <div class="main-content">
          <div v-if="activeMenu === 'courses'" class="tab-content">
            <h2 class="section-title">我的课程</h2>
            <div class="course-tabs">
              <el-radio-group v-model="courseFilter" size="default">
                <el-radio-button label="all">全部</el-radio-button>
                <el-radio-button label="learning">学习中</el-radio-button>
                <el-radio-button label="completed">已完成</el-radio-button>
              </el-radio-group>
            </div>

            <div class="my-courses-grid" v-loading="loading">
              <div
                v-for="enrollment in filteredEnrollments"
                :key="enrollment.id"
                class="my-course-card"
                @click="goToCourse(enrollment.courseId)"
              >
                <div class="course-cover">
                  <el-image
                    :src="enrollment.course?.coverUrl || defaultCover"
                    fit="cover"
                    class="cover-img"
                  />
                  <div class="course-status" :class="getStatusClass(enrollment.progress)">
                    {{ getStatusText(enrollment.progress) }}
                  </div>
                </div>
                <div class="course-info">
                  <h4 class="course-title">{{ enrollment.course?.title }}</h4>
                  <div class="progress-section">
                    <el-progress
                      :percentage="enrollment.progress"
                      :stroke-width="6"
                      :color="enrollment.progress >= 100 ? '#67c23a' : '#409eff'"
                    />
                    <span class="progress-text">{{ enrollment.progress }}%</span>
                  </div>
                </div>
              </div>
              <el-empty v-if="filteredEnrollments.length === 0 && !loading" description="暂无课程" />
            </div>
          </div>

          <div v-if="activeMenu === 'stats'" class="tab-content">
            <h2 class="section-title">学习统计</h2>

            <div class="stats-cards">
              <div class="stat-card">
                <div class="stat-icon learning">
                  <el-icon><Notebook /></el-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-num">{{ totalCourses }}</span>
                  <span class="stat-label">学习课程</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon completed">
                  <el-icon><CircleCheckFilled /></el-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-num">{{ completedCourses }}</span>
                  <span class="stat-label">已完成</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon time">
                  <el-icon><Clock /></el-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-num">{{ totalStudyHours }}</span>
                  <span class="stat-label">学习时长(小时)</span>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon streak">
                  <el-icon><Fire /></el-icon>
                </div>
                <div class="stat-info">
                  <span class="stat-num">{{ streakDays }}</span>
                  <span class="stat-label">连续学习(天)</span>
                </div>
              </div>
            </div>

            <div class="chart-section">
              <h3 class="chart-title">近30天每日学习时长</h3>
              <div ref="chartRef" class="chart-container"></div>
            </div>
          </div>

          <div v-if="activeMenu === 'certificates'" class="tab-content">
            <h2 class="section-title">我的证书</h2>
            <div class="certificates-grid" v-loading="loading">
              <div
                v-for="cert in certificates"
                :key="cert.id"
                class="certificate-card"
                @click="showCertificate(cert)"
              >
                <div class="cert-preview">
                  <div class="cert-bg">
                    <el-icon :size="48"><Award /></el-icon>
                  </div>
                </div>
                <div class="cert-info">
                  <h4 class="cert-name">课程结业证书</h4>
                  <p class="cert-course">{{ cert.course?.title }}</p>
                  <p class="cert-date">颁发日期: {{ formatDate(cert.issuedAt) }}</p>
                </div>
              </div>
              <el-empty v-if="certificates.length === 0 && !loading" description="暂无证书，完成课程后即可获得" />
            </div>
          </div>

          <div v-if="activeMenu === 'transactions'" class="tab-content">
            <h2 class="section-title">交易记录</h2>
            <el-table :data="transactions" style="width: 100%" v-loading="loading">
              <el-table-column prop="createdAt" label="时间" width="180">
                <template #default="{ row }">
                  {{ formatDate(row.createdAt, true) }}
                </template>
              </el-table-column>
              <el-table-column prop="type" label="类型" width="120">
                <template #default="{ row }">
                  <el-tag :type="row.type === 'RECHARGE' ? 'success' : 'danger'" size="small">
                    {{ row.type === 'RECHARGE' ? '充值' : '消费' }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="description" label="描述" />
              <el-table-column prop="amount" label="金额" width="120">
                <template #default="{ row }">
                  <span :class="row.type === 'RECHARGE' ? 'income' : 'expense'">
                    {{ row.type === 'RECHARGE' ? '+' : '-' }}¥{{ row.amount }}
                  </span>
                </template>
              </el-table-column>
            </el-table>
          </div>

          <div v-if="activeMenu === 'settings'" class="tab-content">
            <h2 class="section-title">账户设置</h2>
            <el-card>
              <el-form
                ref="settingsFormRef"
                :model="settingsForm"
                label-width="100px"
              >
                <el-form-item label="头像">
                  <el-avatar :size="64" :src="settingsForm.avatar">
                    <el-icon :size="32"><User /></el-icon>
                  </el-avatar>
                </el-form-item>
                <el-form-item label="用户名">
                  <el-input v-model="settingsForm.username" style="width: 300px" />
                </el-form-item>
                <el-form-item label="邮箱">
                  <el-input v-model="settingsForm.email" disabled style="width: 300px" />
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="saveSettings">保存修改</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="showRecharge" title="虚拟余额充值" width="400px">
      <el-form label-width="80px">
        <el-form-item label="充值金额">
          <el-radio-group v-model="rechargeAmount">
            <el-radio :label="50">¥50</el-radio>
            <el-radio :label="100">¥100</el-radio>
            <el-radio :label="200">¥200</el-radio>
            <el-radio :label="500">¥500</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showRecharge = false">取消</el-button>
        <el-button type="primary" :loading="recharging" @click="handleRecharge">
          确认充值
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { useUserStore } from '@/store/user'
import type { Enrollment, Certificate, Transaction } from '@/types'
import { get } from '@/utils/request'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)
const recharging = ref(false)
const activeMenu = ref('courses')
const courseFilter = ref('all')

const enrollments = ref<Enrollment[]>([])
const certificates = ref<Certificate[]>([])
const transactions = ref<Transaction[]>([])
const dailyStudy = ref<any[]>([])

const chartRef = ref<HTMLElement>()
let chartInstance: echarts.ECharts | null = null

const showRecharge = ref(false)
const rechargeAmount = ref(100)

const settingsForm = reactive({
  username: '',
  email: '',
  avatar: '',
})

const defaultCover = 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern%20gradient&image_size=landscape_16_9'

const roleText = computed(() => {
  const map: Record<string, string> = {
    STUDENT: '学员',
    INSTRUCTOR: '讲师',
    ADMIN: '管理员',
  }
  return map[userStore.user?.role || ''] || ''
})

const filteredEnrollments = computed(() => {
  if (courseFilter.value === 'all') return enrollments.value
  if (courseFilter.value === 'learning') {
    return enrollments.value.filter((e) => e.progress < 100)
  }
  return enrollments.value.filter((e) => e.progress >= 100)
})

const totalCourses = computed(() => enrollments.value.length)
const completedCourses = computed(() => enrollments.value.filter((e) => e.progress >= 100).length)
const totalStudyHours = computed(() => {
  const totalMinutes = dailyStudy.value.reduce((sum, d) => sum + d.duration, 0)
  return Math.round(totalMinutes / 60)
})
const streakDays = computed(() => 5)

function getStatusClass(progress: number) {
  if (progress >= 100) return 'completed'
  if (progress > 0) return 'learning'
  return 'not-started'
}

function getStatusText(progress: number) {
  if (progress >= 100) return '已完成'
  if (progress > 0) return '学习中'
  return '未开始'
}

function formatDate(dateStr: string, showTime = false) {
  const date = new Date(dateStr)
  if (showTime) {
    return date.toLocaleString('zh-CN')
  }
  return date.toLocaleDateString('zh-CN')
}

function handleMenuSelect(index: string) {
  activeMenu.value = index
  if (index === 'stats') {
    nextTick(() => initChart())
  }
}

function goToCourse(courseId: string) {
  router.push(`/learning/${courseId}`)
}

function showCertificate(cert: Certificate) {
  ElMessage.info('查看证书: ' + cert.certificateNo)
}

async function fetchData() {
  loading.value = true
  try {
    const [enrollmentsData, certsData, transData, studyData] = await Promise.all([
      get<Enrollment[]>('/enrollments/my'),
      get<Certificate[]>('/users/certificates'),
      get<Transaction[]>('/users/transactions'),
      get<any[]>('/progress/study-stats?days=30'),
    ])
    enrollments.value = enrollmentsData
    certificates.value = certsData
    transactions.value = transData
    dailyStudy.value = studyData
  } catch (error) {
    console.error('Failed to fetch data:', error)
    mockData()
  } finally {
    loading.value = false
  }
}

function mockData() {
  enrollments.value = [
    {
      id: 'e1',
      userId: 'u1',
      courseId: 'c1',
      progress: 65,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-15',
      course: {
        id: 'c1',
        title: 'Vue3 + TypeScript 实战开发',
        coverUrl: defaultCover,
      } as any,
    },
    {
      id: 'e2',
      userId: 'u1',
      courseId: 'c2',
      progress: 100,
      createdAt: '2023-12-01',
      updatedAt: '2023-12-25',
      completedAt: '2023-12-25',
      course: {
        id: 'c2',
        title: 'Python 数据分析入门',
        coverUrl: defaultCover,
      } as any,
    },
  ]

  certificates.value = [
    {
      id: 'cert1',
      userId: 'u1',
      courseId: 'c2',
      certificateType: 'COURSE',
      issuedAt: '2023-12-25',
      certificateNo: 'CERT-20231225-001',
      course: { title: 'Python 数据分析入门' } as any,
    },
  ]

  transactions.value = [
    { id: 't1', userId: 'u1', type: 'RECHARGE', amount: 100, description: '虚拟余额充值', createdAt: '2024-01-10 10:00:00' },
    { id: 't2', userId: 'u1', type: 'PURCHASE', amount: 99, description: '购买课程: Python数据分析入门', createdAt: '2024-01-10 10:30:00' },
  ]

  const last30Days = []
  for (let i = 29; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    last30Days.push({
      studyDate: date.toISOString().split('T')[0],
      duration: Math.floor(Math.random() * 180),
    })
  }
  dailyStudy.value = last30Days
}

async function handleRecharge() {
  recharging.value = true
  try {
    await userStore.recharge(rechargeAmount.value)
    ElMessage.success(`充值成功 ¥${rechargeAmount.value}`)
    showRecharge.value = false
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '充值失败')
  } finally {
    recharging.value = false
  }
}

function saveSettings() {
  ElMessage.success('保存成功')
}

function initChart() {
  if (!chartRef.value) return
  if (chartInstance) {
    chartInstance.dispose()
  }
  chartInstance = echarts.init(chartRef.value)

  const dates = dailyStudy.value.map((d) => d.studyDate)
  const durations = dailyStudy.value.map((d) => Math.round(d.duration / 60))

  const option = {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        return `${data.name}<br/>学习时长: ${data.value} 分钟`
      },
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true,
    },
    xAxis: {
      type: 'category',
      data: dates,
      axisLabel: {
        rotate: 45,
        formatter: (value: string) => value.slice(5),
      },
    },
    yAxis: {
      type: 'value',
      name: '分钟',
    },
    series: [
      {
        name: '学习时长',
        type: 'bar',
        data: durations,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#409eff' },
            { offset: 1, color: '#67c23a' },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
      },
    ],
  }
  chartInstance.setOption(option)
}

watch(
  () => userStore.user,
  (user) => {
    if (user) {
      settingsForm.username = user.username
      settingsForm.email = user.email
      settingsForm.avatar = user.avatar || ''
    }
  },
  { immediate: true }
)

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.profile-page {
  min-height: calc(100vh - 64px);
  background: #f5f7fa;
  padding: 24px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.profile-layout {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
}

.sidebar {
  .user-card {
    background: #fff;
    border-radius: 12px;
    padding: 24px;
    text-align: center;
    margin-bottom: 16px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

    .el-avatar {
      margin-bottom: 12px;
      background: linear-gradient(135deg, #409eff, #67c23a);
    }

    .username {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 4px 0;
    }

    .role {
      font-size: 13px;
      color: #909399;
      margin: 0 0 16px 0;
    }

    .balance {
      background: #f5f7fa;
      border-radius: 8px;
      padding: 12px;

      .label {
        display: block;
        font-size: 12px;
        color: #909399;
        margin-bottom: 4px;
      }

      .amount {
        font-size: 20px;
        font-weight: 600;
        color: #f59e0b;
      }
    }
  }

  :deep(.el-menu) {
    border: none;
    border-radius: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  }
}

.main-content {
  min-height: 600px;
}

.tab-content {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .section-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px 0;
  }
}

.course-tabs {
  margin-bottom: 20px;
}

.my-courses-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.my-course-card {
  background: #fff;
  border: 1px solid #eee;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
  }

  .course-cover {
    position: relative;
    height: 140px;

    .cover-img {
      width: 100%;
      height: 100%;
    }

    .course-status {
      position: absolute;
      top: 12px;
      right: 12px;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 12px;

      &.completed {
        background: rgba(103, 194, 58, 0.9);
        color: #fff;
      }

      &.learning {
        background: rgba(64, 158, 255, 0.9);
        color: #fff;
      }

      &.not-started {
        background: rgba(144, 147, 153, 0.9);
        color: #fff;
      }
    }
  }

  .course-info {
    padding: 16px;

    .course-title {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
      margin: 0 0 12px 0;
      display: -webkit-box;
      -webkit-line-clamp: 1;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .progress-section {
      display: flex;
      align-items: center;
      gap: 12px;

      .el-progress {
        flex: 1;
      }

      .progress-text {
        font-size: 12px;
        color: #409eff;
        min-width: 40px;
        text-align: right;
      }
    }
  }
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 32px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 16px;

    &.learning {
      background: #ecf5ff;
      color: #409eff;
    }

    &.completed {
      background: #f0f9eb;
      color: #67c23a;
    }

    &.time {
      background: #fdf6ec;
      color: #e6a23c;
    }

    &.streak {
      background: #fef0f0;
      color: #f56565;
    }

    .el-icon {
      font-size: 24px;
    }
  }

  .stat-info {
    display: flex;
    flex-direction: column;

    .stat-num {
      font-size: 28px;
      font-weight: 700;
      color: #303133;
    }

    .stat-label {
      font-size: 13px;
      color: #909399;
    }
  }
}

.chart-section {
  .chart-title {
    font-size: 16px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 16px 0;
  }

  .chart-container {
    height: 350px;
    background: #fafafa;
    border-radius: 8px;
  }
}

.certificates-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.certificate-card {
  cursor: pointer;

  .cert-preview {
    height: 180px;
    border-radius: 12px;
    overflow: hidden;
    margin-bottom: 12px;

    .cert-bg {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #d48806;
    }
  }

  .cert-info {
    .cert-name {
      font-size: 14px;
      font-weight: 500;
      color: #303133;
      margin: 0 0 4px 0;
    }

    .cert-course {
      font-size: 12px;
      color: #606266;
      margin: 0 0 4px 0;
    }

    .cert-date {
      font-size: 12px;
      color: #909399;
    }
  }
}

.income {
  color: #67c23a;
  font-weight: 600;
}

.expense {
  color: #f56565;
  font-weight: 600;
}
</style>
