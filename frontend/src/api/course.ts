import { get, post, put, del } from '@/utils/request'
import type { Course, Chapter } from '@/types'

export interface CourseListFilters {
  categoryId?: string
  difficulty?: string
  priceType?: string
  keyword?: string
  page?: number
  limit?: number
  sortBy?: string
}

export interface CourseListResponse {
  courses: Course[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface CreateCourseData {
  title: string
  description: string
  coverUrl?: string
  categoryId: string
  difficulty: string
  price: number
}

export interface UpdateCourseData extends Partial<CreateCourseData> {}

export function getCourseList(filters?: CourseListFilters): Promise<CourseListResponse> {
  return get<CourseListResponse>('/courses', { params: filters })
}

export function getFeaturedCourses(): Promise<Course[]> {
  return get<Course[]>('/courses/featured')
}

export function getPopularCourses(limit?: number): Promise<Course[]> {
  return get<Course[]>('/courses/popular', { params: limit ? { limit } : {} })
}

export function getLatestCourses(limit?: number): Promise<Course[]> {
  return get<Course[]>('/courses/latest', { params: limit ? { limit } : {} })
}

export function getMyCourses(): Promise<Course[]> {
  return get<Course[]>('/courses/my')
}

export function getCourseDetail(id: string): Promise<Course> {
  return get<Course>(`/courses/${id}`)
}

export function getCourseChapters(courseId: string): Promise<Chapter[]> {
  return get<Chapter[]>(`/courses/${courseId}/chapters`)
}

export function createCourse(data: CreateCourseData): Promise<Course> {
  return post<Course>('/courses', data)
}

export function updateCourse(id: string, data: UpdateCourseData): Promise<Course> {
  return put<Course>(`/courses/${id}`, data)
}

export function submitCourseForReview(id: string): Promise<Course> {
  return post<Course>(`/courses/${id}/submit`)
}

export function unpublishCourse(id: string): Promise<Course> {
  return put<Course>(`/courses/${id}/unpublish`)
}

export function deleteCourse(id: string): Promise<void> {
  return del<void>(`/courses/${id}`)
}

export function getAdminCourses(status?: string): Promise<Course[]> {
  return get<Course[]>('/admin/courses', { params: status ? { status } : {} })
}

export function approveCourse(id: string): Promise<Course> {
  return put<Course>(`/admin/courses/${id}/approve`)
}

export function rejectCourse(id: string, reason: string): Promise<Course> {
  return put<Course>(`/admin/courses/${id}/reject`, { reason })
}

export function adminUnpublishCourse(id: string): Promise<Course> {
  return put<Course>(`/admin/courses/${id}/unpublish`)
}

export function republishCourse(id: string): Promise<Course> {
  return put<Course>(`/admin/courses/${id}/republish`)
}

export function adminDeleteCourse(id: string): Promise<void> {
  return del<void>(`/admin/courses/${id}`)
}

export function createChapter(courseId: string, data: any): Promise<Chapter> {
  return post<Chapter>(`/courses/${courseId}/chapters`, data)
}
