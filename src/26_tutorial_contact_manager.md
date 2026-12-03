# 26. Tutorial Full CLI: KontakManajer (`canting new` hingga `canting serve`)

Tutorial ini menunjukkan filosofi **Fast Development** di **Pakem Framework** menggunakan CLI **`canting`** — mulai dari membuat proyek, scaffolding **Auth**, **Model**, **Migration**, **Controller**, **Blade View**, hingga menjalankan server dengan satu perintah.

Hasil akhir proyek dari tutorial ini tersedia di GitHub:
**[pakem-rs/examples-contact-manager](https://github.com/pakem-rs/examples-contact-manager)**

> [!TIP]
> **Ingin Langsung Mencoba Hasil Jadinya?**
> ```bash
> git clone https://github.com/pakem-rs/examples-contact-manager.git
> cd examples-contact-manager
> canting serve
> ```
> Buka **http://127.0.0.1:8080** dan login dengan akun demo: `demo@pakem.my.id` / `password123`.

---

## Ringkasan Perintah CLI `canting` yang Dipakai

| Tahap | Perintah CLI `canting` | Output yang Dihasilkan |
| :--- | :--- | :--- |
| **1. Buat Proyek** | `canting new examples-contact-manager --db sqlite` | Struktur proyek Pakem lengkap + `.env` |
| **2. Scaffolding Auth** | `canting make:auth` | `AuthController`, view login/register, & route auth |
| **3. Model + Migration** | `canting make:model Contact` | `src/app/models/contact.rs` + file migrasi SQL |
| **4. Migration Tambahan** | `canting make:migration create_contacts_table` | File migrasi di `migrations/` |
| **5. Jalankan Migrasi** | `canting migrate` | Membuat tabel di database (`canting migrate:status` untuk cek) |
| **6. Buat Controller** | `canting make:controller ContactController` | `src/app/controllers/contact_controller.rs` |
| **7. Buat Blade Views** | `canting make:view contacts.index` / `contacts.form` | Template `.blade.rs` di `resources/views/` |
| **8. Shortcut 1 Perintah** | `canting make:crud Contact name:string email:string ...` | Generate Model + Controller + Migration + Views sekaligus |
| **9. Jalankan Server** | `canting serve` (atau `canting watch`) | Menjalankan aplikasi di `http://127.0.0.1:8080` |

---

## Langkah 1: Buat Proyek Baru dengan `canting new`

Buat proyek baru dan langsung arahkan ke database SQLite:

```bash
canting new examples-contact-manager --db sqlite
cd examples-contact-manager
```

CLI `canting` otomatis menyiapkan folder standar Pakem:
- `src/app/models/` — entitas ORM (`PakemModel`)
- `src/app/controllers/` — handler request (`req: Request`)
- `src/routes/` — definisi routing (`web.rs`, `api.rs`)
- `resources/views/` — template Native Blade (`.blade.rs`)
- `migrations/` — skrip migrasi database
- `.env` — konfigurasi aplikasi & koneksi database

---

## Langkah 2: Aktifkan Basic Auth Sekejap (`canting make:auth`)

Untuk membuat fitur Login & Register tanpa menulis boilerplate dari nol, jalankan:

```bash
canting make:auth
```

Perintah ini otomatis menyiapkan controller autentikasi, form login/register dengan `@csrf`, hashing password (`Auth::make_hash` & `Auth::verify`), serta session login (`Auth::login(&req.session, auth_user)`).

> [!TIP]
> Ingin tampilan dashboard starter kit yang sudah jadi dengan Tailwind? Anda juga bisa memakai `canting aurora:install`.

---

## Langkah 3: Buat Model & Migration via CLI

### Opsi A — Langkah per Langkah (`make:model` & `make:migration`)

```bash
# Membuat model Contact sekaligus file migrasinya
canting make:model Contact

# Atau membuat file migrasi baru secara terpisah
canting make:migration create_contacts_table
```

### Opsi B — Mode Turbo 1 Perintah (`make:crud`)

Jika ingin menghemat waktu lebih jauh, `canting` menyediakan generator CRUD penuh dalam satu perintah:

```bash
canting make:crud Contact name:string email:string phone:string company:string category:string gender:string birthday:string is_favorite:integer priority:integer badge_color:string tags:string notes:text avatar:string
```

Lengkapi file migrasi tabel `contacts` Anda di `migrations/`:

```sql
CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '-',
    company TEXT NOT NULL DEFAULT '-',
    category TEXT NOT NULL DEFAULT 'Kerja',
    gender TEXT NOT NULL DEFAULT 'Lainnya',
    birthday TEXT NOT NULL DEFAULT '',
    is_favorite INTEGER NOT NULL DEFAULT 0,
    priority INTEGER NOT NULL DEFAULT 3,
    badge_color TEXT NOT NULL DEFAULT '#4f46e5',
    tags TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

Lalu jalankan migrasi ke database:

```bash
canting migrate
canting migrate:status
```

> [!NOTE]
> Di `src/app/models/contact.rs`, pastikan struct `Contact` memakai `#[derive(Debug, Serialize, Deserialize, FromRow, Clone, Default, PakemModel)]` agar langsung memiliki Query Builder `Contact::native(req.db())` dan `.save(req.db())`.

---

## Langkah 4: Generate & Kustomisasi Controller (`canting make:controller`)

Jika belum menggunakan `make:crud`, buat controller baru dengan:

```bash
canting make:controller ContactController
```

Buka `src/app/controllers/contact_controller.rs`. Di sini kita memakai **`req: Request`** dan **`PakemMultipart`** untuk menangani seluruh tipe input form (teks, select, radio, date, checkbox, range, color, textarea) sekaligus **upload gambar/avatar**:

```rust
use crate::app::models::Contact;
use axum::response::{IntoResponse, Response};
use pakem::core::upload::PakemMultipart;
use pakem::prelude::*;

pub struct ContactController;

impl ContactController {
    pub async fn create(req: Request) -> impl IntoResponse {
        let mut contact = Contact::default();
        contact.category = "Kerja".to_string();
        contact.gender = "Laki-laki".to_string();
        contact.priority = 3;
        contact.badge_color = "#4f46e5".to_string();

        View::make("contacts.form")
            .with("title", "Tambah Kontak Baru — KontakManajer")
            .with("is_edit", false)
            .with("form_action", "/contacts")
            .with("avatar_preview", "https://ui-avatars.com/api/?name=Kontak&background=4f46e5&color=fff")
            .with("contact", contact)
            .render(req)
            .await
    }

    pub async fn store(req: Request, form: PakemMultipart) -> Response {
        let Some(uid) = req.user_id() else {
            return req.redirect("/login").go(&req).await;
        };

        let name = form.str("name");
        let email = form.str("email");
        if name.is_empty() || email.is_empty() {
            return req
                .redirect("/contacts/create")
                .with_error("Nama dan Email wajib diisi.")
                .go(&req)
                .await;
        }

        // Validasi gambar, auto-thumbnail 300x300, & simpan ke /storage/avatars/ dalam 1 baris
        let avatar = match form.store_image(&req, "avatar", "avatars", 2, Some((300, 300))).await {
            Ok(url) => url.unwrap_or_default(),
            Err(msg) => return req.redirect("/contacts/create").with_error(&msg).go(&req).await,
        };

        let contact = Contact {
            user_id: uid,
            name,
            email,
            phone: form.str_or("phone", "-"),
            company: form.str_or("company", "-"),
            category: form.str_or("category", "Lainnya"),
            gender: form.str_or("gender", "Lainnya"),
            birthday: form.str("birthday"),
            is_favorite: form.flag("is_favorite"),
            priority: form.i64_or("priority", 3).clamp(1, 5),
            badge_color: form.str_or("badge_color", "#4f46e5"),
            tags: form.str("tags"),
            notes: form.str("notes"),
            avatar,
            ..Default::default()
        };

        if contact.save(req.db()).await.is_ok() {
            return req
                .redirect("/contacts")
                .with_success("Kontak baru berhasil disimpan!")
                .go(&req)
                .await;
        }

        req.redirect("/contacts/create")
            .with_error("Gagal menyimpan kontak.")
            .go(&req)
            .await
    }
}
```

---

## Langkah 5: Generate Blade Views (`canting make:view`)

Buat file template Blade langsung lewat CLI `canting`:

```bash
canting make:view layouts.app
canting make:view contacts.index
canting make:view contacts.form
```

Perintah tersebut otomatis membuat `resources/views/layouts/app.blade.rs`, `resources/views/contacts/index.blade.rs`, dan `resources/views/contacts/form.blade.rs`.

Di `resources/views/contacts/form.blade.rs`, seluruh tipe input HTML terintegrasi dengan `@csrf` dan `enctype="multipart/form-data"`:

```html
@extends('layouts.app')

@section('content')
<form method="POST"
      action="{{ $form_action }}"
      enctype="multipart/form-data">
    @csrf

    <!-- 1. File / Image Upload + Instant Preview -->
    <img id="avatarPreview" src="{{ $avatar_preview }}" alt="Preview">
    <input type="file" name="avatar" accept="image/*" onchange="previewAvatar(event)">

    <!-- 2. Text, Email, Tel -->
    <input type="text" name="name" value="{{ $contact.name }}" required>
    <input type="email" name="email" value="{{ $contact.email }}" required>
    <input type="tel" name="phone" value="{{ $contact.phone }}">
    <input type="text" name="company" value="{{ $contact.company }}">

    <!-- 3. Select & Date -->
    <select name="category">
        <option value="Kerja" @if($contact.category == 'Kerja') selected @endif>Kerja</option>
        <option value="Klien" @if($contact.category == 'Klien') selected @endif>Klien</option>
        <option value="Keluarga" @if($contact.category == 'Keluarga') selected @endif>Keluarga</option>
        <option value="Teman" @if($contact.category == 'Teman') selected @endif>Teman</option>
        <option value="Lainnya" @if($contact.category == 'Lainnya') selected @endif>Lainnya</option>
    </select>
    <input type="date" name="birthday" value="{{ $contact.birthday }}">

    <!-- 4. Radio, Range & Color -->
    <input type="radio" name="gender" value="Laki-laki" @if($contact.gender == 'Laki-laki') checked @endif>
    <input type="radio" name="gender" value="Perempuan" @if($contact.gender == 'Perempuan') checked @endif>
    <input type="range" name="priority" min="1" max="5" value="{{ $contact.priority }}">
    <input type="color" name="badge_color" value="{{ $contact.badge_color }}">

    <!-- 5. Tags, Checkbox & Textarea -->
    <input type="text" name="tags" value="{{ $contact.tags }}">
    <input type="checkbox" name="is_favorite" value="1" @if($contact.is_favorite == 1) checked @endif>
    <textarea name="notes" rows="3">{{ $contact.notes }}</textarea>

    <button type="submit">Simpan Kontak</button>
</form>
@endsection
```

---

## Langkah 6: Daftarkan Route Terproteksi (`src/routes/web.rs`)

Lindungi seluruh halaman kontak dengan `.auth()` agar hanya pengguna yang sudah login yang dapat mengaksesnya:

```rust
use crate::app::controllers::{AuthController, ContactController};
use pakem::core::application::AppState;
use pakem::core::router::Router;
use pakem::prelude::*;

pub fn register() -> Router<AppState> {
    let public_routes = Router::new()
        .get("/", |req: Request| async move {
            if req.is_authenticated() {
                req.redirect("/contacts").go(&req).await
            } else {
                req.redirect("/login").go(&req).await
            }
        })
        .get("/login", AuthController::show_login)
        .post("/login", AuthController::login)
        .get("/register", AuthController::show_register)
        .post("/register", AuthController::register);

    let protected_routes = Router::new()
        .post("/logout", AuthController::logout)
        .get("/contacts", ContactController::index)
        .get("/contacts/create", ContactController::create)
        .post("/contacts", ContactController::store)
        .get("/contacts/{id}/edit", ContactController::edit)
        .post("/contacts/{id}", ContactController::update)
        .post("/contacts/{id}/delete", ContactController::destroy)
        .auth();

    Router::new().merge(public_routes).merge(protected_routes)
}
```

---

## Langkah 7: (Opsional) Seeding Data & Jalankan Server

Untuk mengisi data contoh secara otomatis saat development, Anda dapat memanfaatkan generator factory/seeder:

```bash
canting make:factory ContactFactory
canting make:seeder ContactSeeder
canting db:seed
```

Terakhir, jalankan server aplikasi:

```bash
# Jalankan normal
canting serve

# Atau jalankan dengan auto-reload saat file berubah
canting watch
```

Buka **http://127.0.0.1:8080** di browser — seluruh kode lengkapnya bisa Anda pelajari dan bandingkan langsung di **[pakem-rs/examples-contact-manager](https://github.com/pakem-rs/examples-contact-manager)**.
