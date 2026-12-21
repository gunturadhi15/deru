# Gerai Deru Matcha & Coffee — Website Utama & Skema Supabase

Website katalog & pemesanan pelanggan (**Web Utama**) untuk **Gerai Deru Matcha & Coffee** (`Tugas website Putri`), terhubung ke **satu project Supabase** yang sama dengan panel admin **`Admin Deru`** (`../Admin Deru`). Kedua aplikasi dirancang untuk di-deploy sebagai **dua project Vercel terpisah**.

---

## Arsitektur & Keamanan

- **Web Utama (`Tugas website Putri`, port `5173`):**
  - Membaca data publik (`categories`, `products` dengan `tampil = true`, `event_types`, `pricing_rules`, `packages`, `store_settings`, `banners`) lewat `anon` key.
  - Tidak pernah menerima atau mengakses `product_pricing.harga_dasar` maupun `SUPABASE_SERVICE_ROLE_KEY`.
  - Mengirim penawaran paket acara lewat fungsi database `create_quote(...)` (`security definer`) dan pesanan lewat `create_order(...)` (`security definer`).
  - Unggah bukti pembayaran ke bucket privat `payment-proofs` dilakukan lewat Vercel Serverless Function `api/create-payment-upload.ts` (signed upload URL + validasi honeypot + Cloudflare Turnstile opsional).
- **Panel Admin (`Admin Deru`, port `5174`):**
  - Autentikasi admin via Supabase Auth (`admins` table dengan peran `owner` / `staff`), pembaruan pesanan & penawaran real-time via Supabase Realtime, serta manajemen akun admin (`owner`) via `api/admin-users.ts`.

---

## 1. Membuat Project Supabase

1. Masuk ke [Supabase Dashboard](https://supabase.com/dashboard) lalu klik **New project** (misalnya `deru-matcha-coffee`).
2. Pilih region terdekat (misal `Southeast Asia (Singapore)`).
3. Catat kredensial dari **Project Settings → API**:
   - **Project URL** (`VITE_SUPABASE_URL` & `SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY` — **khusus server Vercel saja**, jangan pernah dimasukkan ke kode frontend atau diberi awalan `VITE_`)
4. **Authentication:** buka **Authentication → Providers → Email** dan pastikan **Email** aktif. Buka **Authentication → Sign In / Providers** dan nonaktifkan pendaftaran publik (**Allow new users to sign up = OFF**) setelah selesai setup, atau kelola akun lewat Owner di `Admin Deru`.

> **Catatan Paket Gratis Supabase:** Project Supabase gratis dapat otomatis masuk mode *paused* bila tidak ada aktivitas sekitar 7 hari. Untuk pemakaian usaha nyata, buka dashboard/aplikasi secara berkala atau pertimbangkan upgrade paket Pro.

---

## 2. Menjalankan Migrasi & Data Awal (`seed.sql`)

Skema lengkap berada di [supabase/migrations/202612170001_initial_schema.sql](file:///C:/Users/Guntur/OneDrive/Documents/Tugas%20website%20Putri/supabase/migrations/202612170001_initial_schema.sql) dan data awal 24 menu + gerai Deru berada di [supabase/seed.sql](file:///C:/Users/Guntur/OneDrive/Documents/Tugas%20website%20Putri/supabase/seed.sql).

### Cara A — Via Supabase Dashboard (paling cepat)
1. Buka **SQL Editor** di dashboard Supabase.
2. Salin & jalankan seluruh isi `supabase/migrations/202612170001_initial_schema.sql`.
3. Setelah sukses, salin & jalankan seluruh isi `supabase/seed.sql`.

### Cara B — Via Supabase CLI
```powershell
npx supabase login
npx supabase link --project-ref <PROJECT_REF_ANDA>
npx supabase db push
```
Lalu jalankan `supabase/seed.sql` melalui SQL Editor (atau `psql` jika CLI terhubung langsung).

### Regenerasi Tipe TypeScript
Setelah mengubah skema database, perbarui tipe bersama (`src/shared/database.types.ts`) di kedua folder:
```powershell
npm run gen:types
```

---

## 3. Membuat Akun `owner` Pertama

1. Di Supabase Dashboard, buka **Authentication → Users → Add user → Create new user**.
2. Isi email & kata sandi pemilik gerai (misalnya `owner@deru.id`), aktifkan **Auto Confirm User**, lalu salin **User UID**-nya.
3. Buka **SQL Editor** dan daftarkan UID tersebut ke tabel `admins`:
   ```sql
   insert into public.admins (user_id, nama, peran, aktif)
   values ('<USER_UID_DARI_AUTH>', 'Pemilik Deru', 'owner', true);
   ```
4. Setelah akun `owner` pertama ada, penambahan/nonaktif/reset staf berikutnya dapat dilakukan langsung dari tab **Pengaturan** di panel `Admin Deru`.

---

## 4. Mengisi `.env` & Menjalankan Secara Lokal

Salin `.env.example` menjadi `.env` di **kedua** folder (`Tugas website Putri` dan `Admin Deru`):

```powershell
Copy-Item .env.example .env
```

Isi pada **Web Utama (`Tugas website Putri/.env`)**:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_TURNSTILE_SITE_KEY=
VITE_ADMIN_URL=http://localhost:5174

# Khusus serverless function Vercel (jangan beri awalan VITE_!)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
TURNSTILE_SECRET_KEY=
```

Instal dependensi (bila belum) lalu jalankan kedua app pada dua terminal terpisah:

```powershell
# Terminal 1 — Web Utama (http://localhost:5173)
npm install
npm run dev

# Terminal 2 — Admin Deru (http://localhost:5174)
cd "..\Admin Deru"
npm install
npm run dev
```

*(Catatan: endpoint serverless `/api/create-payment-upload` dan `/api/verify-turnstile` di Web Utama serta `/api/admin-users` di Admin berjalan otomatis saat deploy di Vercel atau saat dijalankan dengan `vercel dev` di lokal.)*

---

## 5. Cara Menguji Keamanan RLS (Anon Tidak Bisa Membaca Data Privat)

Pastikan kebijakan RLS berjalan benar dengan mencoba mengakses tabel privat menggunakan **anon key** (seperti yang dipakai browser pelanggan):

```powershell
$url = "https://xxxxx.supabase.co"
$anon = "ANON_PUBLIC_KEY_ANDA"
$headers = @{ apikey = $anon; Authorization = "Bearer $anon" }

# 1. Coba baca orders (harus [] karena tidak ada SELECT policy untuk anon)
Invoke-RestMethod "$url/rest/v1/orders?select=*" -Headers $headers

# 2. Coba baca quotes (harus [] karena tidak ada SELECT policy untuk anon)
Invoke-RestMethod "$url/rest/v1/quotes?select=*" -Headers $headers

# 3. Coba baca product_pricing (harus [] karena hanya is_admin() yang boleh SELECT)
Invoke-RestMethod "$url/rest/v1/product_pricing?select=*" -Headers $headers
```

Selain itu, percobaan `POST /rest/v1/orders` atau `POST /rest/v1/quotes` langsung oleh `anon` akan ditolak (`401` / error RLS `new row violates row-level security policy`), karena pelanggan hanya diizinkan mengirim lewat RPC `create_order` dan `create_quote`.

---

## 6. Verifikasi & Deploy ke Vercel (2 Project Terpisah)

Jalankan pemeriksaan sebelum deploy:
```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

1. **Project Vercel 1 — Web Utama (`Tugas website Putri`):**
   - Framework Preset: **Vite** (`npm run build`, output `dist`).
   - Environment Variables: isi `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_ADMIN_URL` (URL Admin setelah deploy), serta server-only `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, dan (opsional) `VITE_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY`.
2. **Project Vercel 2 — Panel Admin (`Admin Deru`):**
   - Hubungkan folder/repo `Admin Deru` sebagai Project Vercel terpisah (misal `admin-deru.vercel.app` atau subdomain `admin.domainanda.com`).
   - Environment Variables: isi `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan server-only `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`.
