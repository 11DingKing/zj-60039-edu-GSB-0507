<template>
  <div class="admin-courses">
    <h2 class="page-title">课程管理</h2>

    <el-card>
      <template #header>
        <div class="header-actions">
          <el-select v-model="filterStatus" placeholder="状态筛选" clearable style="width: 140px" @change="fetchCourses">
            <el-option label="草稿" value="DRAFT" />
            <el-option label="待审核" value="SUBMITTED" />
            <el-option label="已上架" value="PUBLISHED" />
            <el-option label="已下架" value="ARCHIVED" />
          </el-select>
        </div>
      </template>

      <el-table :data="courses" style="width: 100%" v-loading="loading">
        <el-table-column prop="coverUrl" label="封面" width="180">
          <template #default="{ row }">
            <el-image
              :src="row.coverUrl || defaultCover"
              fit="cover"
              style="width: 140px; height: 80px; border-radius: 4px"
            />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="课程标题" min-width="200">
          <template #default="{ row }">
            <div class="title-cell">
              <span class="title">{{ row.title }}</span>
              <span class="subtitle">讲师: {{ row.instructor?.username || '未知' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="difficulty" label="难度" width="100">
          <template #default="{ row }">
            <el-tag :type="getDifficultyType(row.difficulty)" size="small">
              {{ getDifficultyText(row.difficulty) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="价格" width="100">
          <template #default="{ row }">
            <span :class="row.price > 0 ? 'price-paid' : 'price-free'">
              {{ row.price > 0 ? `¥${row.price}` : '免费' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enrollments" label="学员数" width="100" align="center">
          <template #default="{ row }">
            {{ row.enrollments?.length || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.status === 'SUBMITTED'"
              type="success"
              link
              size="small"
              @click="handleApprove(row)"
            >通过</el-button>
            <el-button
              v-if="row.status === 'SUBMITTED'"
              type="warning"
              link
              size="small"
              @click="handleReject(row)"
            >拒绝</el-button>
            <el-button
              v-if="row.status === 'PUBLISHED'"
              type="warning"
              link
              size="small"
              @click="handleUnpublish(row)"
            >下架</el-button>
            <el-button
              v-if="row.status === 'ARCHIVED'"
              type="success"
              link
              size="small"
              @click="handleRepublish(row)"
            >重新上架</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getAdminCourses,
  approveCourse as apiApprove,
  rejectCourse as apiReject,
  adminUnpublishCourse as apiUnpublish,
  republishCourse as apiRepublish,
  adminDeleteCourse as apiDelete,
} from "@/api/course";
import type { Course } from "@/types";

const loading = ref(false);
const courses = ref<Course[]>([]);
const filterStatus = ref<string>("");

const defaultCover =
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover&image_size=landscape_16_9";

function getDifficultyType(difficulty: string) {
  const map: Record<string, string> = {
    BEGINNER: "success",
    INTERMEDIATE: "warning",
    ADVANCED: "danger",
  };
  return map[difficulty] || "";
}

function getDifficultyText(difficulty: string) {
  const map: Record<string, string> = {
    BEGINNER: "初级",
    INTERMEDIATE: "中级",
    ADVANCED: "高级",
  };
  return map[difficulty] || difficulty;
}

function getStatusType(status: string) {
  const map: Record<string, string> = {
    DRAFT: "info",
    SUBMITTED: "warning",
    PUBLISHED: "success",
    ARCHIVED: "danger",
  };
  return map[status] || "";
}

function getStatusText(status: string) {
  const map: Record<string, string> = {
    DRAFT: "草稿",
    SUBMITTED: "待审核",
    PUBLISHED: "已上架",
    ARCHIVED: "已下架",
  };
  return map[status] || status;
}

async function fetchCourses() {
  loading.value = true;
  try {
    const data = await getAdminCourses(filterStatus.value);
    courses.value = data;
  } catch (error) {
    console.error("Failed to fetch courses:", error);
    mockData();
  } finally {
    loading.value = false;
  }
}

function mockData() {
  courses.value = [
    {
      id: "c1",
      title: "Vue3 + TypeScript 实战开发",
      description: "从零开始学习Vue3和TypeScript",
      coverUrl: defaultCover,
      categoryId: "cat1",
      difficulty: "BEGINNER",
      price: 99,
      status: "PUBLISHED",
      instructorId: "ins1",
      instructor: { username: "张老师" } as any,
      chapters: [],
      enrollments: [{}, {}, {}],
      createdAt: "2024-01-01",
      updatedAt: "2024-01-15",
    } as any,
    {
      id: "c2",
      title: "React 高级进阶",
      description: "深入理解React原理",
      coverUrl: defaultCover,
      categoryId: "cat1",
      difficulty: "ADVANCED",
      price: 199,
      status: "SUBMITTED",
      instructorId: "ins2",
      instructor: { username: "李老师" } as any,
      chapters: [],
      enrollments: [],
      createdAt: "2024-02-01",
      updatedAt: "2024-02-10",
    } as any,
    {
      id: "c3",
      title: "Python 数据分析入门",
      description: "学习Python数据分析",
      coverUrl: defaultCover,
      categoryId: "cat3",
      difficulty: "BEGINNER",
      price: 0,
      status: "PUBLISHED",
      instructorId: "ins1",
      instructor: { username: "张老师" } as any,
      chapters: [],
      enrollments: [{}],
      createdAt: "2024-01-15",
      updatedAt: "2024-01-20",
    } as any,
  ];
}

async function handleApprove(course: Course) {
  try {
    await ElMessageBox.confirm("确定要通过此课程的审核吗？", "提示", {
      type: "warning",
    });
    await apiApprove(course.id);
    course.status = "PUBLISHED";
    ElMessage.success("审核通过，课程已上架");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "操作失败");
    }
  }
}

async function handleReject(course: Course) {
  try {
    const reason = await ElMessageBox.prompt("请输入拒绝原因", "拒绝审核", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputPattern: /\S+/,
      inputErrorMessage: "请输入拒绝原因",
    });
    await apiReject(course.id, reason.value);
    course.status = "DRAFT";
    ElMessage.success("已拒绝");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "操作失败");
    }
  }
}

async function handleUnpublish(course: Course) {
  try {
    await ElMessageBox.confirm("确定要下架此课程吗？", "提示", {
      type: "warning",
    });
    await apiUnpublish(course.id);
    course.status = "ARCHIVED";
    ElMessage.success("下架成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "操作失败");
    }
  }
}

async function handleRepublish(course: Course) {
  try {
    await ElMessageBox.confirm("确定要重新上架此课程吗？", "提示", {
      type: "warning",
    });
    await apiRepublish(course.id);
    course.status = "PUBLISHED";
    ElMessage.success("上架成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "操作失败");
    }
  }
}

async function handleDelete(course: Course) {
  try {
    await ElMessageBox.confirm("确定要删除此课程吗？此操作不可恢复！", "警告", {
      type: "error",
    });
    await apiDelete(course.id);
    const index = courses.value.findIndex((c) => c.id === course.id);
    if (index > -1) courses.value.splice(index, 1);
    ElMessage.success("删除成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "删除失败");
    }
  }
}

onMounted(() => {
  fetchCourses();
});
</script>

<style lang="scss" scoped>
.admin-courses {
  .page-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 20px 0;
  }

  .header-actions {
    display: flex;
    gap: 12px;
  }

  .title-cell {
    .title {
      display: block;
      font-size: 14px;
      font-weight: 500;
      color: #303133;
      margin-bottom: 4px;
    }

    .subtitle {
      font-size: 12px;
      color: #909399;
    }
  }

  .price-paid {
    color: #f59e0b;
    font-weight: 600;
  }

  .price-free {
    color: #67c23a;
    font-weight: 600;
  }
}
</style>
