import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { Role } from '@prisma/client';

@Injectable()
export class LessonService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(userId: string, userRole: Role, dto: CreateLessonDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id: dto.chapterId },
      include: { course: true },
    });

    if (!chapter) throw new NotFoundException('章节不存在');
    
    if (userRole !== Role.ADMIN && chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课程');
    }

    const maxSortOrder = await this.prisma.lesson.aggregate({
      where: { chapterId: dto.chapterId },
      _max: { sortOrder: true },
    });

    const lesson = await this.prisma.lesson.create({
      data: {
        ...dto,
        sortOrder: dto.sortOrder ?? (maxSortOrder._max.sortOrder ?? 0) + 1,
      },
      include: {
        quizQuestions: { orderBy: { sortOrder: 'asc' } },
      },
    });

    await this.redisService.del(`course:${chapter.courseId}`);
    return lesson;
  }

  async findByChapter(chapterId: string) {
    return this.prisma.lesson.findMany({
      where: { chapterId },
      orderBy: { sortOrder: 'asc' },
      include: {
        quizQuestions: { orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  async findOne(id: string, userId?: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        chapter: { include: { course: true } },
        quizQuestions: { orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!lesson) throw new NotFoundException('课时不存在');

    if (!lesson.isFree && userId) {
      const enrollment = await this.prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId,
            courseId: lesson.chapter.courseId,
          },
        },
      });
      if (!enrollment && lesson.chapter.course.price > 0) {
        throw new ForbiddenException('需要购买课程才能观看');
      }
    }

    return lesson;
  }

  async update(userId: string, userRole: Role, id: string, dto: UpdateLessonDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: { chapter: { include: { course: true } } },
    });

    if (!lesson) throw new NotFoundException('课时不存在');
    
    if (userRole !== Role.ADMIN && lesson.chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课时');
    }

    const updated = await this.prisma.lesson.update({
      where: { id },
      data: dto,
      include: {
        quizQuestions: { orderBy: { sortOrder: 'asc' } },
      },
    });

    await this.redisService.del(`course:${lesson.chapter.courseId}`);
    return updated;
  }

  async remove(userId: string, userRole: Role, id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: { chapter: { include: { course: true } } },
    });

    if (!lesson) throw new NotFoundException('课时不存在');
    
    if (userRole !== Role.ADMIN && lesson.chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课时');
    }

    await this.prisma.lesson.delete({ where: { id } });
    await this.redisService.del(`course:${lesson.chapter.courseId}`);
    
    return { success: true };
  }
}
