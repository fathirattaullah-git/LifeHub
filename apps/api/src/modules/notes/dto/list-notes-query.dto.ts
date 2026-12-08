import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';
import { NoNullChar } from '../../../common/validators/no-null-char.validator';

export const NOTE_SEARCH_MAX_LENGTH = 100;

export class ListNotesQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 12, minimum: 1, maximum: 50 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 12;

  @ApiPropertyOptional({
    maxLength: NOTE_SEARCH_MAX_LENGTH,
    description: 'Kata kunci yang dicari di judul atau isi',
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(NOTE_SEARCH_MAX_LENGTH)
  @NoNullChar()
  search?: string;
}
