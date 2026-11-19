# LifeHub — Database Schema

**Versi:** 2.0  
**Database:** PostgreSQL  
**ORM:** Prisma  
**Status:** Baseline MVP untuk backend NestJS

> Perubahan penting dari v1: autentikasi sekarang dikelola NestJS. Karena itu, tabel aplikasi tidak lagi bergantung pada `auth.users` milik Supabase. `users` menjadi tabel akun utama. Supabase boleh digunakan hanya sebagai penyedia PostgreSQL terkelola.

## 1. Prinsip Database
1. PostgreSQL adalah sumber data utama.
2. Prisma schema (`apps/api/prisma/schema.prisma`) adalah representasi model ORM.
3. Semua perubahan schema dibuat melalui Prisma migration berurutan.
4. Gunakan UUID untuk primary key.
5. Semua data privat memiliki `userId` dan relasi foreign key ke `users.id`.
6. Simpan timestamp sebagai `timestamptz` (Prisma `DateTime` dengan `@db.Timestamptz(6)`).
7. Tanggal transaksi memakai PostgreSQL `date`.
8. Nominal uang memakai `numeric`, bukan float.
9. Jangan menyimpan password plaintext.
10. Jangan menerima `userId` dari client sebagai otoritas kepemilikan; gunakan user dari JWT terverifikasi.

## 2. ERD

```mermaid
erDiagram
  users ||--|| profiles : has
  users ||--o{ refresh_tokens : owns
  users ||--o{ tasks : owns
  users ||--o{ notes : owns
  users ||--o{ schedule_events : owns
  users ||--o{ transactions : owns
```

## 3. Model dan Aturan

### `users`
- `id`: UUID primary key.
- `email`: unique, lowercase, not null.
- `passwordHash`: not null; tidak pernah dikirim ke client.
- `emailVerifiedAt`: nullable.
- `isActive`: boolean default true.
- `createdAt`, `updatedAt`: timestamp.

### `profiles`
- `id`: UUID primary key.
- `userId`: unique FK ke users.
- `displayName`: nullable, max 80.
- `timezone`: default `Asia/Jakarta`.
- `createdAt`, `updatedAt`.

### `refresh_tokens`
- `id`: UUID primary key.
- `userId`: FK.
- `tokenHash`: unique, not null.
- `expiresAt`: timestamp.
- `revokedAt`: nullable.
- `createdAt`.
- Simpan hash token, bukan refresh token mentah.
- Rotasi token pada refresh; cabut token saat logout.

### `tasks`
- `id`, `userId`, `title` (1–160), `description` nullable, `dueAt` nullable, `isCompleted` default false, timestamps.
- Index `(userId, dueAt)`.

### `notes`
- `id`, `userId`, `title` (1–160), `content` default empty, timestamps.
- Index `(userId, updatedAt desc)`.

### `schedule_events`
- `id`, `userId`, `title` (1–160), `description` nullable, `startAt`, `endAt` nullable, timestamps.
- Constraint: `endAt IS NULL OR endAt > startAt`.
- Index `(userId, startAt)`.

### `transactions`
- `id`, `userId`, `type` (`income` | `expense`), `amount` `numeric(14,2)` > 0, `category` (1–60), `transactionDate` date, `description` nullable max 500, timestamps.
- MVP satu mata uang IDR.
- Index `(userId, transactionDate desc)`.

## 4. Prisma Schema Baseline

Letakkan model berikut di `apps/api/prisma/schema.prisma`. Sesuaikan generator/provider dengan versi Prisma yang dipasang; jangan mencampur konfigurasi Prisma major versions.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum TransactionType {
  income
  expense
}

model User {
  id              String         @id @default(uuid()) @db.Uuid
  email           String         @unique @db.VarChar(255)
  passwordHash    String         @map("password_hash")
  emailVerifiedAt DateTime?      @map("email_verified_at") @db.Timestamptz(6)
  isActive        Boolean        @default(true) @map("is_active")
  createdAt       DateTime       @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime       @updatedAt @map("updated_at") @db.Timestamptz(6)
  profile         Profile?
  refreshTokens   RefreshToken[]
  tasks           Task[]
  notes           Note[]
  scheduleEvents  ScheduleEvent[]
  transactions    Transaction[]

  @@map("users")
}

model Profile {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @unique @map("user_id") @db.Uuid
  displayName String?  @map("display_name") @db.VarChar(80)
  timezone    String   @default("Asia/Jakarta") @db.VarChar(64)
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@map("profiles")
}

model RefreshToken {
  id        String    @id @default(uuid()) @db.Uuid
  userId    String    @map("user_id") @db.Uuid
  tokenHash String    @unique @map("token_hash")
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(6)
  revokedAt DateTime? @map("revoked_at") @db.Timestamptz(6)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(6)
  user      User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, expiresAt])
  @@map("refresh_tokens")
}

model Task {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  title       String   @db.VarChar(160)
  description String?
  dueAt       DateTime? @map("due_at") @db.Timestamptz(6)
  isCompleted Boolean  @default(false) @map("is_completed")
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, dueAt])
  @@map("tasks")
}

model Note {
  id        String   @id @default(uuid()) @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  title     String   @db.VarChar(160)
  content   String   @default("")
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, updatedAt(sort: Desc)])
  @@map("notes")
}

model ScheduleEvent {
  id          String   @id @default(uuid()) @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  title       String   @db.VarChar(160)
  description String?
  startAt     DateTime @map("start_at") @db.Timestamptz(6)
  endAt       DateTime? @map("end_at") @db.Timestamptz(6)
  createdAt   DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt   DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, startAt])
  @@map("schedule_events")
}

model Transaction {
  id              String          @id @default(uuid()) @db.Uuid
  userId          String          @map("user_id") @db.Uuid
  type            TransactionType
  amount          Decimal         @db.Decimal(14, 2)
  category        String          @db.VarChar(60)
  transactionDate DateTime        @default(now()) @map("transaction_date") @db.Date
  description     String?         @db.VarChar(500)
  createdAt       DateTime        @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt       DateTime        @updatedAt @map("updated_at") @db.Timestamptz(6)
  user            User            @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, transactionDate(sort: Desc)])
  @@map("transactions")
}
```

## 5. Database Constraints

Prisma schema tidak selalu mengekspresikan seluruh CHECK constraint PostgreSQL. Tambahkan constraint melalui migration SQL setelah migration awal dibuat:

```sql
ALTER TABLE "tasks"
  ADD CONSTRAINT "tasks_title_not_blank"
  CHECK (length(trim("title")) BETWEEN 1 AND 160);

ALTER TABLE "notes"
  ADD CONSTRAINT "notes_title_not_blank"
  CHECK (length(trim("title")) BETWEEN 1 AND 160);

ALTER TABLE "schedule_events"
  ADD CONSTRAINT "schedule_valid_range"
  CHECK ("end_at" IS NULL OR "end_at" > "start_at");

ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_amount_positive"
  CHECK ("amount" > 0);

ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_category_not_blank"
  CHECK (length(trim("category")) BETWEEN 1 AND 60);
```

Jika migration sudah diterapkan di environment bersama/production, jangan mengedit migration lama. Buat migration baru.

## 6. Ownership dan Authorization
- Semua query data privat harus dibatasi dengan `userId` dari `request.user.id` yang diisi Guard setelah JWT diverifikasi.
- Jangan menerima `userId` sebagai sumber otoritas dari body, query, atau route param.
- Untuk update/delete, gunakan kondisi gabungan `id` dan `userId`; jika tidak ditemukan, kembalikan 404 agar tidak membocorkan keberadaan data pengguna lain.
- Database credential hanya berada di backend.
- Bila memakai Supabase PostgreSQL, jangan menganggap RLS Supabase Auth otomatis berlaku karena auth dikelola NestJS. Gunakan authorization di NestJS dan pertimbangkan PostgreSQL RLS berbasis session variable hanya jika dirancang, diuji, dan didokumentasikan secara eksplisit.

## 7. Relasi dan Penghapusan
- Hapus akun harus memiliki kebijakan eksplisit: data privat terkait dihapus atau dianonimkan sesuai kebijakan produk.
- Relasi user-owned menggunakan `onDelete: Cascade` untuk data yang memang harus ikut dihapus.
- Refresh token dicabut saat logout dan saat keamanan akun mengharuskan invalidasi seluruh sesi.

## 8. Query dan Pagination
- Gunakan pagination untuk daftar tasks, notes, transactions, dan schedule jika datanya dapat bertambah.
- Batasi `limit` maksimum di backend.
- Gunakan order yang stabil, misalnya `createdAt desc, id desc`.
- Finance summary harus menghitung berdasarkan user yang terautentikasi dan periode terpilih.
- Jangan menjumlahkan multi-currency; MVP hanya IDR.

## 9. Migration Workflow
1. Ubah `schema.prisma`.
2. Buat migration lokal: `npx prisma migrate dev --name descriptive_name`.
3. Review SQL migration.
4. Jalankan typecheck dan test.
5. Deploy migration ke staging/production dengan `npx prisma migrate deploy`.
6. Backup sebelum migration berisiko.
7. Jangan gunakan `prisma db push` sebagai pengganti migration untuk production.

## 10. Seed dan Test Data
- Seed hanya untuk development/test.
- Jangan memasukkan data pengguna nyata.
- Jangan menyimpan password default yang lemah.
- Fixture test harus terisolasi dan dapat dibersihkan.

## 11. Acceptance Checklist
- [ ] Tabel users dan relasi profil tersedia.
- [ ] Password disimpan hanya sebagai hash.
- [ ] Refresh token disimpan hanya sebagai hash.
- [ ] Semua tabel privat memiliki owner relation.
- [ ] Semua operasi privat memeriksa ownership di backend.
- [ ] Constraint nominal positif dan rentang waktu aktif.
- [ ] Timestamp memakai timestamptz; tanggal transaksi memakai date.
- [ ] Nominal memakai Decimal/numeric.
- [ ] Index tersedia untuk query utama.
- [ ] Migration diuji di development/staging.
- [ ] Tidak ada database secret di frontend/repository.
- [ ] Test membuktikan User A tidak dapat membaca/mengubah data User B.
