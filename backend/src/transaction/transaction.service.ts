import { Injectable, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class TransactionService {
  constructor(private prisma: PrismaService) {}

  async getMyTransactions(
    userId: string,
    filters: {
      type?: string;
      page?: number;
      limit?: number;
    },
  ) {
    const { type, page = 1, limit = 20 } = filters;

    const where: any = { userId };
    if (type) where.type = type;

    const [total, transactions] = await Promise.all([
      this.prisma.transaction.count({ where }),
      this.prisma.transaction.findMany({
        where,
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

  async getAllTransactions(
    currentUserId: string,
    currentUserRole: Role,
    filters: {
      userId?: string;
      type?: string;
      page?: number;
      limit?: number;
    },
  ) {
    if (currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('无权限访问');
    }

    const { userId, type, page = 1, limit = 20 } = filters;

    const where: any = {};
    if (userId) where.userId = userId;
    if (type) where.type = type;

    const [total, transactions] = await Promise.all([
      this.prisma.transaction.count({ where }),
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, username: true, avatar: true, email: true } },
        },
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

  async getStatistics(
    currentUserId: string,
    currentUserRole: Role,
    period: 'day' | 'week' | 'month' | 'year' = 'month',
  ) {
    if (currentUserRole !== Role.ADMIN) {
      throw new ForbiddenException('无权限访问');
    }

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'day':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now);
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'month':
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
    }

    const transactions = await this.prisma.transaction.findMany({
      where: {
        createdAt: { gte: startDate },
      },
    });

    const totalRevenue = transactions
      .filter(t => t.type === 'PURCHASE')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const totalRecharge = transactions
      .filter(t => t.type === 'RECHARGE')
      .reduce((sum, t) => sum + t.amount, 0);

    const purchaseCount = transactions.filter(t => t.type === 'PURCHASE').length;
    const rechargeCount = transactions.filter(t => t.type === 'RECHARGE').length;

    return {
      period,
      totalRevenue,
      totalRecharge,
      purchaseCount,
      rechargeCount,
      startDate: startDate.toISOString(),
      endDate: now.toISOString(),
    };
  }
}
