---
layout: ../layouts/AboutLayout.astro
title: "About"
description: "Argha Ray, backend engineer with more than nine years in production systems, five of them at Motorola Solutions. Identity, PostgreSQL and multi-site platform work, plus agent tooling. Based in Bangalore."
---

I'm Argha, a backend engineer in Bangalore. I've spent more than nine years building things that run in production.

Five of those years have been at **Motorola Solutions**, on the systems behind its push-to-talk service. I started on the provisioning portal and the device cloud (C#, Angular, AWS IoT). In 2026 I moved to the platform underneath: certificate-based sign-in on Keycloak, PostgreSQL backup tooling, and the multi-site test environments that other teams depend on. I've written Java, C#, TypeScript, Python and Bash along the way. The part I enjoy most is tracing a failure across services until the cause is one specific thing.

I also build agent tooling: MCP servers, agents with guard rules written as code, and the knowledge systems they read from. I run a [24/7 autonomous agent](https://vesper.argha.dev/chat) with its own cognitive architecture, and I'm extracting those patterns into an open-source framework.

For the full professional record, see my [CV](/cv).

---

## Projects

**[Vesper](https://vesper.argha.dev/chat)** — a personal AI agent that runs 24/7 on a VPS. Telegram bot with a cognitive architecture — seven modes of engagement, emotional signal detection, scheduled reviews, auto-research loops, wiki compilation. Guest web chat where anyone can talk to it about me. Git-synced knowledge base with 3,000+ markdown files.

*Tech: Python, FastAPI, Claude API, SearXNG*

**Streaming Platform** — TVOD platform for on-demand movie rentals. Built two versions — self-hosted HLS on a free Oracle VPS (zero cost) and Bunny Stream CDN with per-segment token auth. Swapping the delivery layer required zero changes to auth, sessions, or the player. I wrote about the [full journey](/posts/streaming-video-on-a-zero-dollar-server).

*Tech: NestJS, React, Shaka Player, PostgreSQL*

**[harnesskit](https://github.com/ArghaRay00/harnesskit)** — agent orchestration framework. Tool registry, permission engine, query loop, context manager with cache-aware compaction, agent spawner, hook system, model router. Three intelligence levels — rule-based (no model, $0), hybrid (local model), full agent (cloud model) — same architecture across all three.

*Tech: TypeScript, model-agnostic*

**[jobtrack-autopilot](https://github.com/ArghaRay00/jobtrack-autopilot)** — personal job-search autopilot. Gmail OAuth in, classified pipeline out, Telegram in your pocket. Haiku-driven classification, JD fit scoring, ghost detection with idempotent nudge drafts, leave-aware slot generator, draft preview with inline approve/reject. Runs unattended on a small VPS. Never auto-sends — drafts only.

*Tech: Python, Anthropic API, Gmail API, SQLite, Cloudflare*

**[Helix](https://github.com/ArghaRay00/helix)** — personal knowledge system that replaced a vector database. Four-layer architecture of markdown files, git-synced across devices. Powers Vesper's memory. I wrote about [the design](/posts/giving-an-ai-agent-memory-that-survives-the-session).

*Tech: Markdown, Git, Python*

**[OnlineExam](https://github.com/ArghaRay00/OnlineExam)** — college project rewritten a decade later in .NET 9. Twenty-plus endpoints with auto-grading.

*Tech: .NET 9, Clean Architecture, Carter, MediatR, EF Core 9, PostgreSQL, xUnit, GitHub Actions CI*

**[Jira Ticket Creator](https://github.com/ArghaRay00/jira-ticket-creator)** — VS Code extension for creating Jira tickets with AI. Cookie auth for enterprise Jira behind SSO/IAP.

*Tech: JavaScript, Copilot LM API*

**[argha.dev](https://argha.dev)** — this site.

*Tech: Astro, Tailwind CSS, Cloudflare Pages*

---

## What I work with

**Languages:** Java, C#, TypeScript, Python, Bash, SQL

**Backend:** Spring Boot, ASP.NET Core, NestJS, FastAPI

**Identity & Security:** OAuth 2.0, OIDC, DPoP, Keycloak, Okta, HashiCorp Vault

**Data & Messaging:** PostgreSQL, SQL Server, TimesTen, GridGain, DynamoDB, RabbitMQ, Kafka

**Cloud & Infra:** AWS (Lambda, IoT Core, S3), Azure, Docker, Consul, Cloudflare, GitHub Actions, Azure DevOps

**Frontend:** Angular, React — I can build UIs but my heart is in the backend

**Agent Engineering:** Claude Code, Prompt Engineering, Context Engineering, MCP Servers, Tool Orchestration

---

Based in Bangalore (IST / UTC+5:30).

[GitHub](https://github.com/ArghaRay00) · [LinkedIn](https://www.linkedin.com/in/argha94) · [X](https://x.com/argharay94)
