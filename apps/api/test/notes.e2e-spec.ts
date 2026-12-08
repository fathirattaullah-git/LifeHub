/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { bearer, createTestApp, registerUser, type TestUser } from './helpers';

const titles = (res: { body: { data: { title: string }[] } }) =>
  res.body.data.map((note) => note.title);

describe('Notes (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let alice: TestUser;
  let bob: TestUser;

  const api = () => request(app.getHttpServer());

  const list = (user: TestUser, query = '') =>
    api().get(`/api/v1/notes${query}`).set(bearer(user));

  const createNote = (user: TestUser, body: Record<string, unknown>) =>
    api().post('/api/v1/notes').set(bearer(user)).send(body);

  const patchNote = (
    user: TestUser,
    id: string,
    body: Record<string, unknown>,
  ) => api().patch(`/api/v1/notes/${id}`).set(bearer(user)).send(body);

  beforeAll(async () => {
    app = await createTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    alice = await registerUser(app, 'alice@contoh.com');
    bob = await registerUser(app, 'bob@contoh.com');
  });

  afterAll(async () => {
    await app.close();
  });

  it('menolak akses tanpa token yang valid', async () => {
    await api().get('/api/v1/notes').expect(401);
    await api().post('/api/v1/notes').send({ title: 'x' }).expect(401);
    await api()
      .get('/api/v1/notes')
      .set('Authorization', 'Bearer palsu')
      .expect(401);
  });

  it('membuat catatan milik pengguna yang login tanpa membocorkan userId', async () => {
    const res = await createNote(alice, {
      title: '  Catatan Rapat  ',
      content: 'Ringkasan pembahasan sprint.',
    }).expect(201);

    expect(res.body.data).toMatchObject({
      title: 'Catatan Rapat',
      content: 'Ringkasan pembahasan sprint.',
    });
    expect(res.body.data).not.toHaveProperty('userId');

    const stored = await prisma.note.findUniqueOrThrow({
      where: { id: res.body.data.id },
    });
    expect(stored.userId).toBe(alice.id);

    const minimal = await createNote(alice, { title: 'Kosong' }).expect(201);
    expect(minimal.body.data.content).toBe('');
  });

  it('menolak input tidak valid', async () => {
    const invalidBodies = [
      {},
      { title: '   ' },
      { title: 'a'.repeat(161) },
      { title: 'ada\u0000nul' },
      { title: 'ok', content: 'a'.repeat(20001) },
      { title: 'ok', content: 'isi\u0000nul' },
    ];

    for (const body of invalidBodies) {
      const res = await createNote(alice, body).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
  });

  it('tidak menerima userId dari client', async () => {
    await createNote(alice, { title: 'Curang', userId: bob.id }).expect(400);
    expect(await prisma.note.count()).toBe(0);
  });

  it('hanya menampilkan catatan milik pengguna sendiri', async () => {
    await createNote(alice, { title: 'A1' }).expect(201);
    await createNote(alice, { title: 'A2' }).expect(201);
    await createNote(bob, { title: 'B1' }).expect(201);

    const resAlice = await list(alice).expect(200);
    const resBob = await list(bob).expect(200);

    expect(titles(resAlice).sort()).toEqual(['A1', 'A2']);
    expect(titles(resBob)).toEqual(['B1']);
    expect(resAlice.body.meta).toEqual({
      page: 1,
      limit: 12,
      total: 2,
      totalPages: 1,
    });
  });

  it('mencari catatan pada judul dan isi secara case-insensitive', async () => {
    await createNote(alice, {
      title: 'Daftar Belanja',
      content: 'Beras dan telur',
    }).expect(201);
    await createNote(alice, {
      title: 'Ide Proyek',
      content: 'Belajar Prisma dan NestJS',
    }).expect(201);
    await createNote(bob, {
      title: 'Belajar Rahasia',
      content: 'Milik Bob',
    }).expect(201);

    expect(titles(await list(alice, '?search=belanja').expect(200))).toEqual([
      'Daftar Belanja',
    ]);
    expect(titles(await list(alice, '?search=PRISMA').expect(200))).toEqual([
      'Ide Proyek',
    ]);
    expect(titles(await list(alice, '?search=rahasia').expect(200))).toEqual(
      [],
    );
  });

  it('mengurutkan berdasarkan updatedAt terbaru lebih dulu', async () => {
    const first = await createNote(alice, { title: 'Pertama' }).expect(201);
    await createNote(alice, { title: 'Kedua' }).expect(201);

    expect(titles(await list(alice).expect(200))).toEqual(['Kedua', 'Pertama']);

    await patchNote(alice, first.body.data.id, {
      content: 'Diperbarui',
    }).expect(200);

    expect(titles(await list(alice).expect(200))).toEqual(['Pertama', 'Kedua']);
  });

  it('membagi hasil menjadi halaman', async () => {
    for (const title of ['N1', 'N2', 'N3', 'N4', 'N5']) {
      await createNote(alice, { title }).expect(201);
    }

    const page2 = await list(alice, '?limit=2&page=2').expect(200);
    expect(titles(page2)).toEqual(['N3', 'N2']);
    expect(page2.body.meta).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
    });

    const page3 = await list(alice, '?limit=2&page=3').expect(200);
    expect(titles(page3)).toEqual(['N1']);
  });

  it('menolak parameter daftar yang tidak valid', async () => {
    const invalidQueries = [
      '?page=0',
      '?limit=51',
      '?limit=abc',
      `?search=${'a'.repeat(101)}`,
      '?foo=1',
    ];

    for (const query of invalidQueries) {
      const res = await list(alice, query).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
  });

  it('membaca satu catatan: pemilik 200, pengguna lain 404, ID tidak valid 400', async () => {
    const created = await createNote(alice, { title: 'Rahasia' }).expect(201);
    const url = `/api/v1/notes/${created.body.data.id}`;

    await api().get(url).set(bearer(alice)).expect(200);

    const forBob = await api().get(url).set(bearer(bob)).expect(404);
    expect(forBob.body.code).toBe('NOTE_NOT_FOUND');

    const malformed = await api()
      .get('/api/v1/notes/abc')
      .set(bearer(alice))
      .expect(400);
    expect(malformed.body.code).toBe('INVALID_ID');

    await api()
      .get('/api/v1/notes/00000000-0000-4000-8000-000000000000')
      .set(bearer(alice))
      .expect(404);
  });

  it('mengubah catatan dan mengabaikan nilai null pada kolom wajib', async () => {
    const created = await createNote(alice, {
      title: 'Awal',
      content: 'Isi awal',
    }).expect(201);

    const updated = await patchNote(alice, created.body.data.id, {
      title: '  Judul Baru  ',
      content: 'Isi baru',
    }).expect(200);
    expect(updated.body.data).toMatchObject({
      title: 'Judul Baru',
      content: 'Isi baru',
    });

    const ignoredNull = await patchNote(alice, created.body.data.id, {
      title: null,
      content: null,
    }).expect(200);
    expect(ignoredNull.body.data).toMatchObject({
      title: 'Judul Baru',
      content: 'Isi baru',
    });
  });

  it('pengguna lain tidak bisa mengubah catatan dan tidak menerima userId', async () => {
    const created = await createNote(alice, { title: 'Awal' }).expect(201);
    const id = created.body.data.id as string;

    const forBob = await patchNote(bob, id, { title: 'Dibajak' }).expect(404);
    expect(forBob.body.code).toBe('NOTE_NOT_FOUND');

    await patchNote(alice, id, { userId: bob.id }).expect(400);

    const stored = await prisma.note.findUniqueOrThrow({ where: { id } });
    expect(stored.title).toBe('Awal');
    expect(stored.userId).toBe(alice.id);
  });

  it('pengguna lain tidak bisa menghapus catatan, pemilik bisa', async () => {
    const created = await createNote(alice, { title: 'Hapus aku' }).expect(201);
    const id = created.body.data.id as string;
    const url = `/api/v1/notes/${id}`;

    await api().delete(url).set(bearer(bob)).expect(404);
    expect(await prisma.note.count({ where: { id } })).toBe(1);

    await api().delete(url).set(bearer(alice)).expect(204);
    await api().get(url).set(bearer(alice)).expect(404);
    expect(await prisma.note.count({ where: { id } })).toBe(0);
  });
});
