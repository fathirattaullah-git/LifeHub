import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { buildPageMeta, type PageMeta } from '../../common/pagination';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { ListNotesQueryDto } from './dto/list-notes-query.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

// userId sengaja tidak dipilih: tidak mungkin ikut terkirim ke client.
const NOTE_SELECT = {
  id: true,
  title: true,
  content: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.NoteSelect;

export type NoteResponse = Prisma.NoteGetPayload<{
  select: typeof NOTE_SELECT;
}>;

const noteNotFound = () =>
  new NotFoundException({
    code: 'NOTE_NOT_FOUND',
    message: 'Catatan tidak ditemukan',
  });

function isRecordNotFound(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2025'
  );
}

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(
    userId: string,
    query: ListNotesQueryDto,
  ): Promise<{ items: NoteResponse[]; meta: PageMeta }> {
    const where: Prisma.NoteWhereInput = { userId };

    const search = query.search?.trim();
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.note.findMany({
        where,
        orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
        select: NOTE_SELECT,
      }),
      this.prisma.note.count({ where }),
    ]);

    return { items, meta: buildPageMeta(total, query.page, query.limit) };
  }

  async findOne(userId: string, id: string): Promise<NoteResponse> {
    const note = await this.prisma.note.findFirst({
      where: { id, userId },
      select: NOTE_SELECT,
    });
    if (!note) {
      throw noteNotFound();
    }
    return note;
  }

  create(userId: string, dto: CreateNoteDto): Promise<NoteResponse> {
    return this.prisma.note.create({
      data: { userId, title: dto.title, content: dto.content ?? '' },
      select: NOTE_SELECT,
    });
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateNoteDto,
  ): Promise<NoteResponse> {
    try {
      // Kondisi gabungan id + userId: milik orang lain tidak akan ditemukan.
      // Nilai null dianggap "tidak diubah" (JSON dari client bisa mengirimnya).
      return await this.prisma.note.update({
        where: { id, userId },
        data: {
          title: dto.title ?? undefined,
          content: dto.content ?? undefined,
        },
        select: NOTE_SELECT,
      });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw noteNotFound();
      }
      throw error;
    }
  }

  async remove(userId: string, id: string): Promise<void> {
    try {
      await this.prisma.note.delete({ where: { id, userId } });
    } catch (error) {
      if (isRecordNotFound(error)) {
        throw noteNotFound();
      }
      throw error;
    }
  }
}
