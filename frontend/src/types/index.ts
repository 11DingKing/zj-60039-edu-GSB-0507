export enum Role {
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR',
  ADMIN = 'ADMIN',
}

export enum CourseStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum Difficulty {
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
}

export enum LessonType {
  VIDEO = 'VIDEO',
  DOCUMENT = 'DOCUMENT',
  QUIZ = 'QUIZ',
}

export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  role: Role
  balance: number
  createdAt: string
}

export interface Category {
  id: string
  name: string
  description?: string
  icon?: string
  sort: number
  sortOrder?: number
  createdAt: string
  updatedAt?: string
  _count?: {
    courses: number
  }
}

export interface Course {
  id: string
  title: string
  description: string
  coverUrl?: string
  categoryId: string
  difficulty: Difficulty
  price: number
  status: CourseStatus
  instructorId: string
  studentCount?: number
  rating?: number
  reviewCount?: number
  isFeatured?: boolean
  sortOrder?: number
  createdAt: string
  updatedAt?: string
  category?: Category
  instructor?: Pick<User, 'id' | 'username' | 'avatar'>
  chapters?: Chapter[]
  enrollments?: Enrollment[]
  _count?: {
    chapters: number
    enrollments: number
  }
}

export interface Chapter {
  id: string
  title: string
  sort: number
  sortOrder?: number
  courseId: string
  createdAt?: string
  updatedAt?: string
  course?: Course
  lessons?: Lesson[]
  progress?: number
}

export interface Lesson {
  id: string
  title: string
  type: LessonType
  videoUrl?: string
  documentContent?: string
  sort: number
  sortOrder?: number
  isFree: boolean
  duration?: number
  chapterId: string
  createdAt?: string
  updatedAt?: string
  chapter?: Chapter
  quizQuestions?: QuizQuestion[]
  completed?: boolean
  score?: number
}

export interface QuizQuestion {
  id?: string
  lessonId: string
  questionText: string
  options: string[]
  correctAnswer: number
  explanation?: string
  sort: number
  sortOrder?: number
  createdAt?: string
  updatedAt?: string
}

export interface Enrollment {
  id: string
  userId: string
  courseId: string
  progress: number
  completedAt?: string
  createdAt: string
  updatedAt?: string
  user?: User
  course?: Course
}

export interface ProgressRecord {
  id: string
  userId: string
  lessonId: string
  completed: boolean
  score?: number
  completedAt?: string
  createdAt?: string
  updatedAt?: string
}

export interface Review {
  id: string
  userId: string
  courseId: string
  rating: number
  comment?: string
  createdAt: string
  updatedAt?: string
  user?: Pick<User, 'id' | 'username' | 'avatar'>
}

export interface LearningPath {
  id: string
  name: string
  description?: string
  coverUrl?: string
  isFeatured?: boolean
  isActive?: boolean
  sort?: number
  sortOrder?: number
  targetLevel?: string
  createdAt?: string
  updatedAt?: string
  courses?: Course[]
  pathCourses?: PathCourse[]
  _count?: {
    enrollments: number
  }
  color?: string
}

export interface PathCourse {
  id: string
  pathId: string
  courseId: string
  sortOrder?: number
  sort?: number
  createdAt?: string
  course?: Course
}

export interface Certificate {
  id: string
  userId: string
  courseId?: string
  pathId?: string
  certificateType: string
  issuedAt: string
  certificateNo: string
  course?: Course
  path?: LearningPath
}

export interface Transaction {
  id: string
  userId: string
  type: string
  amount: number
  description?: string
  referenceId?: string
  createdAt: string
  user?: User
}

export interface DailyStudy {
  id?: string
  userId?: string
  studyDate: string
  duration: number
  createdAt?: string
  updatedAt?: string
}

export interface ApiResponse<T = any> {
  data: T
  message?: string
  success?: boolean
}

export interface PaginatedResponse<T> {
  courses: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  username: string
  email: string
  password: string
  role?: Role
}

export interface CourseFilters {
  categoryId?: string
  difficulty?: string
  priceType?: string
  keyword?: string
  page?: number
  limit?: number
  sortBy?: string
}

export interface CreateReviewDto {
  courseId: string
  rating: number
  comment?: string
}

export interface QuizAnswer {
  questionId: string
  selectedAnswer: string
}

export interface SubmitQuizDto {
  lessonId: string
  answers: QuizAnswer[]
}
