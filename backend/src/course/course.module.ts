import { Module } from '@nestjs/common';
import { CourseService } from './course.service';
import { CourseQueryService } from './course-query.service';
import { CourseController } from './course.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [PrismaModule, RedisModule],
  providers: [CourseService, CourseQueryService],
  controllers: [CourseController],
  exports: [CourseService, CourseQueryService],
})
export class CourseModule {}
