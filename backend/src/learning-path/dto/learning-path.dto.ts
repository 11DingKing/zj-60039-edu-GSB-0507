import { IsString, IsOptional, IsArray, IsNumber, Min, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class PathCourseItemDto {
  @IsString()
  courseId: string;

  @IsNumber()
  @Min(0)
  sortOrder: number;
}

export class CreateLearningPathDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsArray()
  @Type(() => PathCourseItemDto)
  courses?: PathCourseItemDto[];
}

export class UpdateLearningPathDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  coverUrl?: string;

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;

  @IsOptional()
  @IsArray()
  @Type(() => PathCourseItemDto)
  courses?: PathCourseItemDto[];
}

export class EnrollPathDto {
  @IsString()
  pathId: string;
}
