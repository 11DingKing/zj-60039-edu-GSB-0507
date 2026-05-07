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
import { QuizService } from './quiz.service';
import { CreateQuizQuestionDto, UpdateQuizQuestionDto, SubmitQuizDto } from './dto/quiz.dto';
import { Roles } from '../auth/roles.decorator';
import { Role } from '@prisma/client';
import { RolesGuard } from '../auth/roles.guard';

@Controller('quiz')
export class QuizController {
  constructor(private quizService: QuizService) {}

  @Get('questions')
  async findByLesson(@Query('lessonId') lessonId: string) {
    return this.quizService.findByLesson(lessonId);
  }

  @Get('questions/:id')
  @UseGuards(AuthGuard('jwt'))
  async findOneQuestion(@Param('id') id: string) {
    return this.quizService.findOneQuestion(id);
  }

  @Post('questions')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async createQuestion(@Body() dto: CreateQuizQuestionDto, @Request() req) {
    return this.quizService.createQuestion(req.user.id, req.user.role, dto);
  }

  @Put('questions/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async updateQuestion(
    @Param('id') id: string,
    @Body() dto: UpdateQuizQuestionDto,
    @Request() req,
  ) {
    return this.quizService.updateQuestion(req.user.id, req.user.role, id, dto);
  }

  @Delete('questions/:id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(Role.INSTRUCTOR, Role.ADMIN)
  async removeQuestion(@Param('id') id: string, @Request() req) {
    return this.quizService.removeQuestion(req.user.id, req.user.role, id);
  }

  @Post('submit')
  @UseGuards(AuthGuard('jwt'))
  async submitQuiz(@Body() dto: SubmitQuizDto, @Request() req) {
    return this.quizService.submitQuiz(req.user.id, dto);
  }

  @Get('history/:lessonId')
  @UseGuards(AuthGuard('jwt'))
  async getQuizHistory(@Param('lessonId') lessonId: string, @Request() req) {
    return this.quizService.getQuizHistory(req.user.id, lessonId);
  }
}
