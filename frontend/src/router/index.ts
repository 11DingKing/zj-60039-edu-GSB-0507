import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'
import NProgress from 'nprogress'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { title: '首页' },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/Register.vue'),
    meta: { title: '注册', guest: true },
  },
  {
    path: '/courses',
    name: 'Courses',
    component: () => import('@/views/Courses.vue'),
    meta: { title: '课程列表' },
  },
  {
    path: '/courses/:id',
    name: 'CourseDetail',
    component: () => import('@/views/CourseDetail.vue'),
    meta: { title: '课程详情' },
  },
  {
    path: '/learning/:courseId/:lessonId?',
    name: 'Learning',
    component: () => import('@/views/Learning.vue'),
    meta: { title: '学习中', requiresAuth: true },
  },
  {
    path: '/learning-paths',
    name: 'LearningPaths',
    component: () => import('@/views/LearningPaths.vue'),
    meta: { title: '学习路径' },
  },
  {
    path: '/learning-paths/:id',
    name: 'LearningPathDetail',
    component: () => import('@/views/LearningPathDetail.vue'),
    meta: { title: '学习路径详情' },
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/Profile.vue'),
    meta: { title: '个人中心', requiresAuth: true },
  },
  {
    path: '/instructor',
    name: 'Instructor',
    component: () => import('@/views/instructor/Layout.vue'),
    meta: { title: '讲师后台', requiresAuth: true, requiresRole: ['INSTRUCTOR', 'ADMIN'] },
    children: [
      {
        path: '',
        redirect: '/instructor/courses',
      },
      {
        path: 'courses',
        name: 'InstructorCourses',
        component: () => import('@/views/instructor/Courses.vue'),
        meta: { title: '我的课程' },
      },
      {
        path: 'courses/create',
        name: 'CreateCourse',
        component: () => import('@/views/instructor/CourseEditor.vue'),
        meta: { title: '创建课程' },
      },
      {
        path: 'courses/:id/edit',
        name: 'EditCourse',
        component: () => import('@/views/instructor/CourseEditor.vue'),
        meta: { title: '编辑课程' },
      },
      {
        path: 'courses/:courseId/chapters/:chapterId?',
        name: 'CourseChapters',
        component: () => import('@/views/instructor/ChapterEditor.vue'),
        meta: { title: '章节管理' },
      },
    ],
  },
  {
    path: '/admin',
    name: 'Admin',
    component: () => import('@/views/admin/Layout.vue'),
    meta: { title: '管理后台', requiresAuth: true, requiresRole: ['ADMIN'] },
    children: [
      {
        path: '',
        redirect: '/admin/dashboard',
      },
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/Dashboard.vue'),
        meta: { title: '数据概览' },
      },
      {
        path: 'courses',
        name: 'AdminCourses',
        component: () => import('@/views/admin/Courses.vue'),
        meta: { title: '课程管理' },
      },
      {
        path: 'reviews',
        name: 'AdminReviews',
        component: () => import('@/views/admin/Reviews.vue'),
        meta: { title: '评价管理' },
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/Users.vue'),
        meta: { title: '用户管理' },
      },
      {
        path: 'categories',
        name: 'AdminCategories',
        component: () => import('@/views/admin/Categories.vue'),
        meta: { title: '分类管理' },
      },
      {
        path: 'learning-paths',
        name: 'AdminLearningPaths',
        component: () => import('@/views/admin/LearningPaths.vue'),
        meta: { title: '学习路径管理' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to, _from, next) => {
  NProgress.start()
  
  document.title = to.meta.title ? `${to.meta.title} - 在线课程学习平台` : '在线课程学习平台'

  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  if (to.meta.guest && userStore.isLoggedIn) {
    next({ path: '/' })
    return
  }

  if (to.meta.requiresRole && userStore.isLoggedIn) {
    const requiredRoles = to.meta.requiresRole as string[]
    await userStore.fetchProfile()
    
    if (userStore.user && !requiredRoles.includes(userStore.user.role)) {
      next({ path: '/' })
      return
    }
  }

  next()
})

router.afterEach(() => {
  NProgress.done()
})

export default router
