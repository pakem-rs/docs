---
layout: home

hero:
  name: "Pakem Framework"
  text: "Simple Conventions, Native Rust Speed, Safe for the AI Era"
  tagline: "v1.17.0 (MSRV Rust 1.85 · Edition 2024) — Native Rust full-stack web framework engineered for simplicity, safety, and reliable on-premise operations across Indonesia and Southeast Asia."
  image:
    src: /logo.svg
    alt: Pakem Framework Logo
  actions:
    - theme: brand
      text: "Get Started ➔"
      link: "/en/on_premise_guide"
    - theme: alt
      text: "🛡️ Stability & Security"
      link: "/en/stability_and_security"
    - theme: alt
      text: "🏥 Real-World Showcase"
      link: "/en/showcase_and_contributing"
    - theme: alt
      text: "🇮🇩 Bahasa Indonesia"
      link: "/"

features:
  - icon: 🚀
    title: Productivity
    details: Build faster without excessive boilerplate using the Unified Request bundle, PakemModel ORM, compiled AST Blade templates, and Canting CLI.
  - icon: ⚡
    title: Performance
    details: Single-binary native Rust with no garbage collector — focused on CPU/RAM efficiency, memory safety, and simple deployment. See methodology and historical baselines on the Benchmark page.
  - icon: 🛡️
    title: Safety
    details: Rust memory safety paired with panic recovery (catch_unwind), RBAC middleware, parameterized SQL, and UTF-8 safe template escaping.
  - icon: 🏥
    title: On-Premise & Legacy-Ready
    details: First-class SQLite, PostgreSQL, MySQL, and Microsoft SQL Server (Tiberius) support for hospital, cooperative, and SME migrations without heavy runtimes.
  - icon: 🤖
    title: AI-Era & Vibe-Coding Safe
    details: Built-in canting doctor --strict, pakem-app-manifest (canting manifest --context), and one canonical path per task to keep beginners and AI assistants safe.
  - icon: 🌏
    title: Bilingual Ecosystem
    details: Bahasa Indonesia as the primary source with parallel English translations, plus Indonesian realistic Faker data and localized diagnostics.
---

<div style="margin-top: 4rem; text-align: center;">
  <h2>✨ Clean, Canonical Rust Handlers</h2>
  <p style="color: var(--vp-c-text-2);">One unified <code>Request</code> parameter and <code>PakemResult</code> return type across your entire application.</p>
</div>

```rust
use pakem::prelude::*;

pub async fn index(req: Request) -> PakemResult {
    let users = User::native(req.db())
        .where_col(User::IS_ACTIVE.eq(true))
        .order_col(User::CREATED_AT.desc())
        .get()
        .await?;

    req.view("users.index")
        .with("title", "User Directory")
        .with("users", users)
        .render()
        .await
}
```

<div style="margin-top: 4rem; text-align: center; padding: 2rem; background: var(--vp-c-bg-soft); border-radius: 12px;">
  <h3>🚀 Start Your First App in 30 Seconds</h3>
  <p style="color: var(--vp-c-text-2); margin-bottom: 1.5rem;">Install the official Canting CLI and scaffold a new project:</p>
  <pre style="display: inline-block; text-align: left; background: #0f172a; color: #38bdf8; padding: 1rem 1.5rem; border-radius: 8px; font-weight: 600;"><code>cargo install canting
canting new my_app
cd my_app
canting serve</code></pre>
</div>
