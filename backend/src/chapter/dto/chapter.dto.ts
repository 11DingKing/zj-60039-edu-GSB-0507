import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateChapterDto {
  @IsString()
  title: string;

  @IsString()
  courseId: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}

export class UpdateChapterDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  sortOrder?: number;
}
