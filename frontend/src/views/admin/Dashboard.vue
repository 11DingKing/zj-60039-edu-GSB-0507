<template>
  <div class="admin-dashboard">
    <h2 class="page-title">数据概览</h2>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-icon total">
          <el-icon><Notebook /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-value">{{ stats.totalCourses }}</span>
          <span class="stat-label">课程总数</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon users">
          <el-icon><User /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-value">{{ stats.totalUsers }}</span>
          <span class="stat-label">注册用户</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon enrollments">
          <el-icon><ShoppingCart /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-value">{{ stats.totalEnrollments }}</span>
          <span class="stat-label">学习人次</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon pending">
          <el-icon><Clock /></el-icon>
        </div>
        <div class="stat-content">
          <span class="stat-value">{{ stats.pendingReviews }}</span>
          <span class="stat-label">待审核课程</span>
        </div>
      </div>
    </div>

    <div class="charts-row">
      <el-card class="chart-card">
        <template #header>
          <span class="card-title">课程分布</span>
        </template>
        <div ref="courseChartRef" class="chart-container"></div>
      </el-card>

      <el-card class="chart-card">
        <template #header>
          <span class="card-title">近期注册趋势</span>
        </template>
        <div ref="userChartRef" class="chart-container"></div>
      </el-card>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { get } from '@/utils/request'

const courseChartRef = ref<HTMLElement>()
const userChartRef = ref<HTMLElement>()

let courseChart: echarts.ECharts | null = null
let userChart: echarts.ECharts | null = null

const stats = reactive({
  totalCourses: 0,
  totalUsers: 0,
  totalEnrollments: 0,
  pendingReviews: 0,
})

async function fetchStats() {
  try {
    const data = await get<any>('/admin/stats')
    Object.assign(stats, data)
  } catch (error) {
    console.error('Failed to fetch stats:', error)
    stats.totalCourses = 15
    stats.totalUsers = 128
    stats.totalEnrollments = 356
    stats.pendingReviews = 3
  }
}

function initCharts() {
  if (courseChartRef.value) {
    courseChart = echarts.init(courseChartRef.value)
    courseChart.setOption({
      tooltip: {
        trigger: 'item',
      },
      legend: {
        bottom: '5%',
        left: 'center',
      },
      series: [
        {
          name: '课程分布',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: false,
            position: 'center',
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: 'bold',
            },
          },
          data: [
            { value: 6, name: '前端开发' },
            { value: 5, name: '后端开发' },
            { value: 4, name: '数据科学' },
          ],
          color: ['#409eff', '#67c23a', '#e6a23c'],
        },
      ],
    })
  }

  if (userChartRef.value) {
    userChart = echarts.init(userChartRef.value)
    const dates = []
    const values = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dates.push(d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }))
      values.push(Math.floor(Math.random() * 30) + 5)
    }

    userChart.setOption({
      tooltip: {
        trigger: 'axis',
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
      },
      yAxis: {
        type: 'value',
        name: '注册人数',
      },
      series: [
        {
          name: '注册人数',
          type: 'line',
          smooth: true,
          data: values,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' },
            ]),
          },
          lineStyle: {
            color: '#409eff',
            width: 2,
          },
          itemStyle: {
            color: '#409eff',
          },
        },
      ],
    })
  }
}

onMounted(async () => {
  await fetchStats()
  await nextTick()
  initCharts()
})
</script>

<style lang="scss" scoped>
.admin-dashboard {
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 24px 0;
  }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    margin-bottom: 24px;

    .stat-card {
      background: #fff;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;

        .el-icon {
          font-size: 24px;
          color: #fff;
        }

        &.total {
          background: linear-gradient(135deg, #409eff, #66b1ff);
        }

        &.users {
          background: linear-gradient(135deg, #67c23a, #85ce61);
        }

        &.enrollments {
          background: linear-gradient(135deg, #e6a23c, #ebb563);
        }

        &.pending {
          background: linear-gradient(135deg, #f56565, #f78989);
        }
      }

      .stat-content {
        display: flex;
        flex-direction: column;

        .stat-value {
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
  }

  .charts-row {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 24px;

    .chart-card {
      .card-title {
        font-weight: 600;
      }

      .chart-container {
        height: 300px;
      }
    }
  }
}
</style>
