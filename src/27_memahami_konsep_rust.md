# 🦀 Modul 27: Memahami Konsep Rust & Arsitektur Lengkap di Balik Pakem

> **Prinsip Belajar Pakem:**  
> Setiap fitur ergonomis di Pakem dibangun di atas fondasi Rust yang aman dan cepat. Halaman ini memisahkan dua lapisan: **Use Pakem** (cara cepat menulis aplikasi) dan **Understand Rust** (mengapa kode tersebut aman, bebas *race condition*, dan berkecepatan native di tingkat bahasa Rust), serta memetakan seluruh komponen inti ekosistem Pakem.

---

## 1. `struct`, `enum`, `impl`, dan `trait`

### Use Pakem
Saat membuat Model, Request DTO, Service, atau Controller di Pakem, Anda mendefinisikan data dengan `struct` dan perilakunya dengan `impl`:

```rust
use pakem::prelude::*;
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone, Default, PakemModel)]
#[table("products")]
pub struct Product {
    pub id: i64,
    pub name: String,
    pub price: i64,
}
```

### Understand Rust
- **`struct`**: Tipe data kustom yang mengelompokkan field terkait (Model database, Request DTO, Service, maupun `Request` bundle).
- **`enum`**: Himpunan varian terbatas (*finite states*). Di Pakem, `AppError` adalah `enum` yang membedakan `NotFound`, `Unauthorized`, `Forbidden`, `BadRequest`, `ValidationFields`, `DatabaseError`, dan `InternalError` — masing-masing otomatis dipetakan ke status HTTP dan JSON envelope yang sesuai.
- **`impl`**: Blok untuk menempelkan method pada `struct`/`enum` (seperti `ProductService::terbitkan`) atau mengimplementasikan kontrak `trait`.
- **`trait`**: Kontrak perilaku bersama (mirip *interface*). Contohnya:
  - `IntoResponse` (Axum): mengubah tipe apa pun (termasuk `PakemResult`) menjadi respons HTTP.
  - `OptionExt` (`pakem::prelude::*`): menambahkan `.or_404("Produk")` ke semua `Option<T>`.
  - `Model` (`pakem-orm`): kontrak CRUD standar yang otomatis diimplementasikan oleh `#[derive(PakemModel)]`.
  - `Validate` (`validator`): memeriksa aturan validasi input pada DTO.
  - `IntoStorage`: memungkinkan `store_image(req.storage(), ...)` menerima `&Storage`, `Arc<Storage>`, maupun `&Request`.

---

## 2. `#[derive(...)]`, `Serde`, dan Validasi (`ValidatedForm` vs `ValidatedJson`)

### Use Pakem
Gunakan `ValidatedForm<T>` untuk form HTML web atau `ValidatedJson<T>` untuk endpoint REST API agar payload otomatis di-parse dan divalidasi:

```rust
use serde::{Deserialize, Serialize};
use validator::Validate;

#[derive(Debug, Deserialize, Serialize, Validate, Clone)]
pub struct CreateProductRequest {
    #[validate(length(min = 3, message = "Nama minimal 3 karakter."))]
    pub name: String,

    #[validate(range(min = 1, message = "Harga minimal 1."))]
    pub price: i64,
}

pub async fn store(
    req: Request,
    ValidatedJson(dto): ValidatedJson<CreateProductRequest>,
) -> PakemResult {
    let product = Product::create(req.db(), Product {
        name: dto.name,
        price: dto.price,
        ..Default::default()
    }).await?;

    req.created_with(product, "Produk berhasil dibuat")
}
```

### Understand Rust
- **`#[derive(...)]`**: Memerintahkan compiler Rust menghasilkan implementasi `trait` secara otomatis saat **compile-time** (`Debug`, `Clone`, `Serialize`, `Deserialize`, `Validate`, `PakemModel`).
- **Serde (`Serialize` & `Deserialize`)**:
  - `Serialize` mengubah struct Rust menjadi JSON atau data context Blade.
  - `Deserialize` membaca JSON/Form menjadi struct Rust.
  - **Penting:** Serde hanya memeriksa struktur & tipe data (bila JSON rusak/salah tipe, `ValidatedJson` mengembalikan HTTP `400`).
- **Validation (`validator::Validate`)**:
  - Berjalan *setelah* deserialisasi berhasil:
    - **`ValidatedJson<T>`** (API): mengembalikan HTTP `422 Unprocessable Entity` berisi JSON map `errors` per-field.
    - **`ValidatedForm<T>`** (Web HTML): otomatis redirect balik ke `Referer` sambil menyimpan `_errors` dan `_old` input ke session flash agar form terisi kembali.
  - Alternatif ringkas: macro `#[pakem_form]` dengan `#[rule("required|min:3")]` untuk validasi form berbahasa Indonesia instan.
  - Untuk multipart/upload file (gambar, dokumen), gunakan `PakemMultipart` bersama `form.store_image(req.storage(), ...)`.

---

## 3. `Result<T, E>`, `Option<T>`, `PakemResult`, dan Operator `?`

### Use Pakem
Seluruh Controller Web maupun API di Pakem mengembalikan **`PakemResult`** (alias untuk `Result<Response, AppError>`), sedangkan Service mengembalikan **`PakemResult<T>`** (`Result<T, AppError>`):

```rust
pub async fn show(req: Request) -> PakemResult {
    let _user = req.user_or_fail()?; // 401 otomatis bila belum login
    let id = req.id_or_fail()?;      // 400 otomatis bila :id bukan angka

    let product = Product::find(req.db(), id)
        .await?
        .or_404("Produk")?;          // 404 {"success":false,"error":"Produk tidak ditemukan"}

    req.ok(product)
}
```

### Understand Rust
- **`Result<T, E>`**: Merepresentasikan keberhasilan (`Ok(T)`) atau kegagalan (`Err(E)`). Tidak ada *exception* tersembunyi di Rust.
- **`Option<T>`**: Merepresentasikan nilai yang ada (`Some(T)`) atau tidak ada (`None`) — menggantikan `null` yang rawan *NullPointerException*.
- **Operator `?`**: Jika ekspresi bernilai `Err(e)`, fungsi langsung berhenti dan mengembalikan error tersebut sambil mengonversinya otomatis via trait `From<E>` (misalnya `sqlx::Error`, `ValidationErrors`, atau `std::io::Error` otomatis berubah menjadi `AppError`).
- **Hindari `unwrap()` / `expect()` di handler**: Memanggil `unwrap()` pada `Err`/`None` memicu `panic!`. Selalu gunakan `?` atau `.or_404("NamaEntitas")?`.

---

## 4. Ownership, Borrowing (`&T`), `Arc`, dan Ergonomi Tanpa `&req`

### Use Pakem
Di Pakem, `req.view(...)` dan `req.redirect(...)` menyimpan konteks yang dibutuhkan (`Session`, `AppState`, `CsrfToken`, `Locale`) di dalam builder (`BoundViewBuilder` & `BoundRedirect`), sehingga Anda cukup menulis:

```rust
pub async fn store(
    req: Request,
    ValidatedForm(form): ValidatedForm<CreatePostRequest>,
) -> PakemResult {
    let user = req.user_or_fail()?;
    PostService::new(req.db_arc()).terbitkan(form, user.id()).await?;

    req.redirect("/posts")
        .with_success("Postingan berhasil diterbitkan!")
        .go()
        .await
}
```

Dan untuk halaman web:

```rust
req.view("posts.index")
    .with("posts", posts)
    .render()
    .await
```

### Understand Rust
- **Ownership & Borrowing (`&T`)**: Setiap nilai di Rust memiliki satu pemilik. `req.db()` mengembalikan `&DatabasePool` dan `req.storage()` mengembalikan `&Storage` — meminjam tanpa menyalin data.
- **Mengapa `Arc<T>` (`Atomic Reference Counting`) murah di-clone**:
  - `AppState` (yang menyimpan `Storage`, `CacheManager`, `QueueManager`, `Mail`, `EventDispatcher`, `LangManager`, dll.) serta `DatabasePool` di dalamnya dibungkus `Arc`.
  - Memanggil `req.db_arc()` atau `req.view(...)` hanya menaikkan counter referensi memori (*atomic increment*), **bukan** menyalin koneksi database atau konfigurasi aplikasi.
- **Kapan `&` masih dipakai**: Pada pemanggilan model di dalam Service (`Post::find(&self.db, id)`), `&self.db` meminjam `Arc<DatabasePool>` milik struct Service agar Service bisa dipanggil berkali-kali tanpa kehilangan kepemilikan `self.db`.

---

## 5. `async` / `.await` dan Compile-Time vs Runtime

### Use Pakem
Handler, Service, dan operasi I/O (database, storage S3/lokal, queue, cache, HTTP client) bersifat `async`:

```rust
pub async fn index(req: Request) -> PakemResult {
    let items = Product::query(req.db()).limit(20).get().await?;
    req.ok(items)
}
```

### Understand Rust
- **`async` / `.await`**: Fungsi `async` mengembalikan `Future` yang dapat ditangguhkan (*suspend*) saat menunggu I/O sehingga worker thread Tokio bebas melayani ribuan request lain secara bersamaan.
- **Catatan penting**: `async` mempercepat konkurensi I/O, **bukan** otomatis mempercepat komputasi CPU berat (*CPU-bound*).
- **Compile-Time vs Runtime**:
  - **Compile-time**: Pengecekan tipe, ownership/lifetime, dan ekspansi macro (`#[derive(PakemModel)]`, `has_many!`) terjadi sebelum biner dijalankan.
  - **Runtime**: Deserialisasi JSON/Form (`Serde`), validasi (`Validate`), routing, middleware, render Blade, dan eksekusi query SQL berjalan saat request diterima.

---

## 6. Macro di Ekosistem Pakem (`pakem-derive` & `pakem-orm`)

- **Derive Procedural Macro (`#[derive(PakemModel)]`)**:
  - Disediakan oleh crate `pakem-derive`. Membaca atribut `#[table("...")]` (atau `#[pakem(table = "...")]`) dan field struct untuk menghasilkan:
    - Metode `PakemModel`: `all()`, `find()`, `find_or_fail()`, `create()`, `save()`, `delete()`, `destroy()`, `paginate()`, `count()`, `query()`, `native()`.
    - Konstanta kolom bertipe aman untuk `NativeQueryBuilder`: `User::EMAIL.eq("...")`, `User::ID.desc()`.
    - Implementasi `sqlx::FromRow<'r, AnyRow>` otomatis — jadi **jangan** menulis `#[derive(FromRow)]` bersama `PakemModel` (akan konflik `E0119`).
- **Declarative Macros (`macro_rules!`)**:
  - `has_many!`, `belongs_to!`, `has_one!`, `belongs_to_many!` menghasilkan method relasi pada model saat compile-time (gunakan `.with("relasi")` untuk eager loading anti-N+1).
- **Attribute Procedural Macro (`#[pakem_form]`)**:
  - Mengubah `#[rule("required|min:3|email")]` menjadi atribut validasi `validator::Validate` beserta pesan bahasa Indonesia.

---

## 7. Peta Lengkap Komponen Pakem Framework

Agar Anda melihat bagaimana seluruh bagian Pakem saling terhubung dalam satu aplikasi produksi:

| Lapisan / Fitur | Komponen Utama | Peran di Aplikasi |
| :--- | :--- | :--- |
| **HTTP & Routing** | `Application`, `Router`, `HttpKernel` | Menyusun route Web & API, route group, `.auth()`, rate limiter, WAF, CORS, & Swagger/OpenAPI |
| **Request & Response** | `Request`, `ApiRequest`, `PakemResult`, `AppError` | Menyatukan DB, Session, CSRF, AuthUser, Storage, Mail, Queue, & helper JSON/View/Redirect |
| **Validasi & Upload** | `ValidatedForm<T>`, `ValidatedJson<T>`, `PakemMultipart` | Parsing & validasi DTO otomatis (HTTP 422 / flash `_errors` + `_old`) serta upload & resize gambar |
| **Service Layer** | `src/app/services/*` (`Arc<DatabasePool>`) | Memisahkan logika bisnis, transaksi (`req.begin_transaction()`), & orkestrasi multi-model dari controller |
| **ORM & Database** | `PakemModel`, `QueryBuilder`, `NativeQueryBuilder`, `DB` | `PakemModel`-first untuk produktivitas + `NativeQueryBuilder` untuk kecepatan maksimal (SQLite, Postgres, MySQL, MSSQL) |
| **Template & UI** | `pakem-blade` (`.blade.rs`), `pakem-live` | Blade engine native Rust tanpa `$` (`$` opsional), `@csrf`, filter pipe (`\| rupiah`), & reactive UI via WebSocket |
| **Auth & Security** | `Auth`, `AuthUser`, `BruteForceGuard`, RBAC, `SandiAN` | Session & JWT auth, `req.user_or_fail()?`, `req.authorize("izin")?`, bcrypt/argon2, & proteksi CSRF/WAF |
| **Infra Batteries-Included** | `Storage` (Local/S3), `Cache` (Moka/Redis), `Queue`, `Scheduler`, `Mail`, `Events` | Fasilitas produksi siap pakai langsung dari `req.storage()`, `req.cache()`, `req.dispatch()`, & `req.mail()` |
| **Ekstensibilitas** | `wasmi` (`@wasm`), `indonesian-script` (`@eval_is`) | Menjalankan plugin WASM terisolasi & skrip bisnis berbahasa Indonesia dengan hot-reload |
| **Tooling CLI** | `canting` (`new`, `make:crud`, `make:service`, `migrate`, `tinker`, `manifest`, `serve`) | Mempercepat scaffolding kode standar MVC, migrasi DB, seeding (`Faker`), ekspor manifest AI, & pengembangan lokal |
