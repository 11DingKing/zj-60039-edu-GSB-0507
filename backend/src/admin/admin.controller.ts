import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminService } from './admin.service';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  async getDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Get('courses/pending')
  async getPendingCourses(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.adminService.getPendingCourses(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Get('courses')
  async getAllCourses(
    @Query()
    filters: {
      status?: string;
      categoryId?: string;
      keyword?: string;
      page?: string;
      limit?: string;
    },
  ) {
    return this.adminService.getAllCourses({
      ...filters,
      page: filters.page ? parseInt(filters.page) : 1,
      limit: filters.limit ? parseInt(filters.limit) : 20,
    });
  }

  @Post('courses/:id/approve')
  async approveCourse(@Param('id') id: string) {
    return this.adminService.approveCourse(id);
  }

  @Post('courses/:id/reject')
  async rejectCourse(
    @Param('id') id: string,
    @Body('reason') reason?: string,
  ) {
    return this.adminService.rejectCourse(id, reason);
  }

  @Post('courses/:id/offline')
  async takeCourseOffline(@Param('id') id: string) {
    return this.adminService.takeCourseOffline(id);
  }

  @Put('courses/:id/featured')
  async setFeaturedCourse(
    @Param('id') id: string,
    @Body('isFeatured') isFeatured: boolean,
  ) {
    return this.adminService.setFeaturedCourse(id, isFeatured);
  }

  @Post('categories')
  async createCategory(
    @Body() data: { name: string; description?: string; icon?: string; sortOrder?: number },
  ) {
    return this.adminService.createCategory(data);
  }

  @Put('categories/:id')
  async updateCategory(
    @Param('id') id: string,
    @Body() data: { name?: string; description?: string; icon?: string; sortOrder?: number },
  ) {
    return this.adminService.updateCategory(id, data);
  }

  @Delete('categories/:id')
  async deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }
}
