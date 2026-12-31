# LifeHub

Platform web multifungsi untuk kebutuhan sehari-hari: alat digital,
pengelola tugas dan catatan, serta pencatatan keuangan pribadi.

## Teknologi
- Frontend: React, TypeScript, Vite
- Backend: NestJS, TypeScript
- Database: PostgreSQL dengan Prisma

## Persyaratan
- Node.js LTS
- PostgreSQL

## Instalasi
1. `npm install` (dari folder utama)
2. Salin `apps/api/.env.example` menjadi `apps/api/.env`, lalu isi nilainya
3. Salin `apps/web/.env.example` menjadi `apps/web/.env`
4. Dari folder `apps/api`: `npx prisma migrate dev`

## Menjalankan
- API: `npm run dev:api`
- Web: `npm run dev:web`

## Pemeriksaan
`npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`

## Catatan keamanan
Jangan pernah meng-commit file `.env`. Rahasia hanya disimpan di komputer
atau layanan hosting.
