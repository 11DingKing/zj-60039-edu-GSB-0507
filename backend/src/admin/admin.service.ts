import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CourseStatus, Role } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async getPendingCourses(page: number = 1, limit: number = 20) {
    const [total, courses] = await Promise.all([
      this.prisma.course.count({ where: { status: CourseStatus.SUBMITTED } }),
      this.prisma.course.findMany({
        where: { status: CourseStatus.SUBMITTED },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          instructor: {
            select: { id: true, username: true, avatar: true, email: true },
          },
          _count: { select: { chapters: true } },
        },
      }),
    ]);

    return {
      courses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getAllCourses(filters: {
    status?: string;
    categoryId?: string;
    keyword?: string;
    page?: number;
    limit?: number;
  }) {
    const { status, categoryId, keyword, page = 1, limit = 20 } = filters;

    const where: any = {};
    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    const [total, courses] = await Promise.all([
      this.prisma.course.count({ where }),
      this.prisma.course.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          instructor: {
            select: { id: true, username: true, avatar: true, email: true },
          },
          _count: { select: { chapters: true, enrollments: true } },
        },
      }),
    ]);

    return {
      courses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async approveCourse(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');
    if (course.status !== CourseStatus.SUBMITTED) {
      throw new ForbiddenException('课程不在审核中');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.PUBLISHED },
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    await this.redisService.del(`course:${courseId}`);

    return updated;
  }

  async rejectCourse(courseId: string, reason?: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');
    if (course.status !== CourseStatus.SUBMITTED) {
      throw new ForbiddenException('课程不在审核中');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.DRAFT },
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    await this.redisService.del(`course:${courseId}`);

    return { ...updated, rejectReason: reason };
  }

  async takeCourseOffline(courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.ARCHIVED },
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    await this.redisService.del(`course:${courseId}`);

    return updated;
  }

  async setFeaturedCourse(courseId: string, isFeatured: boolean) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { isFeatured },
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    await this.redisService.del(`course:${courseId}`);

    return updated;
  }

  async getDashboardStats() {
    const [
      totalUsers,
      totalInstructors,
      totalStudents,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      totalRevenue,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({ where: { role: Role.INSTRUCTOR } }),
      this.prisma.user.count({ where: { role: Role.STUDENT } }),
      this.prisma.course.count(),
      this.prisma.course.count({ where: { status: CourseStatus.PUBLISHED } }),
      this.prisma.enrollment.count(),
      this.prisma.transaction.aggregate({
        where: { type: 'PURCHASE' },
        _sum: { amount: true },
      }),
    ]);

    const recentEnrollments = await this.prisma.enrollment.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, username: true, avatar: true } },
        course: { select: { id: true, title: true, price: true } },
      },
    });

    return {
      totalUsers,
      totalInstructors,
      totalStudents,
      totalCourses,
      publishedCourses,
      totalEnrollments,
      totalRevenue: Math.abs(totalRevenue._sum.amount || 0),
      recentEnrollments,
    };
  }

  async createCategory(data: { name: string; description?: string; icon?: string; sortOrder?: number }) {
    const existing = await this.prisma.category.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new ForbiddenException('分类名称已存在');
    }

    const category = await this.prisma.category.create({
      data: {
        ...data,
        sortOrder: data.sortOrder ?? 0,
      },
      include: {
        _count: { select: { courses: true } },
      },
    });

    return category;
  }

  async updateCategory(id: string, data: { name?: string; description?: string; icon?: string; sortOrder?: number }) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) throw new NotFoundException('分类不存在');

    if (data.name && data.name !== category.name) {
      const existing = await this.prisma.category.findUnique({
        where: { name: data.name },
      });
      if (existing) {
        throw new ForbiddenException('分类名称已存在');
      }
    }

    const updated = await this.prisma.category.update({
      where: { id },
      data,
      include: {
        _count: { select: { courses: true } },
      },
    });

    return updated;
  }

  async deleteCategory(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { courses: true } } },
    });

    if (!category) throw new NotFoundException('分类不存在');
    if (category._count.courses > 0) {
      throw new ForbiddenException('该分类下还有课程，无法删除');
    }

    await this.prisma.category.delete({ where: { id } });
    return { success: true };
  }
}
