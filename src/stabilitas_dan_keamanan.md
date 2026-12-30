# 🛡️ Stabilitas, Keamanan & Metodologi Benchmark (`v1.17.0`)

> 🌐 [Read in English](/en/stability_and_security)

Halaman ini mencerminkan kebijakan resmi [STABILITY.md](https://github.com/pakem-rs/framework/blob/main/STABILITY.md), [SECURITY.md](https://github.com/pakem-rs/framework/blob/main/SECURITY.md), dan matriks kompatibilitas `compat.toml` untuk ekosistem **Pakem `v1.17.0`** (**MSRV: Rust `1.85`**, `edition = "2024"`).

---

## 1. Tingkat Stabilitas Modul (`Stable` / `Beta` / `Experimental`)

| Tingkat | Jaminan SemVer | Arti untuk Produksi |
| :--- | :--- | :--- |
| **Stable** | Breaking change hanya di major (`2.0`) | Aman untuk sistem produksi; penghapusan API didahului `#[deprecated]` minimal 1 versi minor sebelumnya |
| **Beta** | API dapat disesuaikan di minor (`1.x`) dengan catatan migrasi | Layak pakai dengan versi tersemat (`=1.17.0`), aktif diuji pada aplikasi nyata |
| **Experimental** | Dapat berubah tanpa pemberitahuan panjang | Opt-in via feature flag; tidak disarankan untuk data produksi kritis |

### Matriks Modul (`pakem v1.17.0`)

- **Stable**: `pakem::core::{router, request, response, http}`, `pakem::config`, `pakem-orm` core (SQLite, PostgreSQL, MySQL), `pakem-blade` & `pakem::assets`, `canting new` / `manifest` / `doctor`.
- **Beta**: `pakem-orm` dialek **MSSQL / Tiberius**, `pakem::storage` / `PakemMultipart`, `pakem::core::auth`, `pakem::testing` (khusus `[dev-dependencies]`), `pakem::core::monitor`.
- **Experimental**: `pakem::core::wasm`, `pakem::tinker`, `pakem-live`, `pakem::core::queue` & `scheduler`, `indonesian-script`, serta `any-fallback` (**terdeprekasi** — gunakan backend `DatabaseKind` native).

---

## 2. Keamanan, Audit & Pagar Anti-Vibe-Coding

- **Pelaporan Kerentanan**: Gunakan **GitHub Security Advisories** di `pakem-rs/framework` atau email pengelola — jangan membuka issue publik untuk kerentanan keamanan.
- **Gerbang CI & Cargo**: `cargo audit` dan `cargo deny` dijalankan pada workflow CI untuk memantau CVE dan kepatuhan lisensi (`MIT` / `Apache-2.0`).
- **Isolasi Fitur `testing`**: `testing` / `testing_client` hanya boleh berada di `[dev-dependencies]` dan dilarang masuk ke `default`, `api`, `fullstack`, atau `all`.
- **Penyimpanan & Upload (`pakem::storage`)**: Penolakan dini `413 Payload Too Large` berbasis batas ukuran streaming, validasi magic-bytes MIME, sanitasi nama file UUID/hash, serta pemisahan disk publik dan privat.
- **Audit Proyek Otomatis**: Jalankan `canting doctor --strict` sebelum rilis untuk memeriksa `.env`, template Blade, konsistensi `pakem-manifest.json`, i18n, dan potensi kebocoran fitur.

---

## 3. Matriks Versi Kompatibel (`compat.toml` Lini `1.17`)

| Crate | Rentang Versi Kompatibel |
| :--- | :--- |
| `pakem` | `>=1.17.0, <2.0.0` |
| `pakem-orm` | `>=0.9.0, <0.10.0` |
| `pakem-derive` | `>=1.7.0, <2.0.0` |
| `pakem-blade` | `>=1.6.0, <2.0.0` |
| `canting` | `>=1.11.1, <2.0.0` |
| `indonesian-script` | `>=0.1.2, <0.2.0` |

---

## 4. Metodologi Benchmark & Catatan Baseline Jujur

Angka throughput yang tercantum di halaman depan (**~61.390 RPS** mode minimal `/plaintext` dan **~7.365 RPS** mode full-stack + SQLite) adalah pengukuran **baseline awal `v1.0.5`** pada mesin Windows lokal (64 koneksi konkuren, `--release`) **sebelum beban ORM dan macro lanjutan ditambahkan**.

Untuk menguji ulang performa di mesin Anda sendiri menggunakan skrip resmi `benches/`:

```bash
cargo bench --manifest-path framework/Cargo.toml
```

Fokus arsitektur Pakem `v1.17.0` bukan sekadar skor sintetis, melainkan **efisiensi CPU/RAM native, single-binary deployment, dan keandalan transaksi database on-premise**.
