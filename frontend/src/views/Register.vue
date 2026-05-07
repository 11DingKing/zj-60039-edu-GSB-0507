<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-header">
        <router-link to="/" class="logo">
          <el-icon :size="32"><VideoCamera /></el-icon>
          <span>在线学习平台</span>
        </router-link>
        <p>创建新账户，开始您的学习之旅</p>
      </div>

      <el-steps :active="currentStep" align-center style="margin-bottom: 32px">
        <el-step title="基本信息" />
        <el-step title="选择角色" />
        <el-step title="完成" />
      </el-steps>

      <div v-show="currentStep === 0" class="step-content">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="register-form"
          label-position="top"
        >
          <el-form-item label="用户名" prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入用户名"
              prefix-icon="User"
              size="large"
            />
          </el-form-item>

          <el-form-item label="邮箱" prop="email">
            <el-input
              v-model="form.email"
              placeholder="请输入邮箱"
              prefix-icon="Message"
              size="large"
            />
          </el-form-item>

          <el-form-item label="密码" prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码（至少6位）"
              prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>

          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              prefix-icon="Lock"
              size="large"
              show-password
            />
          </el-form-item>
        </el-form>

        <el-form-item>
          <el-button type="primary" size="large" class="next-btn" @click="nextStep">
            下一步
            <el-icon><ArrowRight /></el-icon>
          </el-button>
        </el-form-item>
      </div>

      <div v-show="currentStep === 1" class="step-content">
        <h3 class="role-title">请选择您的角色</h3>
        <div class="role-options">
          <div
            class="role-card"
            :class="{ active: form.role === 'STUDENT' }"
            @click="form.role = 'STUDENT'"
          >
            <div class="role-icon">
              <el-icon :size="48"><User /></el-icon>
            </div>
            <h4>学员</h4>
            <p>我想学习课程，提升技能</p>
            <div class="role-features">
              <span><el-icon><Check /></el-icon> 浏览课程</span>
              <span><el-icon><Check /></el-icon> 在线学习</span>
              <span><el-icon><Check /></el-icon> 学习统计</span>
            </div>
          </div>

          <div
            class="role-card"
            :class="{ active: form.role === 'INSTRUCTOR' }"
            @click="form.role = 'INSTRUCTOR'"
          >
            <div class="role-icon instructor">
              <el-icon :size="48"><Notebook /></el-icon>
            </div>
            <h4>讲师</h4>
            <p>我想创建课程，分享知识</p>
            <div class="role-features">
              <span><el-icon><Check /></el-icon> 创建课程</span>
              <span><el-icon><Check /></el-icon> 章节管理</span>
              <span><el-icon><Check /></el-icon> 数据统计</span>
            </div>
          </div>
        </div>

        <div class="step-actions">
          <el-button size="large" @click="prevStep">
            <el-icon><ArrowLeft /></el-icon>
            上一步
          </el-button>
          <el-button type="primary" size="large" :loading="loading" @click="handleRegister">
            完成注册
          </el-button>
        </div>
      </div>

      <div v-show="currentStep === 2" class="step-content success">
        <div class="success-icon">
          <el-icon :size="80"><CircleCheckFilled /></el-icon>
        </div>
        <h2>注册成功！</h2>
        <p>您的账户已创建成功，即将跳转到首页</p>
        <el-button type="primary" size="large" @click="goToHome">
          立即开始
        </el-button>
      </div>

      <div class="login-link">
        已有账户？<router-link to="/login">立即登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { useUserStore } from '@/store/user'
import { Role } from '@/types'

const router = useRouter()
const userStore = useUserStore()

const formRef = ref<FormInstance>()
const loading = ref(false)
const currentStep = ref(0)

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: Role.STUDENT,
})

const validatePass = (rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请输入密码'))
  } else {
    if (form.confirmPassword !== '') {
      if (!formRef.value) return
      formRef.value.validateField('confirmPassword', () => {})
    }
    callback()
  }
}

const validatePass2 = (rule: any, value: string, callback: any) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 20, message: '用户名长度为 2-20 个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' },
  ],
  password: [
    { required: true, validator: validatePass, trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, validator: validatePass2, trigger: 'blur' },
  ],
}

async function nextStep() {
  if (!formRef.value) return
  await formRef.value.validate((valid) => {
    if (valid) {
      currentStep.value = 1
    }
  })
}

function prevStep() {
  currentStep.value = 0
}

async function handleRegister() {
  loading.value = true
  try {
    await userStore.register({
      username: form.username,
      email: form.email,
      password: form.password,
      role: form.role,
    })
    currentStep.value = 2
    ElMessage.success('注册成功')
    setTimeout(() => {
      router.push('/')
    }, 3000)
  } catch (error: any) {
    ElMessage.error(error.response?.data?.message || '注册失败')
  } finally {
    loading.value = false
  }
}

function goToHome() {
  router.push('/')
}
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 24px;
}

.register-container {
  width: 100%;
  max-width: 520px;
  background: #fff;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);
}

.register-header {
  text-align: center;
  margin-bottom: 24px;

  .logo {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    color: #303133;
    font-size: 22px;
    font-weight: 600;
    text-decoration: none;
    margin-bottom: 12px;

    span {
      background: linear-gradient(135deg, #409eff, #67c23a);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
  }

  p {
    margin: 0;
    color: #909399;
    font-size: 14px;
  }
}

.step-content {
  .next-btn {
    width: 100%;
    height: 48px;
    font-size: 16px;
    border-radius: 10px;
  }
}

.register-form {
  :deep(.el-input__wrapper) {
    padding: 4px 16px;
    box-shadow: 0 0 0 1px #e4e7ed inset;
    border-radius: 10px;

    &.is-focus {
      box-shadow: 0 0 0 2px #409eff inset;
    }
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
    color: #303133;
  }
}

.role-title {
  text-align: center;
  font-size: 18px;
  font-weight: 500;
  color: #303133;
  margin: 0 0 24px 0;
}

.role-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.role-card {
  padding: 24px;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;

  &:hover {
    border-color: #a0cfff;
    background: #ecf5ff;
  }

  &.active {
    border-color: #409eff;
    background: #ecf5ff;
    box-shadow: 0 0 0 1px #409eff;
  }

  .role-icon {
    width: 80px;
    height: 80px;
    margin: 0 auto 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #409eff, #67c23a);
    border-radius: 50%;
    color: #fff;

    &.instructor {
      background: linear-gradient(135deg, #f59e0b, #ef4444);
    }
  }

  h4 {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 13px;
    color: #909399;
    margin: 0 0 12px 0;
  }

  .role-features {
    display: flex;
    flex-direction: column;
    gap: 4px;

    span {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      font-size: 12px;
      color: #606266;

      .el-icon {
        color: #67c23a;
      }
    }
  }
}

.step-actions {
  display: flex;
  gap: 12px;

  .el-button {
    flex: 1;
    height: 48px;
    font-size: 15px;
    border-radius: 10px;
  }
}

.step-content.success {
  text-align: center;
  padding: 24px 0;

  .success-icon {
    color: #67c23a;
    margin-bottom: 16px;
  }

  h2 {
    font-size: 24px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 12px 0;
  }

  p {
    color: #909399;
    margin: 0 0 24px 0;
  }

  .el-button {
    width: 160px;
    height: 48px;
    border-radius: 10px;
  }
}

.login-link {
  text-align: center;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #eee;
  font-size: 14px;
  color: #909399;

  a {
    color: #409eff;
    text-decoration: none;
    font-weight: 500;

    &:hover {
      text-decoration: underline;
    }
  }
}
</style>
