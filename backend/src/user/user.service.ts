import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        balance: true,
        createdAt: true,
      },
    });
  }

  async updateProfile(userId: string, data: { username?: string; avatar?: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException('用户不存在');

    return this.prisma.user.update({
      where: { id: userId },
      data: {
        username: data.username,
        avatar: data.avatar,
      },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        balance: true,
        createdAt: true,
      },
    });
  }

  async getMyCertificates(userId: string) {
    return this.prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
      include: {
        course: true,
        path: true,
      },
    });
  }

  async getMyTransactions(userId: string, page: number = 1, limit: number = 20) {
    const [total, transactions] = await Promise.all([
      this.prisma.transaction.count({ where: { userId } }),
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      transactions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async recharge(userId: string, amount: number) {
    if (amount <= 0) {
      throw new ForbiddenException('充值金额必须大于0');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException('用户不存在');

    return this.prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: userId },
        data: { balance: { increment: amount } },
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          role: true,
          balance: true,
          createdAt: true,
        },
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'RECHARGE',
          amount,
          description: '账户充值',
        },
      });

      return updatedUser;
    });
  }

  async getAllUsers(
    currentUserId: string,
    currentUserRole: Role,
    filters: {
      role?: string;
      keyword?: string;
      page?: number;
      limit?: number;
    },
  ) {
    if (currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('无权限访问');
    }

    const { role, keyword, page = 1, limit = 20 } = filters;

    const where: any = {};
    if (role) where.role = role;
    if (keyword) {
      where.OR = [
        { username: { contains: keyword } },
        { email: { contains: keyword } },
      ];
    }

    const [total, users] = await Promise.all([
      this.prisma.user.count({ where }),
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          username: true,
          email: true,
          avatar: true,
          role: true,
          balance: true,
          createdAt: true,
        },
      }),
    ]);

    return {
      users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getUserDetail(userId: string, currentUserId: string, currentUserRole: Role) {
    if (currentUserRole !== Role.ADMIN && currentUserId !== userId) {
      throw new ForbiddenException('无权限访问');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        email: true,
        avatar: true,
        role: true,
        balance: true,
        createdAt: true,
        coursesTaught: {
          include: {
            category: true,
            _count: { select: { enrollments: true } },
          },
        },
      },
    });

    if (!user) throw new NotFoundException('用户不存在');

    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      include: {
        course: {
          include: {
            instructor: { select: { id: true, username: true, avatar: true } },
            category: true,
          },
        },
      },
    });

    return {
      ...user,
      enrollments,
    };
  }
}
