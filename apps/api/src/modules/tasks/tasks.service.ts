import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildPageMeta, type PageMeta } from '../../common/pagination';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import {
  type SortOrder,
  type TaskSortField,
  type TaskStatusFilter,
  ListTasksQueryDto,
} from './dto/list-tasks-query.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

// userId sengaja tidak dipilih: tidak mungkin ikut terkirim ke client.
const TASK_SELECT = {
  id: true,
  title: true,
  description: true,
  dueAt: true,
  isCompleted: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TaskSelect;

export type TaskResponse = Prisma.TaskGetPayload<{
  select: typeof TASK_SELECT;
}>;

const COMPLETION_FILTERS: Record<TaskStatusFilter, boolean | undefined> = {
  all: undefined,
  active: false,
  completed: true,
};

const taskNotFound = () =>
  new NotFoundException({
    code: 'TASK_NOT_FOUND',
    message: 'Tugas tidak ditemukan',
  });

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}

function toDate(value: string | null): Date | null {
  return value === null ? null : new Date(value);
}

function emptyToNull(value: string | null): string | null {
  return value === null || value === '' ? null : value;
}

function buildOrderBy(
  sortBy: TaskSortField,
  order: SortOrder,
): Prisma.TaskOrderByWithRelationInput[] {
  if (sortBy === 'dueAt') {
    // Tugas tanpa tenggat selalu di urutan terakhir.
    return [
      { dueAt: { sort: order, nulls: 'last' } },
      { createdAt: 'desc' },
      { id: 'desc' },
    ];
  }
  return [{ createdAt: order }, { id: order }];
}

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    query: ListTasksQueryDto,
  ): Promise<{ items: TaskResponse[]; meta: PageMeta }> {
    const where: Prisma.TaskWhereInput = {
      userId,
      isCompleted: COMPLETION_FILTERS[query.status],
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        orderBy: buildOrderBy(query.sortBy, query.order),
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: TASK_SELECT,
      }),
      this.prisma.task.count({ where }),
    ]);

    return { items, meta: buildPageMeta(total, query.page, query.limit) };
  }

  async findOne(userId: string, id: string): Promise<TaskResponse> {
    const task = await this.prisma.task.findFirst({
      where: { id, userId },
      select: TASK_SELECT,
    });
    if (!task) {
      throw taskNotFound();
    }
    return task;
  }

  create(userId: string, dto: CreateTaskDto): Promise<TaskResponse> {
    return this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: emptyToNull(dto.description ?? null),
        dueAt: toDate(dto.dueAt ?? null),
      },
      select: TASK_SELECT,
    });
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTaskDto,
  ): Promise<TaskResponse> {
    try {
      // Kondisi gabungan id + userId: milik orang lain tidak akan ditemukan.
      // Nilai null pada kolom wajib dianggap "tidak diubah". Tipe TypeScript
      // tidak mengizinkannya, tetapi JSON dari client bisa mengirimnya.
      return await this.prisma.task.update({
        where: { id, userId },
        data: {
          title: dto.title ?? undefined,
          description:
            dto.description === undefined
              ? undefined
              : emptyToNull(dto.description),
          dueAt: dto.dueAt === undefined ? undefined : toDate(dto.dueAt),
          isCompleted: dto.isCompleted ?? undefined,
        },
        select: TASK_SELECT,
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw taskNotFound();
      }
      throw error;
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.task.delete({ where: { id, userId } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw taskNotFound();
      }
      throw error;
    }
  }
}
