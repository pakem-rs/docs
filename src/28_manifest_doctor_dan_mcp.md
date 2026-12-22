# 🧰 Modul 28: Manifest, `canting doctor` & Server MCP Read-Only

Modul ini menjelaskan alur kerja tooling modern Pakem untuk memetakan kontrak aplikasi (`pakem-manifest.json`), mengaudit kesehatan proyek secara *read-only* (`canting doctor`), dan menghubungkan proyek Pakem ke AI Agent seperti Antigravity melalui **Model Context Protocol** (`canting mcp`).

---

## 1. Ekspor Manifest Aplikasi (`canting manifest`)

Manifest aplikasi adalah katalog JSON terstruktur (`kind: "pakem-app-manifest"`) berisi daftar **routes**, **request schemas**, dan **Blade component slots**.

### Cara Mengaktifkan & Mengekspor

1. Aktifkan feature `manifest` pada `Cargo.toml` aplikasi Anda:
   ```toml
   [dependencies]
   pakem = { version = "1.12.0", default-features = false, features = ["api", "blade", "storage"] }

   [features]
   manifest = ["pakem/manifest"]
   ```
2. Jalankan perintah berikut dari root proyek aplikasi:
   ```powershell
   canting manifest
   ```
   Opsi tambahan:
   - `--out <path>` — path output relatif di dalam proyek (default: `pakem-manifest.json`)
   - `--format json|md` — format JSON atau Markdown
   - `--pretty` — format JSON rapi (multi-baris)

Mulai `pakem v1.11.2`, `Application::serve` dan `Application::serve_listener` otomatis mencegat env var `PAKEM_EXPORT_MANIFEST` maupun argumen `--manifest`, mengekspor file secara atomik, mencetak path hasil ekspor, lalu keluar dengan exit code `0` **tanpa mem-bind port HTTP**.

---

## 2. Diagnostik Proyek Read-Only (`canting doctor`)

`canting doctor` memeriksa kesehatan proyek tanpa pernah mengubah file atau menjalankan kode pengguna.

```powershell
# Format ringkas manusia
canting doctor --path .

# Format JSON untuk CI/CD
canting doctor --path . --format json

# Jadikan warning sebagai exit code 1
canting doctor --path . --strict

# Lewati pemeriksaan tertentu
canting doctor --path . --skip cargo,blade
```

### Cakupan Pemeriksaan & Kode Diagnostik

| Kode | Kategori | Keterangan |
| :--- | :--- | :--- |
| `DOC-E001` / `DOC-W001` | `cargo` / `compat` | `Cargo.toml` tidak ditemukan/tidak valid, atau drift versi terhadap `compat.toml`. |
| `DOC-E002` / `DOC-W002` | `env` | Masalah file `.env` (nilai rahasia selalu di-redaksi). |
| `DOC-E004` / `DOC-W004` | `manifest` | `pakem-manifest.json` tidak ada, JSON rusak, atau `kind` bukan `"pakem-app-manifest"`. |
| `DOC-E005` | `cargo` | Kebocoran feature `testing` di `[dependencies]` produksi atau `[features].default`. |
| `DOC-W005` | `i18n` | Kunci terjemahan tidak lengkap antar bahasa. |
| `DOC-W006` | `safety` | Peringatan pola berisiko seperti `trust_raw_unchecked`. |
| `DOC-W007` | `flow` | File `.flow` melebihi batas ukuran 256 KiB. |
| `DOC-E008` / `DOC-W008` | `assets` | `public/build/pakem-assets.json` tidak valid atau file aset yang dirujuk hilang. |

---

## 3. Server MCP Read-Only (`canting mcp`)

`canting mcp` adalah server JSON-RPC 2.0 berbasis `stdio` yang **100% read-only** (tidak pernah menulis file, tidak menjalankan shell/SQL, dan tidak mengeksekusi `.flow`).

### Validasi Konfigurasi

```powershell
canting mcp --root "D:\path\ke\proyek-aplikasi" --check-config
```
- Exit code **`0`**: root dan `pakem-manifest.json` (`kind: "pakem-app-manifest"`) valid.
- Exit code **`2`**: root tidak ditemukan, manifest hilang, atau `kind` salah.

### Daftar 7 Tool & 3 Resource

**Tools (semua `readOnlyHint: true`, `destructiveHint: false`):**
1. `pakem_status` — ringkasan versi, kesegaran manifest, dan jumlah routes/requests/slots.
2. `pakem_list_routes` — daftar route terpaginasi dengan filter `method`, `path_prefix`, `auth`, `middleware`.
3. `pakem_describe_route` — detail satu route berdasarkan `name` atau `method` + `path`.
4. `pakem_list_requests` — daftar request schema terpaginasi.
5. `pakem_describe_request` — detail field & aturan validasi request berdasarkan `name`.
6. `pakem_list_slots` — daftar komponen/slot Blade dari manifest.
7. `pakem_doctor` — menjalankan diagnostik `canting doctor` dalam format JSON ter-redaksi.

**Resources:**
- `pakem://manifest/summary`
- `pakem://manifest/json`
- `pakem://doctor/latest`

### Memasang di Antigravity (`mcp_config.json`)

Di Antigravity App, buka **Plugins → Installed → MCP Servers** (atau edit langsung `C:\Users\<USERNAME>\.gemini\config\mcp_config.json` di Windows / `~/.gemini/config/mcp_config.json` di macOS/Linux):

```json
{
  "mcpServers": {
    "pakem": {
      "command": "canting",
      "args": [
        "mcp",
        "--root",
        "D:\\PROJECT PAKEM\\nama-proyek",
        "--manifest",
        "pakem-manifest.json",
        "--max-output-bytes",
        "65536"
      ]
    }
  }
}
```
