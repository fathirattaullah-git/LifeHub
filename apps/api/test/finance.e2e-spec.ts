/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment */
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { bearer, createTestApp, registerUser, type TestUser } from './helpers';

const categories = (res: { body: { data: { category: string }[] } }) =>
  res.body.data.map((tx) => tx.category);

describe('Finance (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let alice: TestUser;
  let bob: TestUser;

  const api = () => request(app.getHttpServer());

  const list = (user: TestUser, query = '') =>
    api().get(`/api/v1/finance/transactions${query}`).set(bearer(user));

  const summary = (user: TestUser, query = '') =>
    api().get(`/api/v1/finance/summary${query}`).set(bearer(user));

  const createTx = (user: TestUser, body: Record<string, unknown>) =>
    api().post('/api/v1/finance/transactions').set(bearer(user)).send(body);

  const patchTx = (user: TestUser, id: string, body: Record<string, unknown>) =>
    api()
      .patch(`/api/v1/finance/transactions/${id}`)
      .set(bearer(user))
      .send(body);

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
    await api().get('/api/v1/finance/transactions').expect(401);
    await api().get('/api/v1/finance/summary').expect(401);
    await api()
      .post('/api/v1/finance/transactions')
      .send({
        type: 'income',
        amount: '50000',
        category: 'gaji',
        transactionDate: '2026-12-08',
      })
      .expect(401);
  });

  it('membuat transaksi dan menjaga presisi Decimal serta tanggal tanpa userId bocor', async () => {
    const res = await createTx(alice, {
      type: 'income',
      amount: '100000.10',
      category: '  gaji  ',
      transactionDate: '2026-12-08',
      description: 'Gaji bulan Desember',
    }).expect(201);

    expect(res.body.data).toMatchObject({
      type: 'income',
      amount: '100000.10',
      category: 'gaji',
      transactionDate: '2026-12-08',
      description: 'Gaji bulan Desember',
    });
    expect(res.body.data).not.toHaveProperty('userId');

    const stored = await prisma.transaction.findUniqueOrThrow({
      where: { id: res.body.data.id },
    });
    expect(stored.userId).toBe(alice.id);
  });

  it('menolak input transaksi tidak valid', async () => {
    const base = {
      type: 'expense',
      amount: '10000',
      category: 'makanan',
      transactionDate: '2026-12-08',
    };
    const invalidBodies = [
      {},
      { ...base, type: 'transfer' },
      { ...base, amount: '0' },
      { ...base, amount: '0.00' },
      { ...base, amount: '-5000' },
      { ...base, amount: '100.123' },
      { ...base, category: '   ' },
      { ...base, transactionDate: '2026-02-30' },
      { ...base, transactionDate: '08-12-2026' },
    ];

    for (const body of invalidBodies) {
      const res = await createTx(alice, body).expect(400);
      expect(res.body.code).toBe('VALIDATION_ERROR');
    }
  });

  it('tidak menerima userId dari client', async () => {
    await createTx(alice, {
      type: 'income',
      amount: '50000',
      category: 'gaji',
      transactionDate: '2026-12-08',
      userId: bob.id,
    }).expect(400);

    expect(await prisma.transaction.count()).toBe(0);
  });

  it('menghitung ringkasan saldo dengan akurasi desimal dan isolasi antar pengguna', async () => {
    await createTx(alice, {
      type: 'income',
      amount: '0.10',
      category: 'usaha',
      transactionDate: '2026-12-01',
    }).expect(201);
    await createTx(alice, {
      type: 'income',
      amount: '0.20',
      category: 'usaha',
      transactionDate: '2026-12-05',
    }).expect(201);
    await createTx(alice, {
      type: 'expense',
      amount: '0.05',
      category: 'makanan',
      transactionDate: '2026-12-10',
    }).expect(201);
    await createTx(bob, {
      type: 'income',
      amount: '999999.00',
      category: 'gaji',
      transactionDate: '2026-12-08',
    }).expect(201);

    const sumRes = await summary(alice).expect(200);
    expect(sumRes.body.data).toEqual({
      currency: 'IDR',
      totalIncome: '0.30',
      totalExpense: '0.05',
      balance: '0.25',
      transactionCount: 3,
      byCategory: [
        { type: 'income', category: 'usaha', total: '0.30' },
        { type: 'expense', category: 'makanan', total: '0.05' },
      ],
    });

    const filteredSum = await summary(
      alice,
      '?from=2026-12-01&to=2026-12-05&category=USAHA',
    ).expect(200);
    expect(filteredSum.body.data).toMatchObject({
      totalIncome: '0.30',
      totalExpense: '0.00',
      balance: '0.30',
      transactionCount: 2,
    });
  });

  it('memfilter daftar transaksi berdasarkan tipe, kategori, dan periode', async () => {
    await createTx(alice, {
      type: 'income',
      amount: '5000000',
      category: 'gaji',
      transactionDate: '2026-12-01',
    }).expect(201);
    await createTx(alice, {
      type: 'expense',
      amount: '50000',
      category: 'makanan',
      transactionDate: '2026-12-05',
    }).expect(201);
    await createTx(alice, {
      type: 'expense',
      amount: '25000',
      category: 'transportasi',
      transactionDate: '2026-12-12',
    }).expect(201);

    const expenses = await list(alice, '?type=expense').expect(200);
    expect(categories(expenses)).toEqual(['transportasi', 'makanan']);

    const decMid = await list(
      alice,
      '?from=2026-12-02&to=2026-12-10&category=makanan',
    ).expect(200);
    expect(decMid.body.data).toHaveLength(1);
    expect(decMid.body.data[0].amount).toBe('50000.00');

    const badRange = await list(alice, '?from=2026-12-10&to=2026-12-01').expect(
      400,
    );
    expect(badRange.body.code).toBe('INVALID_DATE_RANGE');
  });

  it('melindungi ownership pada findOne, update, dan delete', async () => {
    const created = await createTx(alice, {
      type: 'expense',
      amount: '75000',
      category: 'belanja',
      transactionDate: '2026-12-08',
    }).expect(201);
    const id = created.body.data.id as string;
    const url = `/api/v1/finance/transactions/${id}`;

    await api().get(url).set(bearer(alice)).expect(200);
    await api().get(url).set(bearer(bob)).expect(404);
    await patchTx(bob, id, { amount: '1' }).expect(404);
    await patchTx(alice, id, { userId: bob.id }).expect(400);

    const updated = await patchTx(alice, id, {
      amount: '80000.50',
      category: null,
    }).expect(200);
    expect(updated.body.data).toMatchObject({
      amount: '80000.50',
      category: 'belanja',
    });

    await api().delete(url).set(bearer(bob)).expect(404);
    await api().delete(url).set(bearer(alice)).expect(204);
    await api().get(url).set(bearer(alice)).expect(404);
    expect(await prisma.transaction.count({ where: { id } })).toBe(0);
  });
});
