import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { CreateReviewDto, UpdateReviewDto } from './dto/review.dto';

@Injectable()
export class ReviewService {
  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {}

  async create(userId: string, dto: CreateReviewDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });

    if (!course) throw new NotFoundException('课程不存在');

    const enrollment = await this.prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId: dto.courseId },
      },
    });

    if (!enrollment) {
      throw new ForbiddenException('需要先完成课程才能评价');
    }

    if (enrollment.progress < 100) {
      throw new BadRequestException('需要完成课程后才能评价');
    }

    const existingReview = await this.prisma.review.findUnique({
      where: {
        userId_courseId: { userId, courseId: dto.courseId },
      },
    });

    if (existingReview) {
      throw new BadRequestException('您已经评价过这门课程');
    }

    const review = await this.prisma.review.create({
      data: {
        userId,
        courseId: dto.courseId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        user: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.updateCourseRating(dto.courseId);
    await this.redisService.del(`course:${dto.courseId}`);
    await this.redisService.invalidatePattern('courses:*');

    return review;
  }

  private async updateCourseRating(courseId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { courseId },
    });

    if (reviews.length === 0) return;

    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    await this.prisma.course.update({
      where: { id: courseId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: reviews.length,
      },
    });
  }

  async findByCourse(courseId: string, page: number = 1, limit: number = 10) {
    const [total, reviews] = await Promise.all([
      this.prisma.review.count({ where: { courseId } }),
      this.prisma.review.findMany({
        where: { courseId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true, avatar: true } },
        },
      }),
    ]);

    return {
      reviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findMyReview(userId: string, courseId: string) {
    return this.prisma.review.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: {
        user: { select: { id: true, username: true, avatar: true } },
      },
    });
  }

  async update(userId: string, reviewId: string, dto: UpdateReviewDto) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundException('评价不存在');
    
    if (review.userId !== userId) {
      throw new ForbiddenException('无权修改此评价');
    }

    const updated = await this.prisma.review.update({
      where: { id: reviewId },
      data: dto,
      include: {
        user: { select: { id: true, username: true, avatar: true } },
      },
    });

    await this.updateCourseRating(review.courseId);
    await this.redisService.del(`course:${review.courseId}`);
    await this.redisService.invalidatePattern('courses:*');

    return updated;
  }

  async remove(userId: string, reviewId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) throw new NotFoundException('评价不存在');
    
    if (review.userId !== userId) {
      throw new ForbiddenException('无权删除此评价');
    }

    const courseId = review.courseId;
    await this.prisma.review.delete({ where: { id: reviewId } });

    await this.updateCourseRating(courseId);
    await this.redisService.del(`course:${courseId}`);
    await this.redisService.invalidatePattern('courses:*');

    return { success: true };
  }
}
