---
layout: ../layouts/AboutLayout.astro
title: "CV"
description: "CV of Argha Ray, Senior Software Engineer at Motorola Solutions. Backend, identity (IAM) and platform engineering in Java, Spring Boot, C#, TypeScript and Python. OAuth 2.0, Keycloak, PostgreSQL, high availability, AI agents."
---

# Argha Ray

Bengaluru, India

[argha.dev](https://argha.dev) · [GitHub](https://github.com/ArghaRay00) · [LinkedIn](https://www.linkedin.com/in/argha94)

*Last updated: December 2026* · [Download PDF](/argha-ray-cv.pdf)

---

Senior backend engineer with more than nine years in production systems, the last five at Motorola Solutions on the WAVE PTX push-to-talk service. Java and Spring Boot microservices, C# and ASP.NET Core, Python, REST APIs. Spent four years on the multi-tenant provisioning portal (.NET, Angular, AWS IoT, Lambda), then moved to the platform under it: identity and access management (OAuth 2.0, OpenID Connect, Keycloak, DPoP, Vault PKI), PostgreSQL backup tooling, and high-availability testing of a multi-site distributed system. Builds AI agent tooling alongside that work: MCP servers, agents with guard rules written as code, and a 24/7 personal agent with its own knowledge base. Looking for backend, platform or identity (IAM) roles, and for agent engineering work.

---

## Work Experience

### Senior Software Engineer, Motorola Solutions

**Aug 2021 to Present** · Bengaluru, India · Engineer to Senior (Aug 2023)

WAVE PTX is Motorola's subscription push-to-talk service. Five years across its provisioning portal, its serverless device cloud and, since 2026, the Kodiak platform underneath: identity, databases and multi-site test environments.

*740 Jira issues and 618 pull requests across seven repositories.*

**2026: Kodiak Platform (Identity, Databases, Multi-Site Environments)**

- **Identity and access management: certificate-based sign-in for push-to-talk clients (Java 21, Spring Boot, OAuth 2.0, OIDC, Keycloak, Vault PKI, GridGain):** Sole developer on the identity management (IDM) service side of a release initiative. A client that has logged in once receives a short-lived certificate, then 30-minute service tokens from its own site with no Keycloak call per token. Implemented certificate enrolment from a CSR, token issuance from a JWT client assertion with DPoP proof of possession (RFC 9449, RFC 7523), renewal, a public-key endpoint, revocation, and the shared token check for resource servers. Built a proof of concept of the full flow, wrote 15 gap stories and tracked 91 design questions with the architect. In review: 39 pull requests across four repositories, with 625 unit test cases in JUnit and Mockito.
- **Multi-site high availability (HA) testing and lab environments (Keycloak, RabbitMQ, GridGain, TimesTen, Consul, Vault, F5, Azure, Linux):** Ran HA tests on a three-site distributed deployment, built one Azure two-site setup from a snapshot and operated two more, with eight snapshot restores across four setups. Traced a RabbitMQ queue-declare hang to a federation-policy name match, a PostgreSQL data loss to a split brain and rewind, and a TimesTen recovery failure to a connection-limit change. Recovered a Vault after a test container overwrote its unseal keys, re-registering 153 AppRole secret IDs without a re-initialise. Fixed a TLS defect in the platform's TimesTen client code, merged to two release branches.
- **Environment and upgrade automation (Python, pytest, Azure DevOps pipelines):** Wrote a config-driven bring-up engine that starts a lab setup each morning, runs its health checks and posts the result to the team chat, plus a daily Jira defect digest for two teams. Built a Keycloak upgrade tool that validates the plan with a state machine, generates the inputs for the platform's upgrade framework and runs 17 checks after each window. Ran an eight-window upgrade and rollback cycle end to end on a lab setup (in review). Documented the recoveries as a 16-recipe runbook and three knowledge bases.
- **AI agents for platform tasks (Python, Model Context Protocol, GitHub Copilot):** Built four agents that GitHub Copilot calls over MCP, dry-run by default, with guard rules in code and 207 self-tests. One read 92 repositories in about eight minutes to report Spring Boot versions. Another moved a service repository from Spring Boot 3.5 to 4.1 and raised the result as a draft pull request. Two build on a colleague's script and a colleague's written procedure. Presented at the India site AI showcase.
- **PostgreSQL backup, restore and monitoring for Asset Manager (Python, PostgreSQL, pgBackRest, Patroni):** Built a Python wrapper around pgBackRest for backup, restore and multi-site restore on POSIX and S3 repositories, merged in May with over 230 unit tests. Benchmarked backup and restore up to 155 GB to size a 60 TB store of call recordings. Extended the platform stats collector with PostgreSQL KPIs for two database services.
- **Authorization Service (RBAC) and CAT (Java 17, Spring Boot, REST APIs, Maven):** Worked on the role-based access control microservice for the Kodiak platform: thirty-five resource types, with permissions encoded as two-bit fields in a hex ruleset. Added default role and permission provisioning on agency creation, a server-side visibility filter, the expired-request scheduler and audit log events on 19 REST endpoints, and fixed the Maven publish pipeline. Wrote an API test suite of 449 test methods covering all 20 endpoints. For CAT, built the external requests list API with pagination and search against the authorization service.
- **Universal Deployer (Bash):** Built a deployment tool for the team's shared test servers. Twenty commands including deploy, rollback, lock and audit, with per-user backups, health checks with auto-rollback, and config drift detection against a golden image.
- **Agentic engineering workshop:** Ran a two-session internal workshop on context engineering and agent-assisted development at a senior manager's request, with slide decks, speaker scripts and live demos.

**2025: OnePortal and Device Cloud Services**

- **WiFi Enterprise certificate management (ASP.NET Core, C#, Angular, SQL Server, AWS S3, Lambda, IoT Core):** Largest feature of the year, across the portal and the serverless device cloud. Designed the schema (four tables, including an audit log), built the certificate APIs (save to S3, replace with device remapping, expiry handling), and added a Lambda handler with an IoT topic rule that returns a pre-signed URL to the device. Shipped through dev, QA, UAT and production branches.
- **Licence renewal and expiry webhooks (ASP.NET Core, C#):** Built the webhook controller and handlers for contract-about-to-expire, renewed (full and partial) and expired-licence events for self-service renewal, including the EMEA cases.
- **Mototrbo R7 dual-mode devices and TLK25 add-on services (Angular, ASP.NET Core, C#, TypeScript):** Owned the OnePortal epics for both. For the R7: registration, a dual-mode flag with migration of existing devices, and region config. For the TLK25: EVA token generation through a Device Cloud Services API that an IoT rule triggers.
- **Bulk operations:** Bulk deactivation API and bulk corporate-name update, with a lookup API that CAT calls.
- **Production outage RCA (.NET, SQL Server, AWS CloudTrail):** Wrote the RCA for a two-hour portal outage, then reopened it a year later with CloudTrail and log evidence. The cause was dead connections left in the pool after a database connectivity fault, which an IIS worker recycle cleared.

**2023 to 2024: OnePortal Full-Stack**

Full-stack work on the multi-tenant provisioning portal: Angular frontend, ASP.NET Core backend, 90+ database entities.

- **Canada carrier switch (Telna to Wireless Logic):** Impact analysis, Wireless Logic client changes, a CSV-driven migration page for operators, production testing and migration support. Received a Moment Award.
- **Operator dashboard and gateway management:** Components and component groups, operator device list and edit, replace and SIM replace with role checks. UI and API for gateway listing, editing and actions.
- **Self-service SIM swap:** Single and bulk swap with CSV upload and validation.
- **Notification center and header bar:** Did the analysis for one notification center across OnePortal, CAT and UGW, built the OnePortal and UGW parts, and wrote the stories for the cross-app APIs.
- **SMP and subscriptions:** Licence association on activate and deactivate, subscription lookup, package upgrade and downgrade, and an SMP API stub tool for testing.
- **Okta and preferences design:** Server-side Okta token proofs of concept with ASP.NET and Angular, demoed to the lead and manager. Designed the user preferences API on Hangfire.
- **Platform upkeep:** .NET 8 upgrade of the portal, a CloudWatch logs API, rollback of service calls on a failed activate, deactivate or delete, and UI unit tests with Karma and Jasmine.

**2021 to 2022: OnePortal Ramp-Up**

- Migrated six MVNO carrier clients (BeQuick, Telna, IIJ, Cisco Jasper, Wireless Logic, HotMobile) and the Device Cloud Services client from .NET Framework 4.5.2 to .NET 5, and added the carrier layer's first unit tests.
- Opened the CAT and UGW admin portals from OnePortal through IIS URL Rewrite as a reverse proxy: a proof of concept in 2021, then both integrations. The browser stays on one origin, so neither portal needed CORS changes.
- Built the device listing UI and the device actions (WiFi, Bluetooth, APN, location, stun and unstun, radio wipe, restart, logs, firmware update), integrated with AWS IoT device shadows.
- Device cloning: Kodiak subscriber and group API changes, the cloning business layer, notifications and role support, and cloning at registration time.
- Entity Framework Unit of Work and a DbContext concurrency fix, session IDs in all logs, and a 5,000 subscriber load test that set the bulk-call limit.
- By the end of 2022: production deployments, code reviews, SIT and UAT support, and KT for new team members.

---

### Software Engineer, First American (India)

**Apr 2019 to Aug 2021** · Bengaluru, India · 2 yrs 5 mos

**Properties Team:**
- Piloted the project: set up structure, created quick POCs that helped shape the product
- Built property search via map click, address search, and APN search
- Integrated xUnit framework for unit testing across projects
- Developed GlobalNav, a JavaScript library consumed at runtime across applications
- Designed reports: Property Detail, School Information, Transaction History using ActiveReports

**Eagle-Status Team:**
- Extended multi-select dropdown, created custom drag-and-drop directives using DOM APIs
- Optimized AgGrid to load large row counts at startup
- Set up HMR (Hot Module Reloading) in Angular with .NET Core
- Fixed 20+ critical UI bugs that unblocked initial release

---

### Member Technical Staff, First American (India)

**Aug 2017 to Mar 2019** · Bengaluru, India · 1 yr 8 mos

- Built zip code property search, REST APIs for property data from DataTree
- Built adapter layer for WCF to DTAPI migration
- Saved ~$80K/year by implementing Static Street View instead of Panoramic View
- Wrote Terraform scripts for AWS infrastructure as part of cloud migration

---

### Technical Trainee, First American (India)

**Feb 2017 to Aug 2017** · Bengaluru, India · 7 mos

- Redesigned the UI using razor views and jQuery
- Introduced unit testing, increased test coverage by 20%
- Migrated the project from MVC to WebAPI

---

## Side Projects

### Vesper: Personal AI Agent

*Python, FastAPI, Claude API, SearXNG*

24/7 autonomous agent on a VPS. Telegram bot with cognitive architecture: seven modes of engagement, emotional signal detection, scheduled reviews, auto-research loops, wiki compilation. Guest web chat at [vesper.argha.dev](https://vesper.argha.dev/chat). Git-synced knowledge base (Helix) with 3,000+ markdown files. Docker on Oracle ARM VPS behind Cloudflare Tunnel.

### TVOD Streaming Platform

*NestJS, React, Shaka Player, Bunny Stream, PostgreSQL*

Transactional video-on-demand platform. Two versions: self-hosted HLS (zero cost) and Bunny Stream CDN with per-segment token auth. Stream session tracking, JWT auth, same-origin reverse proxy. Swapping the delivery layer required zero changes to auth, sessions, or the player.

### harnesskit: Agent Orchestration Framework

*TypeScript, Model-Agnostic*

Open-source framework extracting production agent patterns into reusable modules: tool registry, permission engine, query loop, context manager with cache-aware compaction, agent spawner, hook system, and model router. Three intelligence levels (rule-based with no model, hybrid with a local model, full agent with a cloud model) share one architecture.

### jobtrack-autopilot: Job-Search Autopilot

*Python, Anthropic API, Gmail API, SQLite*

Personal job-search autopilot. Gmail in, classified pipeline out, Telegram in your pocket. Haiku-driven classification with salary extraction, JD fit scoring (1-10 vs candidate profile), ghost detection with idempotent nudge drafts (max 2/thread), leave-aware interview slot generator, draft preview with inline approve/reject. Runs unattended on an Oracle ARM VPS and never auto-sends. Open-sourced after running for months on the live job hunt.

### Helix: Personal Knowledge System

*Markdown, Git, Python*

Structured knowledge base that replaced a vector database. Four-layer architecture: immutable raw sources, active goals/decisions/journal, personal context, and cognitive architecture. Git-synced across MacBook, GitHub, and VPS.

### Jira Ticket Creator

*JavaScript, VS Code Extension API, Copilot LM API*

Zero-dependency VS Code extension for creating Jira tickets with AI. Single and bulk ticket creation. Cookie auth for enterprise Jira behind SSO/IAP. Distributed to team via GitHub Releases.

### OnlineExam

*.NET 9, Clean Architecture, PostgreSQL*

College project rewritten a decade later: Carter endpoints, MediatR CQRS, EF Core 9, xUnit, GitHub Actions CI. Twenty-plus endpoints with auto-grading.

### argha.dev

*Astro, Tailwind CSS, Cloudflare Pages*

Personal blog and portfolio. Technical writing on streaming architecture, agent memory systems, and infrastructure.

---

## Technical Skills

- **Languages:** Java (17, 21), C#, TypeScript, JavaScript, Python, Bash, SQL
- **Backend:** Spring Boot, ASP.NET Core, .NET 8, Entity Framework, NestJS, Node.js, FastAPI, REST APIs, Microservices
- **Identity (IAM):** OAuth 2.0, OpenID Connect (OIDC), DPoP, JWT, SSO, RBAC, X.509 and PKI, Keycloak, Okta, HashiCorp Vault
- **Data & Messaging:** PostgreSQL (pgBackRest, Patroni), SQL Server, Oracle TimesTen, GridGain (Apache Ignite), DynamoDB, Redis, RabbitMQ, Kafka
- **Cloud & Infra:** AWS (Lambda, IoT Core, S3, API Gateway, CloudWatch), Azure, Docker, Podman, Linux (RHEL), Consul, F5, Cloudflare, CI/CD (Azure DevOps, GitHub Actions)
- **Testing:** JUnit, Mockito, pytest, xUnit, Karma, Jasmine, Postman
- **Frontend:** Angular, React
- **Agent Engineering:** AI Agents, LLM, Generative AI, Model Context Protocol (MCP), Tool Orchestration, Context Engineering, Prompt Engineering, RAG, Claude Code, GitHub Copilot
- **Practices:** Distributed Systems, High Availability, System Design, Root Cause Analysis, Production Support, Agile

---

## Education

**B.E. Computer Science**, Atria Institute of Technology (now Atria University), Bengaluru · 2012 to 2016

First Class with Distinction

**Certifications:** AWS Technical Essentials · Architecting On AWS

---

## Publications

### Crop disease classification using texture analysis

*2016 IEEE International Conference on Recent Trends in Electronics, Information & Communication Technology (RTEICT)*

Image processing for sunflower crop disease detection using k-means clustering and ML classifiers (KNN, SVM, Naive Bayes, Logistic Regression). Accepted to IEEE Xplore.

[ieeexplore.ieee.org/document/7807942](https://ieeexplore.ieee.org/document/7807942)

---

## Achievements

- **Moment Award:** Motorola Solutions, 2026. Recognized by the India R&D Site Head for building the AuthZ API test suite (400+ test cases, 100% endpoint coverage), developing deployment tooling, and enabling the team through engineering training.
- **Moment Award:** Motorola Solutions, 2023. For Telna to WirelessLogic carrier transition for 10L+ customers.
- **IPR Analysis:** Identified 7 patent candidates from the OnePortal and DCS codebases (2026).
- **Quarterly Awards:** Best performance Q3 2018, Q4 2020 at First American.
- **Tech Talk Finalist:** Blockchain Transactions (2018), Home Warranty via IoT (2019) at First American.
- **International Informatics Olympiad:** State rank 52, Olympiad rank 771.
