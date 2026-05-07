import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProgressService {
  constructor(private prisma: PrismaService) {}

  async markLessonComplete(userId: string, lessonId: string, duration?: number) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { chapter: { include: { course: true } } },
    });

    if (!lesson) throw new NotFoundException('课时不存在');

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId,
          courseId: lesson.chapter.courseId,
        },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('需要先加入课程');
    }

    if (lesson.type !== 'VIDEO' && lesson.type !== 'DOCUMENT') {
      throw new ForbiddenException('只有视频和文档课时可以直接标记完成');
    }

    const progressRecord = await this.prisma.progressRecord.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      create: {
        userId,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
    });

    if (duration && duration > 0) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      await this.prisma.dailyStudy.upsert({
        where: {
          userId_studyDate: {
            userId,
            studyDate: today,
          },
        },
        create: {
          userId,
          studyDate: today,
          duration,
        },
        update: {
          duration: { increment: duration },
        },
      });
    }

    await this.updateCourseProgress(userId, lesson.chapter.courseId);

    return progressRecord;
  }

  private async updateCourseProgress(userId: string, courseId: string) {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        chapters: {
          include: {
            lessons: true,
          },
        },
      },
    });

    if (!course) return;

    const totalLessons = course.chapters.reduce((sum, ch) => sum + ch.lessons.length, 0);
    
    const completedRecords = await this.prisma.progressRecord.findMany({
      where: {
        userId,
        completed: true,
        lesson: {
          chapter: {
            courseId,
          },
        },
      },
    });

    const progress = Math.round((completedRecords.length / totalLessons) * 100);

    const enrollment = await this.prisma.enrollment.update({
      where: {
        userId_courseId: { userId, courseId },
      },
      data: {
        progress,
        completedAt: progress === 100 ? new Date() : null,
      },
    });

    if (progress === 100) {
      const existingCert = await this.prisma.certificate.findFirst({
        where: { userId, courseId },
      });

      if (!existingCert) {
        await this.prisma.certificate.create({
          data: {
            userId,
            courseId,
            certificateType: 'COURSE',
            certificateNo: `CERT-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          },
        });
      }
    }

    return enrollment;
  }

  async getMyStudyStats(userId: string) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            chapters: { include: { lessons: true } },
          },
        },
      },
    });

    const totalCourses = enrollments.length;
    const completedCourses = enrollments.filter(e => e.progress === 100).length;
    
    const totalLessons = enrollments.reduce(
      (sum, e) => sum + e.course.chapters.reduce((s, ch) => s + ch.lessons.length, 0),
      0
    );

    const completedRecords = await this.prisma.progressRecord.findMany({
      where: { userId, completed: true },
    });

    const completedLessons = completedRecords.length;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStudies = await this.prisma.dailyStudy.findMany({
      where: {
        userId,
        studyDate: { gte: thirtyDaysAgo },
      },
      orderBy: { studyDate: 'asc' },
    });

    return {
      totalCourses,
      completedCourses,
      totalLessons,
      completedLessons,
      dailyStudies: dailyStudies.map(d => ({
        date: d.studyDate.toISOString().split('T')[0],
        duration: d.duration,
      })),
    };
  }

  async getDailyStudy(userId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    const dailyStudies = await this.prisma.dailyStudy.findMany({
      where: {
        userId,
        studyDate: { gte: startDate },
      },
      orderBy: { studyDate: 'asc' },
    });

    return dailyStudies.map(d => ({
      date: d.studyDate.toISOString().split('T')[0],
      duration: d.duration,
    }));
  }
}
