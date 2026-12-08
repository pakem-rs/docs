# 26. Tutorial Full CLI: KontakManajer (`canting new` hingga `canting serve`)

Tutorial ini menunjukkan filosofi **Fast Development** di **Pakem Framework** menggunakan CLI **`canting`** — mulai dari membuat proyek, scaffolding **Auth**, **Model**, **Migration**, **Request DTO**, **Service**, **Controller (`PakemResult`)**, **Blade View**, hingga menjalankan server dengan satu perintah.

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
| **4. Migration Tambahan** | `canting make:migration create_contacts_table` | File migrasi di `database/migrations/` |
| **5. Jalankan Migrasi** | `canting migrate` | Membuat tabel di database (`canting migrate:status` untuk cek) |
| **6. Service & Controller** | `canting make:service ContactService` / `canting make:controller ContactController` | Layer bisnis & handler `PakemResult` |
| **7. Buat Blade Views** | `canting make:view contacts.index` / `contacts.form` | Template `.blade.rs` di `resources/views/` |
| **8. Shortcut 1 Perintah** | `canting make:crud Contact name:string email:string ...` | Generate Model, Migration, Request DTO, Service, Web & API Controller, + Views sekaligus |
| **9. Jalankan Server** | `canting serve` (atau `canting watch`) | Menjalankan aplikasi di `http://127.0.0.1:8080` |

---

## Arsitektur 4 Lapisan Pakem pada KontakManajer

```text
Request / PakemMultipart ──► Controller (PakemResult) ──► Service (Logika) ──► Model (PakemModel)
                                      │                                                │
                                      ▼                                                ▼
                          req.view(...).render().await                        SQLite / Postgres / MySQL
                          req.redirect(...).go().await
```

---

## Langkah 1: Buat Proyek Baru dengan `canting new`

Buat proyek baru dan langsung arahkan ke database SQLite:

```bash
canting new examples-contact-manager --db sqlite
cd examples-contact-manager
```

CLI `canting` otomatis menyiapkan struktur standar Pakem:
- `src/app/models/` — entitas ORM (`#[derive(PakemModel)]`)
- `src/app/requests/` — struct Request DTO & validasi input
- `src/app/services/` — logika bisnis aplikasi (`Arc<DatabasePool>`)
- `src/app/controllers/` — handler HTTP tipis (`req: Request -> PakemResult`)
- `src/routes/` — definisi routing (`web.rs`, `api.rs`)
- `resources/views/` — template Native Blade (`.blade.rs`)
- `database/migrations/` — skrip migrasi database
- `.env` — konfigurasi aplikasi & koneksi database

---

## Langkah 2: Aktifkan Basic Auth Sekejap (`canting make:auth`)

Untuk membuat fitur Login & Register tanpa menulis boilerplate dari nol, jalankan:

```bash
canting make:auth
```

Perintah ini otomatis menyiapkan `AuthController` (berbasis `PakemResult`), form login/register dengan `@csrf`, hashing password (`Auth::make_hash` & `Auth::verify`), serta session login (`Auth::login(&req.session, auth_user)`).

> [!TIP]
> Ingin tampilan dashboard starter kit yang sudah jadi dengan Tailwind? Gunakan `canting aurora:install`.

---

## Langkah 3: Buat Model & Migration via CLI

### Opsi A — Langkah per Langkah (`make:model` & `make:migration`)

```bash
canting make:model Contact
canting make:migration create_contacts_table
```

### Opsi B — Mode Turbo 1 Perintah (`make:crud`)

Untuk menghasilkan Model, Migration, Request DTO (`CreateContactRequest` & `UpdateContactRequest`), Service (`ContactService`), Web & API Controller, serta Blade Views sekaligus:

```bash
canting make:crud Contact name:string email:string phone:string company:string category:string gender:string birthday:string is_favorite:integer priority:integer badge_color:string tags:string notes:text avatar:string
```

Lengkapi file migrasi tabel `contacts` Anda di `database/migrations/`:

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
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
    deleted_at TEXT
);
```

Lalu jalankan migrasi ke database:

```bash
canting migrate
canting migrate:status
```

### Definisi Model `Contact` (`src/app/models/contact.rs`)

Cukup gunakan `use pakem::prelude::*;` dan `#[derive(Debug, Serialize, Deserialize, Clone, Default, PakemModel)]` (**tanpa** `FromRow`, karena `PakemModel` sudah meng-generate `FromRow<'r, AnyRow>` serta metode `query()`, `native()`, `find()`, `create()`, `save()`, `destroy()` secara otomatis):

```rust
use pakem::prelude::*;
use serde::{Deserialize, Serialize};
use crate::app::models::user::User;

#[derive(Debug, Serialize, Deserialize, Clone, Default, PakemModel)]
#[table("contacts")]
pub struct Contact {
    pub id: i64,
    pub user_id: i64,
    pub name: String,
    pub email: String,
    pub phone: String,
    pub company: String,
    pub category: String,
    pub gender: String,
    pub birthday: String,
    pub is_favorite: i64,
    pub priority: i64,
    pub badge_color: String,
    pub tags: String,
    pub notes: String,
    pub avatar: String,
    pub created_at: Option<String>,
    pub updated_at: Option<String>,
    pub deleted_at: Option<String>,
}

// Relasi 1-baris: setiap kontak dimiliki oleh satu User
belongs_to!(User, "user_id");
```

---

## Langkah 4: Tulis Controller CRUD Lengkap dengan `PakemResult`

Buka `src/app/controllers/contact_controller.rs`. Seluruh handler mengembalikan **`PakemResult`** sehingga Anda bisa memakai `?`, `req.user_or_fail()?`, `.or_404("Kontak")?`, `Contact::create(...)`, `req.view(...).render().await`, dan `req.redirect(...).go().await` tanpa boilerplate:

```rust
use crate::app::models::contact::Contact;
use pakem::core::upload::PakemMultipart;
use pakem::prelude::*;

pub struct ContactController;

impl ContactController {
    /// GET /contacts — Daftar kontak milik user + pencarian & filter kategori
    pub async fn index(req: Request) -> PakemResult {
        let user = req.user_or_fail()?;
        let search = req.query_val("q").unwrap_or_default().trim().to_string();
        let category = req.query_val("category").unwrap_or_default().trim().to_string();
        let only_fav = req.query_val("favorite").as_deref() == Some("1");

        let mut query = Contact::query(req.db())
            .where_eq("user_id", user.id())
            .order_by("is_favorite", "DESC")
            .order_by("id", "DESC");

        if !category.is_empty() {
            query = query.where_eq("category", category.clone());
        }
        if only_fav {
            query = query.where_eq("is_favorite", 1);
        }

        let mut contacts = query.get().await?;
        if !search.is_empty() {
            let q = search.to_lowercase();
            contacts.retain(|c| {
                c.name.to_lowercase().contains(&q)
                    || c.email.to_lowercase().contains(&q)
                    || c.company.to_lowercase().contains(&q)
            });
        }

        req.view("contacts.index")
            .with("title", "Daftar Kontak — KontakManajer")
            .with("user", user)
            .with("contacts", contacts)
            .with("search", search)
            .with("category", category)
            .with("only_fav", only_fav)
            .render()
            .await
    }

    /// GET /contacts/create — Tampilkan form tambah kontak
    pub async fn create(req: Request) -> PakemResult {
        let _user = req.user_or_fail()?;
        let contact = Contact {
            category: "Kerja".to_string(),
            gender: "Laki-laki".to_string(),
            priority: 3,
            badge_color: "#4f46e5".to_string(),
            ..Default::default()
        };

        req.view("contacts.form")
            .with("title", "Tambah Kontak Baru — KontakManajer")
            .with("is_edit", false)
            .with("form_action", "/contacts")
            .with("avatar_preview", "https://ui-avatars.com/api/?name=Kontak&background=4f46e5&color=fff")
            .with("contact", contact)
            .render()
            .await
    }

    /// POST /contacts — Simpan kontak baru + upload avatar (auto-thumbnail 300x300)
    pub async fn store(req: Request, form: PakemMultipart) -> PakemResult {
        let user = req.user_or_fail()?;
        let name = form.str("name");
        let email = form.str("email");

        if name.is_empty() || email.is_empty() {
            return req
                .redirect("/contacts/create")
                .with_error("Nama dan Email wajib diisi.")
                .go()
                .await;
        }

        // Validasi gambar maks 2 MB, auto-thumbnail 300x300, simpan ke storage/app/public/avatars/
        let avatar = match form.store_image(req.storage(), "avatar", "avatars", 2, Some((300, 300))).await {
            Ok(url) => url.unwrap_or_default(),
            Err(msg) => {
                return req.redirect("/contacts/create").with_error(msg).go().await;
            }
        };

        let contact = Contact {
            user_id: user.id(),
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

        Contact::create(req.db(), contact).await?;

        req.redirect("/contacts")
            .with_success("Kontak baru berhasil disimpan!")
            .go()
            .await
    }

    /// GET /contacts/:id/edit — Form edit kontak (otomatis 404 bila tidak ditemukan)
    pub async fn edit(req: Request) -> PakemResult {
        let user = req.user_or_fail()?;
        let id = req.id_or_fail()?;

        let contact = Contact::query(req.db())
            .where_eq("id", id)
            .where_eq("user_id", user.id())
            .first()
            .await?
            .or_404("Kontak")?;

        let form_action = format!("/contacts/{}", contact.id);
        let avatar_preview = if contact.avatar.is_empty() {
            "https://ui-avatars.com/api/?name=Kontak&background=4f46e5&color=fff".to_string()
        } else {
            contact.avatar.clone()
        };

        req.view("contacts.form")
            .with("title", format!("Edit {} — KontakManajer", contact.name))
            .with("is_edit", true)
            .with("form_action", form_action)
            .with("avatar_preview", avatar_preview)
            .with("contact", contact)
            .render()
            .await
    }

    /// POST /contacts/:id — Perbarui data kontak
    pub async fn update(req: Request, form: PakemMultipart) -> PakemResult {
        let user = req.user_or_fail()?;
        let id = req.id_or_fail()?;

        let mut contact = Contact::query(req.db())
            .where_eq("id", id)
            .where_eq("user_id", user.id())
            .first()
            .await?
            .or_404("Kontak")?;

        let avatar = match form.store_image(req.storage(), "avatar", "avatars", 2, Some((300, 300))).await {
            Ok(Some(new_url)) => new_url,
            Ok(None) => contact.avatar.clone(),
            Err(msg) => {
                return req
                    .redirect(&format!("/contacts/{}/edit", id))
                    .with_error(msg)
                    .go()
                    .await;
            }
        };

        contact.name = form.str_or("name", &contact.name);
        contact.email = form.str_or("email", &contact.email);
        contact.phone = form.str_or("phone", "-");
        contact.company = form.str_or("company", "-");
        contact.category = form.str_or("category", &contact.category);
        contact.gender = form.str_or("gender", &contact.gender);
        contact.birthday = form.str("birthday");
        contact.is_favorite = form.flag("is_favorite");
        contact.priority = form.i64_or("priority", contact.priority).clamp(1, 5);
        contact.badge_color = form.str_or("badge_color", &contact.badge_color);
        contact.tags = form.str("tags");
        contact.notes = form.str("notes");
        contact.avatar = avatar;

        contact.save(req.db()).await?;

        req.redirect("/contacts")
            .with_success("Perubahan kontak berhasil disimpan!")
            .go()
            .await
    }

    /// POST /contacts/:id/delete — Hapus kontak milik user
    pub async fn destroy(req: Request) -> PakemResult {
        let user = req.user_or_fail()?;
        let id = req.id_or_fail()?;

        let contact = Contact::query(req.db())
            .where_eq("id", id)
            .where_eq("user_id", user.id())
            .first()
            .await?
            .or_404("Kontak")?;

        contact.delete(req.db()).await?;

        req.redirect("/contacts")
            .with_info("Kontak telah dihapus.")
            .go()
            .await
    }
}
```

> [!TIP]
> **Kapan Memindahkan Logika ke `Service`?**  
> Jika `ContactController` mulai memiliki banyak filter, statistik, atau transaksi lintas tabel, pindahkan logika query ke `src/app/services/contact_service.rs` (pakai `ContactService::new(req.db_arc())`) seperti pola di [Modul 03](./03_controller_dan_request.md).

---

## Langkah 5: Generate Blade Views (`canting make:view`)

Buat file template Blade langsung lewat CLI `canting`:

```bash
canting make:view layouts.app
canting make:view contacts.index
canting make:view contacts.form
```

Perintah tersebut otomatis membuat `resources/views/layouts/app.blade.rs`, `resources/views/contacts/index.blade.rs`, dan `resources/views/contacts/form.blade.rs`.

Di `resources/views/contacts/form.blade.rs`, seluruh tipe input HTML terintegrasi dengan `@csrf` (token diinjeksi otomatis oleh `req.view(...).render().await`) dan `enctype="multipart/form-data"`:

```html
@extends('layouts.app')

@section('content')
<form method="POST"
      action="{{ form_action }}"
      enctype="multipart/form-data">
    @csrf

    <!-- 1. File / Image Upload + Instant Preview -->
    <img id="avatarPreview" src="{{ avatar_preview }}" alt="Preview">
    <input type="file" name="avatar" accept="image/*" onchange="previewAvatar(event)">

    <!-- 2. Text, Email, Tel -->
    <input type="text" name="name" value="{{ contact.name }}" required>
    <input type="email" name="email" value="{{ contact.email }}" required>
    <input type="tel" name="phone" value="{{ contact.phone }}">
    <input type="text" name="company" value="{{ contact.company }}">

    <!-- 3. Select & Date -->
    <select name="category">
        <option value="Kerja" @if(contact.category == 'Kerja') selected @endif>Kerja</option>
        <option value="Klien" @if(contact.category == 'Klien') selected @endif>Klien</option>
        <option value="Keluarga" @if(contact.category == 'Keluarga') selected @endif>Keluarga</option>
        <option value="Teman" @if(contact.category == 'Teman') selected @endif>Teman</option>
        <option value="Lainnya" @if(contact.category == 'Lainnya') selected @endif>Lainnya</option>
    </select>
    <input type="date" name="birthday" value="{{ contact.birthday }}">

    <!-- 4. Radio, Range & Color -->
    <input type="radio" name="gender" value="Laki-laki" @if(contact.gender == 'Laki-laki') checked @endif>
    <input type="radio" name="gender" value="Perempuan" @if(contact.gender == 'Perempuan') checked @endif>
    <input type="range" name="priority" min="1" max="5" value="{{ contact.priority }}">
    <input type="color" name="badge_color" value="{{ contact.badge_color }}">

    <!-- 5. Tags, Checkbox & Textarea -->
    <input type="text" name="tags" value="{{ contact.tags }}">
    <input type="checkbox" name="is_favorite" value="1" @if(contact.is_favorite == 1) checked @endif>
    <textarea name="notes" rows="3">{{ contact.notes }}</textarea>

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
                req.redirect("/contacts").go().await
            } else {
                req.redirect("/login").go().await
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
