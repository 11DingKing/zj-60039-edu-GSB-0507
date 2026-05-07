import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';
import { Role } from '@prisma/client';

@Injectable()
export class ChapterService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(userId: string, userRole: Role, dto: CreateChapterDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');
    
    if (userRole !== Role.ADMIN && course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课程');
    }

    const maxSortOrder = await this.prisma.chapter.aggregate({
      where: { courseId: dto.courseId },
      _max: { sortOrder: true },
    });

    const chapter = await this.prisma.chapter.create({
      data: {
        ...dto,
        sortOrder: dto.sortOrder ?? (maxSortOrder._max.sortOrder ?? 0) + 1,
      },
      include: {
        lessons: {
          orderBy: { sortOrder: 'asc' },
          include: { quizQuestions: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });

    await this.redisService.del(`course:${dto.courseId}`);
    return chapter;
  }

  async findByCourse(courseId: string) {
    return this.prisma.chapter.findMany({
      where: { courseId },
      orderBy: { sortOrder: 'asc' },
      include: {
        lessons: {
          orderBy: { sortOrder: 'asc' },
          include: { quizQuestions: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
  }

  async findOne(id: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id },
      include: {
        course: true,
        lessons: {
          orderBy: { sortOrder: 'asc' },
          include: { quizQuestions: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });

    if (!chapter) throw new NotFoundException('章节不存在');
    return chapter;
  }

  async update(userId: string, userRole: Role, id: string, dto: UpdateChapterDto) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!chapter) throw new NotFoundException('章节不存在');
    
    if (userRole !== Role.ADMIN && chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此章节');
    }

    const updated = await this.prisma.chapter.update({
      where: { id },
      data: dto,
      include: {
        lessons: {
          orderBy: { sortOrder: 'asc' },
          include: { quizQuestions: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });

    await this.redisService.del(`course:${chapter.courseId}`);
    return updated;
  }

  async remove(userId: string, userRole: Role, id: string) {
    const chapter = await this.prisma.chapter.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!chapter) throw new NotFoundException('章节不存在');
    
    if (userRole !== Role.ADMIN && chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此章节');
    }

    await this.prisma.chapter.delete({ where: { id } });
    await this.redisService.del(`course:${chapter.courseId}`);
    
    return { success: true };
  }
}
