import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, TransactionType } from '@prisma/client';
import { buildPageMeta, type PageMeta } from '../../common/pagination';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import {
  FinanceFilterQueryDto,
  ListTransactionsQueryDto,
} from './dto/list-transactions-query.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { formatUtcDateOnly, parseDateOnlyToUtc } from './finance.utils';

// userId sengaja tidak dipilih: tidak mungkin ikut terkirim ke client.
const TRANSACTION_SELECT = {
  id: true,
  type: true,
  amount: true,
  category: true,
  transactionDate: true,
  description: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.TransactionSelect;

type TransactionRow = Prisma.TransactionGetPayload<{
  select: typeof TRANSACTION_SELECT;
}>;

export interface TransactionResponse {
  id: string;
  type: TransactionType;
  amount: string;
  category: string;
  transactionDate: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategorySummary {
  type: TransactionType;
  category: string;
  total: string;
}

export interface FinanceSummaryResponse {
  currency: 'IDR';
  totalIncome: string;
  totalExpense: string;
  balance: string;
  transactionCount: number;
  byCategory: CategorySummary[];
}

const transactionNotFound = () =>
  new NotFoundException({
    code: 'TRANSACTION_NOT_FOUND',
    message: 'Transaksi tidak ditemukan',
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

function mapTransaction(row: TransactionRow): TransactionResponse {
  return {
    id: row.id,
    type: row.type,
    amount: row.amount.toFixed(2),
    category: row.category,
    transactionDate: formatUtcDateOnly(row.transactionDate),
    description: row.description,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function buildWhere(
  userId: string,
  filter: FinanceFilterQueryDto,
): Prisma.TransactionWhereInput {
  if (filter.from && filter.to && filter.from > filter.to) {
    throw new BadRequestException({
      code: 'INVALID_DATE_RANGE',
      message: 'Tanggal awal tidak boleh setelah tanggal akhir',
    });
  }

  const dateFilter: Prisma.DateTimeFilter = {};
  if (filter.from) dateFilter.gte = parseDateOnlyToUtc(filter.from);
  if (filter.to) dateFilter.lte = parseDateOnlyToUtc(filter.to);

  const category = filter.category?.trim();

  return {
    userId,
    ...(filter.type !== 'all' ? { type: filter.type } : {}),
    ...(category
      ? { category: { equals: category, mode: 'insensitive' } }
      : {}),
    ...(filter.from || filter.to ? { transactionDate: dateFilter } : {}),
  };
}

@Injectable()
export class FinanceService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    query: ListTransactionsQueryDto,
  ): Promise<{ items: TransactionResponse[]; meta: PageMeta }> {
    const where = buildWhere(userId, query);

    const [rows, total] = await this.prisma.$transaction([
      this.prisma.transaction.findMany({
        where,
        orderBy: [
          { transactionDate: 'desc' },
          { createdAt: 'desc' },
          { id: 'desc' },
        ],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: TRANSACTION_SELECT,
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      items: rows.map(mapTransaction),
      meta: buildPageMeta(total, query.page, query.limit),
    };
  }

  async summary(
    userId: string,
    query: FinanceFilterQueryDto,
  ): Promise<FinanceSummaryResponse> {
    const where = buildWhere(userId, query);

    const [totalsByType, totalsByCategory] = await this.prisma.$transaction([
      this.prisma.transaction.groupBy({
        by: ['type'],
        where,
        orderBy: { type: 'asc' },
        _sum: { amount: true },
        _count: { _all: true },
      }),
      this.prisma.transaction.groupBy({
        by: ['type', 'category'],
        where,
        orderBy: [{ type: 'asc' }, { category: 'asc' }],
        _sum: { amount: true },
      }),
    ]);

    let totalIncome = new Prisma.Decimal(0);
    let totalExpense = new Prisma.Decimal(0);
    let transactionCount = 0;

    for (const row of totalsByType) {
      const amount = row._sum?.amount ?? new Prisma.Decimal(0);
      const count =
        typeof row._count === 'object' && row._count !== null
          ? (row._count._all ?? 0)
          : 0;
      transactionCount += count;
      if (row.type === TransactionType.income) {
        totalIncome = totalIncome.plus(amount);
      } else {
        totalExpense = totalExpense.plus(amount);
      }
    }

    const balance = totalIncome.minus(totalExpense);

    return {
      currency: 'IDR',
      totalIncome: totalIncome.toFixed(2),
      totalExpense: totalExpense.toFixed(2),
      balance: balance.toFixed(2),
      transactionCount,
      byCategory: totalsByCategory.map((row) => ({
        type: row.type,
        category: row.category,
        total: (row._sum?.amount ?? new Prisma.Decimal(0)).toFixed(2),
      })),
    };
  }

  async findOne(userId: string, id: string): Promise<TransactionResponse> {
    const row = await this.prisma.transaction.findFirst({
      where: { id, userId },
      select: TRANSACTION_SELECT,
    });
    if (!row) {
      throw transactionNotFound();
    }
    return mapTransaction(row);
  }

  async create(
    userId: string,
    dto: CreateTransactionDto,
  ): Promise<TransactionResponse> {
    const row = await this.prisma.transaction.create({
      data: {
        userId,
        type: dto.type,
        amount: new Prisma.Decimal(dto.amount),
        category: dto.category,
        transactionDate: parseDateOnlyToUtc(dto.transactionDate),
        description: emptyToNull(dto.description ?? null),
      },
      select: TRANSACTION_SELECT,
    });
    return mapTransaction(row);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTransactionDto,
  ): Promise<TransactionResponse> {
    try {
      const row = await this.prisma.transaction.update({
        where: { id, userId },
        data: {
          type: dto.type ?? undefined,
          amount: dto.amount ? new Prisma.Decimal(dto.amount) : undefined,
          category: dto.category ?? undefined,
          transactionDate: dto.transactionDate
            ? parseDateOnlyToUtc(dto.transactionDate)
            : undefined,
          description:
            dto.description === undefined
              ? undefined
              : emptyToNull(dto.description),
        },
        select: TRANSACTION_SELECT,
      });
      return mapTransaction(row);
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw transactionNotFound();
      }
      throw error;
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.transaction.delete({ where: { id, userId } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw transactionNotFound();
      }
      throw error;
    }
  }
}
