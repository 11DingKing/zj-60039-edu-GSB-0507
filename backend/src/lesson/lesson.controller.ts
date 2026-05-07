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
import { LessonService } from './lesson.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('lessons')
export class LessonController {
  constructor(private lessonService: LessonService) {}

  @Get()
  async findByChapter(@Query('chapterId') chapterId: string) {
    return this.lessonService.findByChapter(chapterId);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  async findOne(@Param('id') id: string, @Request() req) {
    return this.lessonService.findOne(id, req.user?.id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async create(@Body() dto: CreateLessonDto, @Request() req) {
    return this.lessonService.create(req.user.id, req.user.role, dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLessonDto,
    @Request() req,
  ) {
    return this.lessonService.update(req.user.id, req.user.role, id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async remove(@Param('id') id: string, @Request() req) {
    return this.lessonService.remove(req.user.id, req.user.role, id);
  }
}
