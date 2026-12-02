/* eslint-disable @typescript-eslint/no-unsafe-argument */
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

export const CSRF = { 'X-Requested-With': 'lifehub-web' };
export const PASSWORD = 'PasswordKuat123';

export interface TestUser {
  id: string;
  email: string;
  token: string;
}

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app = moduleRef.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}

export async function registerUser(
  app: INestApplication,
  email: string,
): Promise<TestUser> {
  const res = await request(app.getHttpServer())
    .post('/api/v1/auth/register')
    .set(CSRF)
    .send({ email, password: PASSWORD, displayName: 'Tes' })
    .expect(201);

  const body = res.body as {
    data: { accessToken: string; user: { id: string } };
  };
  return { id: body.data.user.id, email, token: body.data.accessToken };
}

export function bearer(user: TestUser): Record<string, string> {
  return { Authorization: `Bearer ${user.token}` };
}
