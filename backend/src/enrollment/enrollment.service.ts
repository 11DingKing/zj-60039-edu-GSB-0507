import { Injectable, NotFoundException, ForbiddenException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { Role, CourseStatus } from '@prisma/client';

@Injectable()
export class EnrollmentService {
  private readonly logger = new Logger(EnrollmentService.name);

  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async enroll(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');
    
    if (course.status !== CourseStatus.PUBLISHED) {
      throw new BadRequestException('该课程暂未上架');
    }

    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    if (existingEnrollment) {
      throw new BadRequestException('您已加入该课程');
    }

    let enrollment;

    if (course.price > 0) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || user.balance < course.price) {
        throw new BadRequestException('余额不足，请先充值');
      }

      try {
        enrollment = await this.prisma.$transaction(async (tx) => {
          await tx.user.update({
            where: { id: userId },
            data: { balance: { decrement: course.price } },
          });

          await tx.transaction.create({
            data: {
              userId,
              type: 'PURCHASE',
              amount: -course.price,
              description: `购买课程: ${course.title}`,
              referenceId: courseId,
            },
          });

          const newEnrollment = await tx.enrollment.create({
            data: {
              userId,
              courseId,
            },
            include: {
              course: {
                include: {
                  instructor: { select: { id: true, username: true, avatar: true } },
                  category: true,
                },
              },
            },
          });

          await tx.course.update({
            where: { id: courseId },
            data: { studentCount: { increment: 1 } },
          });

          return newEnrollment;
        });
      } catch (error: any) {
        this.logger.error(`付费课程 enroll 失败: ${error.message}`, error.stack);
        throw new BadRequestException('购买课程失败，请稍后重试');
      }
    } else {
      try {
        enrollment = await this.prisma.$transaction(async (tx) => {
          const newEnrollment = await tx.enrollment.create({
            data: {
              userId,
              courseId,
            },
            include: {
              course: {
                include: {
                  instructor: { select: { id: true, username: true, avatar: true } },
                  category: true,
                },
              },
            },
          });

          await tx.course.update({
            where: { id: courseId },
            data: { studentCount: { increment: 1 } },
          });

          return newEnrollment;
        });
      } catch (error: any) {
        this.logger.error(`免费课程 enroll 失败: ${error.message}`, error.stack);
        throw new BadRequestException('加入课程失败，请稍后重试');
      }
    }

    try {
      await this.redisService.invalidatePattern('courses:*');
    } catch (error) {
      this.logger.warn(`Redis 缓存清理失败: ${error}`);
    }

    return enrollment;
  }

  async findMyEnrollments(userId: string) {
    return this.prisma.enrollment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        course: {
          include: {
            instructor: { select: { id: true, username: true, avatar: true } },
            category: true,
            chapters: {
              include: {
                lessons: true,
              },
            },
          },
        },
      },
    });
  }

  async findOne(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: {
        course: {
          include: {
            instructor: { select: { id: true, username: true, avatar: true } },
            category: true,
            chapters: {
              orderBy: { sortOrder: 'asc' },
              include: {
                lessons: {
                  orderBy: { sortOrder: 'asc' },
                  include: { quizQuestions: true },
                },
              },
            },
          },
        },
      },
    });

    if (!enrollment) throw new NotFoundException('未找到该课程的学习记录');
    return enrollment;
  }

  async getCourseProgress(userId: string, courseId: string) {
    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });

    if (!enrollment) throw new NotFoundException('未找到该课程的学习记录');

    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        chapters: {
          orderBy: { sortOrder: 'asc' },
          include: {
            lessons: {
              orderBy: { sortOrder: 'asc' },
            },
          },
        },
      },
    });

    const totalLessons = course?.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0) || 0;
    
    const progressRecords = await this.prisma.progressRecord.findMany({
      where: {
        userId,
        lesson: {
          chapter: {
            courseId,
          },
        },
      },
      include: {
        lesson: true,
      },
    });

    const completedLessons = progressRecords.filter(r => r.completed).length;
    const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const chaptersWithProgress = course?.chapters.map(chapter => {
      const chapterLessons = chapter.lessons;
      const chapterLessonIds = chapterLessons.map(l => l.id);
      const chapterProgress = progressRecords.filter(r => chapterLessonIds.includes(r.lessonId));
      const chapterCompleted = chapterProgress.filter(r => r.completed).length;
      
      return {
        ...chapter,
        lessons: chapterLessons.map(lesson => {
          const record = progressRecords.find(r => r.lessonId === lesson.id);
          return {
            ...lesson,
            completed: record?.completed || false,
            score: record?.score,
          };
        }),
        progress: chapterLessons.length > 0 ? Math.round((chapterCompleted / chapterLessons.length) * 100) : 0,
      };
    });

    return {
      enrollment,
      progress,
      totalLessons,
      completedLessons,
      chapters: chaptersWithProgress,
    };
  }
}
