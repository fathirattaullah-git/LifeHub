import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';
import { NoNullChar } from '../../../common/validators/no-null-char.validator';

export const NOTE_TITLE_MAX_LENGTH = 160;
export const NOTE_CONTENT_MAX_LENGTH = 20000;

export class CreateNoteDto {
  @ApiProperty({ minLength: 1, maxLength: NOTE_TITLE_MAX_LENGTH })
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(NOTE_TITLE_MAX_LENGTH)
  @NoNullChar()
  title!: string;

  @ApiPropertyOptional({ maxLength: NOTE_CONTENT_MAX_LENGTH, default: '' })
  @IsOptional()
  @IsString()
  @MaxLength(NOTE_CONTENT_MAX_LENGTH)
  @NoNullChar()
  content?: string;
}
