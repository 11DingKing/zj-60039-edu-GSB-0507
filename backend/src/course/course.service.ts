import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { ProgressService } from '../progress/progress.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { CourseStatus, Role } from '@prisma/client';

@Injectable()
export class CourseService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
    private progressService: ProgressService,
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
}
