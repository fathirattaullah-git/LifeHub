# LifeHub — Product Requirements Document (PRD)

**Versi:** 2.0  
**Status:** Draft implementasi MVP  
**Nama produk:** LifeHub  
**Tagline:** Your Everyday Digital Companion  
**Jenis produk:** Platform web multifungsi untuk kebutuhan sehari-hari

> Dokumen ini mempertahankan tujuan dan ruang lingkup produk PRD v1.0, sekaligus menetapkan arsitektur teknis baru: React + TypeScript, NestJS + TypeScript, dan PostgreSQL melalui Prisma ORM.

## 1. Ringkasan Produk

LifeHub adalah platform web yang menggabungkan alat digital praktis, pengelola produktivitas, dan pencatatan keuangan pribadi dalam satu tempat. Tujuannya membantu masyarakat menyelesaikan aktivitas sehari-hari tanpa harus berpindah-pindah website.

MVP berfokus pada fitur yang berguna, sederhana, aman, dan dapat diuji. Sinkronisasi eksternal, AI Assistant, kolaborasi, dan fitur kompleks lain ditunda sampai fondasi produk stabil.

### 1.1 Masalah
- Pengguna harus membuka banyak website untuk tugas digital sederhana.
- Antarmuka alat online sering tidak konsisten.
- Catatan, tugas, dan informasi pribadi tersebar di berbagai layanan.
- Pengguna membutuhkan alat sederhana yang dapat diakses dari berbagai perangkat.

### 1.2 Solusi
Satu platform dengan dashboard, Tools Center, Productivity, Finance, pengaturan profil, dan fase lanjutan Education serta CV Builder.

### 1.3 Prinsip Produk
1. Mudah digunakan pengguna nonteknis.
2. Fitur inti dapat digunakan tanpa biaya.
3. Privasi dan keamanan data menjadi prioritas.
4. Tampilan konsisten, ringan, responsif, dan aksesibel.
5. Setiap fitur harus menyelesaikan kebutuhan nyata.

## 2. Tujuan dan Indikator Keberhasilan

### 2.1 Tujuan
- Menyatukan kebutuhan digital harian dalam satu platform.
- Membantu pengguna mengatur tugas dan informasi.
- Memberikan pengalaman yang mudah dipelajari.
- Membangun fondasi modular yang dapat dikembangkan.

### 2.2 Indikator MVP
- Pengguna memahami navigasi utama tanpa panduan khusus.
- Fungsi inti berjalan tanpa error kritis.
- Halaman nyaman di ponsel, tablet, dan desktop.
- Data satu pengguna tidak dapat diakses pengguna lain.
- Tersedia mekanisme pelaporan bug dan umpan balik.

## 3. Target Pengguna
- **Pelajar/mahasiswa:** alat belajar, catatan, jadwal, konversi, CV.
- **Pekerja:** tugas, kalender, catatan, tools dokumen sederhana.
- **Pengguna umum:** kalkulator, konverter, QR generator.
- **Pencari kerja:** CV Builder pada fase berikutnya.

## 4. Ruang Lingkup

### 4.1 MVP — wajib
1. Landing page dan dashboard.
2. Akun pengguna: register, login, logout, profil.
3. Tools Center:
   - Kalkulator dasar.
   - Konverter satuan.
   - QR Code generator.
4. Productivity:
   - To-do list.
   - Notes.
   - Schedule sederhana.
5. Finance:
   - Pemasukan dan pengeluaran.
   - Kategori transaksi.
   - Ringkasan saldo dan laporan sederhana.
6. Pengaturan profil dan preferensi.
7. Responsivitas dan aksesibilitas dasar.

### 4.2 Fase berikutnya
- Education: materi, kuis, progres belajar.
- CV Builder dan ekspor PDF.
- Sinkronisasi kalender dan pengingat.
- AI Assistant.
- Penyimpanan dokumen.
- Kolaborasi setelah aturan privasi dan moderasi ditetapkan.

### 4.3 Di luar MVP
- Aplikasi native Android/iOS.
- Pembayaran, dompet digital, dan integrasi rekening bank.
- Nasihat keuangan/investasi.
- Penyimpanan file tanpa batas.
- Chat publik/jejaring sosial.
- AI yang melakukan tindakan eksternal otomatis.

## 5. Navigasi dan Halaman

| Path | Halaman |
|---|---|
| `/` | Landing page |
| `/login` | Login |
| `/register` | Register |
| `/dashboard` | Dashboard |
| `/tools` | Tools Center |
| `/tools/calculator` | Kalkulator |
| `/tools/converter` | Konverter |
| `/tools/qr-generator` | QR Generator |
| `/productivity/tasks` | To-do List |
| `/productivity/notes` | Notes |
| `/productivity/schedule` | Schedule |
| `/finance` | Finance |
| `/settings/profile` | Profil |

Path dapat diimplementasikan dengan React Router. Route privat wajib dilindungi di frontend untuk UX dan di backend melalui Guard untuk keamanan. Frontend guard bukan pengganti otorisasi backend.

## 6. Persyaratan Fungsional dan Acceptance Criteria

### 6.1 Landing Page dan Dashboard
**Fitur:** sapaan pengguna, pencarian fitur, shortcut modul, ringkasan tugas, aktivitas terbaru, CTA login/register bagi pengunjung.

**Acceptance:**
- Semua shortcut menuju route yang benar.
- Data personal hanya tampil setelah autentikasi dan diambil melalui API.
- Tersedia loading, error, empty, dan success state yang relevan.
- Layout responsif.

### 6.2 Authentication dan Profile
**Fitur:** register email/password, login, logout, refresh session, profil, validasi, pesan error.

**Acceptance:**
- Password di-hash menggunakan Argon2id atau algoritma password hashing yang direkomendasikan.
- Password tidak pernah disimpan plaintext atau dikembalikan oleh API.
- Endpoint privat memerlukan access token valid.
- Refresh token dirotasi dan disimpan dalam bentuk hash di database; logout mencabut sesi.
- Frontend tidak menentukan identitas pemilik data sendiri.
- Rate limit diterapkan pada endpoint autentikasi.
- Email verification dan reset password disiapkan sesuai konfigurasi email provider sebelum produksi.

### 6.3 Tools Center

#### Kalkulator
- Tambah, kurang, kali, bagi.
- Clear dan clear all.
- Tangani input kosong, input invalid, dan pembagian nol.
- Hasil benar dan tombol dapat dipakai mouse/keyboard.

#### Konverter
- Panjang: mm, cm, m, km.
- Massa: mg, g, kg.
- Suhu: Celsius, Fahrenheit, Kelvin.
- Volume: mL, L.
- Pilih asal/tujuan, tukar satuan, validasi angka.
- Rumus diuji dengan nilai referensi.

#### QR Generator
- Membuat QR dari teks atau URL.
- Preview dan unduh PNG.
- Validasi URL jika mode URL dipilih.
- Peringatkan pengguna agar tidak memasukkan informasi rahasia ke QR publik.

Tools lokal tidak perlu memanggil backend atau database kecuali fitur riwayat disetujui pada fase berikutnya.

### 6.4 Productivity

#### Tasks
- CRUD tugas, status selesai, tenggat opsional.
- Filter semua/aktif/selesai.
- Urutkan tenggat/waktu dibuat.
- Data tetap ada setelah reload dan hanya dapat diakses pemilik.

#### Notes
- CRUD catatan, judul dan isi.
- Pencarian judul/isi.
- Waktu update terakhir.
- Privat secara default.

#### Schedule
- CRUD agenda dengan judul, tanggal, waktu, deskripsi opsional.
- Agenda berdasarkan tanggal.
- `endAt` jika diisi harus lebih besar dari `startAt`.
- Waktu disimpan konsisten sebagai UTC dan ditampilkan menurut zona waktu pengguna.

### 6.5 Finance
- CRUD transaksi income/expense.
- Nominal, kategori, tanggal, catatan opsional.
- Filter periode/kategori.
- Total pemasukan, pengeluaran, dan selisih.
- Kategori awal: gaji, hadiah, usaha, makanan, transportasi, pendidikan, tagihan, belanja, lainnya.
- Nominal harus positif.
- Penghapusan meminta konfirmasi.
- Satu mata uang MVP: IDR.
- Angka merupakan catatan yang dimasukkan pengguna, bukan data rekening bank.
- Gunakan PostgreSQL `numeric`; jangan mengandalkan floating point untuk akurasi uang.

### 6.6 Settings
- Lihat/ubah nama profil.
- Preferensi dasar dan tema jika tersedia.
- Logout.
- Ekspor/penghapusan akun/notifikasi merupakan fitur lanjutan.

## 7. UI/UX dan Aksesibilitas
- Visual profesional, bersih, blue-first, dan fungsional.
- Navy, putih, biru, aksen hijau sesuai `DESIGN_SYSTEM.md`.
- Desktop memakai sidebar dan header; mobile memakai navigasi ringkas.
- Semua halaman memiliki judul dan deskripsi singkat.
- Tersedia loading, empty, error, success state.
- Label input jelas, fokus keyboard terlihat, kontras memadai, ikon interaktif memiliki nama aksesibel.
- Jangan mengandalkan warna saja untuk menyampaikan status.

## 8. Arsitektur dan Teknologi — keputusan wajib

### Frontend
- React + TypeScript + Vite.
- React Router untuk routing.
- TanStack Query untuk server state/API cache.
- React Hook Form + Zod untuk form dan validasi client.
- CSS berdasarkan token dalam `DESIGN_SYSTEM.md`; jangan membuat palet baru.

### Backend
- NestJS + TypeScript.
- REST API berformat JSON dengan prefix `/api/v1`.
- DTO + `class-validator` + `class-transformer` untuk validasi request.
- Prisma ORM untuk akses PostgreSQL.
- JWT access token dan refresh token yang dirotasi.
- NestJS Guard untuk authentication/authorization.
- Swagger/OpenAPI untuk dokumentasi API.

### Database dan Auth
- PostgreSQL terkelola; Supabase boleh digunakan sebagai host PostgreSQL.
- NestJS menjadi satu-satunya pemilik alur authentication dan authorization.
- Jangan menggunakan Supabase Auth bersamaan dengan auth NestJS untuk MVP.
- Prisma schema dan migration menjadi sumber kebenaran struktur database.
- Jangan expose koneksi database atau `DATABASE_URL` ke frontend.

### Kontrak API
- Prefix `/api/v1`.
- JSON request/response.
- Tanggal/waktu dikirim sebagai ISO 8601; timestamp disimpan UTC.
- Error mengikuti format konsisten dengan `statusCode`, `code`, `message`, dan optional `details`.
- Pagination menggunakan `page` dan `limit` untuk daftar yang membutuhkannya.
- Endpoint privat mengambil user identity dari JWT terverifikasi, bukan dari `userId` body/query.

### Deployment
- Frontend: Vercel atau setara.
- Backend: Railway/Render atau host Node.js setara.
- Database: PostgreSQL managed.
- HTTPS wajib pada production.
- CORS hanya mengizinkan domain frontend yang dikonfigurasi.

## 9. Model Data Ringkas
- `users`: kredensial dan status akun.
- `profiles`: nama tampilan dan preferensi.
- `refresh_tokens`: sesi refresh token yang tersimpan sebagai hash.
- `tasks`, `notes`, `schedule_events`, `transactions`: data milik pengguna.
Detail kolom, constraint, index, dan Prisma model berada di `DATABASE_SCHEMA.md`.

## 10. Keamanan dan Privasi
- Hash password dengan Argon2id.
- Jangan pernah mengirim password hash atau refresh token hash ke client.
- Simpan access token sesingkat dan seaman mungkin; refresh token gunakan cookie `HttpOnly`, `Secure`, `SameSite` yang dikonfigurasi benar atau strategi aman setara.
- Jika cookie digunakan, implementasikan perlindungan CSRF sesuai arsitektur.
- Validasi input di frontend dan backend.
- Terapkan authorization pada setiap operasi data privat.
- Jangan mempercayai `userId` dari request.
- Rate limit login/register/refresh dan endpoint sensitif.
- Jangan log password, token, isi notes, atau data keuangan.
- Secret hanya di environment backend/secret manager.
- Backup dan prosedur restore database harus disiapkan.
- Sediakan kebijakan privasi sebelum rilis publik.

## 11. Nonfunctional Requirements
- Performa baik pada koneksi internet umum.
- Pagination untuk daftar panjang.
- Browser utama versi modern.
- Responsif pada ponsel, tablet, desktop.
- Modul dapat dikembangkan terpisah.
- Logging terstruktur tanpa data sensitif.
- Test unit, integration, dan e2e untuk alur kritis.
- Konfigurasi dan langkah setup terdokumentasi.

## 12. Roadmap
1. Foundation: monorepo, lint, format, environment, design tokens.
2. Shell: landing, layout, routes, komponen dasar.
3. Backend foundation: NestJS, Prisma, PostgreSQL, migrations, Swagger.
4. Authentication: register/login/refresh/logout/profile.
5. Tools Center.
6. Productivity.
7. Finance.
8. QA, security review, staging, production.

## 13. Testing Strategy
- Unit: kalkulator, konversi, format uang, validasi, service bisnis.
- Integration: endpoint auth dan CRUD, database constraints.
- E2E: register/login/refresh/logout, route privat, CRUD modul.
- Security: akses lintas pengguna, token invalid/expired/revoked, rate limit, CORS, input invalid.
- UI: mobile/tablet/desktop, keyboard, focus, empty/error/loading.

## 14. Risiko dan Mitigasi
| Risiko | Mitigasi |
|---|---|
| Scope terlalu luas | MVP dan sprint bertahap |
| Kebocoran data | Guard, ownership check, test lintas akun |
| API/frontend tidak sinkron | OpenAPI dan kontrak DTO |
| Migration merusak data | Migration berurutan, backup, staging |
| Token dicuri | HTTPS, cookie aman, rotasi/revocation |
| Dependency tidak kompatibel | Lockfile, versi runtime, CI |

## 15. Panduan AI Developer
1. Baca seluruh empat dokumen sebelum coding.
2. Jangan mengganti stack yang ditetapkan.
3. Jangan mengimplementasikan fitur di luar scope.
4. Ikuti API contract dan Prisma schema.
5. Jangan menulis akses database di React.
6. Jangan menaruh business logic di controller NestJS; gunakan service.
7. Validasi DTO di backend, validasi form di frontend.
8. Tambahkan test untuk perubahan.
9. Jalankan typecheck, lint, test, dan build.
10. Jangan menyatakan selesai jika command gagal atau belum dijalankan.
11. Perbarui dokumentasi jika kontrak API/schema berubah.
12. Jika ada konflik dokumen, keamanan menjadi prioritas; PRD menentukan kebutuhan, Design System tampilan, Database Schema data, Development Guide implementasi.
