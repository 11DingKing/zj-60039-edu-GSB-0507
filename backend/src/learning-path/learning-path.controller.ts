import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { LearningPathService } from './learning-path.service';
import { CreateLearningPathDto, UpdateLearningPathDto } from './dto/learning-path.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('learning-paths')
export class LearningPathController {
  constructor(private learningPathService: LearningPathService) {}

  @Get()
  async findAll() {
    return this.learningPathService.findAll();
  }

  @Get('featured')
  async findFeatured() {
    return this.learningPathService.findFeatured();
  }

  @Get('my')
  @UseGuards(AuthGuard('jwt'))
  async getMyPaths(@Request() req) {
    return this.learningPathService.getMyPaths(req.user.id);
  }

  @Get('progress/:pathId')
  @UseGuards(AuthGuard('jwt'))
  async getPathProgress(@Param('pathId') pathId: string, @Request() req) {
    return this.learningPathService.getPathProgress(req.user.id, pathId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Request() req) {
    return this.learningPathService.findOne(id, req.user?.id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  async create(@Body() dto: CreateLearningPathDto) {
    return this.learningPathService.create(dto);
  }

  @Post('enroll/:pathId')
  @UseGuards(AuthGuard('jwt'))
  async enroll(@Param('pathId') pathId: string, @Request() req) {
    return this.learningPathService.enroll(req.user.id, pathId);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateLearningPathDto) {
    return this.learningPathService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string) {
    return this.learningPathService.remove(id);
  }
}
