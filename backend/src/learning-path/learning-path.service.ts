import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateLearningPathDto, UpdateLearningPathDto } from './dto/learning-path.dto';
import { Role } from '@prisma/client';

@Injectable()
export class LearningPathService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(dto: CreateLearningPathDto) {
    const { courses, ...pathData } = dto;

    const path = await this.prisma.$transaction(async (tx) => {
      const learningPath = await tx.learningPath.create({
        data: {
          ...pathData,
          isFeatured: pathData.isFeatured ?? false,
          sortOrder: pathData.sortOrder ?? 0,
        },
      });

      if (courses && courses.length > 0) {
        for (const courseItem of courses) {
          await tx.pathCourse.create({
            data: {
              pathId: learningPath.id,
              courseId: courseItem.courseId,
              sortOrder: courseItem.sortOrder,
            },
          });
        }
      }

      return tx.learningPath.findUnique({
        where: { id: learningPath.id },
        include: {
          pathCourses: {
            orderBy: { sortOrder: 'asc' },
            include: {
              course: {
                include: {
                  instructor: { select: { id: true, username: true, avatar: true } },
                  category: true,
                },
              },
            },
          },
        },
      });
    });

    return path;
  }

  async findAll() {
    const cacheKey = 'learning-paths:all';
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const paths = await this.prisma.learningPath.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        pathCourses: {
          orderBy: { sortOrder: 'asc' },
          include: {
            course: {
              include: {
                instructor: { select: { id: true, username: true, avatar: true } },
                category: true,
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    await this.redisService.setJSON(cacheKey, paths, 300);
    return paths;
  }

  async findFeatured() {
    const cacheKey = 'learning-paths:featured';
    const cached = await this.redisService.getJSON<any>(cacheKey);
    if (cached) return cached;

    const paths = await this.prisma.learningPath.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: 'asc' },
      take: 4,
      include: {
        pathCourses: {
          orderBy: { sortOrder: 'asc' },
          include: {
            course: {
              include: {
                instructor: { select: { id: true, username: true, avatar: true } },
                category: true,
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    await this.redisService.setJSON(cacheKey, paths, 600);
    return paths;
  }

  async findOne(id: string, userId?: string) {
    const cacheKey = `learning-path:${id}`;
    const cached = await this.redisService.getJSON<any>(cacheKey);
    
    let path = cached;
    if (!path) {
      path = await this.prisma.learningPath.findUnique({
        where: { id },
        include: {
          pathCourses: {
            orderBy: { sortOrder: 'asc' },
            include: {
              course: {
                include: {
                  instructor: { select: { id: true, username: true, avatar: true } },
                  category: true,
                  chapters: {
                    include: { lessons: true },
                  },
                },
              },
            },
          },
          _count: {
            select: { enrollments: true },
          },
        },
      });
      await this.redisService.setJSON(cacheKey, path, 600);
    }

    if (!path) throw new NotFoundException('学习路径不存在');

    if (userId) {
      const enrollment = await this.prisma.pathEnrollment.findUnique({
        where: {
          userId_pathId: { userId, pathId: id },
        },
      });
      path = { ...path, myEnrollment: enrollment };
    }

    return path;
  }

  async update(id: string, dto: UpdateLearningPathDto) {
    const { courses, ...pathData } = dto;

    const path = await this.prisma.$transaction(async (tx) => {
      const learningPath = await tx.learningPath.update({
        where: { id },
        data: pathData,
      });

      if (courses !== undefined) {
        await tx.pathCourse.deleteMany({ where: { pathId: id } });
        
        for (const courseItem of courses) {
          await tx.pathCourse.create({
            data: {
              pathId: id,
              courseId: courseItem.courseId,
              sortOrder: courseItem.sortOrder,
            },
          });
        }
      }

      return tx.learningPath.findUnique({
        where: { id },
        include: {
          pathCourses: {
            orderBy: { sortOrder: 'asc' },
            include: {
              course: {
                include: {
                  instructor: { select: { id: true, username: true, avatar: true } },
                  category: true,
                },
              },
            },
          },
        },
      });
    });

    await this.redisService.invalidatePattern('learning-paths:*');
    await this.redisService.del(`learning-path:${id}`);
    return path;
  }

  async remove(id: string) {
    const path = await this.prisma.learningPath.findUnique({ where: { id } });
    if (!path) throw new NotFoundException('学习路径不存在');

    await this.prisma.learningPath.delete({ where: { id } });
    await this.redisService.invalidatePattern('learning-paths:*');
    await this.redisService.del(`learning-path:${id}`);

    return { success: true };
  }

  async enroll(userId: string, pathId: string) {
    const path = await this.prisma.learningPath.findUnique({
      where: { id: pathId },
      include: { pathCourses: { orderBy: { sortOrder: 'asc' } } },
    });

    if (!path) throw new NotFoundException('学习路径不存在');

    const existingEnrollment = await this.prisma.pathEnrollment.findUnique({
      where: {
        userId_pathId: { userId, pathId },
      },
    });

    if (existingEnrollment) {
      throw new BadRequestException('您已加入该学习路径');
    }

    const enrollment = await this.prisma.pathEnrollment.create({
      data: {
        userId,
        pathId,
      },
      include: {
        path: {
          include: {
            pathCourses: {
              orderBy: { sortOrder: 'asc' },
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    return enrollment;
  }

  async getMyPaths(userId: string) {
    return this.prisma.pathEnrollment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        path: {
          include: {
            pathCourses: {
              orderBy: { sortOrder: 'asc' },
              include: {
                course: {
                  include: {
                    instructor: { select: { id: true, username: true, avatar: true } },
                    chapters: { include: { lessons: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async getPathProgress(userId: string, pathId: string) {
    const enrollment = await this.prisma.pathEnrollment.findUnique({
      where: {
        userId_pathId: { userId, pathId },
      },
      include: {
        path: {
          include: {
            pathCourses: {
              orderBy: { sortOrder: 'asc' },
              include: {
                course: {
                  include: {
                    chapters: { include: { lessons: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!enrollment) throw new NotFoundException('未加入该学习路径');

    const courses = enrollment.path.pathCourses.map(pc => pc.course);
    let totalLessons = 0;
    let completedLessons = 0;

    const courseProgresses = [];

    for (const course of courses) {
      const courseTotal = course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
      totalLessons += courseTotal;

      const courseEnrollment = await this.prisma.enrollment.findUnique({
        where: {
          userId_courseId: { userId, courseId: course.id },
        },
      });

      const completedRecords = await this.prisma.progressRecord.findMany({
        where: {
          userId,
          completed: true,
          lesson: { chapter: { courseId: course.id } },
        },
      });

      completedLessons += completedRecords.length;

      courseProgresses.push({
        courseId: course.id,
        courseTitle: course.title,
        progress: courseTotal > 0 ? Math.round((completedRecords.length / courseTotal) * 100) : 0,
        enrolled: !!courseEnrollment,
      });
    }

    const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      enrollment,
      progress,
      totalLessons,
      completedLessons,
      courseProgresses,
    };
  }
}
