<template>
  <div class="instructor-courses">
    <div class="page-header">
      <h2 class="page-title">我的课程</h2>
      <el-button type="primary" @click="goToCreate">
        <el-icon><Plus /></el-icon>创建课程
      </el-button>
    </div>

    <el-card>
      <el-table :data="courses" style="width: 100%" v-loading="loading">
        <el-table-column prop="coverUrl" label="课程封面" width="200">
          <template #default="{ row }">
            <div class="cover-cell">
              <el-image
                :src="row.coverUrl || defaultCover"
                fit="cover"
                class="cover-img"
              />
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="课程标题" min-width="200">
          <template #default="{ row }">
            <div class="title-cell">
              <span class="title">{{ row.title }}</span>
              <span class="subtitle">{{ row.category?.name || "未分类" }}</span>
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
              {{ row.price > 0 ? `¥${row.price}` : "免费" }}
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
        <el-table-column
          prop="studentCount"
          label="学员数"
          width="100"
          align="center"
        >
          <template #default="{ row }">
            {{ row.enrollments?.length || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              size="small"
              @click="goToEdit(row.id)"
              >编辑</el-button
            >
            <el-button
              type="primary"
              link
              size="small"
              @click="goToChapters(row.id)"
              >章节管理</el-button
            >
            <template v-if="row.status === 'DRAFT'">
              <el-button
                type="success"
                link
                size="small"
                @click="handleSubmitCourse(row)"
                >提交审核</el-button
              >
            </template>
            <template v-else-if="row.status === 'PUBLISHED'">
              <el-button
                type="warning"
                link
                size="small"
                @click="handleUnpublishCourse(row)"
                >下架</el-button
              >
            </template>
            <el-button
              type="danger"
              link
              size="small"
              @click="handleDeleteCourse(row)"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-empty
      v-if="courses.length === 0 && !loading"
      description="暂无课程，点击右上角按钮创建课程"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getMyCourses,
  submitCourseForReview,
  unpublishCourse as apiUnpublishCourse,
  deleteCourse as apiDeleteCourse,
} from "@/api/course";
import type { Course } from "@/types";

const router = useRouter();

const loading = ref(false);
const courses = ref<Course[]>([]);

const defaultCover =
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern&image_size=landscape_16_9";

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
    SUBMITTED: "审核中",
    PUBLISHED: "已上架",
    ARCHIVED: "已下架",
  };
  return map[status] || status;
}

function goToCreate() {
  router.push("/instructor/courses/create");
}

function goToEdit(id: string) {
  router.push(`/instructor/courses/${id}/edit`);
}

function goToChapters(courseId: string) {
  router.push(`/instructor/courses/${courseId}/chapters`);
}

async function fetchCourses() {
  loading.value = true;
  try {
    const data = await getMyCourses();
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
      chapters: [],
      enrollments: [{}],
      createdAt: "2024-01-01",
      updatedAt: "2024-01-15",
    } as any,
    {
      id: "c2",
      title: "React 高级进阶",
      description: "深入理解React原理与现代前端架构",
      coverUrl: defaultCover,
      categoryId: "cat2",
      difficulty: "ADVANCED",
      price: 199,
      status: "DRAFT",
      instructorId: "ins1",
      chapters: [],
      enrollments: [],
      createdAt: "2024-02-01",
      updatedAt: "2024-02-10",
    } as any,
  ];
}

async function handleSubmitCourse(course: Course) {
  try {
    await ElMessageBox.confirm("确定要提交此课程进行审核吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    await submitCourseForReview(course.id);
    course.status = "SUBMITTED";
    ElMessage.success("提交成功，等待管理员审核");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "提交失败");
    }
  }
}

async function handleUnpublishCourse(course: Course) {
  try {
    await ElMessageBox.confirm("确定要下架此课程吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning",
    });
    await apiUnpublishCourse(course.id);
    course.status = "ARCHIVED";
    ElMessage.success("下架成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "操作失败");
    }
  }
}

async function handleDeleteCourse(course: Course) {
  try {
    await ElMessageBox.confirm("确定要删除此课程吗？此操作不可恢复！", "警告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "error",
    });
    await apiDeleteCourse(course.id);
    const index = courses.value.findIndex((c) => c.id === course.id);
    if (index > -1) {
      courses.value.splice(index, 1);
    }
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
.instructor-courses {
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

  .cover-cell {
    width: 160px;
    height: 90px;

    .cover-img {
      width: 100%;
      height: 100%;
      border-radius: 4px;
    }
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
