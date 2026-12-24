# 🏥 Showcase Aplikasi Nyata & Panduan Kontribusi

> 🌐 [Read in English](/en/showcase_and_contributing)

Pakem Framework diuji langsung pada beban kerja nyata di Indonesia — dari sistem informasi rumah sakit on-premise hingga situs layanan publik dan koperasi. Seluruh ringkasan di bawah **teredaksi dari data sensitif, kredensial, dan informasi pasien/nasabah**.

---

## 1. Empat Proyek Nyata Ekosistem Pakem

| Proyek | Peran & Lingkungan | Hal Teknis yang Teruji |
| :--- | :--- | :--- |
| **`pk-apotik`** (RSUD Kraton) | Jembatan migrasi Visual Basic + SQL Server on-premise | Query dialek MSSQL (`tiberius`), batas transaksi apotik, cetak label/upload, serta audit `canting doctor` tanpa data pasien di log |
| **`thegege.id`** | Migrasi situs layanan & transaksi MySQL | Stabilitas build `--release`, `CatchPanicLayer`, hashing aset `@asset`, serta struktur SEO/GEO |
| **Kospin Queen Arta Mulia** | Aplikasi koperasi on-premise (dalam migrasi) | Keamanan transaksi pembukuan ganda, privasi unggahan dokumen anggota, dan jalur backup lokal |
| **MegonoDev (`sugandi.my.id`)** | Profil perusahaan & portofolio (dalam migrasi) | Preset web ramping (`blade` + `sqlite` + `storage`), kompilasi cepat, dan kontrak `pakem-app-manifest` yang bersih |

---

## 2. Kontribusi untuk Developer Indonesia & Asia Tenggara

Kami menyambut kontribusi dari seluruh developer di Indonesia dan Asia Tenggara (lihat [CONTRIBUTING.md](https://github.com/pakem-rs/framework/blob/main/CONTRIBUTING.md)):

1. **Alur PR Singkat**: Fork repo terkait (`framework`, `pakem-orm`, `pakem-blade`, `canting`), buat branch deskriptif (`fix/...`, `feat/...`, `docs/...`), lalu kirim Pull Request.
2. **Uji Lokal Sebelum PR**:
   ```bash
   cargo check --offline --manifest-path framework/Cargo.toml --no-default-features --features "blade,sqlite"
   cargo test --offline --manifest-path framework/Cargo.toml --no-default-features --features "blade,sqlite"
   cargo check --offline --manifest-path canting/Cargo.toml
   ```
3. **Aturan Mutlak Privasi**: Dilarang keras meng-commit `.env`, dump database (`.sql`/`.bak`), log produksi, data pasien rumah sakit (RM/NIK/resep), atau data nasabah koperasi.
