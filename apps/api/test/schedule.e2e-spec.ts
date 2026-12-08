/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { bearer, createTestApp, registerUser, type TestUser } from './helpers';

const titles = (res: { body: { data: { title: string }[] } }) =>
  res.body.data.map((event) => event.title);

describe('Schedule (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let alice: TestUser;
  let bob: TestUser;

  const api = () => request(app.getHttpServer());

  const list = (user: TestUser, query = '') =>
    api().get(`/api/v1/schedule${query}`).set(bearer(user));

  const createEvent = (user: TestUser, body: Record<string, unknown>) =>
    api().post('/api/v1/schedule').set(bearer(user)).send(body);

  const patchEvent = (
    user: TestUser,
    id: string,
    body: Record<string, unknown>,
  ) => api().patch(`/api/v1/schedule/${id}`).set(bearer(user)).send(body);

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
    await api().get('/api/v1/schedule').expect(401);
    await api()
      .post('/api/v1/schedule')
      .send({ title: 'x', startAt: '2026-12-10T09:00:00.000Z' })
      .expect(401);
  });

  it('membuat agenda milik pengguna yang login tanpa membocorkan userId', async () => {
    const res = await createEvent(alice, {
      title: '  Rapat Tim  ',
      description: 'Bahas target Q1',
      startAt: '2026-12-10T02:00:00.000Z',
      endAt: '2026-12-10T03:30:00.000Z',
    }).expect(201);

    expect(res.body.data).toMatchObject({
      title: 'Rapat Tim',
      description: 'Bahas target Q1',
      startAt: '2026-12-10T02:00:00.000Z',
      endAt: '2026-12-10T03:30:00.000Z',
    });
    expect(res.body.data).not.toHaveProperty('userId');

    const stored = await prisma.scheduleEvent.findUniqueOrThrow({
      where: { id: res.body.data.id },
    });
    expect(stored.userId).toBe(alice.id);
  });

  it('menolak input tidak valid termasuk endAt <= startAt', async () => {
    const invalidBodies = [
      {},
      { title: '   ', startAt: '2026-12-10T02:00:00.000Z' },
      { title: 'a'.repeat(161), startAt: '2026-12-10T02:00:00.000Z' },
      { title: 'ok' },
      { title: 'ok', startAt: 'besok' },
      {
        title: 'ok',
        startAt: '2026-12-10T09:00:00.000Z',
        endAt: '2026-12-10T09:00:00.000Z',
      },
      {
        title: 'ok',
        startAt: '2026-12-10T09:00:00.000Z',
        endAt: '2026-12-10T08:00:00.000Z',
      },
    ];

    for (const body of invalidBodies) {
      const res = await createEvent(alice, body).expect(400);
      expect(['VALIDATION_ERROR', 'INVALID_TIME_RANGE']).toContain(
        res.body.code,
      );
    }
  });

  it('tidak menerima userId dari client', async () => {
    await createEvent(alice, {
      title: 'Curang',
      startAt: '2026-12-10T02:00:00.000Z',
      userId: bob.id,
    }).expect(400);

    expect(await prisma.scheduleEvent.count()).toBe(0);
  });

  it('hanya menampilkan agenda milik sendiri, urut startAt asc, dan filter rentang tanggal', async () => {
    await createEvent(alice, {
      title: 'Siang',
      startAt: '2026-12-10T05:00:00.000Z',
    }).expect(201);
    await createEvent(alice, {
      title: 'Pagi',
      startAt: '2026-12-10T01:00:00.000Z',
    }).expect(201);
    await createEvent(alice, {
      title: 'Besok',
      startAt: '2026-12-11T01:00:00.000Z',
    }).expect(201);
    await createEvent(bob, {
      title: 'Agenda Bob',
      startAt: '2026-12-10T02:00:00.000Z',
    }).expect(201);

    expect(titles(await list(alice).expect(200))).toEqual([
      'Pagi',
      'Siang',
      'Besok',
    ]);
    expect(titles(await list(bob).expect(200))).toEqual(['Agenda Bob']);

    const dayOnly = await list(
      alice,
      '?from=2026-12-10T00:00:00.000Z&to=2026-12-10T23:59:59.999Z',
    ).expect(200);
    expect(titles(dayOnly)).toEqual(['Pagi', 'Siang']);

    const badRange = await list(
      alice,
      '?from=2026-12-11T00:00:00.000Z&to=2026-12-10T00:00:00.000Z',
    ).expect(400);
    expect(badRange.body.code).toBe('INVALID_DATE_RANGE');
  });

  it('memvalidasi rentang waktu saat update parsial dan mengizinkan menghapus endAt', async () => {
    const created = await createEvent(alice, {
      title: 'Rapat',
      startAt: '2026-12-10T09:00:00.000Z',
      endAt: '2026-12-10T10:00:00.000Z',
    }).expect(201);
    const id = created.body.data.id as string;

    const invalidStart = await patchEvent(alice, id, {
      startAt: '2026-12-10T11:00:00.000Z',
    }).expect(400);
    expect(invalidStart.body.code).toBe('INVALID_TIME_RANGE');

    const invalidEnd = await patchEvent(alice, id, {
      endAt: '2026-12-10T08:00:00.000Z',
    }).expect(400);
    expect(invalidEnd.body.code).toBe('INVALID_TIME_RANGE');

    const clearedEnd = await patchEvent(alice, id, {
      title: 'Rapat Diperbarui',
      endAt: null,
    }).expect(200);
    expect(clearedEnd.body.data).toMatchObject({
      title: 'Rapat Diperbarui',
      endAt: null,
    });
  });

  it('melindungi ownership pada findOne, update, dan delete', async () => {
    const created = await createEvent(alice, {
      title: 'Privat',
      startAt: '2026-12-10T09:00:00.000Z',
    }).expect(201);
    const id = created.body.data.id as string;
    const url = `/api/v1/schedule/${id}`;

    await api().get(url).set(bearer(alice)).expect(200);
    await api().get(url).set(bearer(bob)).expect(404);
    await patchEvent(bob, id, { title: 'Dibajak' }).expect(404);
    await patchEvent(alice, id, { userId: bob.id }).expect(400);
    await api().delete(url).set(bearer(bob)).expect(404);

    await api().delete(url).set(bearer(alice)).expect(204);
    await api().get(url).set(bearer(alice)).expect(404);
    expect(await prisma.scheduleEvent.count({ where: { id } })).toBe(0);
  });
});
