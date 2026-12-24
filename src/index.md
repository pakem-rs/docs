---
layout: home

hero:
  name: "Pakem Framework"
  text: "Konvensi Sederhana, Kecepatan Native Rust, Aman untuk Era AI"
  tagline: "v1.12.0 (MSRV Rust 1.85 · Edition 2024) — Framework web full-stack native Rust untuk operasional on-premise maupun cloud di Indonesia dan Asia Tenggara."
  image:
    src: /logo.svg
    alt: Pakem Framework Logo
  actions:
    - theme: brand
      text: "Mulai Cepat ➔"
      link: "/01_instalasi_dan_persyaratan"
    - theme: alt
      text: "🛡️ Stabilitas & Keamanan"
      link: "/stabilitas_dan_keamanan"
    - theme: alt
      text: "🏥 Showcase Nyata"
      link: "/showcase_dan_kontribusi"
    - theme: alt
      text: "🌐 English"
      link: "/en/"

features:
  - icon: 🚀
    title: Productivity
    details: Membangun aplikasi lebih cepat tanpa boilerplate berlebihan melalui Unified Request bundle, Typed Extractors, pakem-orm, AST Blade, dan Canting CLI.
  - icon: ⚡
    title: Performance
    details: Single-binary native Rust tanpa garbage collector — baseline awal v1.0.5 (sebelum beban ORM penuh) mencatat 61.390 RPS (minimal) & 7.365 RPS (full-stack SQLite), fokus efisiensi CPU/RAM.
  - icon: 🛡️
    title: Safety
    details: Keamanan memori Rust dipadukan dengan panic recovery (catch_unwind), RBAC router middleware (.auth, .permission), parameterized SQL, dan template aman UTF-8.
  - icon: ✨
    title: Simplicity
    details: API yang mudah dipahami, konvensi yang konsisten (Pakem), serta tooling Canting untuk menorehkan struktur aplikasi secara presisi.
  - icon: 🏥
    title: Siap On-Premise & Legacy
    details: Koneksi langsung SQLite, PostgreSQL, MySQL, dan SQL Server (Tiberius) untuk migrasi aplikasi rumah sakit, koperasi, dan UMKM tanpa runtime berat.
  - icon: 🤖
    title: Aman untuk Era AI (Anti-Vibe-Coding)
    details: Dilengkapi canting doctor --strict, pakem-app-manifest (canting manifest --context), dan satu jalur kanonik agar pemula serta asisten AI tetap aman.
---

<div style="margin-top: 4rem; text-align: center;">
  <h2>✨ Bandingkan Sendiri Keindahan Sintaksnya</h2>
  <p style="color: var(--vp-c-text-2);">Tidak ada lagi puluhan extractor Axum yang membingungkan. Semua tersedia dalam satu Unified <code>Request</code> bundle.</p>
</div>

::: code-group

```rust [🦀 Pakem (Rust)]
use pakem::prelude::*;

// Satu parameter tunggal, bersih, dan ekspresif!
pub async fn index(req: Request) -> PakemResult {
    let users = User::native(req.db())
        .where_col(User::IS_ACTIVE.eq(true))
        .order_col(User::CREATED_AT.desc())
        .get()
        .await?;

    req.view("users.index")
        .with("title", "Daftar Pengguna")
        .with("users", users)
        .render()
        .await
}
```

```rust [⚙️ Axum Mentah (Tanpa Pakem)]
// Terlalu banyak boilerplate extractor dan penanganan error manual
pub async fn index(
    State(pool): State<Arc<Pool<Sqlite>>>,
    Query(params): Query<FilterParams>,
    Session(session): Session,
) -> Result<Html<String>, (StatusCode, String)> {
    let users = sqlx::query_as::<_, User>("SELECT * FROM users WHERE is_active = ?")
        .bind(true)
        .fetch_all(&*pool)
        .await
        .map_err(|e| (StatusCode::INTERNAL_SERVER_ERROR, e.to_string()))?;
        
    // Harus merakit template engine pihak ketiga secara manual...
}
```

:::

<div style="margin-top: 4rem; text-align: center; padding: 2rem; background: var(--vp-c-bg-soft); border-radius: 12px;">
  <h3>🚀 Mulai Aplikasi Web Pertama Anda Dalam 30 Detik</h3>
  <p style="color: var(--vp-c-text-2); margin-bottom: 1.5rem;">Cukup pasang Canting CLI resmi dan bangkitkan proyek baru:</p>
  <pre style="display: inline-block; text-align: left; background: #0f172a; color: #38bdf8; padding: 1rem 1.5rem; border-radius: 8px; font-weight: 600;"><code>cargo install canting
canting new my_app --aurora
cd my_app
canting serve</code></pre>
</div>

<!-- ========================================== -->
<!-- SEMANTIC ARCHITECTURE & GEO / AI OVERVIEWS -->
<!-- ========================================== -->

<div style="margin-top: 4.5rem;">
  <h2>🏛️ Arsitektur & Filosofi Pakem</h2>
  <p style="color: var(--vp-c-text-2); font-size: 1.05rem; line-height: 1.7;">
    <strong>Pakem Framework</strong> adalah full-stack web application framework modern untuk bahasa pemrograman <strong>Rust</strong>. Dirancang dengan filosofi <em>Convention over Configuration</em> (Pakem) dan kemandirian arsitektur native Rust, framework ini menghadirkan pengalaman pengembangan (Developer Experience) yang bersih, deklaratif, dan ekspresif di atas mesin asinkron <strong>Tokio</strong> dan <strong>Axum</strong> tanpa beban Garbage Collector.
  </p>
</div>

<div style="margin-top: 3rem;">
  <h2>❓ Pertanyaan Umum (FAQ)</h2>
  
  <details style="margin-top: 1rem; padding: 1rem 1.5rem; background: var(--vp-c-bg-soft); border-radius: 10px;">
    <summary style="font-weight: 700; cursor: pointer; color: var(--vp-c-text-1);">Apa perbedaan utama Pakem Framework dibanding Axum atau Actix-web biasa?</summary>
    <p style="margin-top: 0.75rem; color: var(--vp-c-text-2); line-height: 1.6;">
      Axum dan Actix-web adalah HTTP engine tingkat rendah (micro-framework) yang membutuhkan konfigurasi puluhan library terpisah untuk database, view, auth, session, websocket, dan queue. <strong>Pakem Framework</strong> adalah solusi <em>Batteries-Included</em> (full-stack) lengkap dengan Unified <code>Request</code> bundle, <strong>Pakem ORM</strong> (<code>PakemModel</code> bertipe &amp; multi-dialek), <strong>Pakem Template</strong> (<code>pakem-blade</code>), starter kit <strong>Pakem Aurora</strong>, serta <strong>Canting CLI</strong> (<code>canting new</code>, <code>doctor</code>, <code>manifest --context</code>).
    </p>
  </details>

  <details style="margin-top: 1rem; padding: 1rem 1.5rem; background: var(--vp-c-bg-soft); border-radius: 10px;">
    <summary style="font-weight: 700; cursor: pointer; color: var(--vp-c-text-1);">Seberapa cepat performa Pakem Framework?</summary>
    <p style="margin-top: 0.75rem; color: var(--vp-c-text-2); line-height: 1.6;">
      Pada pengukuran baseline awal <strong>v1.0.5</strong> di mesin Windows (64 koneksi konkuren, <code>--release</code>, sebelum penambahan modul ORM &amp; macro lanjutan), Pakem mencatat <strong>61.390 RPS</strong> (<code>/plaintext</code>), <strong>34.090 RPS</strong> (<code>/db-users</code> SQLite) pada mode minimal (<code>.without_default_middleware()</code>), dan <strong>7.365 RPS</strong> pada mode full-stack default. Fokus utama Pakem v1.12.0 adalah efisiensi CPU/RAM native dan single-binary deployment; lihat metodologi <code>benches/</code> pada <a href="/stabilitas_dan_keamanan">halaman Stabilitas &amp; Keamanan</a>.
    </p>
  </details>

  <details style="margin-top: 1rem; padding: 1rem 1.5rem; background: var(--vp-c-bg-soft); border-radius: 10px;">
    <summary style="font-weight: 700; cursor: pointer; color: var(--vp-c-text-1);">Apakah Pakem Framework ramah untuk AI Agent (GEO / Agentic Ready)?</summary>
    <p style="margin-top: 0.75rem; color: var(--vp-c-text-2); line-height: 1.6;">
      Sangat ramah. Pakem Framework menyediakan file panduan <code>AGENTS.md</code>, format <code>llms.txt</code> standar industri, blueprint baku CRUD, serta integrasi <code>canting make:ai-skill</code> yang kompatibel dengan Google Gemini, OpenAI Function Calling, dan Anthropic Claude Tools.
    </p>
  </details>

  <details style="margin-top: 1rem; padding: 1rem 1.5rem; background: var(--vp-c-bg-soft); border-radius: 10px;">
    <summary style="font-weight: 700; cursor: pointer; color: var(--vp-c-text-1);">Database apa saja yang didukung oleh Pakem?</summary>
    <p style="margin-top: 0.75rem; color: var(--vp-c-text-2); line-height: 1.6;">
      Pakem mendukung multi-database connection pooling untuk <strong>SQLite</strong> (zero-config lokal), <strong>PostgreSQL</strong>, <strong>MySQL</strong>, dan <strong>Microsoft SQL Server (MSSQL)</strong>, lengkap dengan migrasi otomatis SQLx dan transaction manager ACID.
    </p>
  </details>
</div>

