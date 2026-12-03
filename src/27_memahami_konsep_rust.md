# 🦀 Modul 27: Memahami Konsep Rust di Balik Pakem

> **Prinsip Belajar Pakem:**  
> Setiap fitur ergonomis di Pakem dibangun di atas fondasi Rust yang kuat. Halaman ini memisahkan dua lapisan: **Use Pakem** (cara cepat memakai API) dan **Understand Rust** (mengapa kode tersebut aman dan cepat di tingkat bahasa Rust).

---

## 1. `struct`, `enum`, `impl`, dan `trait`

### Use Pakem
Saat membuat Model, DTO, atau Service di Pakem, Anda mendefinisikan data dengan `struct` dan perilakunya dengan `impl`:

```rust
#[derive(Debug, Serialize, Deserialize, FromRow, Clone, Default, PakemModel)]
#[table("products")]
pub struct Product {
    pub id: i64,
    pub name: String,
    pub price: i64,
}
```

### Understand Rust
- **`struct`**: Tipe data kustom yang mengelompokkan field terkait (misalnya Model database, DTO request, atau konfigurasi).
- **`enum`**: Himpunan varian terbatas (*finite states*). Di Pakem, `AppError` adalah `enum` yang membedakan `NotFound`, `ValidationFields`, `DatabaseError`, `Unauthorized`, dll.
- **`impl`**: Blok untuk menempelkan method pada `struct`/`enum` (inherent method seperti `OrderService::checkout`) atau mengimplementasikan kontrak `trait`.
- **`trait`**: Kontrak perilaku bersama (mirip *interface*). Contohnya `IntoResponse` (Axum), `Validate` (validator), dan `IntoStorage` (Pakem upload).

---

## 2. `#[derive(...)]`, `Serde`, dan `Validation`

### Use Pakem
Gunakan `ValidatedJson<T>` atau `ValidatedForm<T>` pada handler agar payload otomatis di-parse dan divalidasi:

```rust
#[derive(Debug, Deserialize, Validate)]
pub struct CreateProductDto {
    #[validate(length(min = 3, message = "Nama minimal 3 karakter."))]
    pub name: String,
    #[validate(range(min = 1, message = "Harga minimal 1."))]
    pub price: i64,
}

pub async fn store(
    req: ApiRequest,
    ValidatedJson(dto): ValidatedJson<CreateProductDto>,
) -> PakemResult {
    req.created(serde_json::json!({ "name": dto.name, "price": dto.price }))
}
```

### Understand Rust
- **`derive`**: Memerintahkan compiler Rust menghasilkan implementasi `trait` secara otomatis saat **compile-time** (misal `Debug`, `Clone`, `Serialize`, `Deserialize`, `Validate`, `PakemModel`).
- **Serde (`Serialize` & `Deserialize`)**:
  - `Serialize` mengubah struct Rust menjadi format seperti JSON.
  - `Deserialize` membaca JSON/Form menjadi struct Rust.
  - **Penting:** **Serde TIDAK melakukan validasi bisnis.** Serde hanya memeriksa struktur & tipe data (jika gagal, `ValidatedJson` mengembalikan HTTP `400`).
- **Validation (`validator::Validate`)**:
  - Berjalan *setelah* deserialisasi berhasil. Jika aturan (`length`, `range`, `email`, `custom`) gagal, `ValidatedJson` mengembalikan HTTP `422 Unprocessable Entity` beserta map `errors` per-field.
  - Validasi input juga terpisah dari **Autentikasi** (`401`) dan **Otorisasi** (`req.authorize(...)` -> `403`).

---

## 3. `Result<T, E>`, `Option<T>`, dan Operator `?`

### Use Pakem
Controller API mengembalikan `PakemResult` (`Result<Response, AppError>`) dan Service mengembalikan `ServiceResult<T>` (`Result<T, AppError>`):

```rust
pub async fn show(req: ApiRequest) -> PakemResult {
    let id = req.id_or_fail()?;
    let product = Product::find(req.db(), id)
        .await?
        .or_404("Produk tidak ditemukan")?;
    req.ok(product)
}
```

### Understand Rust
- **`Result<T, E>`**: Merepresentasikan keberhasilan (`Ok(T)`) atau kegagalan (`Err(E)`). Tidak ada *exception* tersembunyi di Rust.
- **`Option<T>`**: Merepresentasikan nilai yang ada (`Some(T)`) atau tidak ada (`None`) — menggantikan `null` yang rawan *NullPointerException*.
- **Operator `?`**: Jika ekspresi bernilai `Err(e)`, fungsi langsung berhenti dan mengembalikan error tersebut (mengonversinya otomatis jika `From<E>` tersedia, misalnya `sqlx::Error` atau `ValidationErrors` menjadi `AppError`).
- **Hindari `unwrap()` / `expect()` di jalur request**: Memanggil `unwrap()` pada `Err`/`None` akan memicu `panic!` dan membatalkan eksekusi handler. Gunakan `?` atau `.or_404(...)`.

---

## 4. Ownership, Borrowing (`&T`), dan Zero-Clone

### Use Pakem
Helper modern Pakem seperti `View::make(...).render(req).await`, `req.redirect(...).go(req).await`, dan `form.store_image(req.storage(), ...)` dirancang agar nyaman ditulis tanpa mengorbankan efisiensi:

```rust
let avatar = form.store_image(req.storage(), "avatar", "avatars", 2, None).await?;
req.redirect("/profile").with_success("Tersimpan!").go(req).await
```

### Understand Rust
- **Ownership**: Setiap nilai di Rust memiliki satu pemilik. Saat nilai dipindahkan (*move*), pemilik lama tidak bisa memakainya lagi.
- **Borrowing (`&T` dan `&mut T`)**: Meminjam nilai tanpa memindahkan kepemilikan dan tanpa menyalin data (*clone*).
- **Mengapa `&` tetap penting di Rust**: Tanda `&` bukan sekadar sintaks rumit — `&req` atau `req.storage()` (`&Storage`) mencegah `clone()` yang mahal. Trait seperti `Borrow<Request>` (di `render` dan `go`) serta `IntoStorage` memungkinkan API tetap ringkas sambil tetap menghormati aturan ownership Rust.

---

## 5. `async` / `.await` dan Compile-Time vs Runtime

### Use Pakem
Handler dan operasi I/O (database, storage, HTTP client) bersifat `async`:

```rust
pub async fn index(req: ApiRequest) -> PakemResult {
    let items = Product::query(req.db()).limit(20).get().await?;
    req.ok(items)
}
```

### Understand Rust
- **`async` / `.await`**: Fungsi `async` mengembalikan `Future` yang dapat ditangguhkan (*suspend*) saat menunggu I/O (seperti query database atau jaringan) sehingga thread Tokio dapat melayani request lain.
- **Catatan penting**: `async` mempercepat konkurensi I/O, **bukan** otomatis mempercepat komputasi CPU berat (*CPU-bound*).
- **Compile-Time vs Runtime**:
  - **Compile-time**: Pengecekan tipe, ownership/lifetime, dan ekspansi macro (`#[derive(PakemModel)]`, `has_many!`) terjadi sebelum program dijalankan.
  - **Runtime**: Deserialisasi JSON (`Serde`), validasi input (`Validate`), routing, dan query SQL berjalan saat request diterima.

---

## 6. Macro di Ekosistem Pakem

- **Declarative Macros (`macro_rules!`)**: `has_many!`, `belongs_to!`, `has_one!`, `belongs_to_many!` menghasilkan method relasi Eloquent pada model saat compile-time.
- **Derive Procedural Macros (`#[derive(PakemModel)]`)**: Dibekali oleh crate `pakem-derive`; membaca atribut `#[table("...")]` dan field struct untuk menghasilkan `query()`, `native()`, `find()`, `save()`, `delete()`, serta konstanta kolom.
- **Attribute Procedural Macros (`#[pakem_form]`)**: Menghasilkan struct/implementasi pendukung form dari definisi struct.
- **Batasan**: Macro hanya melihat struktur kode saat compile-time (tidak memeriksa skema database fisik secara langsung); ketidaksesuaian nama kolom antara struct dan database baru terdeteksi saat query dieksekusi atau diuji dengan test integrasi.
