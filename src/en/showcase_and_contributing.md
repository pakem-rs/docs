# 🏥 Real-World Showcase & Contributing

> 🇮🇩 [Baca dalam Bahasa Indonesia](/showcase_dan_kontribusi)

Pakem Framework is dogfooded against real production and migration workloads across Indonesia — from on-premise hospital systems to cooperatives and public web apps. All descriptions below are **strictly redacted of credentials and sensitive patient/member data**.

---

## 1. Four Real-World Projects

| Project | Role & Environment | Verified Capabilities |
| :--- | :--- | :--- |
| **`pk-apotik`** (RSUD Kraton) | On-premise Visual Basic + SQL Server migration bridge | MSSQL (`tiberius`) queries, pharmacy transaction boundaries, label/upload flows, and `canting doctor` checks with zero patient data in logs |
| **`thegege.id`** | Live MySQL web application migration | Release build stability, `CatchPanicLayer`, `@asset` cache-busting, and SEO/GEO metadata |
| **Kospin Queen Arta Mulia** | On-premise cooperative system (in migration) | Double-entry transaction safety, private document uploads, and local backup paths |
| **MegonoDev (`sugandi.my.id`)** | Company profile & portfolio (in migration) | Slim web preset (`blade` + `sqlite` + `storage`), fast release builds, and clean `pakem-app-manifest` |

---

## 2. Contributing (Indonesia & Southeast Asia)

We warmly welcome contributors across Indonesia and Southeast Asia (see [CONTRIBUTING.md](https://github.com/pakem-rs/framework/blob/main/CONTRIBUTING.md)):

1. **Branch & PR Flow**: Fork the relevant repository (`framework`, `pakem-orm`, `pakem-blade`, `canting`), create a descriptive branch (`fix/...`, `feat/...`, `docs/...`), and open a Pull Request.
2. **Required Local Checks**:
   ```bash
   cargo check --offline --manifest-path framework/Cargo.toml --no-default-features --features "blade,sqlite"
   cargo test --offline --manifest-path framework/Cargo.toml --no-default-features --features "blade,sqlite"
   cargo check --offline --manifest-path canting/Cargo.toml
   ```
3. **Strict Privacy Rule**: Never commit `.env` files, database dumps (`.sql`/`.bak`), production logs, hospital patient records, or cooperative member data.
