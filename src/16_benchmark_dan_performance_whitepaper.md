# 📊 Modul 16: Laporan Benchmark & Performa Reproducible

> **Prinsip Utama:** *"Productivity · Performance · Safety · Simplicity — Crafted with Canting Precision, Built Native in Rust."*
>
> **Catatan Keterbatasan (Baseline Historis):** Angka di bawah adalah baseline historis **Pakem `v1.2.1`** dan **`pakem-orm v0.1.2`** (1 kali jalan, `5 detik/endpoint`, `c=64`) **belum** menyertakan `env.json` maupun ulangan ≥ 10 pada versi `1.13.0` / `0.8.0`. Lihat `docs/claims.md` di repo `framework` dan bagian **Metodologi Benchmark v2** di bawah.

---

## 🌐 1. Benchmark Web Framework (Spec `the-benchmarker/web-frameworks`)

Pengujian mengikuti endpoint standar [`the-benchmarker/web-frameworks`](https://github.com/the-benchmarker/web-frameworks) (`GET /`, `GET /user/{id}`, `POST /user` pada port `3000`) menggunakan `examples/bench_web_frameworks.rs` & `examples/bench_web_frameworks_load.rs` (`--release`, `c=64`, `5 detik/endpoint`, `0` error):

| Framework / Mode | `GET /` (RPS) | `GET /user/42` (RPS) | `POST /user` (RPS) | p50 / p99 Latency |
| :--- | ---: | ---: | ---: | :---: |
| **Axum 0.8 (Raw)** | 122,484.1 | 116,699.7 | 122,391.7 | `0.50–0.53ms` / `0.94–1.02ms` |
| **Pakem 1.2.1 (`Router::serve_minimal()`)** | **124,648.8** | **118,617.5** | **124,441.6** | `0.49–0.52ms` / `0.94–1.03ms` |
| **Pakem 1.2.1 (Full-Stack Default)** | 10,358.9 | 12,326.8 | 12,131.3 | `5.08–5.48ms` / `10.14–17.05ms` |

### Kesimpulan Jujur
1. **`Router::serve_minimal()` = Setara Axum 0.8 dalam margin ukur**: Dengan menghindari cloning `AppState` per-request untuk rute stateless/API cepat, selisih dengan Axum 0.8 polos hanya sekitar **~1.7–1.8%** pada satu kali jalan (`5 detik`), sehingga dibaca sebagai *setara dalam margin ukur*.
2. **Full-Stack Default**: Dalam mode *batteries-included* (Session SQLite, CSRF protection, rate limiter, i18n, compression, security headers), seluruh lapisan keamanan aktif secara otomatis pada setiap request (baseline historis `v1.2.1`: `10.3k–12.3k RPS`).

### Hasil Pengukuran Ulang Terbaru (`Pakem v1.13.0` — Windows 11 Lokal)
- **Mesin:** Microsoft Windows 11 Pro · Intel Core i5-10400F @ 2.90GHz (12 logical) · 15.9 GB RAM · `rustc 1.99.1 (58cf8f9c3 2026-10-13)`
- **Beban:** `--release`, `c=64`, `5 detik/endpoint` (`bench_web_frameworks_load.exe 64 5`), server dan load generator di mesin yang sama.

| Endpoint (`serve_minimal`) | RPS | OK (`2xx`) | Error | p50 | p90 | p99 |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `GET /` | **`68,980.1`** | 345,064 | 0 | `0.90ms` | `1.24ms` | `1.64ms` |
| `GET /user/42` | **`66,605.9`** | 333,184 | 0 | `0.93ms` | `1.30ms` | `1.76ms` |
| `POST /user` | **`69,046.8`** | 345,389 | 0 | `0.90ms` | `1.24ms` | `1.69ms` |

#### Side-by-Side `Pakem v1.13.0` vs `Axum 0.8 Polos` (`bench_load.exe 64 5`, port `8080`)
| Endpoint | Axum 0.8 Polos (RPS) | Axum p50 / p99 | Pakem v1.13.0 (RPS) | Pakem p50 / p99 |
| :--- | ---: | :---: | ---: | :---: |
| `/plaintext` | **`65,494.9`** | `0.94ms` / `1.91ms` | **`63,681.1`** | `0.97ms` / `1.85ms` |
| `/json` | **`66,840.7`** | `0.92ms` / `1.82ms` | **`64,365.6`** | `0.96ms` / `1.83ms` |
| `/db-users` | **`38,183.9`** | `1.59ms` / `3.52ms` | **`44,001.3`** | `1.39ms` / `3.01ms` |

*(Sama-sama `err=0`; `bench_load` hanya mencetak `p50` dan `p99`, sedangkan `p90` tersedia pada tabel `bench_web_frameworks_load` di atas.)*

### Metodologi Benchmark v2 (Standar Baru)
- **Satu sumber angka:** `benches/results/latest.json` disertai spesifikasi mesin otomatis (`env.json`: OS, kernel, CPU, RAM, `rustc`, profil rilis, versi crate, commit, dan alat beban).
- **Ulangan & durasi:** pemanasan `10 detik`, ukur `30 detik`, minimal **10 ulangan** per skenario (bukan 1 kali jalan 5 detik).
- **Pemisahan skenario:** pisahkan router minimal, full-stack (sesi/CSRF/ORM), dan ORM murni (SQLite memori, PostgreSQL, MySQL).

---

## 🗄️ 2. Benchmark ORM (`pakem-orm` vs `sqlx` vs `sea-orm` vs `diesel-async`)

Pengujian Criterion (`0.5`) *apples-to-apples* pada SQLite in-memory (`1.000` baris data awal):

| Skenario | `sqlx_raw` | `pakem_orm_native` | `sea_orm` | `diesel_async` |
| :--- | ---: | ---: | ---: | ---: |
| **`SELECT` filter + order + `LIMIT 50`** | 211.74 µs | **154.71 µs** | 177.52 µs | **132.24 µs** |
| **`SELECT` semua `1.000` baris** | 2.37 ms | **1.37 ms** | 1.49 ms | **0.90 ms** |
| **`INSERT` 1 baris (`save` / `insert`)** | 41.31 µs | **46.49 µs** | 85.49 µs | **18.47 µs** |

- `pakem_orm_native` mengungguli `sea_orm` dan `sqlx_raw` pada query batch (`154.71 µs` & `1.37 ms`) berkat `fetch_all` + loop *positional decode* sinkron.
- Untuk batch write ACID berkecepatan tinggi, gunakan `tx.table("...").insert_batch(...)` di dalam `DB::transaction` (1 round-trip jaringan).

---

## 🧪 3. Cara Mereproduksi Pengujian

```bash
# 1. Benchmark Web Framework (the-benchmarker spec)
cargo run --release --example bench_web_frameworks
cargo run --release --example bench_web_frameworks_load -- 64 5

# 2. Benchmark ORM (pakem-orm)
cargo bench --bench orm_comparison
```
