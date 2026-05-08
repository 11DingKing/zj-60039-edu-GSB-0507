<template>
  <div class="courses-page">
    <div class="container">
      <div class="filter-section">
        <div class="filter-row">
          <span class="filter-label">分类：</span>
          <el-radio-group v-model="filters.categoryId" size="default">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button
              v-for="category in categories"
              :key="category.id"
              :label="category.id"
            >
              {{ category.name }}
            </el-radio-button>
          </el-radio-group>
        </div>

        <div class="filter-row">
          <span class="filter-label">难度：</span>
          <el-radio-group v-model="filters.difficulty" size="default">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="BEGINNER">初级</el-radio-button>
            <el-radio-button label="INTERMEDIATE">中级</el-radio-button>
            <el-radio-button label="ADVANCED">高级</el-radio-button>
          </el-radio-group>
        </div>

        <div class="filter-row">
          <span class="filter-label">价格：</span>
          <el-radio-group v-model="filters.priceType" size="default">
            <el-radio-button label="">全部</el-radio-button>
            <el-radio-button label="free">免费</el-radio-button>
            <el-radio-button label="paid">付费</el-radio-button>
          </el-radio-group>
        </div>

        <div class="filter-row sort-row">
          <span class="filter-label">排序：</span>
          <el-select
            v-model="filters.sortBy"
            placeholder="选择排序"
            size="default"
            style="width: 140px"
          >
            <el-option label="综合排序" value="" />
            <el-option label="最新上架" value="new" />
            <el-option label="最热门" value="popular" />
            <el-option label="价格最低" value="price_asc" />
            <el-option label="价格最高" value="price_desc" />
          </el-select>
        </div>
      </div>

      <div class="results-info">
        <span
          >共找到 <em>{{ total }}</em> 门课程</span
        >
      </div>

      <div class="course-grid" v-loading="loading">
        <CourseCard
          v-for="course in courses"
          :key="course.id"
          :course="course"
        />
        <el-empty
          v-if="courses.length === 0 && !loading"
          description="暂无课程"
        />
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="limit"
          :page-sizes="[12, 24, 48]"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @size-change="fetchCourses"
          @current-change="fetchCourses"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import type { Course, Category } from "@/types";
import { getCourseList } from "@/api/course";
import { get } from "@/utils/request";
import CourseCard from "@/components/CourseCard.vue";

const route = useRoute();

const loading = ref(false);
const courses = ref<Course[]>([]);
const categories = ref<Category[]>([]);
const total = ref(0);
const page = ref(1);
const limit = ref(12);

const filters = reactive({
  categoryId: "",
  difficulty: "",
  priceType: "",
  keyword: "",
  sortBy: "",
});

function getParams() {
  const params: Record<string, any> = {
    page: page.value,
    limit: limit.value,
  };
  if (filters.categoryId) params.categoryId = filters.categoryId;
  if (filters.difficulty) params.difficulty = filters.difficulty;
  if (filters.priceType) params.priceType = filters.priceType;
  if (filters.keyword) params.keyword = filters.keyword;
  if (filters.sortBy) params.sortBy = filters.sortBy;
  return params;
}

async function fetchCategories() {
  try {
    categories.value = await get<Category[]>("/categories");
  } catch (error) {
    console.error("Failed to fetch categories:", error);
  }
}

async function fetchCourses() {
  loading.value = true;
  try {
    const result = await getCourseList(getParams());
    courses.value = result.courses || result || [];
    total.value = result.total || courses.value.length;
  } catch (error) {
    console.error("Failed to fetch courses:", error);
    mockData();
  } finally {
    loading.value = false;
  }
}

function mockData() {
  const defaultCover =
    "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern%20gradient&image_size=landscape_16_9";
  courses.value = [
    {
      id: "1",
      title: "Vue3 + TypeScript 实战开发",
      description: "从零开始学习Vue3组合式API，构建企业级应用",
      price: 0,
      studentCount: 1234,
      rating: 4.8,
      difficulty: "INTERMEDIATE" as any,
      status: "PUBLISHED" as any,
      categoryId: "1",
      instructorId: "1",
      coverUrl: defaultCover,
      _count: { chapters: 12 },
      instructor: { username: "张教授" },
    },
    {
      id: "2",
      title: "React Hooks 深入解析",
      description: "掌握React最新特性，深入理解函数式组件",
      price: 199,
      studentCount: 892,
      rating: 4.9,
      difficulty: "ADVANCED" as any,
      status: "PUBLISHED" as any,
      categoryId: "1",
      instructorId: "2",
      coverUrl: defaultCover,
      _count: { chapters: 10 },
      instructor: { username: "李老师" },
    },
    {
      id: "3",
      title: "Python 数据分析入门",
      description: "从零基础到精通数据分析，掌握Pandas和NumPy",
      price: 99,
      studentCount: 2341,
      rating: 4.7,
      difficulty: "BEGINNER" as any,
      status: "PUBLISHED" as any,
      categoryId: "2",
      instructorId: "1",
      coverUrl: defaultCover,
      _count: { chapters: 15 },
      instructor: { username: "张教授" },
    },
    {
      id: "4",
      title: "UI/UX 设计基础",
      description: "用户体验设计核心概念，打造优秀产品体验",
      price: 0,
      studentCount: 1567,
      rating: 4.6,
      difficulty: "BEGINNER" as any,
      status: "PUBLISHED" as any,
      categoryId: "3",
      instructorId: "2",
      coverUrl: defaultCover,
      _count: { chapters: 8 },
      instructor: { username: "李老师" },
    },
    {
      id: "5",
      title: "Node.js 后端开发",
      description: "使用Express构建高性能Web服务",
      price: 159,
      studentCount: 678,
      rating: 4.5,
      difficulty: "INTERMEDIATE" as any,
      status: "PUBLISHED" as any,
      categoryId: "1",
      instructorId: "1",
      coverUrl: defaultCover,
      _count: { chapters: 14 },
      instructor: { username: "张教授" },
    },
    {
      id: "6",
      title: "机器学习入门",
      description: "用Python实现经典机器学习算法",
      price: 299,
      studentCount: 456,
      rating: 4.9,
      difficulty: "ADVANCED" as any,
      status: "PUBLISHED" as any,
      categoryId: "2",
      instructorId: "2",
      coverUrl: defaultCover,
      _count: { chapters: 18 },
      instructor: { username: "李老师" },
    },
  ];
  total.value = courses.value.length;
}

watch(
  () => route.query,
  () => {
    if (route.query.keyword) {
      filters.keyword = route.query.keyword as string;
    }
    if (route.query.categoryId) {
      filters.categoryId = route.query.categoryId as string;
    }
    if (route.query.sortBy) {
      filters.sortBy = route.query.sortBy as string;
    }
    page.value = 1;
    fetchCourses();
  },
  { immediate: true },
);

watch(filters, () => {
  page.value = 1;
  fetchCourses();
});

onMounted(() => {
  fetchCategories();
});
</script>

<style lang="scss" scoped>
.courses-page {
  min-height: calc(100vh - 64px);
  background: #f5f7fa;
  padding: 24px 0;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.filter-section {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.filter-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }

  &.sort-row {
    justify-content: flex-end;
  }

  .filter-label {
    font-size: 14px;
    color: #606266;
    margin-right: 12px;
    min-width: 50px;
  }
}

.results-info {
  margin-bottom: 16px;
  font-size: 14px;
  color: #909399;

  em {
    font-style: normal;
    color: #409eff;
    font-weight: 600;
  }
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  min-height: 200px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

@media (max-width: 1200px) {
  .course-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .course-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .filter-section {
    padding: 16px;
  }

  .filter-row {
    flex-wrap: wrap;

    .filter-label {
      width: 100%;
      margin-bottom: 8px;
    }
  }
}
</style>
