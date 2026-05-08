import { get, post, put, del } from '@/utils/request'
import type { Course, Category, Chapter } from '@/types'

export interface CourseListParams {
  categoryId?: string
  difficulty?: string
  priceType?: string
  keyword?: string
  page?: number
  limit?: number
  sortBy?: string
}

export interface CourseListResult {
  courses: Course[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export function getCourseList(params?: CourseListParams) {
  return get<CourseListResult>('/courses', { params })
}

export function getCourseDetail(id: string) {
  return get<Course>(`/courses/${id}`)
}

export function getMyCourses() {
  return get<Course[]>('/courses/my')
}

export function createCourse(data: Partial<Course>) {
  return post<Course>('/courses', data)
}

export function updateCourse(id: string, data: Partial<Course>) {
  return put<Course>(`/courses/${id}`, data)
}

export function deleteCourse(id: string) {
  return del(`/courses/${id}`)
}

export function submitCourseForReview(id: string) {
  return put(`/courses/${id}/submit`)
}

export function unpublishCourse(id: string) {
  return put(`/courses/${id}/unpublish`)
}

export function getCourseChapters(courseId: string) {
  return get<Chapter[]>(`/courses/${courseId}/chapters`)
}

export function createChapter(courseId: string, data: any) {
  return post<Chapter>(`/courses/${courseId}/chapters`, data)
}

export function getAdminCourses(params?: Record<string, any>) {
  return get<Course[]>('/admin/courses', { params })
}

export function approveCourse(id: string) {
  return put(`/admin/courses/${id}/approve`)
}

export function rejectCourse(id: string, reason: string) {
  return put(`/admin/courses/${id}/reject`, { reason })
}

export function adminUnpublishCourse(id: string) {
  return put(`/admin/courses/${id}/unpublish`)
}

export function republishCourse(id: string) {
  return put(`/admin/courses/${id}/republish`)
}

export function adminDeleteCourse(id: string) {
  return del(`/admin/courses/${id}`)
}
