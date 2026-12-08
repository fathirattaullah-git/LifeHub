import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildPageMeta, type PageMeta } from '../../common/pagination';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateScheduleEventDto } from './dto/create-schedule-event.dto';
import { ListScheduleEventsQueryDto } from './dto/list-schedule-events-query.dto';
import { UpdateScheduleEventDto } from './dto/update-schedule-event.dto';

// userId sengaja tidak dipilih: tidak mungkin ikut terkirim ke client.
const SCHEDULE_SELECT = {
  id: true,
  title: true,
  description: true,
  startAt: true,
  endAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ScheduleEventSelect;

export type ScheduleEventResponse = Prisma.ScheduleEventGetPayload<{
  select: typeof SCHEDULE_SELECT;
}>;

const eventNotFound = () =>
  new NotFoundException({
    code: 'SCHEDULE_EVENT_NOT_FOUND',
    message: 'Agenda tidak ditemukan',
  });

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}

function emptyToNull(value: string | null): string | null {
  return value === null || value === '' ? null : value;
}

function assertValidRange(startAt: Date, endAt: Date | null): void {
  if (endAt !== null && endAt.getTime() <= startAt.getTime()) {
    throw new BadRequestException({
      code: 'INVALID_TIME_RANGE',
      message: 'Waktu selesai harus setelah waktu mulai',
    });
  }
}

@Injectable()
export class ScheduleService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    query: ListScheduleEventsQueryDto,
  ): Promise<{ items: ScheduleEventResponse[]; meta: PageMeta }> {
    const fromDate = query.from ? new Date(query.from) : undefined;
    const toDate = query.to ? new Date(query.to) : undefined;

    if (fromDate && toDate && fromDate.getTime() > toDate.getTime()) {
      throw new BadRequestException({
        code: 'INVALID_DATE_RANGE',
        message: 'Tanggal awal tidak boleh setelah tanggal akhir',
      });
    }

    const startAtFilter: Prisma.DateTimeFilter = {};
    if (fromDate) startAtFilter.gte = fromDate;
    if (toDate) startAtFilter.lte = toDate;

    const where: Prisma.ScheduleEventWhereInput = {
      userId,
      ...(fromDate || toDate ? { startAt: startAtFilter } : {}),
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.scheduleEvent.findMany({
        where,
        orderBy: [{ startAt: 'asc' }, { id: 'asc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: SCHEDULE_SELECT,
      }),
      this.prisma.scheduleEvent.count({ where }),
    ]);

    return { items, meta: buildPageMeta(total, query.page, query.limit) };
  }

  async findOne(userId: string, id: string): Promise<ScheduleEventResponse> {
    const event = await this.prisma.scheduleEvent.findFirst({
      where: { id, userId },
      select: SCHEDULE_SELECT,
    });
    if (!event) {
      throw eventNotFound();
    }
    return event;
  }

  create(
    userId: string,
    dto: CreateScheduleEventDto,
  ): Promise<ScheduleEventResponse> {
    const startAt = new Date(dto.startAt);
    const endAt = dto.endAt ? new Date(dto.endAt) : null;
    assertValidRange(startAt, endAt);

    return this.prisma.scheduleEvent.create({
      data: {
        userId,
        title: dto.title,
        description: emptyToNull(dto.description ?? null),
        startAt,
        endAt,
      },
      select: SCHEDULE_SELECT,
    });
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateScheduleEventDto,
  ): Promise<ScheduleEventResponse> {
    const existing = await this.prisma.scheduleEvent.findFirst({
      where: { id, userId },
      select: { startAt: true, endAt: true },
    });
    if (!existing) {
      throw eventNotFound();
    }

    const nextStartAt = dto.startAt ? new Date(dto.startAt) : existing.startAt;
    const nextEndAt =
      dto.endAt === undefined
        ? existing.endAt
        : dto.endAt === null
          ? null
          : new Date(dto.endAt);

    assertValidRange(nextStartAt, nextEndAt);

    try {
      return await this.prisma.scheduleEvent.update({
        where: { id, userId },
        data: {
          title: dto.title ?? undefined,
          description:
            dto.description === undefined
              ? undefined
              : emptyToNull(dto.description),
          startAt: dto.startAt ? nextStartAt : undefined,
          endAt:
            dto.endAt === undefined
              ? undefined
              : dto.endAt === null
                ? null
                : nextEndAt,
        },
        select: SCHEDULE_SELECT,
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw eventNotFound();
      }
      throw error;
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.scheduleEvent.delete({ where: { id, userId } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw eventNotFound();
      }
      throw error;
    }
  }
}
