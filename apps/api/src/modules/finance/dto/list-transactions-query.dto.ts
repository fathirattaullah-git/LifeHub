import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { trimString } from '../../../common/transformers/normalize';
import { NoNullChar } from '../../../common/validators/no-null-char.validator';
import { IsDateOnly } from '../finance.utils';
import { TRANSACTION_CATEGORY_MAX_LENGTH } from './create-transaction.dto';

export const TRANSACTION_TYPE_FILTERS = ['all', 'income', 'expense'] as const;
export type TransactionTypeFilter = (typeof TRANSACTION_TYPE_FILTERS)[number];

export class FinanceFilterQueryDto {
  @ApiPropertyOptional({ enum: TRANSACTION_TYPE_FILTERS, default: 'all' })
  @IsOptional()
  @IsIn(TRANSACTION_TYPE_FILTERS)
  type: TransactionTypeFilter = 'all';

  @ApiPropertyOptional({ maxLength: TRANSACTION_CATEGORY_MAX_LENGTH })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(TRANSACTION_CATEGORY_MAX_LENGTH)
  @NoNullChar()
  category?: string;

  @ApiPropertyOptional({ type: String, format: 'date', example: '2026-12-01' })
  @IsOptional()
  @Transform(trimString)
  @IsDateOnly()
  from?: string;

  @ApiPropertyOptional({ type: String, format: 'date', example: '2026-12-31' })
  @IsOptional()
  @Transform(trimString)
  @IsDateOnly()
  to?: string;
}

export class ListTransactionsQueryDto extends FinanceFilterQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 50 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit = 20;
}
