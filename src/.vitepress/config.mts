import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Pakem Framework',
  description: 'Productivity · Performance · Safety · Simplicity. Native Rust fullstack web framework.',
  base: '/',
  cleanUrls: true,
  lastUpdated: true,

  sitemap: {
    hostname: 'https://pakem.my.id'
  },

  transformPageData(page) {
    const site = 'https://pakem.my.id'
    const cleanPath = page.relativePath
      .replace(/(^|\/)index\.md$/, '$1')
      .replace(/\.md$/, '')
    const canonicalUrl = cleanPath ? `${site}/${cleanPath}` : `${site}/`
    const title = page.frontmatter.title || page.title || 'Pakem Framework'
    const description =
      page.frontmatter.description ||
      page.description ||
      'Productivity · Performance · Safety · Simplicity. Native Rust fullstack web framework.'

    page.frontmatter.head ??= []
    page.frontmatter.head.push(
      ['link', { rel: 'canonical', href: canonicalUrl }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:title', content: title }],
      ['meta', { property: 'og:description', content: description }],
      ['meta', { name: 'twitter:title', content: title }],
      ['meta', { name: 'twitter:description', content: description }],
    )
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'alternate icon', type: 'image/png', href: '/logo.png' }],
    ['link', { rel: 'apple-touch-icon', href: 'https://pakem.my.id/logo.png' }],
    ['link', { rel: 'image_src', href: 'https://pakem.my.id/og-image.png' }],
    ['meta', { name: 'theme-color', content: '#6366f1' }],
    ['meta', { name: 'google-site-verification', content: 'wiYUkQzGxhoSv8dkVd84L45ZMVF7fFrQk8Ht5MNYkfw' }],
    ['meta', { name: 'author', content: 'Pakem Framework Core Team' }],
    ['meta', { name: 'keywords', content: 'pakem, pakem framework, rust web framework, axum, tokio, canting cli, indonesian rust framework, high performance web backend, blade rust, orm rust' }],
    ['meta', { name: 'robots', content: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }],

    // Open Graph / Facebook / WhatsApp / Telegram
    ['meta', { property: 'og:site_name', content: 'Pakem Framework' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:image', content: 'https://pakem.my.id/og-image.png' }],
    ['meta', { property: 'og:image:secure_url', content: 'https://pakem.my.id/og-image.png' }],
    ['meta', { property: 'og:image:type', content: 'image/png' }],
    ['meta', { property: 'og:image:width', content: '1200' }],
    ['meta', { property: 'og:image:height', content: '630' }],
    ['meta', { property: 'og:image:alt', content: 'Pakem Framework — Native Rust Fullstack Web Framework' }],
    ['meta', { property: 'og:locale', content: 'id_ID' }],
    ['meta', { property: 'og:locale:alternate', content: 'en_US' }],
    ['meta', { itemprop: 'image', content: 'https://pakem.my.id/og-image.png' }],

    // Twitter Card
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:site', content: '@pakem_rs' }],
    ['meta', { name: 'twitter:image', content: 'https://pakem.my.id/og-image.png' }],

    // GEO & AI Search Engine Friendly Meta Tags
    ['meta', { name: 'ai-engine-content', content: 'index, snippet, summarize' }],
    ['meta', { name: 'generator', content: 'VitePress' }],

    // Schema.org Structured Data (JSON-LD) for Search Engines & Generative AI Graphs
    [
      'script',
      { type: 'application/ld+json' },
      JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': 'https://pakem.my.id/#website',
            'url': 'https://pakem.my.id/',
            'name': 'Pakem Framework',
            'description': 'Productivity · Performance · Safety · Simplicity. Native Rust fullstack web framework.',
            'publisher': {
              '@id': 'https://pakem.my.id/#organization'
            },
            'inLanguage': ['id-ID', 'en-US']
          },
          {
            '@type': 'Organization',
            '@id': 'https://pakem.my.id/#organization',
            'name': 'Pakem Framework Core Team',
            'url': 'https://pakem.my.id/',
            'logo': 'https://pakem.my.id/logo.png',
            'sameAs': [
              'https://github.com/pakem-rs',
              'https://crates.io/crates/pakem'
            ]
          },
          {
            '@type': 'SoftwareApplication',
            '@id': 'https://pakem.my.id/#software',
            'name': 'Pakem Framework',
            'operatingSystem': 'Linux, macOS, Windows',
            'applicationCategory': 'DeveloperApplication',
            'programmingLanguage': 'Rust',
            'softwareVersion': '1.13.0',
            'license': 'https://opensource.org/licenses/MIT',
            'description': 'Productivity · Performance · Safety · Simplicity. Menenun mahakarya perangkat lunak modern dengan ketelitian canting dan kekuatan pakem berkecepatan native Rust.',
            'url': 'https://pakem.my.id/',
            'downloadUrl': 'https://crates.io/crates/pakem',
            'author': {
              '@id': 'https://pakem.my.id/#organization'
            }
          }
        ]
      })
    ]
  ],

  themeConfig: {
    siteTitle: 'Pakem Framework',
    logo: '/logo.svg',
    
    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: 'Cari dokumentasi...',
                buttonAriaLabel: 'Cari dokumentasi'
              },
              modal: {
                noResultsText: 'Tidak ada hasil untuk',
                resetButtonTitle: 'Hapus pencarian',
                footer: {
                  selectText: 'untuk memilih',
                  navigateText: 'untuk navigasi',
                  closeText: 'untuk menutup'
                }
              }
            }
          }
        }
      }
    },

    nav: [
      { text: 'Panduan Awal', link: '/01_instalasi_dan_persyaratan' },
      { text: 'On-Premise', link: '/panduan_on_premise' },
      { text: 'Stabilitas & Keamanan', link: '/stabilitas_dan_keamanan' },
      { text: 'Showcase', link: '/showcase_dan_kontribusi' },
      {
        text: 'Ekosistem',
        items: [
          { text: 'Pakem Aurora Starter Kit', link: '/14_pakem_aurora_starter_kit' },
          { text: 'Pakem Live (Reactive UI)', link: '/13_pakem_live_server_driven_ui' },
          { text: 'WASM Plugins', link: '/06_wasm_sandbox_dan_plugin' },
          { text: 'Indonesian Script (.is)', link: '/07_indonesian_script' },
          { text: 'Pakem Telescope', link: '/11_observabilitas_dan_telescope' },
          { text: 'Whitepaper Benchmark', link: '/16_benchmark_dan_performance_whitepaper' },
        ]
      },
      { text: 'v1.12.0', link: 'https://github.com/pakem-rs/framework/releases' }
    ],

    sidebar: [
      {
        text: '🌟 Pengenalan & Persiapan',
        items: [
          { text: 'Tentang & Indeks Modul', link: '/README' },
          { text: '01. Persyaratan & Instalasi', link: '/01_instalasi_dan_persyaratan' },
          { text: '🏥 Panduan On-Premise & Pemula', link: '/panduan_on_premise' },
          { text: '🛡️ Stabilitas, Keamanan & Benchmark', link: '/stabilitas_dan_keamanan' },
          { text: '🏆 Showcase & Kontribusi', link: '/showcase_dan_kontribusi' },
        ]
      },
      {
        text: '🛣️ Fondasi Inti (The Basics)',
        items: [
          { text: '02. Routing & Middleware', link: '/02_routing_dan_middleware' },
          { text: '03. Controller & Unified Request', link: '/03_controller_dan_request' },
          { text: '05. Native Blade Template Engine', link: '/05_blade_template_engine' },
          { text: '📖 Buku Resep (PHP / JS → Pakem)', link: '/recipes' },
          { text: '📚 Kamus Rust & Cheat Sheet', link: '/kamus_dan_cheat_sheet' },
        ]
      },
      {
        text: '🗄️ Database & Pakem ORM',
        items: [
          { text: '04. Model, Query Builder & Factory', link: '/04_model_dan_eloquent_orm' },
          { text: '19. Advanced Pakem ORM, Observers & Seeding', link: '/19_advanced_eloquent_model_observers_dan_seeding' },
        ]
      },
      {
        text: '🛡️ Keamanan & Enterprise Safety',
        items: [
          { text: '08. Autentikasi Dual (Session + JWT)', link: '/08_autentikasi_dan_keamanan' },
          { text: '15. Enterprise Security & Zero-Panic', link: '/15_enterprise_security_dan_zero_panic' },
        ]
      },
      {
        text: '🎨 Official Starter Kits & UI',
        items: [
          { text: '14. Pakem Aurora Starter Kit', link: '/14_pakem_aurora_starter_kit' },
          { text: '13. Pakem Live (Reactive UI)', link: '/13_pakem_live_server_driven_ui' },
        ]
      },
      {
        text: '⚡ Fitur Lanjutan (Advanced)',
        items: [
          { text: '20. Pakem Tinker (Interactive REPL)', link: '/20_canting_tinker' },
          { text: '21. Dynamic WASM & Hot-Reload', link: '/21_wasm_plugins_hot_reload' },
          { text: '06. WASM Sandbox & Plugin', link: '/06_wasm_sandbox_dan_plugin' },
          { text: '07. Indonesian Script (.is)', link: '/07_indonesian_script' },
          { text: '09. Broadcasting & WebSocket', link: '/09_broadcasting_dan_websocket' },
          { text: '10. Queue Jobs & Scheduler', link: '/10_queue_jobs_dan_scheduler' },
          { text: '17. Universal Storage & Redis Suite', link: '/17_universal_storage_dan_redis_suite' },
          { text: '18. API-First & Testing Kit', link: '/18_api_first_openapi_swagger_dan_testing_kit' },
          { text: '11. Observabilitas & Telescope', link: '/11_observabilitas_dan_telescope' },
        ]
      },
      {
        text: '🤖 AI Ecosystem & Hardware Bridge',
        items: [
          { text: '22. AI Context & Agent Skills', link: '/22_ai_agent_context_and_skills' },
          { text: '28. Manifest, Doctor & MCP', link: '/28_manifest_doctor_dan_mcp' },
          { text: '23. Pakem Hardware Bridge', link: '/23_pakem_hardware_bridge' },
          { text: '24. Pakem Desktop Engine', link: '/24_pakem_desktop_engine' },
        ]
      },
      {
        text: '🧬 Polyglot System Cloning',
        items: [
          { text: '25. Polyglot System Cloning Suite', link: '/25_polyglot_system_cloning' },
        ]
      },
      {
        text: '📘 Examples & Tutorial Proyek',
        items: [
          { text: '26. KontakManajer (Auth + Forms + Upload)', link: '/26_tutorial_contact_manager' },
          { text: '27. Memahami Konsep Rust di Balik Pakem', link: '/27_memahami_konsep_rust' },
          { text: '29. Trait, Helper & Macro Rust', link: '/29_trait_helper_dan_macro_rust' },
        ]
      },
      {
        text: '🚀 Produksi & Pembuktian',
        items: [
          { text: '12. Deployment & DevOps', link: '/12_deployment_dan_devops' },
          { text: '16. Benchmark & Performance Whitepaper', link: '/16_benchmark_dan_performance_whitepaper' },
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/pakem-rs' }
    ],

    footer: {
      message: 'Dirilis di bawah Lisensi MIT. Crafted with Canting Precision, Built Native in Rust.',
      copyright: 'Copyright © 2026 Pakem Framework Core Team'
    },

    docFooter: {
      prev: 'Halaman Sebelumnya',
      next: 'Halaman Berikutnya'
    }
  }
})

