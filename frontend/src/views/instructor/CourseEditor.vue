<template>
  <div class="course-editor">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? "编辑课程" : "创建课程" }}</span>
          <el-button @click="goBack">返回</el-button>
        </div>
      </template>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="课程标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入课程标题"
            maxlength="100"
          />
        </el-form-item>

        <el-form-item label="课程描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入课程描述"
            maxlength="2000"
          />
        </el-form-item>

        <el-form-item label="封面图URL" prop="coverUrl">
          <div class="cover-upload">
            <el-input
              v-model="form.coverUrl"
              placeholder="请输入封面图片URL"
              class="cover-input"
            />
            <el-image
              v-if="form.coverUrl"
              :src="form.coverUrl"
              fit="cover"
              class="cover-preview"
            />
          </div>
        </el-form-item>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="课程分类" prop="categoryId">
              <el-select
                v-model="form.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option
                  v-for="cat in categories"
                  :key="cat.id"
                  :label="cat.name"
                  :value="cat.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="难度级别" prop="difficulty">
              <el-select
                v-model="form.difficulty"
                placeholder="请选择难度"
                style="width: 100%"
              >
                <el-option label="初级" value="BEGINNER" />
                <el-option label="中级" value="INTERMEDIATE" />
                <el-option label="高级" value="ADVANCED" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="课程价格" prop="price">
              <el-input-number
                v-model="form.price"
                :min="0"
                :precision="0"
                style="width: 100%"
                controls-position="right"
              />
              <span class="price-tip">0 表示免费课程</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item>
          <el-button type="primary" :loading="saving" @click="handleSave"
            >保存</el-button
          >
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage, type FormInstance, type FormRules } from "element-plus";
import { getCourseDetail, createCourse, updateCourse } from "@/api/course";
import { get } from "@/utils/request";
import type { Course, Category } from "@/types";

const router = useRouter();
const route = useRoute();

const formRef = ref<FormInstance>();
const saving = ref(false);
const categories = ref<Category[]>([]);

const isEdit = computed(() => !!route.params.id);
const courseId = computed(() => route.params.id as string);

const form = reactive({
  title: "",
  description: "",
  coverUrl: "",
  categoryId: "",
  difficulty: "BEGINNER",
  price: 0,
});

const rules: FormRules = {
  title: [
    { required: true, message: "请输入课程标题", trigger: "blur" },
    { min: 2, max: 100, message: "长度在 2 到 100 个字符", trigger: "blur" },
  ],
  description: [
    { required: true, message: "请输入课程描述", trigger: "blur" },
    { min: 10, message: "描述至少 10 个字符", trigger: "blur" },
  ],
  categoryId: [{ required: true, message: "请选择分类", trigger: "change" }],
  difficulty: [{ required: true, message: "请选择难度", trigger: "change" }],
};

async function fetchCategories() {
  try {
    const data = await get<Category[]>("/categories");
    categories.value = data;
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    categories.value = [
      { id: "cat1", name: "前端开发", sort: 1, createdAt: "" },
      { id: "cat2", name: "后端开发", sort: 2, createdAt: "" },
      { id: "cat3", name: "数据科学", sort: 3, createdAt: "" },
    ];
  }
}

async function fetchCourse() {
  try {
    const data = await getCourseDetail(courseId.value);
    form.title = data.title;
    form.description = data.description;
    form.coverUrl = data.coverUrl || "";
    form.categoryId = data.categoryId;
    form.difficulty = data.difficulty;
    form.price = data.price;
  } catch (error) {
    console.error("Failed to fetch course:", error);
  }
}

async function handleSave() {
  if (!formRef.value) return;
  await formRef.value.validate(async (valid) => {
    if (valid) {
      saving.value = true;
      try {
        if (isEdit.value) {
          await updateCourse(courseId.value, form);
          ElMessage.success("更新成功");
        } else {
          const data = await createCourse(form);
          ElMessage.success("创建成功");
          router.push(`/instructor/courses/${data.id}/chapters`);
          return;
        }
      } catch (error: any) {
        ElMessage.error(error.response?.data?.message || "保存失败");
      } finally {
        saving.value = false;
      }
    }
  });
}

function goBack() {
  router.push("/instructor/courses");
}

onMounted(() => {
  fetchCategories();
  if (isEdit.value) {
    fetchCourse();
  }
});
</script>

<style lang="scss" scoped>
.course-editor {
  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 600;
    font-size: 16px;
  }

  .cover-upload {
    display: flex;
    gap: 16px;
    align-items: center;

    .cover-input {
      flex: 1;
    }

    .cover-preview {
      width: 120px;
      height: 68px;
      border-radius: 4px;
      border: 1px solid #dcdfe6;
    }
  }

  .price-tip {
    font-size: 12px;
    color: #909399;
    margin-left: 8px;
  }
}
</style>
