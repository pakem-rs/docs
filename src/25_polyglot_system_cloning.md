# 🧬 Modul 25: Polyglot System Cloning Suite

> **Visi:**  
> *"Productivity · Performance · Safety · Simplicity — Migrasikan skema database dan kontrak API dari sistem Anda yang sudah berjalan di PostgreSQL, MySQL, SQLite, .NET, Golang, atau Java ke performa ekstrem Rust dalam hitungan detik."*

<p align="center">
  <img src="/demo-polyglot-clone.gif" alt="Pakem Polyglot System Cloner Demo" style="border-radius: 8px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4); margin: 20px 0;">
</p>

---

## 🏛️ 1. Latar Belakang & Masalah Migrasi Bahasa

Migrasi aplikasi dari bahasa pemrograman lama (PHP, C#, Java, Python) ke **Rust** sering kali menjadi momok yang menakutkan bagi tim rekayasa perangkat lunak:
- Penulisan ulang (*rewriting*) kode dari nol memakan waktu berbulan-bulan hingga bertahun-tahun.
- Risiko *human error* saat mentranslasikan relasi tabel, tipe data, validasi, dan routing.
- Masalah kata sandi pengguna: sistem lama menggunakan algoritma hash warisan (Bcrypt, SHA-1, MD5) yang membuat pengguna lama tidak bisa login jika tidak dipaksa mereset kata sandi.

**Pakem Framework menghadirkan solusinya**: Sebuah ekosistem perkakas CLI terintegrasi (**Canting Cloning Suite**) yang mampu mengkloning skema database fisik (`canting clone:db`) dan kontrak REST API OpenAPI/Swagger (`canting clone:api`) secara otomatis, dilengkapi **Legacy Auth Adapter** untuk migrasi login tanpa gangguan (*zero-downtime*).

---

## 🗄️ 2. `canting clone:db` (Database Reverse Engineering)

Memindai database fisik aktif (SQLite, PostgreSQL, MySQL/MariaDB, MSSQL) dan otomatis menghasilkan Model Rust lengkap dengan relasi `PakemModel`:

```bash
# Kloning seluruh skema database aktif
canting clone:db

# Kloning tabel tertentu dengan RESTful API Controller dan Factory
canting clone:db --tables users,posts,comments --with-controllers --with-factories

# Mode simulasi tanpa menulis file (pratinjau)
canting clone:db --dry-run
```

### Kemampuan Cerdas:
1. **Smart Relation Inference**: Otomatis mendeteksi kunci asing (*Foreign Key*) menjadi makro deklaratif `has_many!` dan `belongs_to!`.
2. **Pivot Table Detection**: Otomatis mengenali tabel persimpangan many-to-many (misal `post_tag`, `user_roles`) menjadi `belongs_to_many!`.
3. **Soft Deletes Detection**: Tabel dengan kolom `deleted_at` otomatis dipasangi penanganan Soft Delete.

---

## 🌐 3. `canting clone:api` (Universal OpenAPI & Swagger Cloner — .NET / Golang / Java)

Mengkloning kontrak RESTful API dari ekosistem **ASP.NET Core (.NET)**, **Golang (Gin/Fiber/Echo)**, maupun **Spring Boot** ke Pakem:

```bash
# Kloning kontrak API dari URL endpoint Swagger langsung
canting clone:api https://api.example.com/swagger/v1/swagger.json --with-controllers

# Kloning dari file lokal OpenAPI
canting clone:api ./openapi.json --dto-only
```

### Kemampuan Otomatis:
- **DTO Model Generator**: Menghasilkan Struct Rust DTO bertipe kuat dengan derive `#[derive(Serialize, Deserialize)]` di `src/app/dto/`.
- **API Routes**: Otomatis menghasilkan pemetaan rute lengkap di `routes/api.rs`.
- **API Controllers**: Membangkitkan controller handlers yang mengembalikan standar `PakemResult`.

---

## 🛡️ 4. Zero-Downtime Password & Auth Migration

Untuk menjamin pengguna lama dapat langsung login tanpa reset password, Pakem menyediakan **Multi-Framework Legacy Auth Migration Adapter**:

```rust
use pakem::prelude::*;

// Cukup gunakan check_with_migration pada LoginController Anda:
let (is_valid, needs_rehash) = Hash::check_with_migration("password123", &user.password);

if is_valid {
    if needs_rehash {
        // Password cocok tapi masih berformat lama (Bcrypt $2y$, CI3 SHA1, atau MD5)
        // Otomatis re-hash ke standar Tri-Layer Pakem (Layer 0 Sandi A-N Hybrid -> Layer 1 Pepper -> Layer 2 Bcrypt)!
        let new_hash = Hash::make("password123");
        User::query(req.db())
            .where_eq("id", user.id)
            .update_one("password", new_hash)
            .await?;
    }
    // Lanjutkan proses login seperti biasa
}
```

---

### Navigasi Modul:
- **Sebelumnya**: [Modul 24: Pakem Desktop Engine](./24_pakem_desktop_engine.md)
- **Kembali ke**: [Daftar Isi Dokumentasi](./README.md)
