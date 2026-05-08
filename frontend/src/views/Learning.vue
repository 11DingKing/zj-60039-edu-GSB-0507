<template>
  <div class="learning-page">
    <div class="learning-layout">
      <div class="sidebar">
        <div class="sidebar-header">
          <h3 class="course-title">{{ course?.title }}</h3>
          <div class="progress-info" v-if="enrollment">
            <el-progress
              :percentage="enrollment.progress"
              :stroke-width="8"
              :color="progressColor"
            />
            <span>{{ enrollment.progress }}% 已完成</span>
          </div>
        </div>

        <div class="chapter-list">
          <div
            v-for="(chapter, chapterIndex) in chapters"
            :key="chapter.id"
            class="chapter-item"
          >
            <div class="chapter-header" @click="toggleChapter(chapter.id)">
              <el-icon
                :class="{ rotated: expandedChapters.includes(chapter.id) }"
              >
                <ArrowRight />
              </el-icon>
              <span class="chapter-name"
                >第{{ chapterIndex + 1 }}章 {{ chapter.title }}</span
              >
              <span
                class="chapter-progress"
                v-if="chapter.progress !== undefined"
              >
                {{ chapter.progress }}%
              </span>
            </div>

            <transition name="expand">
              <div
                v-show="expandedChapters.includes(chapter.id)"
                class="lessons"
              >
                <div
                  v-for="lesson in chapter.lessons"
                  :key="lesson.id"
                  class="lesson-item"
                  :class="{
                    active: currentLesson?.id === lesson.id,
                    completed: lesson.completed,
                  }"
                  @click="selectLesson(lesson)"
                >
                  <div class="lesson-icon">
                    <el-icon v-if="lesson.completed" class="completed-icon"
                      ><CircleCheckFilled
                    /></el-icon>
                    <el-icon v-else-if="lesson.type === 'VIDEO'"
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
                    <el-tag v-if="lesson.isFree" type="success" size="small"
                      >免费</el-tag
                    >
                    <el-tag
                      v-else-if="lesson.score !== undefined"
                      type="primary"
                      size="small"
                    >
                      {{ lesson.score }}分
                    </el-tag>
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <div class="main-content" v-loading="loading">
        <template v-if="currentLesson">
          <div class="lesson-header">
            <h2 class="lesson-title">{{ currentLesson.title }}</h2>
            <div class="lesson-actions">
              <el-button
                v-if="canMarkComplete"
                type="primary"
                :loading="markingComplete"
                @click="markComplete"
              >
                标记完成
              </el-button>
            </div>
          </div>

          <div class="lesson-content">
            <template v-if="currentLesson.type === 'VIDEO'">
              <div class="video-player">
                <div class="video-placeholder" v-if="!currentLesson.videoUrl">
                  <el-icon :size="64"><VideoCamera /></el-icon>
                  <p>视频加载中...</p>
                </div>
                <video
                  v-else
                  :src="currentLesson.videoUrl"
                  controls
                  class="video-element"
                ></video>
              </div>
            </template>

            <template v-else-if="currentLesson.type === 'DOCUMENT'">
              <div
                class="document-content"
                v-html="currentLesson.documentContent"
              >
                <p v-if="!currentLesson.documentContent">文档内容加载中...</p>
              </div>
            </template>

            <template v-else-if="currentLesson.type === 'QUIZ'">
              <div class="quiz-content">
                <div v-if="quizCompleted" class="quiz-result">
                  <el-icon
                    :size="80"
                    class="result-icon"
                    :class="quizPassed ? 'success' : 'error'"
                  >
                    <CircleCheckFilled v-if="quizPassed" />
                    <CircleCloseFilled v-else />
                  </el-icon>
                  <h3 :class="{ success: quizPassed, error: !quizPassed }">
                    {{ quizPassed ? "恭喜通过！" : "未通过，请重试" }}
                  </h3>
                  <p>得分：{{ quizScore }} / {{ quizQuestions.length }}</p>
                  <el-button type="primary" @click="resetQuiz"
                    >重新测验</el-button
                  >
                </div>

                <div v-else class="quiz-questions">
                  <div
                    v-for="(question, qIndex) in quizQuestions"
                    :key="question.id"
                    class="question-item"
                  >
                    <div class="question-header">
                      <span class="question-number">第{{ qIndex + 1 }}题</span>
                      <span v-if="quizAnswers[question.id]" class="answered-tag"
                        >已作答</span
                      >
                    </div>
                    <p class="question-text">{{ question.question }}</p>
                    <div class="options">
                      <div
                        v-for="(option, oIndex) in optionsList(question)"
                        :key="oIndex"
                        class="option-item"
                        :class="{
                          selected: quizAnswers[question.id] === option.key,
                        }"
                        @click="selectAnswer(question.id, option.key)"
                      >
                        <span class="option-label">{{ option.key }}</span>
                        <span class="option-text">{{ option.value }}</span>
                      </div>
                    </div>
                  </div>

                  <div class="quiz-actions">
                    <el-button
                      type="primary"
                      size="large"
                      :loading="submittingQuiz"
                      :disabled="!allAnswered"
                      @click="submitQuiz"
                    >
                      提交测验
                    </el-button>
                  </div>
                </div>
              </div>
            </template>
          </div>

          <div class="lesson-nav">
            <el-button
              :disabled="!previousLesson"
              @click="selectLesson(previousLesson!)"
            >
              <el-icon><ArrowLeft /></el-icon>
              上一节
            </el-button>
            <el-button
              type="primary"
              :disabled="!nextLesson"
              @click="selectLesson(nextLesson!)"
            >
              下一节
              <el-icon><ArrowRight /></el-icon>
            </el-button>
          </div>
        </template>

        <template v-else>
          <div class="empty-content">
            <el-empty description="请从左侧选择课时开始学习" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import type {
  Course,
  Chapter,
  Lesson,
  QuizQuestion,
  Enrollment,
  SubmitQuizDto,
} from "@/types";
import { getCourseDetail, getCourseChapters } from "@/api/course";
import { get, post } from "@/utils/request";

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const markingComplete = ref(false);
const submittingQuiz = ref(false);

const course = ref<Course | null>(null);
const chapters = ref<Chapter[]>([]);
const enrollment = ref<Enrollment | null>(null);
const currentLesson = ref<Lesson | null>(null);
const quizQuestions = ref<QuizQuestion[]>([]);
const expandedChapters = ref<string[]>([]);

const quizAnswers = reactive<Record<string, string>>({});
const quizCompleted = ref(false);
const quizPassed = ref(false);
const quizScore = ref(0);

const progressColor = computed(() => {
  if (!enrollment.value) return "#409eff";
  if (enrollment.value.progress >= 100) return "#67c23a";
  if (enrollment.value.progress >= 50) return "#e6a23c";
  return "#409eff";
});

const canMarkComplete = computed(() => {
  if (!currentLesson.value) return false;
  if (currentLesson.value.type === "QUIZ") return false;
  return !currentLesson.value.completed;
});

const previousLesson = computed(() => {
  const allLessons = getAllLessons();
  const currentIndex = allLessons.findIndex(
    (l) => l.id === currentLesson.value?.id,
  );
  return currentIndex > 0 ? allLessons[currentIndex - 1] : null;
});

const nextLesson = computed(() => {
  const allLessons = getAllLessons();
  const currentIndex = allLessons.findIndex(
    (l) => l.id === currentLesson.value?.id,
  );
  return currentIndex >= 0 && currentIndex < allLessons.length - 1
    ? allLessons[currentIndex + 1]
    : null;
});

const allAnswered = computed(() => {
  return quizQuestions.value.every((q) => quizAnswers[q.id]);
});

function getAllLessons(): Lesson[] {
  const lessons: Lesson[] = [];
  chapters.value.forEach((chapter) => {
    if (chapter.lessons) {
      lessons.push(...chapter.lessons);
    }
  });
  return lessons;
}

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

function optionsList(question: QuizQuestion) {
  return [
    { key: "A", value: question.optionA },
    { key: "B", value: question.optionB },
    { key: "C", value: question.optionC },
    { key: "D", value: question.optionD },
  ];
}

function toggleChapter(chapterId: string) {
  const index = expandedChapters.value.indexOf(chapterId);
  if (index > -1) {
    expandedChapters.value.splice(index, 1);
  } else {
    expandedChapters.value.push(chapterId);
  }
}

function selectLesson(lesson: Lesson) {
  currentLesson.value = lesson;
  router.push(`/learning/${route.params.courseId}/${lesson.id}`);

  const chapter = chapters.value.find((ch) =>
    ch.lessons?.some((l) => l.id === lesson.id),
  );
  if (chapter && !expandedChapters.value.includes(chapter.id)) {
    expandedChapters.value.push(chapter.id);
  }

  if (lesson.type === "QUIZ") {
    fetchQuizQuestions(lesson.id);
  }

  quizCompleted.value = false;
  Object.keys(quizAnswers).forEach((key) => delete quizAnswers[key]);
}

async function markComplete() {
  if (!currentLesson.value) return;
  markingComplete.value = true;
  try {
    await post("/progress/complete", {
      lessonId: currentLesson.value.id,
      duration: 300,
    });
    currentLesson.value.completed = true;
    ElMessage.success("已标记完成");
    fetchEnrollment();
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "操作失败");
  } finally {
    markingComplete.value = false;
  }
}

function selectAnswer(questionId: string, answer: string) {
  quizAnswers[questionId] = answer;
}

async function fetchQuizQuestions(lessonId: string) {
  try {
    quizQuestions.value = await get<QuizQuestion[]>(`/quiz/lesson/${lessonId}`);
  } catch (error) {
    console.error("Failed to fetch quiz questions:", error);
    quizQuestions.value = [
      {
        id: "q1",
        question: "Vue3 中推荐使用的 API 是？",
        optionA: "Options API",
        optionB: "Composition API",
        optionC: "Class API",
        optionD: "Function API",
        correctAnswer: "B",
        sortOrder: 1,
        lessonId: "",
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "q2",
        question: "以下哪个是 Vue3 的响应式 API？",
        optionA: "useState",
        optionB: "ref",
        optionC: "useEffect",
        optionD: "useContext",
        correctAnswer: "B",
        sortOrder: 2,
        lessonId: "",
        createdAt: "",
        updatedAt: "",
      },
    ];
  }
}

async function submitQuiz() {
  submittingQuiz.value = true;
  try {
    const answers: SubmitQuizDto = {
      lessonId: currentLesson.value?.id || "",
      answers: Object.entries(quizAnswers).map(
        ([questionId, selectedAnswer]) => ({
          questionId,
          selectedAnswer,
        }),
      ),
    };

    const result = await post("/quiz/submit", answers);
    quizScore.value = result.correctCount || 0;
    quizPassed.value =
      result.passed || quizScore.value === quizQuestions.value.length;
    quizCompleted.value = true;

    if (currentLesson.value) {
      currentLesson.value.completed = quizPassed.value;
      currentLesson.value.score = quizScore.value;
    }

    if (quizPassed.value) {
      ElMessage.success("测验通过！");
    } else {
      ElMessage.warning("测验未通过，请重试");
    }
  } catch (error: any) {
    const correctCount = quizQuestions.value.filter(
      (q) => quizAnswers[q.id] === q.correctAnswer,
    ).length;
    quizScore.value = correctCount;
    quizPassed.value = correctCount === quizQuestions.value.length;
    quizCompleted.value = true;

    if (quizPassed.value) {
      ElMessage.success("测验通过！");
    } else {
      ElMessage.warning(
        `测验未通过，正确 ${correctCount}/${quizQuestions.value.length} 题`,
      );
    }
  } finally {
    submittingQuiz.value = false;
  }
}

function resetQuiz() {
  quizCompleted.value = false;
  quizPassed.value = false;
  quizScore.value = 0;
  Object.keys(quizAnswers).forEach((key) => delete quizAnswers[key]);
}

async function fetchCourse() {
  loading.value = true;
  try {
    course.value = await getCourseDetail(route.params.courseId as string);
    chapters.value = await getCourseChapters(route.params.courseId as string);

    if (chapters.value.length > 0) {
      expandedChapters.value = [chapters.value[0].id];
    }

    const lessonId = route.params.lessonId as string;
    if (lessonId) {
      const allLessons = getAllLessons();
      const lesson = allLessons.find((l) => l.id === lessonId);
      if (lesson) {
        currentLesson.value = lesson;
        if (lesson.type === "QUIZ") {
          fetchQuizQuestions(lesson.id);
        }
      }
    } else if (chapters.value[0]?.lessons?.[0]) {
      const firstLesson = chapters.value[0].lessons[0];
      currentLesson.value = firstLesson;
      router.push(`/learning/${route.params.courseId}/${firstLesson.id}`, {
        replace: true,
      });
    }
  } catch (error) {
    console.error("Failed to fetch course:", error);
    mockData();
  } finally {
    loading.value = false;
  }
}

async function fetchEnrollment() {
  try {
    enrollment.value = await get<Enrollment>(
      `/enrollments/${route.params.courseId}`,
    );
  } catch (error) {
    console.error("Failed to fetch enrollment:", error);
  }
}

function mockData() {
  course.value = {
    id: "1",
    title: "Vue3 + TypeScript 实战开发",
    description: "",
    coverUrl: "",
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
    createdAt: "",
    updatedAt: "",
  };

  chapters.value = [
    {
      id: "ch1",
      title: "Vue3 基础入门",
      sortOrder: 1,
      courseId: "1",
      createdAt: "",
      updatedAt: "",
      progress: 67,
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
          completed: true,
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
          completed: true,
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
      progress: 0,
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

  enrollment.value = {
    id: "e1",
    userId: "u1",
    courseId: "1",
    progress: 40,
    createdAt: "",
    updatedAt: "",
  };

  const lessonId = route.params.lessonId as string;
  const allLessons = getAllLessons();
  if (lessonId) {
    const lesson = allLessons.find((l) => l.id === lessonId);
    if (lesson) {
      currentLesson.value = lesson;
    }
  } else if (allLessons.length > 0) {
    currentLesson.value = allLessons[0];
  }

  if (chapters.value.length > 0) {
    expandedChapters.value = [chapters.value[0].id];
  }
}

watch(
  () => route.params.lessonId,
  (lessonId) => {
    if (lessonId) {
      const allLessons = getAllLessons();
      const lesson = allLessons.find((l) => l.id === lessonId);
      if (lesson) {
        currentLesson.value = lesson;
        if (lesson.type === "QUIZ") {
          fetchQuizQuestions(lesson.id);
        }
        quizCompleted.value = false;
        Object.keys(quizAnswers).forEach((key) => delete quizAnswers[key]);
      }
    }
  },
);

onMounted(() => {
  fetchCourse();
  fetchEnrollment();
});
</script>

<style lang="scss" scoped>
.learning-page {
  height: calc(100vh - 64px);
  overflow: hidden;
}

.learning-layout {
  display: flex;
  height: 100%;
}

.sidebar {
  width: 320px;
  background: #fff;
  border-right: 1px solid #eee;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #eee;

  .course-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 12px 0;
    line-height: 1.5;
  }

  .progress-info {
    .el-progress {
      margin-bottom: 8px;
    }

    span {
      font-size: 12px;
      color: #909399;
    }
  }
}

.chapter-list {
  flex: 1;
  overflow-y: auto;
}

.chapter-item {
  .chapter-header {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background: #f5f7fa;
    }

    .el-icon {
      margin-right: 8px;
      color: #c0c4cc;
      transition: transform 0.2s;

      &.rotated {
        transform: rotate(90deg);
      }
    }

    .chapter-name {
      flex: 1;
      font-size: 14px;
      font-weight: 500;
      color: #303133;
    }

    .chapter-progress {
      font-size: 12px;
      color: #409eff;
    }
  }
}

.lessons {
  background: #fafafa;
}

.lesson-item {
  display: flex;
  align-items: center;
  padding: 10px 16px 10px 40px;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #ecf5ff;
  }

  &.active {
    background: #ecf5ff;
    border-left: 3px solid #409eff;
  }

  &.completed {
    .lesson-icon {
      .completed-icon {
        color: #67c23a;
      }
    }

    .lesson-title {
      color: #67c23a;
    }
  }

  .lesson-icon {
    width: 20px;
    height: 20px;
    margin-right: 10px;
    color: #909399;
    display: flex;
    align-items: center;
    justify-content: center;

    .completed-icon {
      font-size: 18px;
    }
  }

  .lesson-info {
    flex: 1;
    min-width: 0;

    .lesson-title {
      display: block;
      font-size: 13px;
      color: #303133;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .lesson-meta {
      font-size: 11px;
      color: #909399;
    }
  }

  .lesson-right {
    margin-left: 8px;
  }
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #f5f7fa;
}

.lesson-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 32px;
  background: #fff;
  border-bottom: 1px solid #eee;

  .lesson-title {
    font-size: 20px;
    font-weight: 600;
    color: #303133;
    margin: 0;
  }
}

.lesson-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px;
}

.video-player {
  max-width: 900px;
  margin: 0 auto;

  .video-placeholder {
    width: 100%;
    height: 500px;
    background: #000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #fff;
    border-radius: 8px;

    p {
      margin-top: 16px;
    }
  }

  .video-element {
    width: 100%;
    border-radius: 8px;
  }
}

.document-content {
  max-width: 900px;
  margin: 0 auto;
  background: #fff;
  padding: 32px;
  border-radius: 12px;
  font-size: 15px;
  line-height: 2;
  color: #303133;
}

.quiz-content {
  max-width: 800px;
  margin: 0 auto;

  .quiz-result {
    text-align: center;
    padding: 60px 20px;
    background: #fff;
    border-radius: 12px;

    .result-icon {
      margin-bottom: 16px;

      &.success {
        color: #67c23a;
      }

      &.error {
        color: #f56565;
      }
    }

    h3 {
      font-size: 24px;
      font-weight: 600;
      margin: 0 0 12px 0;

      &.success {
        color: #67c23a;
      }

      &.error {
        color: #f56565;
      }
    }

    p {
      font-size: 16px;
      color: #606266;
      margin: 0 0 24px 0;
    }
  }

  .quiz-questions {
    .question-item {
      background: #fff;
      padding: 24px;
      border-radius: 12px;
      margin-bottom: 20px;

      .question-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 12px;

        .question-number {
          font-size: 14px;
          font-weight: 600;
          color: #409eff;
        }

        .answered-tag {
          font-size: 12px;
          color: #67c23a;
          background: #f0f9eb;
          padding: 2px 8px;
          border-radius: 4px;
        }
      }

      .question-text {
        font-size: 16px;
        color: #303133;
        margin: 0 0 16px 0;
        line-height: 1.6;
      }

      .options {
        display: flex;
        flex-direction: column;
        gap: 10px;

        .option-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border: 2px solid #e4e7ed;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;

          &:hover {
            border-color: #a0cfff;
            background: #ecf5ff;
          }

          &.selected {
            border-color: #409eff;
            background: #ecf5ff;
          }

          .option-label {
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f5f7fa;
            border-radius: 50%;
            font-weight: 600;
            color: #606266;
            margin-right: 12px;
          }

          &.selected .option-label {
            background: #409eff;
            color: #fff;
          }

          .option-text {
            flex: 1;
            font-size: 14px;
            color: #303133;
          }
        }
      }
    }

    .quiz-actions {
      text-align: center;
      padding: 20px;
    }
  }
}

.lesson-nav {
  display: flex;
  justify-content: space-between;
  padding: 16px 32px;
  background: #fff;
  border-top: 1px solid #eee;
}

.empty-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
}

@media (max-width: 1024px) {
  .sidebar {
    position: fixed;
    left: 0;
    top: 64px;
    bottom: 0;
    z-index: 10;
    transform: translateX(-100%);
    transition: transform 0.3s;

    &.open {
      transform: translateX(0);
    }
  }
}
</style>
