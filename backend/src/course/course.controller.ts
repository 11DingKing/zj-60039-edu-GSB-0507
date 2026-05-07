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
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('courses')
export class CourseController {
  constructor(private courseService: CourseService) {}

  @Get()
  async findAllPublished(
    @Query()
    filters: {
      categoryId?: string;
      difficulty?: string;
      priceType?: string;
      keyword?: string;
      page?: string;
      limit?: string;
      sortBy?: string;
    },
  ) {
    return this.courseService.findAllPublished({
      ...filters,
      page: filters.page ? parseInt(filters.page) : 1,
      limit: filters.limit ? parseInt(filters.limit) : 12,
    });
  }

  @Get('featured')
  async getFeatured() {
    return this.courseService.getFeatured();
  }

  @Get('popular')
  async getPopular(@Query('limit') limit?: string) {
    return this.courseService.getPopular(limit ? parseInt(limit) : 8);
  }

  @Get('latest')
  async getLatest(@Query('limit') limit?: string) {
    return this.courseService.getLatest(limit ? parseInt(limit) : 8);
  }

  @Get('my')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async findMyCourses(@Request() req) {
    return this.courseService.findMyCourses(req.user.id);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.courseService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async create(@Body() dto: CreateCourseDto, @Request() req) {
    return this.courseService.create(req.user.id, dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCourseDto,
    @Request() req,
  ) {
    return this.courseService.update(req.user.id, id, dto, req.user.role);
  }

  @Post(':id/submit')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR)
  async submitForReview(@Param('id') id: string, @Request() req) {
    return this.courseService.submitForReview(req.user.id, id);
  }
}
