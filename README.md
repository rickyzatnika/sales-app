# XL HOME Sales

Sistem internal untuk 15 sales XL HOME: satu website, QR unik per sales, dan prospek yang hanya bisa diakses oleh sales pemiliknya serta ketua tim.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4
- Supabase (Auth + Postgres + Row Level Security)
- `qrcode` untuk generate PNG QR

## Setup

1. Install dependency:

```bash
npm install
```

2. Buat project Supabase, lalu jalankan seluruh isi `supabase/schema.sql` di **SQL Editor → New query → Run**. Skrip ini membuat tabel, fungsi keamanan, RLS policy, hak akses API, dan 3 paket contoh. Kalau muncul error `relation "public.profiles" does not exist`, skrip ini belum dijalankan di project yang sama. Kalau muncul `permission denied for table profiles`, jalankan lagi hanya blok `grant ...` di akhir skrip.

3. Salin `.env.example` menjadi `.env.local`, lalu isi:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://project-anda.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-key-anda
SUPABASE_SERVICE_ROLE_KEY=service-role-key-anda
NEXT_PUBLIC_SITE_URL=https://domain-anda.com
```

4. Di Supabase Authentication, aktifkan provider Email. Matikan konfirmasi email jika ingin sales langsung login setelah akun dibuat oleh ketua tim.

5. Jalankan aplikasi:

```bash
npm run dev
```

Buka `http://localhost:3000/login`.

## Awal penggunaan

1. Di Supabase, buka **Authentication → Users → Add user → Create new user**. Isi email dan password ketua tim, lalu centang **Auto Confirm User** agar bisa langsung login.
2. Buka **SQL Editor → New query**, lalu jalankan query ini (ganti email dan nama):

```sql
insert into public.profiles (id, full_name, role)
select id, 'Nama Ketua Tim', 'leader'
from auth.users
where email = 'ketua@gmail.com'
on conflict (id) do update
  set full_name = excluded.full_name,
      role = 'leader';
```

3. Login sebagai ketua tim, lalu buat 15 akun sales lewat menu **Kelola sales**.
4. Buka menu **QR Code** untuk mengunduh PNG QR per sales.
5. Sales login dan melihat prospek miliknya saja.

## Alur prospek

Calon pelanggan memindai QR → halaman `/s/{slug}` → mengisi nama, WhatsApp, alamat, dan paket → data tersimpan dengan `sales_id` sesuai QR → calon pelanggan mendapat tombol WhatsApp sales → sales memperbarui status prospek.

## Keamanan

- Slug URL bukan otorisasi; akses dashboard dijaga oleh Supabase Auth.
- RLS membatasi prospek: sales hanya melihat `sales_id = auth.uid()`, ketua tim melihat semua.
- Form publik memakai validasi zod, checkbox izin kontak, dan honeypot.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di Server Action/Route Handler dan tidak boleh diekspos ke browser.

## Perintah

```bash
npm run dev
npm run build
npm run lint
```
