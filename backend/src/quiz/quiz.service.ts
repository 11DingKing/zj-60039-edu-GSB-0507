import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateQuizQuestionDto, UpdateQuizQuestionDto, SubmitQuizDto } from './dto/quiz.dto';
import { Role, QuizQuestion } from '@prisma/client';

@Injectable()
export class QuizService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async createQuestion(userId: string, userRole: Role, dto: CreateQuizQuestionDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: dto.lessonId },
      include: { chapter: { include: { course: true } } },
    });

    if (!lesson) throw new NotFoundException('课时不存在');
    
    if (userRole !== Role.ADMIN && lesson.chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此课程');
    }

    const maxSortOrder = await this.prisma.quizQuestion.aggregate({
      where: { lessonId: dto.lessonId },
      _max: { sortOrder: true },
    });

    const question = await this.prisma.quizQuestion.create({
      data: {
        ...dto,
        sortOrder: dto.sortOrder ?? (maxSortOrder._max.sortOrder ?? 0) + 1,
      },
    });

    await this.redisService.del(`course:${lesson.chapter.courseId}`);
    return question;
  }

  async findByLesson(lessonId: string) {
    return this.prisma.quizQuestion.findMany({
      where: { lessonId },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOneQuestion(id: string) {
    const question = await this.prisma.quizQuestion.findUnique({
      where: { id },
      include: { lesson: { include: { chapter: { include: { course: true } } } } },
    });

    if (!question) throw new NotFoundException('题目不存在');
    return question;
  }

  async updateQuestion(userId: string, userRole: Role, id: string, dto: UpdateQuizQuestionDto) {
    const question = await this.prisma.quizQuestion.findUnique({
      where: { id },
      include: { lesson: { include: { chapter: { include: { course: true } } } } },
    });

    if (!question) throw new NotFoundException('题目不存在');
    
    if (userRole !== Role.ADMIN && question.lesson.chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此题目');
    }

    const updated = await this.prisma.quizQuestion.update({
      where: { id },
      data: dto,
    });

    await this.redisService.del(`course:${question.lesson.chapter.courseId}`);
    return updated;
  }

  async removeQuestion(userId: string, userRole: Role, id: string) {
    const question = await this.prisma.quizQuestion.findUnique({
      where: { id },
      include: { lesson: { include: { chapter: { include: { course: true } } } } },
    });

    if (!question) throw new NotFoundException('题目不存在');
    
    if (userRole !== Role.ADMIN && question.lesson.chapter.course.instructorId !== userId) {
      throw new ForbiddenException('无权操作此题目');
    }

    const courseId = question.lesson.chapter.courseId;
    await this.prisma.quizQuestion.delete({ where: { id } });
    await this.redisService.del(`course:${courseId}`);
    
    return { success: true };
  }

  async submitQuiz(userId: string, dto: SubmitQuizDto) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: dto.lessonId },
      include: {
        quizQuestions: { orderBy: { sortOrder: 'asc' } },
        chapter: { include: { course: true } },
      },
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

    const questionsMap = new Map(lesson.quizQuestions.map(q => [q.id, q]));
    let correctCount = 0;
    const totalCount = lesson.quizQuestions.length;

    if (dto.answers.length !== totalCount) {
      throw new BadRequestException('答案数量不正确');
    }

    const attempt = await this.prisma.$transaction(async (tx) => {
      const quizAttempt = await tx.quizAttempt.create({
        data: {
          userId,
          lessonId: dto.lessonId,
          total: totalCount,
        },
      });

      for (const answer of dto.answers) {
        const question = questionsMap.get(answer.questionId);
        if (!question) continue;

        const isCorrect = question.correctAnswer === answer.selectedAnswer;
        if (isCorrect) correctCount++;

        await tx.quizAnswer.create({
          data: {
            attemptId: quizAttempt.id,
            questionId: answer.questionId,
            selectedAnswer: answer.selectedAnswer,
            isCorrect,
          },
        });
      }

      const updatedAttempt = await tx.quizAttempt.update({
        where: { id: quizAttempt.id },
        data: { score: correctCount },
      });

      const progressRecord = await tx.progressRecord.upsert({
        where: {
          userId_lessonId: {
            userId,
            lessonId: dto.lessonId,
          },
        },
        create: {
          userId,
          lessonId: dto.lessonId,
          completed: correctCount === totalCount,
          score: Math.round((correctCount / totalCount) * 100),
          completedAt: correctCount === totalCount ? new Date() : null,
        },
        update: {
          completed: correctCount === totalCount,
          score: Math.round((correctCount / totalCount) * 100),
          completedAt: correctCount === totalCount ? new Date() : null,
        },
      });

      if (correctCount === totalCount) {
        await this.updateCourseProgress(tx, userId, lesson.chapter.courseId);
      }

      return {
        ...updatedAttempt,
        correctCount,
        totalCount,
        passed: correctCount === totalCount,
      };
    });

    return attempt;
  }

  private async updateCourseProgress(tx: any, userId: string, courseId: string) {
    const course = await tx.course.findUnique({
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
    
    const completedRecords = await tx.progressRecord.findMany({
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

    await tx.enrollment.update({
      where: {
        userId_courseId: { userId, courseId },
      },
      data: {
        progress,
        completedAt: progress === 100 ? new Date() : null,
      },
    });

    if (progress === 100) {
      const existingCert = await tx.certificate.findFirst({
        where: { userId, courseId },
      });

      if (!existingCert) {
        await tx.certificate.create({
          data: {
            userId,
            courseId,
            certificateType: 'COURSE',
            certificateNo: `CERT-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
          },
        });
      }
    }
  }

  async getQuizHistory(userId: string, lessonId: string) {
    return this.prisma.quizAttempt.findMany({
      where: { userId, lessonId },
      orderBy: { createdAt: 'desc' },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
    });
  }
}
