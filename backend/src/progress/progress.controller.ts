import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ProgressService } from './progress.service';

@Controller('progress')
@UseGuards(AuthGuard('jwt'))
export class ProgressController {
  constructor(private progressService: ProgressService) {}

  @Post('complete/:lessonId')
  async markLessonComplete(
    @Request() req,
    @Param('lessonId') lessonId: string,
    @Body('duration') duration?: number,
  ) {
    return this.progressService.markLessonComplete(req.user.id, lessonId, duration);
  }

  @Get('stats')
  async getMyStudyStats(@Request() req) {
    return this.progressService.getMyStudyStats(req.user.id);
  }

  @Get('daily')
  async getDailyStudy(
    @Request() req,
    @Query('days') days?: string,
  ) {
    return this.progressService.getDailyStudy(req.user.id, days ? parseInt(days) : 30);
  }
}
