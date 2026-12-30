# 🛡️ Stability, Security & Benchmark Methodology (`v1.17.0`)

> 🇮🇩 [Baca dalam Bahasa Indonesia](/stabilitas_dan_keamanan)

This page mirrors Pakem Framework's official [STABILITY.md](https://github.com/pakem-rs/framework/blob/main/STABILITY.md), [SECURITY.md](https://github.com/pakem-rs/framework/blob/main/SECURITY.md), and `compat.toml` matrix for **`v1.17.0`** (**MSRV: Rust `1.85`**, `edition = "2024"`).

---

## 1. Module Stability Tiers (`Stable` / `Beta` / `Experimental`)

| Tier | SemVer Guarantee | Production Guidance |
| :--- | :--- | :--- |
| **Stable** | Breaking changes only in major (`2.0`) | Safe for production; removals require `#[deprecated]` at least 1 minor version ahead |
| **Beta** | May be refined in minor (`1.x`) with migration notes | Ready with pinned version (`=1.17.0`), actively validated in real apps |
| **Experimental** | Subject to change without long notice | Opt-in via feature flags; not recommended for critical production data |

### Module Matrix (`pakem v1.17.0`)

- **Stable**: `pakem::core::{router, request, response, http}`, `pakem::config`, `pakem-orm` core (SQLite, PostgreSQL, MySQL), `pakem-blade` & `pakem::assets`, `canting new` / `manifest` / `doctor`.
- **Beta**: `pakem-orm` **MSSQL / Tiberius** dialect, `pakem::storage` / `PakemMultipart`, `pakem::core::auth`, `pakem::testing` (`[dev-dependencies]` only), `pakem::core::monitor`.
- **Experimental**: `pakem::core::wasm`, `pakem::tinker`, `pakem-live`, `pakem::core::queue` & `scheduler`, `indonesian-script`, and `any-fallback` (**deprecated** — use native `DatabaseKind` backends).

---

## 2. Security, Audits & Anti-Vibe-Coding Guardrails

- **Vulnerability Reporting**: Use **GitHub Security Advisories** on `pakem-rs/framework` or contact maintainers privately — never open public issues for security bugs.
- **CI Gates**: `cargo audit` and `cargo deny` verify dependency advisories and license compliance (`MIT` / `Apache-2.0`).
- **Isolated `testing` Feature**: `testing` / `testing_client` belongs strictly in `[dev-dependencies]` and is excluded from `default`, `api`, `fullstack`, and `all`.
- **Storage Hardening (`pakem::storage`)**: Streaming size limits (`413 Payload Too Large`), magic-bytes MIME validation, UUID/hash filename sanitization, and separation of public vs private disks.
- **Automated Project Checks**: Run `canting doctor --strict` before shipping to catch `.env` drift, Blade issues, stale `pakem-manifest.json`, i18n gaps, and safety regressions.

---

## 3. Compatibility Matrix (`compat.toml` Line `1.17`)

| Crate | Compatible Version Range |
| :--- | :--- |
| `pakem` | `>=1.17.0, <2.0.0` |
| `pakem-orm` | `>=0.9.0, <0.10.0` |
| `pakem-derive` | `>=1.7.0, <2.0.0` |
| `pakem-blade` | `>=1.6.0, <2.0.0` |
| `canting` | `>=1.11.1, <2.0.0` |
| `indonesian-script` | `>=0.1.2, <0.2.0` |

---

## 4. Benchmark Methodology & Honest Baseline Note

The headline figures (**~61,390 RPS** minimal `/plaintext` and **~7,365 RPS** full-stack + SQLite) reflect the **initial `v1.0.5` baseline** on a local Windows machine (64 concurrent connections, `--release`) **measured before full ORM and macro workloads were added**.

To reproduce benchmarks on your own hardware using `benches/`:

```bash
cargo bench --manifest-path framework/Cargo.toml
```

Pakem `v1.17.0` prioritizes **predictable native CPU/RAM usage, single-binary deployment, and safe on-premise database transactions** over synthetic micro-benchmarks.
