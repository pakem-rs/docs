# 🦀 Modul 29: Memahami Trait, Helper & Macro di Pakem Framework

Di Rust, **tidak ada pewarisan class (`extends`)** seperti di PHP/Java. Sebagai gantinya, Pakem memanfaatkan tiga kekuatan utama Rust — **Trait**, **Helper Ergonomis**, dan **Macro** — agar kode tetap singkat, ekspresif, dan aman pada waktu kompilasi.

---

## 1. Trait Penting di Ekosistem Pakem

**Trait** adalah kontrak perilaku (mirip `interface` di PHP/TypeScript). Ketika sebuah struct mengimplementasikan trait, struct tersebut otomatis bisa dipakai oleh engine Pakem.

### A. Trait `HealthCheck` (`pakem::health`)
Dipakai oleh `GET /health/ready` untuk memeriksa kesiapan layanan secara paralel dengan batas timeout:

```rust
use pakem::health::{BoxHealthFuture, HealthCheck};

struct RedisCheck;

impl HealthCheck for RedisCheck {
    fn name(&self) -> &'static str { "redis" }
    fn required(&self) -> bool { false } // gagal -> 200 "degraded", bukan 503
    fn check(&self) -> BoxHealthFuture {
        Box::pin(async move { Ok(()) })
    }
}
```

### B. Trait `IntoResponse` (`axum::response`)
Mengubah nilai kembalian handler (`PakemResult` / `Result<Response, AppError>`) menjadi respons HTTP. Karena `AppError` sudah mengimplementasikan `IntoResponse`, Anda cukup menulis `?` di dalam controller:

```rust
pub async fn show(req: Request) -> PakemResult {
    let id = req.id_or_fail()?;
    let user = User::find(req.db(), id).await?.or_404("User")?;
    req.ok(user)
}
```

### C. Trait `Serialize`, `Deserialize` (`serde`) & `JsonContract` (`pakem::fluent`)
Mengonversi struct Rust ke/dari JSON secara otomatis (untuk API response, session, manifest, dan form). Mulai `pakem v1.13.0`, tersedia supertrait `JsonContract: Serialize + DeserializeOwned` serta alias `JsonValue`, `JsonMap`, dan `JsonArray` di `pakem::prelude::*`:

```rust
use pakem::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreatePostPayload {
    pub title: String,
    pub body: String,
    #[serde(flatten)]
    pub extra: JsonMap,
}
```

---

## 2. Helper Bawaan yang Sering Dipakai

Helper di Pakem dirancang untuk memangkas *boilerplate* berulang sambil menjaga keamanan tipe dan memori:

| Helper / Modul | Fungsi Utama | Contoh Singkat |
| :--- | :--- | :--- |
| **`req: Request`** | Bundle tunggal untuk DB, user, path ID, query, pagination, view, dan JSON response. | `req.db()`, `req.id_or_fail()?`, `req.ok(data)`, `req.view("home").render().await` |
| **`Row` Getter** | Mengambil kolom dinamis secara aman lintas DB (SQLite/Postgres/MySQL/MSSQL). | `row.string("name")?`, `row.int("id")?`, `row.text("kode")?` |
| **`pakem::fluent`** | Alias JSON (`JsonValue`, `JsonMap`, `JsonArray`, `JsonContract`, `json_merge`) dan `PakemData` zero-copy. | `data.str_or("a.b", "-")`, `data.raw_array("items")`, `data.raw_chunks("items", 50)` |
| **`pakem::assets`** | URL & tag HTML hash-busted aman XSS dengan SRI `sha384-`. | `manifest.url_for("css/app.css")?`, `manifest.tag_for("js/app.js", nonce)?` |
| **`pakem::request_id`** | Validasi/generasi UUID v7 dan propagasi `x-request-id`. | `pakem_orm::ambient::current_request_id()` |
| **`pakem::testing`** | Kit pengujian opt-in (khusus `[dev-dependencies]`). | `TestTxGuard::begin(&pool)`, `TestClient::new(router)` |
| **`pakem_orm::ambient`** | Transaksi ambient, hook `tx_on_commit_named`, dan redaksi SQL. | `fingerprint_sql(sql, 240)`, `QueryObsConfig::from_env()` |

---

## 3. Macro & "Magic" di Balik Layar

Macro di Rust berjalan **saat kompilasi** (bukan refleksi lambat saat runtime). Inilah sumber "magic" Pakem yang tetap berkecepatan native:

### A. `#[derive(PakemModel)]` + `#[table("...")]`
Satu baris derive ini otomatis membangkitkan:
- Implementasi **`FromRow`** dengan *lenient decoder* lintas dialek (SQLite, PostgreSQL, MySQL, MSSQL).
- Method query builder fluen (`User::query(db)`, `User::find(db, id)`, `User::create(db, data)`, `save`, `delete`).
- Dukungan kolom BLOB besar dengan atribut **`#[pakem(lazy)]`** agar tidak ikut dimuat di `SELECT *`.

```rust
#[derive(Debug, Serialize, Deserialize, Clone, Default, PakemModel)]
#[table("users")]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    #[pakem(lazy)]
    pub avatar: Option<Vec<u8>>,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
    pub deleted_at: Option<String>,
}
```

### B. Macro Relasi Satu Baris
Mendefinisikan relasi antar model secara deklaratif:
```rust
has_many!(Post, "user_id");
has_one!(Profile, "user_id");
belongs_to!(User, "user_id");
belongs_to_many!(Role, "user_roles", "user_id", "role_id");
```

### C. Attribute Macro Kompilasi Kondisional (`#[cfg(...)]`)
Pakem memakai `#[cfg(feature = "...")]` agar fitur berat atau khusus pengujian **tidak pernah masuk ke binary produksi** bila tidak diminta:
- `#[cfg(feature = "manifest")]` — mengaktifkan ekspor `pakem-manifest.json`.
- `#[cfg(feature = "testing")]` — mengaktifkan `TestTxGuard`, `run_tx_test`, dan `TestClient` (khusus `[dev-dependencies]`).
- `#[cfg(debug_assertions)]` — header telemetri `X-Pakem-Queries` hanya dikompilasi pada mode debug/dev.
