# LifeHub — Development Guide

**Versi:** 2.0  
**Target:** Developer dan AI coding agent  
**Status:** Standar implementasi MVP  
**Stack wajib:** React + TypeScript + Vite / NestJS + TypeScript / PostgreSQL + Prisma

## 1. Tujuan
Panduan implementasi agar kode konsisten dengan PRD, Design System, dan Database Schema. Jangan mengganti stack tanpa keputusan eksplisit.

## 2. Sumber Kebenaran
1. `PRD_LifeHub.md`: tujuan produk, scope, fitur, acceptance criteria.
2. `DESIGN_SYSTEM.md`: visual, token, komponen UI.
3. `DATABASE_SCHEMA.md`: model data, Prisma, constraint, migration.
4. `DEVELOPMENT_GUIDE.md`: struktur, konvensi, workflow.

Prioritas konflik:
- Keamanan dan privasi selalu prioritas.
- PRD menentukan kebutuhan produk.
- Design System menentukan tampilan.
- Database Schema menentukan struktur data.
- Development Guide menentukan implementasi.
- Jika masih ambigu, dokumentasikan asumsi sebelum perubahan besar.

## 3. Stack dan Keputusan Teknis

### Frontend
- React + TypeScript + Vite.
- React Router.
- TanStack Query untuk server state.
- React Hook Form + Zod untuk form.
- CSS tokens dari Design System.
- `fetch` atau satu HTTP client terpusat; jangan menyebarkan base URL di banyak file.

### Backend
- NestJS + TypeScript.
- REST API `/api/v1`.
- Prisma ORM.
- DTO + `class-validator` + `class-transformer`.
- JWT access token + refresh token rotation.
- Swagger/OpenAPI.
- ConfigModule untuk environment validation.
- Helmet, CORS allowlist, rate limiting, dan logging terstruktur.

### Database
- PostgreSQL.
- Prisma schema dan migrations.
- Supabase boleh menjadi managed PostgreSQL provider saja.
- NestJS mengelola auth; jangan mengaktifkan Supabase Auth untuk alur akun MVP.

### Tooling
- Node.js LTS yang kompatibel dengan versi NestJS/Vite yang dipilih.
- npm workspaces untuk monorepo.
- ESLint + Prettier.
- Frontend tests: Vitest + React Testing Library.
- Backend tests: Jest + Supertest.
- E2E: Playwright bila dibutuhkan untuk alur browser.

> Saat membuat project, gunakan versi package stabil yang saling kompatibel dan commit lockfile. Jangan mencampur contoh konfigurasi Prisma dari major version berbeda. Periksa dokumentasi versi package yang benar-benar terpasang.

## 4. Struktur Monorepo

```text
lifehub/
├── apps/
│   ├── web/                         # React + Vite + TypeScript
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── providers/
│   │   │   │   ├── router/
│   │   │   │   └── App.tsx
│   │   │   ├── components/
│   │   │   │   ├── ui/
│   │   │   │   └── feedback/
│   │   │   ├── layouts/
│   │   │   ├── features/
│   │   │   │   ├── auth/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── tools/
│   │   │   │   ├── productivity/
│   │   │   │   ├── finance/
│   │   │   │   └── settings/
│   │   │   ├── lib/
│   │   │   │   ├── api/
│   │   │   │   └── query/
│   │   │   ├── hooks/
│   │   │   ├── styles/
│   │   │   ├── types/
│   │   │   └── main.tsx
│   │   ├── index.html
│   │   └── vite.config.ts
│   │
│   └── api/                         # NestJS + TypeScript
│       ├── prisma/
│       │   ├── schema.prisma
│       │   ├── migrations/
│       │   └── seed.ts
│       └── src/
│           ├── main.ts
│           ├── app.module.ts
│           ├── common/
│           │   ├── decorators/
│           │   ├── filters/
│           │   ├── guards/
│           │   ├── interceptors/
│           │   └── pipes/
│           ├── config/
│           ├── prisma/
│           └── modules/
│               ├── auth/
│               ├── users/
│               ├── profiles/
│               ├── tasks/
│               ├── notes/
│               ├── schedule/
│               └── finance/
│
├── packages/
│   └── shared/                      # Types/constants netral (opsional)
├── docs/
│   ├── PRD_LifeHub.md
│   ├── DESIGN_SYSTEM.md
│   ├── DATABASE_SCHEMA.md
│   └── DEVELOPMENT_GUIDE.md
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Jangan memaksakan shared package terlalu dini. Jangan mengimpor kode backend (Prisma, Node APIs, secret) ke frontend. Shared package hanya untuk kontrak/type yang aman dibagikan, bukan untuk menggandakan validasi keamanan backend.

## 5. Setup Project

### 5.1 Persyaratan
- Install Node.js LTS.
- Install Git.
- Install VS Code.
- Siapkan PostgreSQL development (lokal atau managed).
- Gunakan terminal dari root project.

### 5.2 Inisialisasi monorepo

```bash
mkdir lifehub
cd lifehub
git init
npm init -y
```

Tambahkan konfigurasi workspaces ke root `package.json`:

```json
{
  "name": "lifehub",
  "private": true,
  "workspaces": ["apps/web", "apps/api"],
  "scripts": {
    "dev:web": "npm run dev -w apps/web",
    "dev:api": "npm run start:dev -w apps/api",
    "build": "npm run build --workspaces --if-present",
    "typecheck": "npm run typecheck --workspaces --if-present",
    "lint": "npm run lint --workspaces --if-present",
    "test": "npm run test --workspaces --if-present"
  }
}
```

Buat React + TypeScript dengan Vite:

```bash
npm create vite@latest apps/web -- --template react-ts
```

Buat NestJS app:

```bash
npx @nestjs/cli new apps/api --package-manager npm --skip-git
```

Jika CLI menolak target folder yang sudah ada, jalankan generator dari folder sementara lalu pindahkan hasilnya dengan hati-hati. Pastikan `apps/web` dan `apps/api` menjadi workspace valid dan masing-masing memiliki `package.json`.

Install dependency dari root setelah workspace terdaftar. Tambahkan Prisma pada workspace API mengikuti dokumentasi versi Prisma yang dipilih.

### 5.3 Dependency inti yang diperlukan

Frontend:
- `react-router-dom`
- `@tanstack/react-query`
- `react-hook-form`
- `zod`
- `@hookform/resolvers`

Backend:
- `@nestjs/config`
- `@nestjs/jwt`
- `@nestjs/passport` dan strategi yang dipilih, bila digunakan
- `class-validator`
- `class-transformer`
- `helmet`
- Prisma CLI dan Prisma Client (versi harus cocok)
- password hashing package yang mendukung Argon2id

Tambahkan dependency hanya saat modul membutuhkannya. Jangan memasang banyak package UI yang tidak diperlukan.

## 6. Environment Variables

Root `.env.example` adalah template dokumentasi; runtime masing-masing app harus membaca konfigurasi yang sesuai. Simpan secret backend hanya di `apps/api/.env` lokal atau secret manager.

Contoh backend `apps/api/.env.example`:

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

Frontend `apps/web/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Aturan:
- Jangan commit `.env`.
- Jangan pernah memasukkan `DATABASE_URL`, JWT secret, password, atau private key ke variabel `VITE_*`.
- Validasi environment saat aplikasi backend startup; gagal startup jika konfigurasi wajib tidak ada.
- `VITE_*` adalah public karena masuk ke bundle browser.

## 7. API Contract

### 7.1 General
- Base path: `/api/v1`.
- JSON request/response.
- Gunakan HTTP status yang benar.
- Dokumentasikan endpoint dengan Swagger.
- Gunakan DTO khusus untuk request; jangan menerima Prisma model mentah sebagai input.
- Jangan mengembalikan `passwordHash`, refresh token mentah/hash, atau data internal.

### 7.2 Contoh response sukses
```json
{
  "data": {
    "id": "uuid",
    "title": "Contoh tugas"
  }
}
```

### 7.3 Format error
```json
{
  "statusCode": 400,
  "code": "VALIDATION_ERROR",
  "message": "Input tidak valid",
  "details": []
}
```

Jangan mengirim stack trace kepada client. Error internal dicatat di server tanpa secret/data pribadi.

### 7.4 Ownership
Controller mengambil identitas dari `request.user` yang ditetapkan JWT Guard. Service selalu menyaring record berdasarkan `userId` tersebut. Jangan percaya `userId` dari body/query.

## 8. Aturan Frontend React + TypeScript
- Gunakan function components dan hooks.
- Props dan API response harus bertipe.
- Hindari `any`; jika data belum diketahui gunakan `unknown` lalu validasi.
- Pisahkan UI, hooks, API client, dan feature logic.
- Gunakan TanStack Query untuk server state; jangan menggandakan server state ke banyak `useState`.
- Gunakan local state untuk state UI sederhana.
- Semua request melalui satu API client terkonfigurasi.
- Tangani loading/error/empty/success.
- Form memakai React Hook Form + Zod bila sesuai.
- Jangan menyimpan secret di frontend.
- Route guard hanya untuk pengalaman pengguna; backend tetap wajib mengotorisasi request.

Contoh:
```ts
export interface Task {
  id: string;
  title: string;
  isCompleted: boolean;
  dueAt: string | null;
}
```

## 9. Aturan Backend NestJS
- Satu domain fitur = satu NestJS module.
- Controller hanya menangani HTTP: route, DTO, status, dan delegasi.
- Service memuat business logic.
- PrismaService menjadi akses database terpusat.
- DTO divalidasi dengan ValidationPipe global (`whitelist`, `forbidNonWhitelisted`, `transform`).
- Gunakan Guard untuk authentication dan authorization.
- Gunakan filter/interceptor hanya untuk kebutuhan lintas fitur.
- Jangan membuat satu service raksasa.
- Jangan mengembalikan Prisma entity langsung jika berisiko mengekspos field internal; gunakan response mapper/DTO.
- Gunakan transaksi database untuk operasi multi-write yang harus atomik.

## 10. Authentication & Security
- Password hashing Argon2id.
- Access token singkat.
- Refresh token dirotasi; simpan hash di DB; deteksi reuse bila desain mendukung.
- Logout mencabut refresh token/session.
- Cookie refresh harus `HttpOnly`, `Secure` di production, dan `SameSite` sesuai arsitektur.
- Jika cookie lintas origin digunakan, atur credentials CORS dan CSRF protection dengan benar.
- Rate limit auth dan endpoint sensitif.
- CORS hanya domain frontend yang diizinkan.
- Helmet aktif.
- Validasi dan normalisasi email.
- Jangan log token, password, note content, atau detail transaksi.
- Uji akses User A terhadap data User B.

## 11. Konvensi Penamaan
- React component: `PascalCase.tsx`.
- Hooks: `useSomething.ts`.
- Utilitas: `camelCase.ts`.
- NestJS module/service/controller: `kebab-case` file, class `PascalCase`.
- DTO: `create-task.dto.ts`, class `CreateTaskDto`.
- Database: snake_case melalui `@map`/`@@map`.
- API path: plural nouns, mis. `/tasks`.
- Boolean: `is`, `has`, `can`.
- Handler: `handleSubmit`.

## 12. UX State
Async state minimal:
- idle
- loading
- success
- error

Daftar:
- loading skeleton
- empty state dengan tindakan
- error state + retry
- populated state

Operasi delete harus meminta konfirmasi. UI hanya diperbarui sebagai sukses setelah API mengonfirmasi keberhasilan; jika gagal, tampilkan error dan pertahankan data.

## 13. Urutan Sprint
1. **Sprint 0 — Foundation:** monorepo, workspaces, lint/format, env validation, CI dasar, design tokens.
2. **Sprint 1 — Shell:** landing, dashboard layout, routing, UI components.
3. **Sprint 2 — Backend foundation:** NestJS config, Prisma, PostgreSQL, migration, Swagger, health endpoint.
4. **Sprint 3 — Auth:** register/login/refresh/logout/profile, guards, rate limit.
5. **Sprint 4 — Tools:** calculator, converter, QR.
6. **Sprint 5 — Productivity:** tasks, notes, schedule.
7. **Sprint 6 — Finance:** transactions, filters, summary.
8. **Sprint 7 — Stabilization:** security, responsive, e2e, deployment.

Selesaikan acceptance criteria satu sprint sebelum berpindah.

## 14. Testing
- Frontend unit/component: Vitest + React Testing Library.
- Backend unit: Jest.
- Backend integration: Supertest + test database.
- E2E browser: Playwright untuk alur penting.
- Uji DTO invalid, token invalid/expired, ownership, CRUD, error API.
- Test Finance Decimal handling dan date/timezone.
- Jangan memakai production database untuk test.

## 15. Git Workflow
- `main` untuk versi stabil.
- Branch fitur: `feat/tasks-crud`, `fix/auth-refresh`.
- Commit kecil: `feat: add task endpoints`, `fix: enforce task ownership`.
- Jangan commit `.env`, build output, node_modules, atau secret.
- Commit lockfile.
- Review migration dan security sebelum merge.

## 16. README Wajib
- Ringkasan dan fitur.
- Arsitektur.
- Persyaratan Node.
- Instalasi workspace.
- Environment variables frontend/backend.
- Menjalankan web dan API.
- Menjalankan PostgreSQL.
- Prisma migration/seed.
- Test, lint, typecheck, build.
- Deployment.
- Catatan keamanan.

## 17. Instruksi AI Coding Agent
Saat menerima tugas:
1. Baca keempat dokumen.
2. Periksa struktur repository dan package versions.
3. Jelaskan rencana singkat.
4. Implementasikan hanya scope tugas.
5. Jangan mengubah stack/kontrak tanpa alasan dan dokumentasi.
6. Update frontend dan backend contract bila endpoint berubah.
7. Update Prisma schema dan buat migration bila data berubah.
8. Tambahkan test.
9. Jalankan typecheck, lint, test, build yang relevan.
10. Laporkan file berubah, command yang dijalankan, hasil aktual, dan sisa pekerjaan.
11. Jangan mengarang hasil test.
12. Jangan menambahkan `any` untuk menghindari error TypeScript.
13. Jangan menonaktifkan strict TypeScript atau lint rules untuk menyembunyikan masalah.
14. Jangan menandai fitur selesai sebelum acceptance criteria diuji.

### Template tugas AI
```text
Baca PRD_LifeHub.md, DESIGN_SYSTEM.md, DATABASE_SCHEMA.md,
dan DEVELOPMENT_GUIDE.md sebelum coding.

Stack wajib:
- Frontend: React + TypeScript + Vite
- Backend: NestJS + TypeScript
- Database: PostgreSQL + Prisma
- API: REST /api/v1

Tugas:
[DESKRIPSI FITUR]

Batasan:
- Ikuti scope MVP dan design system.
- Jangan akses database langsung dari frontend.
- Validasi request di backend.
- Ambil user identity dari JWT Guard, bukan userId dari client.
- Buat/update migration bila schema berubah.
- Tambahkan test.
- Jangan menambah fitur di luar permintaan.

Sebelum selesai:
- Jalankan typecheck, lint, test, dan build yang tersedia.
- Periksa responsive UI bila menyentuh frontend.
- Laporkan file berubah dan hasil command secara jujur.
- Sebutkan asumsi dan pekerjaan yang belum selesai.
```

## 18. Definition of Done
Pekerjaan selesai hanya jika:
- Sesuai PRD dan acceptance criteria.
- UI mengikuti Design System.
- API mengikuti kontrak dan DTO.
- Database mengikuti Prisma schema/migration.
- Authorization ownership diuji.
- Loading/empty/error/success tersedia.
- Tidak ada secret di frontend/repository.
- Typecheck, lint, test, build relevan dijalankan dan hasilnya dilaporkan.
- Dokumentasi diperbarui.
