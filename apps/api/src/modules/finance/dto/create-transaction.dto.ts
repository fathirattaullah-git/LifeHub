import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';
import { NoNullChar } from '../../../common/validators/no-null-char.validator';
import {
  IsDateOnly,
  IsPositiveMoney,
  normalizeMoneyInput,
} from '../finance.utils';

export const TRANSACTION_CATEGORY_MAX_LENGTH = 60;
export const TRANSACTION_DESCRIPTION_MAX_LENGTH = 500;

export class CreateTransactionDto {
  @ApiProperty({ enum: TransactionType })
  @IsEnum(TransactionType)
  type!: TransactionType;

  @ApiProperty({
    type: String,
    example: '50000.00',
    description: 'Nominal positif dengan maksimal 2 angka desimal',
  })
  @Transform(({ value }) => normalizeMoneyInput(value))
  @IsPositiveMoney()
  amount!: string;

  @ApiProperty({ minLength: 1, maxLength: TRANSACTION_CATEGORY_MAX_LENGTH })
  @Transform(trimString)
  @IsString()
  @MinLength(1)
  @MaxLength(TRANSACTION_CATEGORY_MAX_LENGTH)
  @NoNullChar()
  category!: string;

  @ApiProperty({ type: String, format: 'date', example: '2026-12-08' })
  @Transform(trimString)
  @IsDateOnly()
  transactionDate!: string;

  @ApiPropertyOptional({
    type: String,
    maxLength: TRANSACTION_DESCRIPTION_MAX_LENGTH,
    nullable: true,
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(TRANSACTION_DESCRIPTION_MAX_LENGTH)
  @NoNullChar()
  description?: string | null;
}
