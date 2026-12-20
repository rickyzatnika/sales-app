# Progress XL HOME Sales

Status: **MVP inti selesai** (estimasi 40% dari rencana keseluruhan).

## Yang sudah berhasil dibuat

### 1. Fondasi aplikasi
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.
- Supabase Auth + Postgres, `@supabase/ssr`, `qrcode`, `zod`.
- Konfigurasi lewat `.env.example` → `.env.local` (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`).
- Skema database lengkap di `supabase/schema.sql`: `profiles`, `packages`, `leads`, `lead_events`, fungsi `is_leader()` dan `get_public_sales()`, RLS policy, hak akses API, serta 3 paket contoh.

### 2. Autentikasi & keamanan
- Halaman `/login` dengan email + password, validasi, pesan error, dan logout.
- Session refresh lewat `proxy.ts` (konvensi Next.js 16, bukan `middleware.ts`).
- Role `sales` dan `leader`; dashboard hanya bisa diakses setelah login.
- RLS: sales hanya melihat/mengubah prospek miliknya (`sales_id = auth.uid()`), ketua tim melihat semua.
- QR API hanya bisa diakses ketua tim.
- Form publik memakai zod, checkbox izin kontak, dan honeypot.
- Perbaikan Next.js 16 Cache Components: `await io()` sebelum client Supabase dibuat agar `Date.now()` internal Auth tidak memblokir prerender.

### 3. Halaman publik calon pelanggan
- `/s/{slug}` menampilkan identitas sales sesuai QR dan daftar paket aktif.
- Form minat berlangganan: nama, nomor WhatsApp, alamat, paket diminati.
- Setelah submit: konfirmasi, tombol `wa.me` ke sales terkait, dan pesan WA otomatis.
- `POST /api/leads`: validasi, cek sales aktif dari slug, cek paket aktif, deduplikasi nomor 24 jam, simpan status `baru`.

### 4. Dashboard sales
- Ringkasan jumlah prospek per status.
- Daftar prospek milik sendiri (mobile-friendly).
- Detail prospek + tombol WhatsApp.
- Update status: `Baru`, `Dihubungi`, `Tertarik`, `Proses Pendaftaran`, `Berhasil`, `Tidak Jadi`.
- Catatan tindak lanjut dan riwayat perubahan status (`lead_events`).

### 5. Dashboard ketua tim
- Ringkasan tim: total sales, total prospek, prospek berhasil, leaderboard.
- Kelola sales: buat akun Auth + profil, ubah nama/slug/WhatsApp, aktif/nonaktifkan.
- Kelola paket: tambah, ubah harga/kecepatan/deskripsi/urutan, aktif/nonaktifkan.
- Halaman QR: preview 15 QR unik dan unduh PNG per sales.
- URL QR memakai `NEXT_PUBLIC_SITE_URL` agar tidak bergantung pada origin request.

### 6. Dokumentasi & verifikasi
- `README.md`: langkah setup Supabase, env, akun ketua tim, alur prospek, dan troubleshooting.
- `npm run lint`: lolos.
- `npm run build`: lolos (Turbopack + TypeScript + prerender).
- Smoke test: `/`, `/login`, `/dashboard` = 200; `/api/qr/...` = 401 tanpa login; `/api/leads` = 400 untuk input invalid.

## Yang belum dikerjakan
- Deploy ke hosting produksi dan domain final.
- Uji end-to-end dengan dua peran sekaligus (sales A tidak boleh melihat prospek sales B).
- Cetak/bagikan QR fisik ke 15 sales.
- Integrasi opsional dengan CRM resmi XL (sengaja di luar MVP).
