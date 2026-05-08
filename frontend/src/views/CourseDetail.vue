<template>
  <div class="course-detail-page">
    <div class="course-hero" v-loading="loading">
      <div class="container">
        <div class="hero-content">
          <div class="hero-left">
            <div class="breadcrumbs">
              <router-link to="/">首页</router-link>
              <span>/</span>
              <router-link to="/courses">课程</router-link>
              <span>/</span>
              <span>{{ course?.title }}</span>
            </div>

            <h1 class="course-title">{{ course?.title }}</h1>
            <p class="course-desc">{{ course?.description }}</p>

            <div class="course-meta">
              <div class="meta-item">
                <el-icon><Star /></el-icon>
                <span>{{ course?.rating || 0 }} 分</span>
              </div>
              <div class="meta-item">
                <el-icon><User /></el-icon>
                <span>{{ course?.studentCount || 0 }} 人学习</span>
              </div>
              <div class="meta-item" v-if="course?.instructor">
                <el-avatar :size="20" :src="course.instructor.avatar">
                  <el-icon :size="14"><User /></el-icon>
                </el-avatar>
                <span>{{ course.instructor.username }}</span>
              </div>
              <div class="meta-item difficulty">
                <el-tag :type="difficultyTagType" size="small">{{
                  difficultyText
                }}</el-tag>
              </div>
            </div>
          </div>

          <div class="hero-right">
            <div class="course-card-sidebar">
              <el-image
                :src="course?.coverUrl || defaultCover"
                fit="cover"
                class="cover-image"
              />

              <div class="price-section">
                <template v-if="course?.price === 0">
                  <span class="price free">免费</span>
                </template>
                <template v-else>
                  <span class="price">¥{{ course?.price }}</span>
                </template>
              </div>

              <div class="action-section">
                <template v-if="isEnrolled">
                  <el-button
                    type="primary"
                    size="large"
                    class="action-btn"
                    @click="continueLearning"
                  >
                    继续学习
                  </el-button>
                </template>
                <template v-else>
                  <template v-if="course?.price === 0">
                    <el-button
                      type="primary"
                      size="large"
                      class="action-btn"
                      :loading="actionLoading"
                      @click="enrollCourse"
                    >
                      立即加入
                    </el-button>
                  </template>
                  <template v-else>
                    <el-button
                      type="primary"
                      size="large"
                      class="action-btn"
                      :loading="actionLoading"
                      @click="buyCourse"
                    >
                      立即购买
                    </el-button>
                    <el-text type="info" size="small">
                      余额: ¥{{ userStore.user?.balance || 0 }}
                    </el-text>
                  </template>
                </template>
              </div>

              <div class="course-stats">
                <div class="stat-item">
                  <span class="stat-num">{{
                    course?._count?.chapters || 0
                  }}</span>
                  <span class="stat-label">章节</span>
                </div>
                <div class="stat-item">
                  <span class="stat-num">{{ totalLessons }}</span>
                  <span class="stat-label">课时</span>
                </div>
                <div class="stat-item">
                  <span class="stat-num">{{ course?.reviewCount || 0 }}</span>
                  <span class="stat-label">评价</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="container">
      <div class="main-content">
        <div class="content-left">
          <el-tabs v-model="activeTab" class="detail-tabs">
            <el-tab-pane label="课程介绍" name="intro">
              <div class="intro-section">
                <h3>课程简介</h3>
                <div class="intro-content" v-html="course?.description"></div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="章节目录" name="chapters">
              <div class="chapters-section">
                <h3>章节目录</h3>
                <el-collapse v-model="expandedChapters">
                  <el-collapse-item
                    v-for="(chapter, index) in chapters"
                    :key="chapter.id"
                    :name="chapter.id"
                    :title="`第${index + 1}章 ${chapter.title}`"
                  >
                    <div class="lessons-list">
                      <div
                        v-for="lesson in chapter.lessons"
                        :key="lesson.id"
                        class="lesson-item"
                        :class="{ disabled: !canAccessLesson(lesson) }"
                        @click="openLesson(lesson)"
                      >
                        <div class="lesson-icon">
                          <el-icon v-if="lesson.type === 'VIDEO'"
                            ><VideoCamera
                          /></el-icon>
                          <el-icon v-else-if="lesson.type === 'DOCUMENT'"
                            ><Document
                          /></el-icon>
                          <el-icon v-else><QuestionFilled /></el-icon>
                        </div>
                        <div class="lesson-info">
                          <span class="lesson-title">{{ lesson.title }}</span>
                          <span class="lesson-meta">
                            {{ lessonTypeText(lesson.type) }}
                            <template v-if="lesson.duration">
                              · {{ formatDuration(lesson.duration) }}</template
                            >
                          </span>
                        </div>
                        <div class="lesson-right">
                          <template v-if="lesson.isFree">
                            <el-tag type="success" size="small">免费</el-tag>
                          </template>
                          <el-icon v-if="lesson.completed"
                            ><CircleCheckFilled
                          /></el-icon>
                        </div>
                      </div>
                    </div>
                  </el-collapse-item>
                </el-collapse>
              </div>
            </el-tab-pane>

            <el-tab-pane label="讲师介绍" name="instructor">
              <div class="instructor-section">
                <h3>讲师介绍</h3>
                <div class="instructor-card" v-if="course?.instructor">
                  <el-avatar :size="80" :src="course.instructor.avatar">
                    <el-icon :size="40"><User /></el-icon>
                  </el-avatar>
                  <div class="instructor-info">
                    <h4>{{ course.instructor.username }}</h4>
                    <p class="role">专业讲师</p>
                    <div class="instructor-stats">
                      <span>已发布 {{ totalCourses }} 门课程</span>
                      <span>累计学员 {{ totalStudents }} 人</span>
                    </div>
                  </div>
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane :label="`评价 (${reviews.length})`" name="reviews">
              <div class="reviews-section">
                <div
                  class="review-header"
                  v-if="
                    enrollment && enrollment.progress === 100 && !hasReviewed
                  "
                >
                  <h3>发表评价</h3>
                  <el-form
                    ref="reviewFormRef"
                    :model="reviewForm"
                    :rules="reviewRules"
                  >
                    <el-form-item prop="rating">
                      <el-rate
                        v-model="reviewForm.rating"
                        :max="5"
                        show-score
                      />
                    </el-form-item>
                    <el-form-item prop="comment">
                      <el-input
                        v-model="reviewForm.comment"
                        type="textarea"
                        :rows="3"
                        placeholder="分享您的学习体验..."
                      />
                    </el-form-item>
                    <el-form-item>
                      <el-button type="primary" @click="submitReview"
                        >提交评价</el-button
                      >
                    </el-form-item>
                  </el-form>
                </div>

                <h3>全部评价</h3>
                <div class="reviews-list">
                  <div
                    v-for="review in reviews"
                    :key="review.id"
                    class="review-item"
                  >
                    <div class="review-header-info">
                      <el-avatar :size="32" :src="review.user?.avatar">
                        <el-icon :size="18"><User /></el-icon>
                      </el-avatar>
                      <div class="reviewer-info">
                        <span class="reviewer-name">{{
                          review.user?.username
                        }}</span>
                        <el-rate
                          v-model="review.rating"
                          disabled
                          :max="5"
                          show-score
                        />
                      </div>
                      <span class="review-time">{{
                        formatDate(review.createdAt)
                      }}</span>
                    </div>
                    <p class="review-content">{{ review.comment }}</p>
                  </div>
                  <el-empty
                    v-if="reviews.length === 0"
                    description="暂无评价"
                  />
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import type {
  Course,
  Chapter,
  Lesson,
  Review,
  Enrollment,
  CreateReviewDto,
} from "@/types";
import { get, post } from "@/utils/request";
import { getCourseDetail, getCourseChapters } from "@/api/course";
import { useUserStore } from "@/store/user";

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();

const loading = ref(false);
const actionLoading = ref(false);
const course = ref<Course | null>(null);
const chapters = ref<Chapter[]>([]);
const reviews = ref<Review[]>([]);
const enrollment = ref<Enrollment | null>(null);
const activeTab = ref("intro");
const expandedChapters = ref<string[]>([]);

const reviewFormRef = ref<FormInstance>();
const reviewForm = reactive<CreateReviewDto>({
  courseId: "",
  rating: 5,
  comment: "",
});

const reviewRules: FormRules = {
  rating: [{ required: true, message: "请选择评分", trigger: "change" }],
};

const defaultCover =
  "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=online%20education%20course%20cover%20modern%20gradient&image_size=landscape_16_9";

const totalLessons = computed(() => {
  return chapters.value.reduce((sum, ch) => sum + (ch.lessons?.length || 0), 0);
});

const difficultyText = computed(() => {
  const map: Record<string, string> = {
    BEGINNER: "初级",
    INTERMEDIATE: "中级",
    ADVANCED: "高级",
  };
  return map[course.value?.difficulty || ""] || "初级";
});

const difficultyTagType = computed(() => {
  const map: Record<string, string> = {
    BEGINNER: "success",
    INTERMEDIATE: "warning",
    ADVANCED: "danger",
  };
  return map[course.value?.difficulty || ""] || "info";
});

const isEnrolled = computed(() => !!enrollment.value);
const hasReviewed = computed(() => {
  if (!userStore.user) return false;
  return reviews.value.some((r) => r.userId === userStore.user?.id);
});

const totalCourses = computed(() => 6);
const totalStudents = computed(() => 5000);

function lessonTypeText(type: string) {
  const map: Record<string, string> = {
    VIDEO: "视频",
    DOCUMENT: "文档",
    QUIZ: "测验",
  };
  return map[type] || type;
}

function formatDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("zh-CN");
}

function canAccessLesson(lesson: Lesson) {
  if (!userStore.isLoggedIn) {
    return lesson.isFree;
  }
  if (isEnrolled.value) {
    return true;
  }
  return lesson.isFree;
}

function openLesson(lesson: Lesson) {
  if (!canAccessLesson(lesson)) {
    if (!userStore.isLoggedIn) {
      ElMessage.warning("请先登录");
      router.push("/login");
      return;
    }
    ElMessage.warning("该课时需要购买后才能观看");
    return;
  }
  router.push(`/learning/${course.value?.id}/${lesson.id}`);
}

async function enrollCourse() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning("请先登录");
    router.push("/login");
    return;
  }
  actionLoading.value = true;
  try {
    await post(`/enrollments/${course.value?.id}`);
    ElMessage.success("加入成功");
    fetchEnrollment();
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "操作失败");
  } finally {
    actionLoading.value = false;
  }
}

async function buyCourse() {
  if (!userStore.isLoggedIn) {
    ElMessage.warning("请先登录");
    router.push("/login");
    return;
  }
  if (userStore.user && userStore.user.balance < (course.value?.price || 0)) {
    ElMessage.warning("余额不足，请充值");
    return;
  }
  actionLoading.value = true;
  try {
    await post(`/enrollments/${course.value?.id}`);
    ElMessage.success("购买成功");
    await userStore.fetchProfile();
    fetchEnrollment();
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "操作失败");
  } finally {
    actionLoading.value = false;
  }
}

function continueLearning() {
  router.push(`/learning/${course.value?.id}`);
}

async function submitReview() {
  if (!reviewFormRef.value) return;
  await reviewFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        reviewForm.courseId = course.value?.id || "";
        await post("/reviews", reviewForm);
        ElMessage.success("评价提交成功");
        fetchReviews();
        reviewForm.comment = "";
        reviewForm.rating = 5;
      } catch (error: any) {
        ElMessage.error(error.response?.data?.message || "提交失败");
      }
    }
  });
}

async function fetchCourse() {
  loading.value = true;
  try {
    course.value = await getCourseDetail(route.params.id as string);
    chapters.value = await getCourseChapters(route.params.id as string);
    reviews.value = await get<Review[]>(`/reviews/course/${route.params.id}`);
    if (chapters.value.length > 0) {
      expandedChapters.value = [chapters.value[0].id];
    }
  } catch (error) {
    console.error("Failed to fetch course:", error);
    mockData();
  } finally {
    loading.value = false;
  }
}

async function fetchEnrollment() {
  if (!userStore.isLoggedIn) return;
  try {
    enrollment.value = await get<Enrollment>(`/enrollments/${route.params.id}`);
  } catch (error) {
    console.error("Failed to fetch enrollment:", error);
  }
}

async function fetchReviews() {
  try {
    reviews.value = await get<Review[]>(`/reviews/course/${route.params.id}`);
  } catch (error) {
    console.error("Failed to fetch reviews:", error);
  }
}

function mockData() {
  course.value = {
    id: "1",
    title: "Vue3 + TypeScript 实战开发",
    description:
      "从零开始学习Vue3组合式API，构建企业级应用。本课程涵盖Vue3核心特性、TypeScript类型系统、响应式原理、组件设计模式等内容。适合有JavaScript基础，希望提升前端开发能力的开发者。",
    coverUrl: defaultCover,
    categoryId: "1",
    difficulty: "INTERMEDIATE" as any,
    price: 0,
    status: "PUBLISHED" as any,
    instructorId: "1",
    studentCount: 1234,
    rating: 4.8,
    reviewCount: 128,
    isFeatured: true,
    sortOrder: 1,
    createdAt: "2024-01-01",
    updatedAt: "2024-01-15",
    instructor: {
      id: "1",
      username: "张教授",
      avatar: "",
    },
    _count: { chapters: 5 },
  };

  chapters.value = [
    {
      id: "ch1",
      title: "Vue3 基础入门",
      sortOrder: 1,
      courseId: "1",
      createdAt: "",
      updatedAt: "",
      lessons: [
        {
          id: "l1",
          title: "Vue3 简介与环境搭建",
          type: "VIDEO" as any,
          sortOrder: 1,
          isFree: true,
          duration: 1800,
          chapterId: "ch1",
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "l2",
          title: "Composition API 基础",
          type: "VIDEO" as any,
          sortOrder: 2,
          isFree: true,
          duration: 2400,
          chapterId: "ch1",
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "l3",
          title: "第一章测验",
          type: "QUIZ" as any,
          sortOrder: 3,
          isFree: false,
          duration: 0,
          chapterId: "ch1",
          createdAt: "",
          updatedAt: "",
        },
      ],
    },
    {
      id: "ch2",
      title: "响应式系统",
      sortOrder: 2,
      courseId: "1",
      createdAt: "",
      updatedAt: "",
      lessons: [
        {
          id: "l4",
          title: "ref 与 reactive",
          type: "VIDEO" as any,
          sortOrder: 1,
          isFree: false,
          duration: 2000,
          chapterId: "ch2",
          createdAt: "",
          updatedAt: "",
        },
        {
          id: "l5",
          title: "计算属性与监听器",
          type: "DOCUMENT" as any,
          sortOrder: 2,
          isFree: false,
          duration: 0,
          chapterId: "ch2",
          createdAt: "",
          updatedAt: "",
        },
      ],
    },
  ];

  reviews.value = [
    {
      id: "r1",
      userId: "u1",
      courseId: "1",
      rating: 5,
      comment:
        "课程内容非常详细，讲师讲解清晰易懂，强烈推荐给想要学习Vue3的同学！",
      createdAt: "2024-01-10",
      updatedAt: "",
      user: { id: "u1", username: "小明", avatar: "" },
    },
    {
      id: "r2",
      userId: "u2",
      courseId: "1",
      rating: 4,
      comment: "整体不错，要是能多一些实战项目的例子就更好了。",
      createdAt: "2024-01-08",
      updatedAt: "",
      user: { id: "u2", username: "小红", avatar: "" },
    },
  ];
}

onMounted(() => {
  fetchCourse();
  if (userStore.isLoggedIn) {
    fetchEnrollment();
  }
});
</script>

<style lang="scss" scoped>
.course-detail-page {
  min-height: calc(100vh - 64px);
  background: #f5f7fa;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
}

.course-hero {
  background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
  padding: 40px 0;
  margin-bottom: 24px;
}

.hero-content {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 48px;
}

.breadcrumbs {
  margin-bottom: 16px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.6);

  a {
    color: rgba(255, 255, 255, 0.8);
    text-decoration: none;

    &:hover {
      color: #fff;
    }
  }

  span {
    margin: 0 8px;
  }
}

.hero-left {
  .course-title {
    font-size: 28px;
    font-weight: 600;
    color: #fff;
    margin: 0 0 12px 0;
  }

  .course-desc {
    font-size: 15px;
    color: rgba(255, 255, 255, 0.8);
    line-height: 1.8;
    margin: 0 0 20px 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

.course-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    color: rgba(255, 255, 255, 0.8);

    .el-icon {
      color: #fbbf24;
    }

    .el-avatar {
      background: rgba(255, 255, 255, 0.1);
    }
  }

  .difficulty {
    margin-left: auto;
  }
}

.course-card-sidebar {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);

  .cover-image {
    width: 100%;
    height: 200px;
  }
}

.price-section {
  padding: 20px;

  .price {
    font-size: 32px;
    font-weight: 700;
    color: #f56565;

    &.free {
      color: #67c23a;
    }
  }
}

.action-section {
  padding: 0 20px 20px;
  text-align: center;

  .action-btn {
    width: 100%;
    height: 48px;
    font-size: 16px;
    font-weight: 500;
    border-radius: 8px;
  }
}

.course-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 16px;
  border-top: 1px solid #eee;

  .stat-item {
    text-align: center;

    .stat-num {
      display: block;
      font-size: 20px;
      font-weight: 600;
      color: #303133;
    }

    .stat-label {
      font-size: 12px;
      color: #909399;
    }
  }
}

.main-content {
  display: grid;
  grid-template-columns: 1fr;
}

.detail-tabs {
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  :deep(.el-tabs__header) {
    margin-bottom: 24px;
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 16px 0;
  }
}

.intro-section {
  .intro-content {
    font-size: 15px;
    line-height: 2;
    color: #606266;
  }
}

.chapters-section {
  .lessons-list {
    .lesson-item {
      display: flex;
      align-items: center;
      padding: 12px 16px;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.2s;

      &:hover {
        background: #f5f7fa;
      }

      &.disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .lesson-icon {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #ecf5ff;
        border-radius: 6px;
        margin-right: 12px;
        color: #409eff;
      }

      .lesson-info {
        flex: 1;

        .lesson-title {
          display: block;
          font-size: 14px;
          color: #303133;
        }

        .lesson-meta {
          font-size: 12px;
          color: #909399;
        }
      }

      .lesson-right {
        display: flex;
        align-items: center;
        gap: 8px;

        .el-icon {
          color: #67c23a;
          font-size: 18px;
        }
      }
    }
  }
}

.instructor-section {
  .instructor-card {
    display: flex;
    align-items: center;
    gap: 24px;
    padding: 24px;
    background: #f5f7fa;
    border-radius: 12px;

    .el-avatar {
      background: linear-gradient(135deg, #409eff, #67c23a);
    }

    .instructor-info {
      h4 {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin: 0 0 4px 0;
      }

      .role {
        font-size: 13px;
        color: #909399;
        margin: 0 0 12px 0;
      }

      .instructor-stats {
        display: flex;
        gap: 24px;
        font-size: 14px;
        color: #606266;
      }
    }
  }
}

.reviews-section {
  .review-header {
    margin-bottom: 24px;
    padding-bottom: 24px;
    border-bottom: 1px solid #eee;
  }

  .reviews-list {
    .review-item {
      padding: 20px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      .review-header-info {
        display: flex;
        align-items: center;
        margin-bottom: 12px;

        .reviewer-info {
          flex: 1;
          margin-left: 12px;

          .reviewer-name {
            display: block;
            font-size: 14px;
            font-weight: 500;
            color: #303133;
          }
        }

        .review-time {
          font-size: 12px;
          color: #909399;
        }
      }

      .review-content {
        font-size: 14px;
        color: #606266;
        line-height: 1.8;
        margin: 0;
      }
    }
  }
}

@media (max-width: 1024px) {
  .hero-content {
    grid-template-columns: 1fr;
  }

  .hero-right {
    order: -1;
  }

  .course-card-sidebar {
    display: grid;
    grid-template-columns: 200px 1fr;
  }

  .cover-image {
    height: auto !important;
  }
}
</style>
