/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { bearer, createTestApp, registerUser, type TestUser } from './helpers';

const titles = (res: { body: { data: { title: string }[] } }) =>
  res.body.data.map((task) => task.title);

describe('Tasks (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let alice: TestUser;
  let bob: TestUser;

  const api = () => request(app.getHttpServer());

  const list = (user: TestUser, query = '') =>
    api().get(`/api/v1/tasks${query}`).set(bearer(user));

  const createTask = (user: TestUser, body: Record<string, unknown>) =>
    api().post('/api/v1/tasks').set(bearer(user)).send(body);

  const patchTask = (
    user: TestUser,
    id: string,
    body: Record<string, unknown>,
  ) => api().patch(`/api/v1/tasks/${id}`).set(bearer(user)).send(body);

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
    await api().get('/api/v1/tasks').expect(401);
    await api().post('/api/v1/tasks').send({ title: 'x' }).expect(401);
    await api()
      .get('/api/v1/tasks')
      .set('Authorization', 'Bearer palsu')
      .expect(401);
  });

  it('membuat tugas milik pengguna yang login tanpa membocorkan userId', async () => {
    const res = await createTask(alice, {
      title: '  Belajar NestJS  ',
      description: 'Bab 3',
      dueAt: '2026-12-01T09:00:00.000Z',
    }).expect(201);

    expect(res.body.data).toMatchObject({
      title: 'Belajar NestJS',
      description: 'Bab 3',
      dueAt: '2026-12-01T09:00:00.000Z',
      isCompleted: false,
    });
    expect(res.body.data).not.toHaveProperty('userId');

    const stored = await prisma.task.findUniqueOrThrow({
      where: { id: res.body.data.id },
    });
    expect(stored.userId).toBe(alice.id);
  });

  it('menolak input tidak valid', async () => {
    const invalidBodies = [
      {},
      { title: '   ' },
      { title: 'a'.repeat(161) },
      { title: 'ok', dueAt: 'besok' },
      { title: 'ok', dueAt: '2026-13-45T00:00:00Z' },
      { title: 'ok', isCompleted: true },
    ];

    for (const body of invalidBodies) {
      const res = await createTask(alice, body).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
  });

  it('tidak menerima userId dari client', async () => {
    await createTask(alice, { title: 'Curang', userId: bob.id }).expect(400);

    expect(await prisma.task.count()).toBe(0);
  });

  it('hanya menampilkan tugas milik pengguna sendiri', async () => {
    await createTask(alice, { title: 'A1' }).expect(201);
    await createTask(alice, { title: 'A2' }).expect(201);
    await createTask(bob, { title: 'B1' }).expect(201);

    const resAlice = await list(alice).expect(200);
    const resBob = await list(bob).expect(200);

    expect(titles(resAlice).sort()).toEqual(['A1', 'A2']);
    expect(titles(resBob)).toEqual(['B1']);
    expect(resAlice.body.meta).toEqual({
      page: 1,
      limit: 20,
      total: 2,
      totalPages: 1,
    });
  });

  it('memfilter berdasarkan status', async () => {
    const done = await createTask(alice, { title: 'Selesai' }).expect(201);
    await createTask(alice, { title: 'Aktif' }).expect(201);
    await patchTask(alice, done.body.data.id, { isCompleted: true }).expect(
      200,
    );

    expect(titles(await list(alice, '?status=completed').expect(200))).toEqual([
      'Selesai',
    ]);
    expect(titles(await list(alice, '?status=active').expect(200))).toEqual([
      'Aktif',
    ]);
    expect(titles(await list(alice, '?status=all').expect(200)).sort()).toEqual(
      ['Aktif', 'Selesai'],
    );
  });

  it('mengurutkan berdasarkan waktu dibuat, terbaru lebih dulu secara bawaan', async () => {
    await createTask(alice, { title: 'pertama' }).expect(201);
    await createTask(alice, { title: 'kedua' }).expect(201);

    expect(titles(await list(alice).expect(200))).toEqual(['kedua', 'pertama']);
    expect(
      titles(await list(alice, '?sortBy=createdAt&order=asc').expect(200)),
    ).toEqual(['pertama', 'kedua']);
  });

  it('mengurutkan berdasarkan tenggat dengan tugas tanpa tenggat di akhir', async () => {
    await createTask(alice, { title: 'tanpa tenggat' }).expect(201);
    await createTask(alice, {
      title: 'lusa',
      dueAt: '2026-12-03T00:00:00.000Z',
    }).expect(201);
    await createTask(alice, {
      title: 'besok',
      dueAt: '2026-12-02T00:00:00.000Z',
    }).expect(201);

    expect(
      titles(await list(alice, '?sortBy=dueAt&order=asc').expect(200)),
    ).toEqual(['besok', 'lusa', 'tanpa tenggat']);
    expect(
      titles(await list(alice, '?sortBy=dueAt&order=desc').expect(200)),
    ).toEqual(['lusa', 'besok', 'tanpa tenggat']);
  });

  it('membagi hasil menjadi halaman', async () => {
    for (const title of ['T1', 'T2', 'T3', 'T4', 'T5']) {
      await createTask(alice, { title }).expect(201);
    }
    const query = '&sortBy=createdAt&order=asc';

    const page2 = await list(alice, `?limit=2&page=2${query}`).expect(200);
    expect(titles(page2)).toEqual(['T3', 'T4']);
    expect(page2.body.meta).toEqual({
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
    });

    const page3 = await list(alice, `?limit=2&page=3${query}`).expect(200);
    expect(titles(page3)).toEqual(['T5']);
  });

  it('menolak parameter daftar yang tidak valid', async () => {
    const invalidQueries = [
      '?page=0',
      '?limit=101',
      '?limit=abc',
      '?status=semua',
      '?sortBy=title',
      '?order=naik',
      '?foo=1',
    ];

    for (const query of invalidQueries) {
      const res = await list(alice, query).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
  });

  it('membaca satu tugas: pemilik 200, pengguna lain 404, ID tidak valid 400', async () => {
    const created = await createTask(alice, { title: 'Rahasia' }).expect(201);
    const url = `/api/v1/tasks/${created.body.data.id}`;

    await api().get(url).set(bearer(alice)).expect(200);

    const forBob = await api().get(url).set(bearer(bob)).expect(404);
    expect(forBob.body.code).toBe('TASK_NOT_FOUND');

    const malformed = await api()
      .get('/api/v1/tasks/abc')
      .set(bearer(alice))
      .expect(400);
    expect(malformed.body.code).toBe('INVALID_ID');

    await api()
      .get('/api/v1/tasks/00000000-0000-4000-8000-000000000000')
      .set(bearer(alice))
      .expect(404);
  });

  it('mengubah tugas: judul, status, dan menghapus tenggat', async () => {
    const created = await createTask(alice, {
      title: 'Awal',
      dueAt: '2026-12-01T00:00:00.000Z',
    }).expect(201);

    const res = await patchTask(alice, created.body.data.id, {
      title: 'Baru',
      isCompleted: true,
      dueAt: null,
    }).expect(200);

    expect(res.body.data).toMatchObject({
      title: 'Baru',
      isCompleted: true,
      dueAt: null,
    });
  });

  it('pengguna lain tidak bisa mengubah tugas, dan data tidak berubah', async () => {
    const created = await createTask(alice, { title: 'Awal' }).expect(201);
    const id = created.body.data.id as string;

    const res = await patchTask(bob, id, {
      title: 'Dibajak',
      isCompleted: true,
    }).expect(404);
    expect(res.body.code).toBe('TASK_NOT_FOUND');

    const stored = await prisma.task.findUniqueOrThrow({ where: { id } });
    expect(stored.title).toBe('Awal');
    expect(stored.isCompleted).toBe(false);
  });

  it('tidak menerima userId saat mengubah tugas', async () => {
    const created = await createTask(alice, { title: 'Awal' }).expect(201);

    await patchTask(alice, created.body.data.id, { userId: bob.id }).expect(
      400,
    );

    const stored = await prisma.task.findUniqueOrThrow({
      where: { id: created.body.data.id },
    });
    expect(stored.userId).toBe(alice.id);
  });

  it('pengguna lain tidak bisa menghapus tugas, pemilik bisa', async () => {
    const created = await createTask(alice, { title: 'Hapus aku' }).expect(201);
    const id = created.body.data.id as string;
    const url = `/api/v1/tasks/${id}`;

    await api().delete(url).set(bearer(bob)).expect(404);
    expect(await prisma.task.count({ where: { id } })).toBe(1);

    await api().delete(url).set(bearer(alice)).expect(204);
    await api().get(url).set(bearer(alice)).expect(404);
    expect(await prisma.task.count({ where: { id } })).toBe(0);
  });

  it('mengabaikan nilai null pada kolom wajib saat mengubah tugas', async () => {
    const created = await createTask(alice, { title: 'Awal' }).expect(201);

    const res = await patchTask(alice, created.body.data.id, {
      title: null,
      isCompleted: null,
    }).expect(200);

    expect(res.body.data).toMatchObject({ title: 'Awal', isCompleted: false });
  });
});
