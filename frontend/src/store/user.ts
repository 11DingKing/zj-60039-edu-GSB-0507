import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm, RegisterForm } from '@/types'
import { post, get } from '@/utils/request'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value)
  const isStudent = computed(() => user.value?.role === 'STUDENT')
  const isInstructor = computed(() => user.value?.role === 'INSTRUCTOR')
  const isAdmin = computed(() => user.value?.role === 'ADMIN')

  async function login(form: LoginForm) {
    const result = await post<{ user: User; accessToken: string }>('/auth/login', form)
    user.value = result.user
    token.value = result.accessToken
    localStorage.setItem('token', result.accessToken)
    return result
  }

  async function register(form: RegisterForm) {
    const result = await post<{ user: User; accessToken: string }>('/auth/register', form)
    user.value = result.user
    token.value = result.accessToken
    localStorage.setItem('token', result.accessToken)
    return result
  }

  async function fetchProfile() {
    if (!token.value) return
    try {
      const result = await get<User>('/auth/profile')
      user.value = result
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  function logout() {
    user.value = null
    token.value = null
    localStorage.removeItem('token')
  }

  async function recharge(amount: number) {
    const result = await post<User>('/users/recharge', { amount })
    if (user.value) {
      user.value.balance = result.balance
    }
    return result
  }

  return {
    token,
    user,
    isLoggedIn,
    isStudent,
    isInstructor,
    isAdmin,
    login,
    register,
    fetchProfile,
    logout,
    recharge,
  }
})
