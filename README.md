# LifeHub

**Your Everyday Digital Companion** — platform web multifungsi untuk kebutuhan sehari-hari: Tools Center, Productivity, dan Finance dalam satu tempat.

## Fitur Utama (MVP)

- **Landing & Dashboard:** Pengenalan produk, pencarian fitur, shortcut modul, ringkasan tugas aktif, ringkasan keuangan, agenda mendatang, dan catatan terbaru.
- **Auth & Profil:** Registrasi, login, logout, rotasi refresh token, serta lihat/ubah nama tampilan profil (`/settings/profile`).
- **Tools Center (`/tools`):**
  - Kalkulator dasar (`/tools/calculator`)
  - Konverter satuan panjang, massa, suhu, dan volume (`/tools/converter`)
  - QR Code generator dengan validasi URL dan unduh PNG (`/tools/qr-generator`)
- **Productivity:**
  - To-do List (`/productivity/tasks`) dengan filter status, urutan, tenggat, dan paginasi
  - Notes (`/productivity/notes`) dengan pencarian judul/isi dan paginasi
  - Schedule (`/productivity/schedule`) dengan filter tanggal, validasi rentang waktu, dan tampilan zona waktu pengguna
- **Finance (`/finance`):** Pencatatan pemasukan & pengeluaran dalam IDR (`PostgreSQL numeric(14,2)`), filter tipe/kategori/periode, ringkasan saldo, dan ringkasan per kategori.

## Arsitektur & Stack

- **Monorepo:** npm workspaces (`apps/web`, `apps/api`)
- **Frontend (`apps/web`):** React + TypeScript + Vite, React Router, TanStack Query, React Hook Form + Zod, CSS Design Tokens (`apps/web/src/styles/tokens.css`), Lucide React
- **Backend (`apps/api`):** NestJS + TypeScript, REST API `/api/v1`, DTO (`class-validator` + `class-transformer`), Prisma ORM, Argon2id, JWT access + refresh token cookie (`HttpOnly`), Helmet, Throttler, Swagger (`/api/docs` pada non-production)
- **Database:** PostgreSQL + Prisma migrations (`apps/api/prisma/schema.prisma`)

## Persyaratan

- Node.js LTS (v20+ / v22+)
- npm
- PostgreSQL 15+ (lokal atau managed PostgreSQL)

## Instalasi Workspace

Jalankan dari root repository:

```bash
npm install
```

## Konfigurasi Environment Variables

### Backend (`apps/api/.env`)

Salin `apps/api/.env.example` menjadi `apps/api/.env` dan sesuaikan nilainya:

```env
NODE_ENV=development
PORT=3000
WEB_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public
JWT_ACCESS_SECRET=replace_with_long_random_secret
JWT_ACCESS_TTL=15m
JWT_REFRESH_SECRET=replace_with_another_long_random_secret
JWT_REFRESH_TTL=7d
```

Untuk menjalankan E2E test (`apps/api/test`), siapkan `apps/api/.env.test` dengan `DATABASE_URL` yang mengarah ke database khusus test berakhiran `_test`.

### Frontend (`apps/web/.env`)

Salin `apps/web/.env.example` menjadi `apps/web/.env`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

> Jangan pernah menaruh `DATABASE_URL`, JWT secret, atau credential backend ke file `apps/web/.env` atau variabel `VITE_*`.

## Database & Migrasi Prisma

Jalankan dari folder `apps/api` (atau dengan `-w apps/api`):

```bash
npx prisma migrate deploy --schema apps/api/prisma/schema.prisma
npx prisma generate --schema apps/api/prisma/schema.prisma
```

Untuk pengembangan lokal saat mengubah schema:

```bash
npx prisma migrate dev --schema apps/api/prisma/schema.prisma --name descriptive_name
```

## Menjalankan Aplikasi (Development)

Jalankan backend dan frontend dari root:

```bash
# Terminal 1: Backend API (http://localhost:3000/api/v1)
npm run dev:api

# Terminal 2: Frontend Web (http://localhost:5173)
npm run dev:web
```

## Pengujian, Lint, Typecheck, & Build

Dari root repository:

```bash
# Typecheck seluruh workspace
npm run typecheck

# Lint seluruh workspace
npm run lint

# Format check / write dengan Prettier
npm run format:check
npm run format

# Unit & component tests (Vitest + Jest)
npm run test

# Backend E2E tests (membutuhkan database *_test)
npm run test:e2e -w apps/api

# Build produksi seluruh workspace
npm run build
```

## Deployment

- **Frontend (`apps/web`):** Deploy static build (`npm run build -w apps/web`) ke Vercel atau static host setara dengan `VITE_API_BASE_URL` mengarah ke API production.
- **Backend (`apps/api`):** Deploy ke Railway, Render, atau host Node.js setara dengan `NODE_ENV=production`, `WEB_ORIGIN` diset ke domain frontend production, dan HTTPS aktif.
- **Database:** Managed PostgreSQL; jalankan `npx prisma migrate deploy` sebelum/saat rilis.

## Catatan Keamanan

- Password di-hash menggunakan Argon2id dan tidak pernah dikembalikan API.
- Refresh token disimpan sebagai hash di tabel `refresh_tokens`, dirotasi saat `/auth/refresh`, dan dicabut saat `/auth/logout`.
- Seluruh endpoint privat mengambil identitas pengguna dari `request.user` yang diisi `JwtAuthGuard`, bukan dari parameter/body `userId`.
- Endpoint mutasi sensitif dilindungi header `X-Requested-With` (`CsrfHeaderGuard`), CORS allowlist, Helmet, dan rate limiting.
