---
layout: ../layouts/AboutLayout.astro
title: "About"
description: "Argha Ray, backend engineer in Bangalore with more than nine years of experience, five of them at Motorola Solutions. Sign-in, PostgreSQL, multi-site test environments and AI agents."
---

I'm Argha, a backend engineer in Bangalore with more than nine years of experience.

The last five years have been at **Motorola Solutions**, on a push-to-talk service called WAVE PTX. The first four went into the portal for setting up customers and their devices, and the cloud service that manages those devices. Since 2026 the work has been on the platform underneath: how clients sign in, how a large PostgreSQL service is backed up, and the test environments that run across several sites. The part I enjoy most is tracing a failure across services until the cause is one specific thing.

AI agents are the other part of the work. At Motorola Solutions, they run from GitHub Copilot and handle platform tasks, such as moving a service to a new Spring Boot version. Outside work, the main project is [Vesper](https://vesper.argha.dev/chat), an agent that runs on my own server.

For the full professional record, see my [CV](/cv).

---

## Projects

**[Vesper](https://vesper.argha.dev/chat)** is a personal AI agent that runs all day on a small server. It answers on Telegram, searches my notes and the web, and has a public chat where visitors can ask about my work.

*Python, FastAPI, Claude API, SearXNG*

**Streaming platform** lets people rent a film and watch it online. The first version served video from a free server. The second uses a video delivery network, with the same login and player. The [write-up](/posts/streaming-video-on-a-zero-dollar-server) covers both.

*NestJS, React, Shaka Player, PostgreSQL*

**[harnesskit](https://github.com/ArghaRay00/harnesskit)** is an open-source framework for building AI agents. It handles tool calls, permissions, memory limits and the choice of model. An agent can use a cloud model, a local model, or rules with no model.

*TypeScript*

**[jobtrack-autopilot](https://github.com/ArghaRay00/jobtrack-autopilot)** reads recruiter emails, sorts them by company and stage, and drafts replies. Every draft waits for approval on Telegram, and nothing is sent automatically.

*Python, Anthropic API, Gmail API, SQLite*

**Helix** is the set of notes that Vesper reads. It is plain Markdown files in Git, and it replaced a vector database. The [write-up](/posts/giving-an-ai-agent-memory-that-survives-the-session) explains the design.

*Markdown, Git, Python*

**[Jira Ticket Creator](https://github.com/ArghaRay00/jira-ticket-creator)** is a VS Code extension that creates Jira tickets, one at a time or in bulk, with summaries drafted by Copilot. It works with company Jira servers behind single sign-on.

*JavaScript, Copilot LM API*

**[OnlineExam](https://github.com/ArghaRay00/OnlineExam)** is a college project for online exams, rewritten ten years later in .NET 9.

*.NET 9, EF Core 9, PostgreSQL, xUnit*

---

## What I work with

**Languages:** Java, C#, TypeScript, Python, Bash, SQL

**Backend:** Spring Boot, ASP.NET Core, NestJS, FastAPI

**Identity & Security:** OAuth 2.0, OIDC, DPoP, Keycloak, Okta, HashiCorp Vault

**Data & Messaging:** PostgreSQL, SQL Server, TimesTen, GridGain, DynamoDB, RabbitMQ, Kafka

**Cloud & Infra:** AWS (Lambda, IoT Core, S3), Azure, Docker, Consul, Cloudflare, GitHub Actions, Azure DevOps

**Frontend:** Angular, React

**Agent Engineering:** Claude Code, Prompt Engineering, Context Engineering, MCP Servers, Tool Orchestration

---

Based in Bangalore (IST / UTC+5:30).

[GitHub](https://github.com/ArghaRay00) · [LinkedIn](https://www.linkedin.com/in/argha94) · [X](https://x.com/argharay94)
