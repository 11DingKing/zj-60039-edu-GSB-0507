<template>
  <div class="home">
    <div class="banner-section">
      <el-carousel height="400px" :interval="5000" indicator-position="outside">
        <el-carousel-item
          v-for="(slide, index) in featuredCourses.slice(0, 3)"
          :key="index"
        >
          <div class="banner-slide" :style="{ background: slide.bg }">
            <div class="banner-content">
              <div class="banner-text">
                <h2>{{ slide.title }}</h2>
                <p>{{ slide.description }}</p>
                <el-button
                  type="primary"
                  size="large"
                  @click="$router.push(`/courses/${slide.courseId}`)"
                >
                  立即学习
                </el-button>
              </div>
              <div class="banner-image">
                <el-image
                  :src="slide.coverUrl || defaultCover"
                  fit="cover"
                  class="course-cover"
                />
              </div>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>
    </div>

    <div class="container">
      <section class="section">
        <div class="section-header">
          <h2 class="section-title">
            <el-icon><Fire /></el-icon>
            热门课程
          </h2>
          <router-link to="/courses?sortBy=popular" class="more-link">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        <div class="course-grid" v-loading="loading">
          <CourseCard
            v-for="course in hotCourses"
            :key="course.id"
            :course="course"
          />
        </div>
      </section>

      <section class="section">
        <div class="section-header">
          <h2 class="section-title">
            <el-icon><Star /></el-icon>
            最新上架
          </h2>
          <router-link to="/courses?sortBy=new" class="more-link">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        <div class="course-grid" v-loading="loading">
          <CourseCard
            v-for="course in newCourses"
            :key="course.id"
            :course="course"
          />
        </div>
      </section>

      <section class="section" v-if="learningPaths.length > 0">
        <div class="section-header">
          <h2 class="section-title">
            <el-icon><Guide /></el-icon>
            推荐学习路径
          </h2>
          <router-link to="/learning-paths" class="more-link">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </router-link>
        </div>
        <div class="path-grid">
          <div
            v-for="path in learningPaths"
            :key="path.id"
            class="path-card"
            @click="$router.push(`/learning-paths/${path.id}`)"
          >
            <div class="path-cover">
              <el-image :src="path.coverUrl || defaultPathCover" fit="cover" />
              <div class="path-info-overlay">
                <span class="path-course-count"
                  >{{ path.pathCourses?.length || 0 }} 门课程</span
                >
              </div>
            </div>
            <div class="path-content">
              <h3 class="path-title">{{ path.name }}</h3>
              <p class="path-desc">{{ path.description }}</p>
              <div class="path-footer">
                <span class="enrollment-count">
                  <el-icon><User /></el-icon>
                  {{ path._count?.enrollments || 0 }} 人学习
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section categories-section">
        <h2 class="section-title">
          <el-icon><Grid /></el-icon>
          课程分类
        </h2>
        <div class="category-grid">
          <div
            v-for="category in categories"
            :key="category.id"
            class="category-item"
            @click="$router.push(`/courses?categoryId=${category.id}`)"
          >
            <div class="category-icon">{{ getCategoryIcon(category) }}</div>
            <h3 class="category-name">{{ category.name }}</h3>
            <span class="category-count"
              >{{ category._count?.courses || 0 }} 门课程</span
            >
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, h } from "vue";
import { ElIcon } from "element-plus";
import type { Course, Category, LearningPath } from "@/types";
import { getCourseList } from "@/api/course";
import { get } from "@/utils/request";
import CourseCard from "@/components/CourseCard.vue";

const loading = ref(false);
const courses = ref<Course[]>([]);
const categories = ref<Category[]>([]);
const learningPaths = ref<LearningPath[]>([]);

const defaultCover =
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern%20gradient&image_size=landscape_16_9";
const defaultPathCover =
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=learning%20path%20journey%20abstract%20illustration&image_size=landscape_16_9";

const hotCourses = ref<Course[]>([]);
const newCourses = ref<Course[]>([]);
const featuredCourses = ref<any[]>([]);

const bgColors = [
  "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
  "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
];

function getCategoryIcon(category: Category) {
  const icons = ["💻", "📊", "🎨", "🎵", "📚", "💰"];
  return icons[Math.floor(Math.random() * icons.length)];
}

async function fetchData() {
  loading.value = true;
  try {
    const [coursesData, categoriesData, pathsData] = await Promise.all([
      getCourseList({ limit: 20 }),
      get<Category[]>("/categories"),
      get<LearningPath[]>("/learning-paths?featured=true"),
    ]);
    courses.value = coursesData.courses || coursesData;
    categories.value = categoriesData;
    learningPaths.value = pathsData.slice(0, 4);

    hotCourses.value = [...courses.value]
      .sort((a, b) => b.studentCount - a.studentCount)
      .slice(0, 8);

    newCourses.value = [...courses.value]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 8);

    featuredCourses.value = courses.value.slice(0, 3).map((course, index) => ({
      ...course,
      bg: bgColors[index],
      courseId: course.id,
    }));
  } catch (error) {
    console.error("Failed to fetch data:", error);
    mockData();
  } finally {
    loading.value = false;
  }
}

function mockData() {
  hotCourses.value = [
    {
      id: "1",
      title: "Vue3 + TypeScript 实战开发",
      description: "从零开始学习Vue3组合式API",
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
      description: "掌握React最新特性",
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
      description: "从零基础到精通数据分析",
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
      description: "用户体验设计核心概念",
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
  ];
  newCourses.value = hotCourses.value.slice().reverse();
  categories.value = [
    {
      id: "1",
      name: "编程开发",
      description: "",
      sortOrder: 1,
      createdAt: "",
      updatedAt: "",
      _count: { courses: 12 },
    },
    {
      id: "2",
      name: "数据分析",
      description: "",
      sortOrder: 2,
      createdAt: "",
      updatedAt: "",
      _count: { courses: 8 },
    },
    {
      id: "3",
      name: "设计创意",
      description: "",
      sortOrder: 3,
      createdAt: "",
      updatedAt: "",
      _count: { courses: 6 },
    },
  ];
}

onMounted(() => {
  fetchData();
});
</script>

<style lang="scss" scoped>
.home {
  min-height: calc(100vh - 64px);
  display: flex;
  flex-direction: column;
}

.banner-section {
  margin-bottom: 48px;

  :deep(.el-carousel__container) {
    width: 100%;
  }
}

.banner-slide {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.banner-content {
  max-width: 1400px;
  width: 100%;
  padding: 0 48px;
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 48px;
  align-items: center;
}

.banner-text {
  color: #fff;

  h2 {
    font-size: 42px;
    font-weight: 600;
    margin: 0 0 16px 0;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  p {
    font-size: 18px;
    opacity: 0.9;
    margin: 0 0 32px 0;
  }
}

.banner-image {
  .course-cover {
    width: 100%;
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  }
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px 64px;
  width: 100%;
}

.section {
  margin-bottom: 64px;

  &:last-child {
    margin-bottom: 0;
  }
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;

  .section-title {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;

    .el-icon {
      color: #409eff;
    }
  }

  .more-link {
    color: #909399;
    font-size: 14px;
    text-decoration: none;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: color 0.2s;

    &:hover {
      color: #409eff;
    }
  }
}

.course-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.path-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

.path-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
  cursor: pointer;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
}

.path-cover {
  position: relative;
  height: 140px;
  overflow: hidden;

  :deep(.el-image) {
    width: 100%;
    height: 100%;
  }

  .path-info-overlay {
    position: absolute;
    bottom: 12px;
    right: 12px;

    .path-course-count {
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
    }
  }
}

.path-content {
  padding: 16px;

  .path-title {
    font-size: 15px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 8px 0;
  }

  .path-desc {
    font-size: 13px;
    color: #909399;
    margin: 0 0 12px 0;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .path-footer {
    display: flex;
    align-items: center;

    .enrollment-count {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      color: #909399;

      .el-icon {
        color: #c0c4cc;
      }
    }
  }
}

.categories-section {
  .section-title {
    text-align: center;
    margin-bottom: 32px;
  }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}

.category-item {
  background: #fff;
  padding: 24px 16px;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
  }

  .category-icon {
    font-size: 40px;
    margin-bottom: 12px;
  }

  .category-name {
    font-size: 15px;
    font-weight: 500;
    color: #303133;
    margin: 0 0 4px 0;
  }

  .category-count {
    font-size: 12px;
    color: #909399;
  }
}

@media (max-width: 1200px) {
  .course-grid,
  .path-grid {
    grid-template-columns: repeat(3, 1fr);
  }
  .category-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 768px) {
  .course-grid,
  .path-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .banner-content {
    grid-template-columns: 1fr;
    padding: 0 24px;

    .banner-image {
      display: none;
    }
  }
}
</style>
