import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, Max, Min } from 'class-validator';

export const TASK_STATUS_FILTERS = ['all', 'active', 'completed'] as const;
export type TaskStatusFilter = (typeof TASK_STATUS_FILTERS)[number];

export const TASK_SORT_FIELDS = ['createdAt', 'dueAt'] as const;
export type TaskSortField = (typeof TASK_SORT_FIELDS)[number];

export const SORT_ORDERS = ['asc', 'desc'] as const;
export type SortOrder = (typeof SORT_ORDERS)[number];

export class ListTasksQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;

  @ApiPropertyOptional({ enum: [...TASK_STATUS_FILTERS], default: 'all' })
  @IsIn(TASK_STATUS_FILTERS)
  status: TaskStatusFilter = 'all';

  @ApiPropertyOptional({ enum: [...TASK_SORT_FIELDS], default: 'createdAt' })
  @IsIn(TASK_SORT_FIELDS)
  sortBy: TaskSortField = 'createdAt';

  @ApiPropertyOptional({ enum: [...SORT_ORDERS], default: 'desc' })
  @IsIn(SORT_ORDERS)
  order: SortOrder = 'desc';
}
