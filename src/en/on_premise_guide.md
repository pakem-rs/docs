# 🏥 On-Premise, Legacy Migration & Beginner-Safe Guide

> 🇮🇩 [Baca dalam Bahasa Indonesia](/panduan_on_premise)

This guide defines **one canonical path per task** for hospitals, cooperatives, SMEs, and beginners working alongside AI assistants so production apps stay safe, lean, and maintainable.

---

## 1. Connecting to Existing SQL Server (Zero ODBC)

Pakem connects directly to **Microsoft SQL Server (2012+)** in pure Rust via `tiberius` (`feature = "mssql"`).

1. Enable only the features you need in `Cargo.toml` (never add `testing` to production `[dependencies]`):
   ```toml
   [dependencies]
   pakem = { version = "1.12.0", default-features = false, features = ["blade", "mssql", "storage"] }
   ```
2. Configure your local `.env` (**never commit `.env` to Git**):
   ```env
   DB_CONNECTION=mssql
   DB_HOST=192.168.1.10
   DB_PORT=1433
   DB_DATABASE=simrs_staging
   DB_USERNAME=app_user
   DB_PASSWORD=local_secret
   ```
3. Use `#[derive(PakemModel)]` with `#[table("dbo.table_name")]` or parameterized `DB::raw(req.db(), "SELECT ... WHERE id = ?", [id])`.

---

## 2. Migrating Legacy Workflows (VB / Older Web Apps)

1. **Stage Schema Inspection**: Run `canting clone:db <dsn>` against a staging database (never live production) to scaffold initial models.
2. **One Canonical Handler Shape**: Every route handler uses `pub async fn name(req: Request) -> PakemResult`.
3. **Keep Transactions in Services**: Multi-table operations (pharmacy stock, cooperative ledgers) belong in `src/app/services/` wrapped in `DB::transaction`.
4. **Local Disk Privacy**: Store sensitive files (prescriptions, ID cards, member documents) on a **private** disk served only through authenticated handlers, never inside `public/`.

---

## 3. Anti-Vibe-Coding Guardrails for Beginners & AI Assistants

When pairing with an AI coding assistant:
- **Share verified project context**: Run `canting manifest --context --with-stability --with-doctor` and paste the snapshot into your prompt.
- **No `unwrap()` or `format!` SQL**: Always propagate errors with `?` (`PakemResult`) and bind parameters with `?`.
- **Verify before committing**: Run `canting doctor --strict` to catch missing `.env` keys, broken Blade tags, or unsafe patterns.
- **Use synthetic data**: Use `Model::factory()` / `Faker` locally — **never** expose real patient or cooperative member records to AI tools.
