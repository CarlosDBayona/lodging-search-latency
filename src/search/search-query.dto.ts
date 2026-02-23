import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, IsPositive, IsString, Max } from 'class-validator';

export class SearchQueryDto {
  @IsString()
  city!: string;

  @IsDateString()
  checkIn!: string;

  @IsDateString()
  checkOut!: string;

  @Transform(({ value }) => Number(value))
  @IsInt()
  @IsPositive()
  @Max(12)
  capacity!: number;

  @IsOptional()
  @Transform(({ value }) => Number(value))
  @IsInt()
  @IsPositive()
  maxPrice?: number;
}
