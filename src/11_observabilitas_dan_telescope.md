# 📘 Modul 11: Observabilitas & Pakem Telescope

**Pakem Telescope** adalah dasbor debug dan observabilitas bawaan yang terinspirasi oleh Laravel Telescope. Dashboard ini memberikan visibilitas penuh terhadap semua request HTTP, query database, background job, event siaran, log error, dan konsumsi memori sandbox WebAssembly secara real-time.

---

## 1. Mengakses Dashboard Telescope

Dashboard Telescope dapat diakses langsung melalui browser Anda di rute:

👉 **`http://localhost:8000/pakem/telescope`**

Tampilan dasbor dibuat sangat modern dengan dark mode, indikator status berwarna, dan integrasi HTMX untuk pembaruan data instan tanpa me-refresh halaman.

---

## 2. Kategori Pemantauan

Telescope mengelompokkan data ke dalam beberapa tab inspeksi:

| Tab | Deskripsi |
| :--- | :--- |
| **Requests** | Melacak method HTTP, URL path, status code (200, 404, 500), durasi eksekusi dalam milidetik, dan IP pengunjung. |
| **Queries** | Menampilkan query SQL yang dieksekusi, parameter query, serta waktu eksekusi database. |
| **Jobs** | Memantau antrean background jobs (status: `pending`, `running`, `completed`, `failed`). |
| **Events** | Daftar event real-time yang disiarkan melalui Pakem Echo. |
| **Logs** | Log level info, warning, dan error yang dihasilkan oleh sistem. |
| **Sandbox** | Tab baru untuk memantau performa dan konsumsi memori plugin WebAssembly & Indonesian Script. |

---

## 3. Tab Sandbox & Metrics

Dengan kehadiran arsitektur WASM Native Hybrid di Pakem v0.2.0, Telescope menyertakan panel khusus **Sandbox Monitor**:

- **Loaded WASM Plugins**: Daftar biner `.wasm` aktif yang dimuat ke dalam memori.
- **Cached Indonesian Scripts**: Skrip `.is` yang terkompilasi dalam AST runner cache.
- **Memory Allocation**: Halaman memori virtual WebAssembly yang dialokasikan per fungsi guest.
- **Execution Latency**: Durasi eksekusi transformasi string dan evaluasi skrip dalam skala mikrodetik (`μs`).

---

## 4. Health Endpoints Produksi (`/health/live` & `/health/ready`)

Mulai `pakem v1.12.0`, tersedia modul `pakem::health` untuk pemeriksaan kesehatan aplikasi yang aman bagi load balancer dan orchestrator (Kubernetes, Docker, systemd):

- **`GET /health/live`**: Liveness tanpa query DB/disk/jaringan (`200 OK`, `Cache-Control: no-store`, body `{"status":"ok"}`).
- **`GET /health/ready`**: Menjalankan daftar implementasi trait `HealthCheck` dengan batas timeout per-check (`PAKEM_HEALTH_TIMEOUT_MS`, default `2000 ms`).

### Trait `HealthCheck` & Contoh Penggunaan

```rust
use pakem::health::{BoxHealthFuture, HealthCheck, default_health_timeout, health_router};
use std::sync::Arc;

struct DatabaseCheck;

impl HealthCheck for DatabaseCheck {
    fn name(&self) -> &'static str {
        "db"
    }

    fn required(&self) -> bool {
        true // false untuk layanan opsional (hasil gagal -> 200 "degraded")
    }

    fn check(&self) -> BoxHealthFuture {
        Box::pin(async move {
            // Lakukan ping SELECT 1 native di sini
            Ok(())
        })
    }
}

let health = health_router(vec![Arc::new(DatabaseCheck)], default_health_timeout());
```

Seluruh respons `/health/ready` bersifat *coarse-grained* (`"ok"`, `"degraded"`, atau `"fail"`). DSN, pesan error SQL, hostname, port, dan versi framework tidak pernah dikirim ke klien publik — detail error hanya dicatat ke log server via `tracing::error!`.

---

## 5. Propagasi `x-request-id` & Slow-Query Redaction

- **Middleware `request_id_middleware` (`pakem::request_id`)**:
  - Memvalidasi header `x-request-id` masuk (`1..=64` byte `[A-Za-z0-9._-]`) atau membangkitkan UUID v7 baru bila tidak valid/kosong.
  - Menyisipkan `RequestId(Arc<str>)` ke `Request::extensions`, mempropagasi ke `pakem_orm::ambient::scope_request_id(...)` (`current_request_id()`), span `tracing`, dan mengembalikan header `x-request-id` pada setiap respons.
- **Slow-Query Log Produksi (`pakem_orm::ambient`)**:
  - Gunakan `QueryObsConfig::from_env()` (`PAKEM_SLOW_QUERY_MS` default `200`, `PAKEM_SLOW_QUERY_ERROR_MS` default `2000`, `PAKEM_QUERY_FINGERPRINT_MAX_LEN` default `240`).
  - `fingerprint_sql(sql, max_len)` secara otomatis meredaksi literal `'...'` dan angka berdiri sendiri menjadi `?` agar tidak ada data sensitif yang bocor ke log produksi.

---

## 6. Aset Hash-Busted & `compat.toml`

- **Pure-Rust Asset Pipeline (`canting v1.8.0`)**:
  ```powershell
  canting assets build --in resources/assets --out public/build --clean
  ```
  Menghasilkan `public/build/pakem-assets.json` (`kind: "pakem-asset-manifest"`) lengkap dengan hash SHA-256 12-hex dan SRI `sha384-`. Di runtime, muat dengan `pakem::assets::load_asset_manifest(...)`, lalu gunakan `url_for("css/app.css")`, `tag_for("css/app.css", nonce)`, dan `asset_cache_control(true)`.
- **Matriks Kompatibilitas (`compat.toml`)**:
  File `compat.toml` (`kind = "pakem-compat-matrix"`) menyimpan rentang versi resmi ekosistem (`pakem`, `pakem-orm`, `pakem-derive`, `pakem-blade`, `canting`, `pakem-live`, `indonesian-script`) untuk lini rilis `1.12`.

Data ini otomatis disuntikkan oleh `PakemPluginManager::get_metrics()` dan dapat diinspeksi secara detail per request.

---

## 4. Health Checks Endpoint

Pakem juga menyediakan endpoint pemeriksaan kesehatan (*health check*) standar untuk Kubernetes, Docker, dan load balancer:

- **`GET /up`**: Mengembalikan status HTTP 200 jika server aktif dan siap menerima lalu lintas.
- **`GET /health`**: Mengembalikan payload JSON diagnostik (status database pool, penggunaan memori, dan uptime server).

---

### Navigasi Modul:
- **Sebelumnya**: [Modul 10: Queue, Jobs & Scheduler](./10_queue_jobs_dan_scheduler.md) 
- **Berikutnya**: [Modul 12: Deployment & DevOps](./12_deployment_dan_devops.md) ➔
- **Kembali ke**: [Daftar Isi Dokumentasi](./README.md)
