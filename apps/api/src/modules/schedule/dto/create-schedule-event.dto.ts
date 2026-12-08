import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';
import { NoNullChar } from '../../../common/validators/no-null-char.validator';

export const SCHEDULE_TITLE_MAX_LENGTH = 160;
export const SCHEDULE_DESCRIPTION_MAX_LENGTH = 2000;

export class CreateScheduleEventDto {
  @ApiProperty({ minLength: 1, maxLength: SCHEDULE_TITLE_MAX_LENGTH })
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(SCHEDULE_TITLE_MAX_LENGTH)
  @NoNullChar()
  title!: string;

  @ApiPropertyOptional({
    type: String,
    maxLength: SCHEDULE_DESCRIPTION_MAX_LENGTH,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(SCHEDULE_DESCRIPTION_MAX_LENGTH)
  @NoNullChar()
  description?: string | null;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-12-10T09:00:00.000Z',
  })
  @IsISO8601({ strict: true, strictSeparator: true })
  startAt!: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    nullable: true,
    example: '2026-12-10T10:30:00.000Z',
  })
  @IsOptional()
  @IsISO8601({ strict: true, strictSeparator: true })
  endAt?: string | null;
}
