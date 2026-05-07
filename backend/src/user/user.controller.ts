import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UserController {
  constructor(private userService: UserService) {}

  @Get('profile')
  async getProfile(@Request() req) {
    return this.userService.getProfile(req.user.id);
  }

  @Put('profile')
  async updateProfile(
    @Body() data: { username?: string; avatar?: string },
    @Request() req,
  ) {
    return this.userService.updateProfile(req.user.id, data);
  }

  @Get('certificates')
  async getMyCertificates(@Request() req) {
    return this.userService.getMyCertificates(req.user.id);
  }

  @Get('transactions')
  async getMyTransactions(
    @Request() req,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.userService.getMyTransactions(
      req.user.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Post('recharge')
  async recharge(
    @Body('amount') amount: number,
    @Request() req,
  ) {
    return this.userService.recharge(req.user.id, amount);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  async getAllUsers(
    @Query()
    filters: {
      role?: string;
      keyword?: string;
      page?: string;
      limit?: string;
    },
    @Request() req,
  ) {
    return this.userService.getAllUsers(req.user.id, req.user.role, {
      ...filters,
      page: filters.page ? parseInt(filters.page) : 1,
      limit: filters.limit ? parseInt(filters.limit) : 20,
    });
  }

  @Get(':id')
  async getUserDetail(@Param('id') id: string, @Request() req) {
    return this.userService.getUserDetail(id, req.user.id, req.user.role);
  }
}
