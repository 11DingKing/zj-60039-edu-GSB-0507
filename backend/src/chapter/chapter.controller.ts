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
import { ChapterService } from './chapter.service';
import { CreateChapterDto, UpdateChapterDto } from './dto/chapter.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('chapters')
export class ChapterController {
  constructor(private chapterService: ChapterService) {}

  @Get()
  async findByCourse(@Query('courseId') courseId: string) {
    return this.chapterService.findByCourse(courseId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.chapterService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async create(@Body() dto: CreateChapterDto, @Request() req) {
    return this.chapterService.create(req.user.id, req.user.role, dto);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateChapterDto,
    @Request() req,
  ) {
    return this.chapterService.update(req.user.id, req.user.role, id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async remove(@Param('id') id: string, @Request() req) {
    return this.chapterService.remove(req.user.id, req.user.role, id);
  }
}
