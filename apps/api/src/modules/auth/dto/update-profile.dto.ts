import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';

export class UpdateProfileDto {
  @ApiPropertyOptional({
    maxLength: 80,
    description: 'Kosongkan untuk menghapus',
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(80)
  displayName?: string;
}
