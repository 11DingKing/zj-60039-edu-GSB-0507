import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { CourseStatus, Role } from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(userId: string, dto: CreateCourseDto) {
    const course = await this.prisma.course.create({
      data: {
        ...dto,
        instructorId: userId,
        status: CourseStatus.DRAFT,
      },
      include: {
        category: true,
        instructor: {
          select: { id: true, username: true, avatar: true },
        },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    return course;
  }

  async findAllPublished(filters: {
    categoryId?: string;
    difficulty?: string;
    priceType?: string;
    keyword?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
  }) {
    const cacheKey = `courses:published:${JSON.stringify(filters)}`;
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const { categoryId, difficulty, priceType, keyword, page = 1, limit = 12, sortBy } = filters;

    const where: any = { status: CourseStatus.PUBLISHED };

    if (categoryId) where.categoryId = categoryId;
    if (difficulty) where.difficulty = difficulty;
    if (priceType === 'free') where.price = 0;
    if (priceType === 'paid') where.price = { gt: 0 };
    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'popular') orderBy = { studentCount: 'desc' };
    if (sortBy === 'rating') orderBy = { rating: 'desc' };
    if (sortBy === 'price_asc') orderBy = { price: 'asc' };
    if (sortBy === 'price_desc') orderBy = { price: 'desc' };

    const [total, courses] = await Promise.all([
      this.prisma.course.count({ where }),
      this.prisma.course.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          instructor: {
            select: { id: true, username: true, avatar: true },
          },
          _count: {
            select: { chapters: true },
          },
        },
      }),
    ]);

    const result = {
      courses,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    await this.redisService.setJSON(cacheKey, result, 300);
    return result;
  }

  async findOne(id: string) {
    const cacheKey = `course:${id}`;
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const course = await this.prisma.course.findUnique({
      where: { id },
      include: {
        category: true,
        instructor: {
          select: { id: true, username: true, avatar: true, role: true },
        },
        chapters: {
          orderBy: { sortOrder: 'asc' },
          include: {
            lessons: {
              orderBy: { sortOrder: 'asc' },
              include: { quizQuestions: { orderBy: { sortOrder: 'asc' } } },
            },
          },
        },
        reviews: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, username: true, avatar: true } },
          },
        },
      },
    });

    if (!course) throw new NotFoundException('课程不存在');

    await this.redisService.setJSON(cacheKey, course, 600);
    return course;
  }

  async update(userId: string, courseId: string, dto: UpdateCourseDto, userRole: Role) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');

    if (userRole !== Role.ADMIN && course.instructorId !== userId) {
      throw new ForbiddenException('无权编辑此课程');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: dto,
      include: {
        category: true,
        instructor: {
          select: { id: true, username: true, avatar: true },
        },
      },
    });

    await this.redisService.invalidatePattern('courses:*');
    await this.redisService.del(`course:${courseId}`);
    return updated;
  }

  async submitForReview(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');
    if (course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课程');
    }

    const updated = await this.prisma.course.update({
      where: { id: courseId },
      data: { status: CourseStatus.SUBMITTED },
    });

    await this.redisService.invalidatePattern('courses:*');
    return updated;
  }

  async findMyCourses(userId: string) {
    return this.prisma.course.findMany({
      where: { instructorId: userId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: true,
        _count: { select: { chapters: true, enrollments: true } },
      },
    });
  }

  async getFeatured() {
    const cacheKey = 'courses:featured';
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const courses = await this.prisma.course.findMany({
      where: { status: CourseStatus.PUBLISHED, isFeatured: true },
      orderBy: { sortOrder: 'asc' },
      take: 8,
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.setJSON(cacheKey, courses, 600);
    return courses;
  }

  async getPopular(limit: number = 8) {
    const cacheKey = `courses:popular:${limit}`;
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const courses = await this.prisma.course.findMany({
      where: { status: CourseStatus.PUBLISHED },
      orderBy: { studentCount: 'desc' },
      take: limit,
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.setJSON(cacheKey, courses, 600);
    return courses;
  }

  async getLatest(limit: number = 8) {
    const cacheKey = `courses:latest:${limit}`;
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const courses = await this.prisma.course.findMany({
      where: { status: CourseStatus.PUBLISHED },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.redisService.setJSON(cacheKey, courses, 300);
    return courses;
  }
}
