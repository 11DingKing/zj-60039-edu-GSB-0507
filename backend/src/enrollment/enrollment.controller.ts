import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { EnrollmentService } from './enrollment.service';
import { RolesGuard } from '../auth/roles.guard';

@Controller('enrollments')
@UseGuards(AuthGuard('jwt'))
export class EnrollmentController {
  constructor(private enrollmentService: EnrollmentService) {}

  @Get()
  async findMyEnrollments(@Request() req) {
    return this.enrollmentService.findMyEnrollments(req.user.id);
  }

  @Get('progress/:courseId')
  async getCourseProgress(@Param('courseId') courseId: string, @Request() req) {
    return this.enrollmentService.getCourseProgress(req.user.id, courseId);
  }

  @Get(':courseId')
  async findOne(@Param('courseId') courseId: string, @Request() req) {
    return this.enrollmentService.findOne(req.user.id, courseId);
  }

  @Post(':courseId')
  async enroll(@Param('courseId') courseId: string, @Request() req) {
    return this.enrollmentService.enroll(req.user.id, courseId);
  }
}
