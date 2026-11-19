# LifeHub — Design System

**Versi:** 2.0  
**Status:** Standar implementasi  
**Arah visual:** Professional, calm, functional, blue-first

Dokumen ini menetapkan aturan visual dan implementasi UI untuk React + TypeScript. Stack frontend tidak boleh mengubah identitas visual.

## 1. Prinsip Visual
- **Clarity first:** hierarki informasi jelas.
- **Purposeful color:** biru untuk struktur/kepercayaan; hijau untuk progres/status positif.
- **Consistent spacing:** gunakan skala jarak konsisten.
- **Real interface:** prioritaskan tabel, form, daftar, angka, dan aksi nyata.
- **Restrained effects:** hindari glassmorphism, gradient dekoratif, glow, blob, dan shadow tebal.
- **Responsive by design:** desain desktop dan mobile secara sengaja.
- Jangan membuat tampilan AI-slop atau dashboard generik.

## 2. Color Palette

### Brand
| Token | Hex | Pemakaian |
|---|---|---|
| `brand-950` | `#10243B` | Navy utama, sidebar |
| `brand-900` | `#142D49` | Panel gelap |
| `brand-800` | `#1D3D60` | Hover area gelap |
| `brand-700` | `#28527A` | Primary button/link |
| `brand-600` | `#356A98` | Accent blue |
| `accent-green` | `#16C963` | Progress/success |
| `accent-green-dark` | `#0D9F4D` | Green emphasis |
| `accent-green-soft` | `#E6F8EE` | Green subtle background |

### Surface dan text
| Token | Hex | Pemakaian |
|---|---|---|
| `bg-main` | `#F3F7FC` | Latar aplikasi |
| `bg-card` | `#FFFFFF` | Kartu |
| `bg-muted` | `#F2F4F7` | Surface sekunder |
| `text-primary` | `#101828` | Teks utama |
| `text-secondary` | `#344054` | Teks sekunder |
| `text-muted` | `#667085` | Teks bantuan |
| `border-color` | `#E4E7EC` | Border |

Status semantic tambahan:
- Danger: `#D92D20`
- Warning: `#DC6803`
- Info: `#1570EF`
Pastikan kontras teks dan background memadai; jangan gunakan warna status sebagai dekorasi.

## 3. CSS Design Tokens

Simpan token di `apps/web/src/styles/tokens.css`:

```css
:root {
  --brand-950: #10243B;
  --brand-900: #142D49;
  --brand-800: #1D3D60;
  --brand-700: #28527A;
  --brand-600: #356A98;
  --accent-green: #16C963;
  --accent-green-dark: #0D9F4D;
  --accent-green-soft: #E6F8EE;

  --bg-main: #F3F7FC;
  --bg-card: #FFFFFF;
  --bg-muted: #F2F4F7;
  --text-primary: #101828;
  --text-secondary: #344054;
  --text-muted: #667085;
  --border-color: #E4E7EC;

  --color-danger: #D92D20;
  --color-warning: #DC6803;
  --color-info: #1570EF;

  --font-main: Inter, system-ui, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;

  --shadow-card: 0 1px 2px rgb(16 24 40 / 4%);
  --content-max-width: 1440px;
}
```

## 4. Typography
- Font utama: Inter; fallback system UI.
- Body default 14–16px.
- Body line-height sekitar 1.5.
- Heading tegas tetapi tidak terlalu besar.
- Gunakan weight 400 untuk body, 500 untuk label, 600–700 untuk heading.
- Hindari terlalu banyak ukuran dan weight berbeda.

Skala rekomendasi:
| Role | Size |
|---|---:|
| Display | 32–40px |
| H1 | 28–32px |
| H2 | 22–24px |
| H3 | 18–20px |
| Body | 14–16px |
| Small | 12–13px |
| Caption | 11–12px |

## 5. Layout
### Desktop
- Sidebar tetap dengan warna `brand-950`.
- Header konten terang, tinggi konsisten.
- Konten memakai max-width dan padding yang cukup.
- Grid kartu mengikuti prioritas informasi, bukan jumlah kartu yang dipaksakan.

### Tablet
- Sidebar dapat dipersempit atau menjadi drawer.
- Grid menyesuaikan ruang.

### Mobile
- Navigasi ringkas (drawer/bottom navigation sesuai hasil UX).
- Satu kolom untuk konten utama.
- Target sentuh ideal minimal 44×44px.
- Tidak ada horizontal overflow yang tidak disengaja.

## 6. Komponen
Komponen reusable minimum:
- `Button`: primary, secondary, ghost, danger; ukuran sm/md/lg; disabled/loading.
- `Input`, `Textarea`, `Select`: label, hint, error.
- `Card`: surface putih, border halus, shadow minimal.
- `Modal/Dialog`: fokus terkelola, dapat ditutup dengan keyboard bila sesuai.
- `Toast`: feedback singkat.
- `Badge`: status semantic.
- `EmptyState`: penjelasan dan tindakan berikutnya.
- `Skeleton`: loading placeholder.
- `Table`: header jelas, responsive strategy.
- `Progress`: gunakan hijau untuk progres positif.

Komponen React ditulis dalam TypeScript dengan props eksplisit. Hindari `any`; gunakan discriminated union untuk varian komponen bila diperlukan. Komponen UI tidak boleh berisi query database atau business logic.

Contoh kontrak komponen:

```tsx
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  isLoading?: boolean;
}

export function Button({
  variant = "primary",
  isLoading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      data-variant={variant}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? "Memproses..." : children}
    </button>
  );
}
```

## 7. Iconography
- Gunakan satu library ikon secara konsisten, misalnya Lucide React.
- Ikon harus membantu pemahaman, bukan ornamen.
- Ikon-only button wajib memiliki accessible label/`aria-label`.

## 8. Interaction States
Setiap komponen interaktif perlu mempertimbangkan:
- Default.
- Hover.
- Focus-visible.
- Active.
- Disabled.
- Loading bila async.
- Error bila relevan.

Setiap halaman data:
- Loading state.
- Empty state.
- Error state + retry jika aman.
- Success feedback.
- State dengan data.

## 9. Accessibility
- Semantic HTML.
- Label terhubung ke input.
- Keyboard navigation.
- Focus ring terlihat.
- Kontras memadai.
- Jangan menyampaikan status hanya dengan warna.
- Gunakan `aria-live` untuk feedback dinamis yang perlu diumumkan.
- Dialog mengelola focus dan mengembalikan focus setelah ditutup.

## 10. Responsive QA
Uji minimal:
- Mobile 375px dan 430px.
- Tablet sekitar 768px.
- Desktop 1280px dan 1440px.
Pastikan tidak ada teks, tabel, modal, atau tombol terpotong.

## 11. Do / Don't
**Do**
- Gunakan ruang kosong untuk memperjelas hierarki.
- Gunakan warna biru secara konsisten.
- Gunakan hijau hanya untuk progres/success.
- Buat data dan label realistis.
- Prioritaskan keterbacaan dan alur tugas.

**Don't**
- Jangan memakai gradient/glow hanya agar terlihat modern.
- Jangan menaruh terlalu banyak kartu statistik.
- Jangan memakai emoji sebagai ikon utama UI.
- Jangan membuat tombol yang tidak memiliki aksi.
- Jangan menambahkan animasi yang mengganggu.
- Jangan membuat komponen berbeda gaya antarfitur.

## 12. Aturan AI UI Implementation
1. Baca file ini sebelum membuat/mengubah UI.
2. Gunakan token, jangan hardcode warna baru.
3. Jangan menambahkan library UI besar tanpa persetujuan/alasan.
4. Pisahkan komponen presentasional dari data fetching.
5. Jangan menampilkan data mock sebagai data nyata.
6. Setiap interaksi harus berfungsi.
7. Laporkan viewport dan state yang sudah diuji.
