import {
  Controller,
  Get,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TransactionService } from './transaction.service';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('transactions')
@UseGuards(AuthGuard('jwt'))
export class TransactionController {
  constructor(private transactionService: TransactionService) {}

  @Get('my')
  async getMyTransactions(
    @Request() req,
    @Query()
    filters: {
      type?: string;
      page?: string;
      limit?: string;
    },
  ) {
    return this.transactionService.getMyTransactions(req.user.id, {
      ...filters,
      page: filters.page ? parseInt(filters.page) : 1,
      limit: filters.limit ? parseInt(filters.limit) : 20,
    });
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getAllTransactions(
    @Request() req,
    @Query()
    filters: {
      userId?: string;
      type?: string;
      page?: string;
      limit?: string;
    },
  ) {
    return this.transactionService.getAllTransactions(req.user.id, req.user.role, {
      ...filters,
      page: filters.page ? parseInt(filters.page) : 1,
      limit: filters.limit ? parseInt(filters.limit) : 20,
    });
  }

  @Get('statistics')
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getStatistics(
    @Request() req,
    @Query('period') period?: 'day' | 'week' | 'month' | 'year',
  ) {
    return this.transactionService.getStatistics(
      req.user.id,
      req.user.role,
      period || 'month',
    );
  }
}
