<template>
  <div class="chapter-editor">
    <el-card>
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-button @click="goBack">
              <el-icon><ArrowLeft /></el-icon>返回
            </el-button>
            <span class="title">课程: {{ courseTitle }}</span>
          </div>
          <el-button type="primary" @click="showAddChapter = true">
            <el-icon><Plus /></el-icon>添加章节
          </el-button>
        </div>
      </template>

      <div class="chapter-list" v-loading="loading">
        <el-collapse v-model="activeChapters">
          <el-collapse-item
            v-for="chapter in chapters"
            :key="chapter.id"
            :name="chapter.id"
          >
            <template #title>
              <div class="chapter-header">
                <span class="chapter-title">{{ chapter.title }}</span>
                <span class="chapter-meta">
                  {{ chapter.lessons?.length || 0 }} 课时
                </span>
                <div class="chapter-actions">
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click.stop="editChapter(chapter)"
                    >编辑</el-button
                  >
                  <el-button
                    type="primary"
                    link
                    size="small"
                    @click.stop="addLesson(chapter)"
                    >添加课时</el-button
                  >
                  <el-button
                    type="danger"
                    link
                    size="small"
                    @click.stop="deleteChapter(chapter)"
                    >删除</el-button
                  >
                </div>
              </div>
            </template>

            <div class="lesson-table-wrapper">
              <el-table
                :data="chapter.lessons || []"
                style="width: 100%"
                size="small"
              >
                <el-table-column
                  prop="sort"
                  label="排序"
                  width="80"
                  align="center"
                />
                <el-table-column
                  prop="title"
                  label="课时标题"
                  min-width="200"
                />
                <el-table-column prop="type" label="类型" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getLessonTypeColor(row.type)" size="small">
                      {{ getLessonTypeText(row.type) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="isFree"
                  label="是否免费"
                  width="100"
                  align="center"
                >
                  <template #default="{ row }">
                    <el-tag v-if="row.isFree" type="success" size="small"
                      >免费</el-tag
                    >
                    <span v-else>-</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200" align="center">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      link
                      size="small"
                      @click="editLesson(chapter, row)"
                      >编辑</el-button
                    >
                    <template v-if="row.type === 'QUIZ'">
                      <el-button
                        type="primary"
                        link
                        size="small"
                        @click="manageQuiz(row)"
                        >题目</el-button
                      >
                    </template>
                    <el-button
                      type="danger"
                      link
                      size="small"
                      @click="deleteLesson(chapter, row)"
                      >删除</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-collapse-item>
        </el-collapse>

        <el-empty
          v-if="chapters.length === 0 && !loading"
          description="暂无章节，点击右上角按钮添加章节"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="showChapterDialog"
      :title="isEditChapter ? '编辑章节' : '添加章节'"
      width="500px"
    >
      <el-form :model="chapterForm" label-width="80px">
        <el-form-item label="章节标题">
          <el-input v-model="chapterForm.title" placeholder="请输入章节标题" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="chapterForm.sort" :min="1" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showChapterDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveChapter"
          >保存</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="showLessonDialog"
      :title="isEditLesson ? '编辑课时' : '添加课时'"
      width="600px"
    >
      <el-form :model="lessonForm" label-width="100px">
        <el-form-item label="课时标题">
          <el-input v-model="lessonForm.title" placeholder="请输入课时标题" />
        </el-form-item>
        <el-form-item label="课时类型">
          <el-radio-group v-model="lessonForm.type">
            <el-radio value="VIDEO">视频</el-radio>
            <el-radio value="DOCUMENT">文档</el-radio>
            <el-radio value="QUIZ">测验</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="lessonForm.sort" :min="1" />
        </el-form-item>
        <el-form-item label="是否免费">
          <el-switch v-model="lessonForm.isFree" />
        </el-form-item>
        <el-form-item v-if="lessonForm.type === 'VIDEO'" label="视频URL">
          <el-input v-model="lessonForm.videoUrl" placeholder="请输入视频URL" />
        </el-form-item>
        <el-form-item v-if="lessonForm.type === 'DOCUMENT'" label="文档内容">
          <el-input
            v-model="lessonForm.documentContent"
            type="textarea"
            :rows="6"
            placeholder="请输入文档内容（支持富文本）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showLessonDialog = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="saveLesson"
          >保存</el-button
        >
      </template>
    </el-dialog>

    <el-dialog v-model="showQuizDialog" title="测验题目管理" width="800px">
      <div class="quiz-header">
        <span>当前课时: {{ currentLesson?.title }}</span>
        <el-button type="primary" size="small" @click="addQuestion">
          <el-icon><Plus /></el-icon>添加题目
        </el-button>
      </div>
      <div class="question-list">
        <div
          v-for="(question, idx) in quizQuestions"
          :key="question.id || idx"
          class="question-item"
        >
          <div class="question-header">
            <span class="question-num">第 {{ idx + 1 }} 题</span>
            <div class="question-actions">
              <el-button
                type="primary"
                link
                size="small"
                @click="editQuestion(question, idx)"
                >编辑</el-button
              >
              <el-button
                type="danger"
                link
                size="small"
                @click="deleteQuestion(idx)"
                >删除</el-button
              >
            </div>
          </div>
          <div class="question-content">
            <p class="question-text">{{ question.questionText }}</p>
            <div class="question-options">
              <div
                v-for="(opt, optIdx) in question.options"
                :key="optIdx"
                class="option-item"
                :class="{ correct: optIdx === question.correctAnswer }"
              >
                <span class="option-label"
                  >{{ String.fromCharCode(65 + optIdx) }}.</span
                >
                <span class="option-text">{{ opt }}</span>
                <el-tag
                  v-if="optIdx === question.correctAnswer"
                  type="success"
                  size="small"
                  >正确答案</el-tag
                >
              </div>
            </div>
            <p class="question-explanation" v-if="question.explanation">
              <strong>解析:</strong> {{ question.explanation }}
            </p>
          </div>
        </div>
        <el-empty v-if="quizQuestions.length === 0" description="暂无题目" />
      </div>

      <template #footer>
        <el-button @click="showQuizDialog = false">关闭</el-button>
        <el-button type="primary" :loading="saving" @click="saveQuiz"
          >保存</el-button
        >
      </template>
    </el-dialog>

    <el-dialog
      v-model="showQuestionDialog"
      :title="isEditQuestion ? '编辑题目' : '添加题目'"
      width="600px"
    >
      <el-form :model="questionForm" label-width="80px">
        <el-form-item label="题干">
          <el-input
            v-model="questionForm.questionText"
            type="textarea"
            :rows="2"
            placeholder="请输入题目题干"
          />
        </el-form-item>
        <el-form-item label="选项A">
          <el-input
            v-model="questionForm.options[0]"
            placeholder="请输入选项A"
          />
        </el-form-item>
        <el-form-item label="选项B">
          <el-input
            v-model="questionForm.options[1]"
            placeholder="请输入选项B"
          />
        </el-form-item>
        <el-form-item label="选项C">
          <el-input
            v-model="questionForm.options[2]"
            placeholder="请输入选项C"
          />
        </el-form-item>
        <el-form-item label="选项D">
          <el-input
            v-model="questionForm.options[3]"
            placeholder="请输入选项D"
          />
        </el-form-item>
        <el-form-item label="正确答案">
          <el-radio-group v-model="questionForm.correctAnswer">
            <el-radio :value="0">A</el-radio>
            <el-radio :value="1">B</el-radio>
            <el-radio :value="2">C</el-radio>
            <el-radio :value="3">D</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="解析">
          <el-input
            v-model="questionForm.explanation"
            type="textarea"
            :rows="2"
            placeholder="请输入题目解析（可选）"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showQuestionDialog = false">取消</el-button>
        <el-button type="primary" @click="saveQuestion">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { get, post, put, del } from "@/utils/request";
import {
  getCourseDetail,
  getCourseChapters,
  createChapter,
} from "@/api/course";
import type { Chapter, Lesson, QuizQuestion } from "@/types";

const router = useRouter();
const route = useRoute();

const loading = ref(false);
const saving = ref(false);
const courseTitle = ref("");
const chapters = ref<Chapter[]>([]);
const activeChapters = ref<string[]>([]);

const showAddChapter = ref(false);
const showChapterDialog = ref(false);
const isEditChapter = ref(false);
const currentChapter = ref<Chapter | null>(null);

const showLessonDialog = ref(false);
const isEditLesson = ref(false);
const currentLesson = ref<Lesson | null>(null);

const showQuizDialog = ref(false);
const quizQuestions = ref<QuizQuestion[]>([]);

const showQuestionDialog = ref(false);
const isEditQuestion = ref(false);
const editQuestionIndex = ref(-1);

const chapterForm = reactive({
  title: "",
  sort: 1,
});

const lessonForm = reactive({
  title: "",
  type: "VIDEO" as string,
  sort: 1,
  isFree: false,
  videoUrl: "",
  documentContent: "",
});

const questionForm = reactive({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
  explanation: "",
});

const courseId = computed(() => route.params.courseId as string);

function getLessonTypeColor(type: string) {
  const map: Record<string, string> = {
    VIDEO: "primary",
    DOCUMENT: "warning",
    QUIZ: "danger",
  };
  return map[type] || "";
}

function getLessonTypeText(type: string) {
  const map: Record<string, string> = {
    VIDEO: "视频",
    DOCUMENT: "文档",
    QUIZ: "测验",
  };
  return map[type] || type;
}

function goBack() {
  router.push("/instructor/courses");
}

async function fetchCourseInfo() {
  try {
    const course = await getCourseDetail(courseId.value);
    courseTitle.value = course.title;
  } catch (error) {
    console.error("Failed to fetch course:", error);
    courseTitle.value = "未知课程";
  }
}

async function fetchChapters() {
  loading.value = true;
  try {
    const data = await getCourseChapters(courseId.value);
    chapters.value = data.sort((a, b) => (a as any).sort - (b as any).sort);
    if (chapters.value.length > 0) {
      activeChapters.value = chapters.value.map((c) => c.id);
    }
  } catch (error) {
    console.error("Failed to fetch chapters:", error);
    mockChapters();
  } finally {
    loading.value = false;
  }
}

function mockChapters() {
  chapters.value = [
    {
      id: "ch1",
      courseId: courseId.value,
      title: "第一章：课程介绍",
      sort: 1,
      lessons: [
        {
          id: "l1",
          chapterId: "ch1",
          title: "1.1 课程概述",
          type: "VIDEO",
          sort: 1,
          isFree: true,
          videoUrl: "",
        },
        {
          id: "l2",
          chapterId: "ch1",
          title: "1.2 环境搭建",
          type: "DOCUMENT",
          sort: 2,
          isFree: false,
          documentContent: "",
        },
      ],
    },
    {
      id: "ch2",
      courseId: courseId.value,
      title: "第二章：基础入门",
      sort: 2,
      lessons: [
        {
          id: "l3",
          chapterId: "ch2",
          title: "2.1 语法基础",
          type: "VIDEO",
          sort: 1,
          isFree: false,
        },
        {
          id: "l4",
          chapterId: "ch2",
          title: "章节测验",
          type: "QUIZ",
          sort: 2,
          isFree: false,
        },
      ],
    },
  ];
  activeChapters.value = chapters.value.map((c) => c.id);
}

function editChapter(chapter: Chapter) {
  isEditChapter.value = true;
  currentChapter.value = chapter;
  chapterForm.title = chapter.title;
  chapterForm.sort = chapter.sort;
  showChapterDialog.value = true;
}

function addLesson(chapter: Chapter) {
  isEditLesson.value = false;
  currentChapter.value = chapter;
  currentLesson.value = null;
  lessonForm.title = "";
  lessonForm.type = "VIDEO";
  lessonForm.sort = (chapter.lessons?.length || 0) + 1;
  lessonForm.isFree = false;
  lessonForm.videoUrl = "";
  lessonForm.documentContent = "";
  showLessonDialog.value = true;
}

function editLesson(chapter: Chapter, lesson: Lesson) {
  isEditLesson.value = true;
  currentChapter.value = chapter;
  currentLesson.value = lesson;
  lessonForm.title = lesson.title;
  lessonForm.type = lesson.type;
  lessonForm.sort = lesson.sort;
  lessonForm.isFree = lesson.isFree;
  lessonForm.videoUrl = lesson.videoUrl || "";
  lessonForm.documentContent = lesson.documentContent || "";
  showLessonDialog.value = true;
}

async function manageQuiz(lesson: Lesson) {
  currentLesson.value = lesson;
  try {
    const data = await get<QuizQuestion[]>(`/lessons/${lesson.id}/questions`);
    quizQuestions.value = data;
  } catch (error) {
    console.error("Failed to fetch quiz questions:", error);
    quizQuestions.value = [
      {
        id: "q1",
        lessonId: lesson.id,
        questionText: "以下哪个是正确的答案？",
        options: ["选项A", "选项B", "选项C", "选项D"],
        correctAnswer: 0,
        explanation: "选项A是正确的，因为...",
        sort: 1,
      },
    ];
  }
  showQuizDialog.value = true;
}

function addQuestion() {
  isEditQuestion.value = false;
  editQuestionIndex.value = -1;
  questionForm.questionText = "";
  questionForm.options = ["", "", "", ""];
  questionForm.correctAnswer = 0;
  questionForm.explanation = "";
  showQuestionDialog.value = true;
}

function editQuestion(question: QuizQuestion, index: number) {
  isEditQuestion.value = true;
  editQuestionIndex.value = index;
  questionForm.questionText = question.questionText;
  questionForm.options = [...question.options];
  questionForm.correctAnswer = question.correctAnswer;
  questionForm.explanation = question.explanation || "";
  showQuestionDialog.value = true;
}

function deleteQuestion(index: number) {
  quizQuestions.value.splice(index, 1);
}

function saveQuestion() {
  const question: QuizQuestion = {
    id: isEditQuestion.value
      ? quizQuestions.value[editQuestionIndex.value]?.id
      : undefined,
    lessonId: currentLesson.value?.id || "",
    questionText: questionForm.questionText,
    options: [...questionForm.options],
    correctAnswer: questionForm.correctAnswer,
    explanation: questionForm.explanation,
    sort: quizQuestions.value.length + 1,
  };

  if (isEditQuestion.value && editQuestionIndex.value >= 0) {
    quizQuestions.value[editQuestionIndex.value] = question;
  } else {
    quizQuestions.value.push(question);
  }
  showQuestionDialog.value = false;
}

async function saveChapter() {
  saving.value = true;
  try {
    if (isEditChapter.value && currentChapter.value) {
      await put(`/chapters/${currentChapter.value.id}`, chapterForm);
      const idx = chapters.value.findIndex(
        (c) => c.id === currentChapter.value!.id,
      );
      if (idx > -1) {
        chapters.value[idx].title = chapterForm.title;
        chapters.value[idx].sort = chapterForm.sort;
      }
    } else {
      const data = await post<Chapter>(
        `/courses/${courseId.value}/chapters`,
        chapterForm,
      );
      chapters.value.push(data);
    }
    ElMessage.success("保存成功");
    showChapterDialog.value = false;
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "保存失败");
  } finally {
    saving.value = false;
  }
}

async function saveLesson() {
  if (!currentChapter.value) return;
  saving.value = true;
  try {
    if (isEditLesson.value && currentLesson.value) {
      await put(`/lessons/${currentLesson.value.id}`, lessonForm);
    } else {
      await post<Lesson>(
        `/chapters/${currentChapter.value.id}/lessons`,
        lessonForm,
      );
    }
    ElMessage.success("保存成功");
    showLessonDialog.value = false;
    fetchChapters();
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "保存失败");
  } finally {
    saving.value = false;
  }
}

async function saveQuiz() {
  if (!currentLesson.value) return;
  saving.value = true;
  try {
    await post(`/lessons/${currentLesson.value.id}/questions/batch`, {
      questions: quizQuestions.value,
    });
    ElMessage.success("保存成功");
    showQuizDialog.value = false;
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || "保存失败");
  } finally {
    saving.value = false;
  }
}

async function deleteChapter(chapter: Chapter) {
  try {
    await ElMessageBox.confirm("确定要删除此章节吗？", "提示", {
      type: "warning",
    });
    await del(`/chapters/${chapter.id}`);
    const idx = chapters.value.findIndex((c) => c.id === chapter.id);
    if (idx > -1) chapters.value.splice(idx, 1);
    ElMessage.success("删除成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "删除失败");
    }
  }
}

async function deleteLesson(chapter: Chapter, lesson: Lesson) {
  try {
    await ElMessageBox.confirm("确定要删除此课时吗？", "提示", {
      type: "warning",
    });
    await del(`/lessons/${lesson.id}`);
    if (chapter.lessons) {
      const idx = chapter.lessons.findIndex((l) => l.id === lesson.id);
      if (idx > -1) chapter.lessons.splice(idx, 1);
    }
    ElMessage.success("删除成功");
  } catch (error: any) {
    if (error !== "cancel") {
      ElMessage.error(error.response?.data?.message || "删除失败");
    }
  }
}

onMounted(() => {
  fetchCourseInfo();
  fetchChapters();
});
</script>

<style lang="scss" scoped>
.chapter-editor {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    .header-left {
      display: flex;
      align-items: center;
      gap: 16px;

      .title {
        font-weight: 600;
        font-size: 16px;
      }
    }
  }

  .chapter-list {
    min-height: 300px;
  }

  :deep(.el-collapse-item__header) {
    height: auto;
    padding: 12px 0;
  }

  .chapter-header {
    display: flex;
    align-items: center;
    width: 100%;

    .chapter-title {
      font-weight: 600;
      font-size: 15px;
    }

    .chapter-meta {
      margin-left: 12px;
      color: #909399;
      font-size: 13px;
    }

    .chapter-actions {
      margin-left: auto;
    }
  }

  .lesson-table-wrapper {
    padding: 0 20px 20px;
  }

  .quiz-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid #eee;
  }

  .question-list {
    max-height: 500px;
    overflow-y: auto;
  }

  .question-item {
    padding: 16px;
    background: #fafafa;
    border-radius: 8px;
    margin-bottom: 12px;

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;

      .question-num {
        font-weight: 600;
        color: #409eff;
      }
    }

    .question-content {
      .question-text {
        margin: 0 0 12px 0;
        color: #303133;
      }

      .question-options {
        .option-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #fff;
          border-radius: 4px;
          margin-bottom: 8px;

          &.correct {
            background: #f0f9eb;
            border: 1px solid #67c23a;
          }

          .option-label {
            font-weight: 600;
            color: #606266;
          }

          .option-text {
            flex: 1;
          }
        }
      }

      .question-explanation {
        margin: 12px 0 0 0;
        padding: 12px;
        background: #fff;
        border-radius: 4px;
        font-size: 13px;
        color: #606266;
      }
    }
  }
}
</style>
