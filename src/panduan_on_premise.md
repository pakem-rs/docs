# 🏥 Panduan On-Premise, Migrasi Legacy & Alur Aman Pemula

> 🌐 [Read in English](/en/on_premise_guide)

Panduan ini merangkum **satu jalur kanonik per tugas** bagi tim rumah sakit, koperasi, UMKM, maupun pemula yang menggunakan AI assistant agar aplikasi tetap aman, ringan, dan mudah dirawat.

---

## 1. Koneksi ke SQL Server Eksisting (Tanpa ODBC)

Pakem terhubung langsung ke **Microsoft SQL Server (2012+)** secara pure-Rust melalui `tiberius` (`feature = "mssql"`).

1. Aktifkan hanya fitur yang diperlukan di `Cargo.toml` (hindari mengaktifkan `testing` di `[dependencies]`):
   ```toml
   [dependencies]
   pakem = { version = "1.12.0", default-features = false, features = ["blade", "mssql", "storage"] }
   ```
2. Atur konfigurasi `.env` lokal (**jangan pernah di-commit ke Git**):
   ```env
   DB_CONNECTION=mssql
   DB_HOST=192.168.1.10
   DB_PORT=1433
   DB_DATABASE=simrs_prod_clone
   DB_USERNAME=app_user
   DB_PASSWORD=rahasia_lokal
   ```
3. Gunakan `#[derive(PakemModel)]` dengan `#[table("dbo.nama_tabel")]` atau `DB::raw(req.db(), "SELECT ... WHERE id = ?", [id])`.

---

## 2. Langkah Migrasi Sistem Legacy (VB / Web Lama)

1. **Audit Skema Bertahap**: Gunakan `canting clone:db <dsn>` pada database *staging* (bukan produksi) untuk membangkitkan model awal.
2. **Satu Jalur Handler Kanonik**: Setiap endpoint memakai `pub async fn nama(req: Request) -> PakemResult`.
3. **Pisahkan Logika Bisnis ke Service**: Transaksi multi-tabel (misal stok apotik atau pembukuan koperasi) dijalankan di `src/app/services/` menggunakan `DB::transaction`.
4. **Privasi Penyimpanan Lokal**: Simpan berkas sensitif (resep, KTP, dokumen nasabah) pada disk **privat** dan sajikan hanya lewat handler terautentikasi, bukan direktori `public/`.

---

## 3. Pagar Anti-Vibe-Coding untuk Pemula & AI Assistant

Jika Anda memakai asisten AI saat membangun aplikasi Pakem:
- **Selalu sertakan konteks terverifikasi**: jalankan `canting manifest --context --with-stability --with-doctor` lalu tempelkan ringkasannya ke prompt AI.
- **Jangan pakai `unwrap()` atau `format!` SQL**: selalu gunakan `?` (`PakemResult`) dan parameter terikat (`?`).
- **Verifikasi sebelum commit**: jalankan `canting doctor --strict` untuk mendeteksi `.env` belum sinkron, tag Blade tidak valid, atau pola tidak aman.
- **Gunakan data dummy**: pakai `Model::factory()` / `Faker` saat pengujian lokal — **dilarang** memakai dump data pasien atau nasabah asli di lingkungan pengembangan AI.
