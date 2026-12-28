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

Senior backend engineer with more than nine years of experience, the last five at Motorola Solutions on WAVE PTX, a push-to-talk service. Works in Java and Spring Boot, C# and ASP.NET Core, and Python. Current work is sign-in and identity (OAuth 2.0, OpenID Connect, Keycloak), PostgreSQL backups, and high-availability testing of a system that runs across several sites. Also builds AI agents, at work and in open source. Looking for backend, platform, identity (IAM) or agent engineering roles in Bangalore, Kolkata or remote.

---

## Work Experience

### Senior Software Engineer, Motorola Solutions

**Aug 2021 to Present** · Bengaluru, India · Engineer to Senior (Aug 2023)

WAVE PTX is Motorola's subscription push-to-talk service. Four years on its portal and device cloud, and since 2026 on the platform underneath.

**2026: Platform**

- **Sign-in for push-to-talk clients.** After one normal login, a client signs in with a short-lived certificate and gets its tokens from its own site, without a call to the central login server each time. Sole developer on the identity service side, from proof of concept to code. In review. (Java 21, Spring Boot, OAuth 2.0, OIDC, DPoP, Keycloak, Vault PKI, GridGain)
- **PostgreSQL backup and restore.** Built the backup tool for a database service planned to hold about 60 TB, with restore to one site or several. Ran the benchmarks used for sizing. Merged. (Python, pgBackRest, Patroni, S3)
- **Multi-site test environments.** Ran the high-availability tests on a three-site deployment and traced failures across the login, messaging and database services. Built a tool that starts the lab setups each morning, checks them and posts the result to the team. (Python, Keycloak, RabbitMQ, TimesTen, Consul, Vault, F5, Azure, Linux)
- **Keycloak upgrades.** Built a tool that checks the upgrade plan, drives the upgrade and rollback, and verifies the system after every step. Ran the full cycle on a lab setup. In review. (Python, Azure DevOps)
- **AI agents for platform tasks.** The agents run from GitHub Copilot. One reports which Spring Boot version each repository uses. Another upgraded a service from Spring Boot 3.5 to 4.1 and raised a draft pull request. Changes run as a dry run by default. (Python, MCP)
- **Authorization Service.** Each new agency gets its default roles and permissions when it is created, and changes are written to the audit log. (Java 17, Spring Boot, RBAC, REST APIs)
- **Deployment tool for shared test servers.** It locks a server during a deployment, checks its health afterwards and rolls back if the check fails. (Bash)
- **Workshop.** Ran an internal workshop on context engineering and agent-assisted development, at a senior manager's request.

**2021 to 2025: Portal and Device Cloud**

- **WiFi certificates for devices.** Administrators manage the certificates in the portal, and devices download them from the cloud. Designed the database schema and built the APIs and the device download. (C#, ASP.NET Core, Angular, SQL Server, AWS S3, Lambda, IoT Core)
- **Carrier change in Canada.** Built the page operators used to move devices to the new carrier, tested it in production and supported the migration. Moment Award, 2023.
- **Licence renewal.** The portal updates a customer's licence when a contract is renewed, about to expire or expired. Built the webhooks that receive those events. (ASP.NET Core, C#)
- **SIM swap.** Customers can replace SIMs themselves, one at a time or from a file.
- **Device management.** Built the device list and remote actions such as restart, location and firmware update. (Angular, ASP.NET Core, AWS IoT)
- **Upgrades.** Moved the clients for six mobile carriers from .NET Framework to .NET 5, and later the portal to .NET 8.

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
- Introduced unit testing to the project
- Migrated the project from MVC to WebAPI

---

## Side Projects

- **[Vesper](https://vesper.argha.dev/chat):** a personal AI agent that runs all day on a small server. It answers on Telegram, searches notes and the web, and has a public chat for visitors. (Python, FastAPI, Claude API, Docker)
- **[harnesskit](https://github.com/ArghaRay00/harnesskit):** an open-source framework for building AI agents with a cloud model, a local model, or rules and no model. (TypeScript)
- **[jobtrack-autopilot](https://github.com/ArghaRay00/jobtrack-autopilot):** reads recruiter emails, sorts them and drafts replies for approval. Open source. (Python, Gmail API, SQLite)
- **Streaming platform:** online film rental, with video served first from a single server and later from a video delivery network. (NestJS, React, PostgreSQL)
- **[Jira Ticket Creator](https://github.com/ArghaRay00/jira-ticket-creator):** a VS Code extension that creates Jira tickets, one at a time or in bulk. (JavaScript, Copilot LM API)
- **[OnlineExam](https://github.com/ArghaRay00/OnlineExam):** a college project for online exams, rewritten ten years later. (.NET 9, EF Core, PostgreSQL)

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

- **Moment Award:** Motorola Solutions, 2026. Recognized by the India R&D Site Head for the Authorization Service API tests, the deployment tool and engineering training for the team.
- **Moment Award:** Motorola Solutions, 2023. For the carrier change in Canada.
- **IPR Analysis:** Identified 7 patent candidates from the OnePortal and DCS codebases (2026).
- **Quarterly Awards:** Best performance Q3 2018, Q4 2020 at First American.
- **Tech Talk Finalist:** Blockchain Transactions (2018), Home Warranty via IoT (2019) at First American.
- **International Informatics Olympiad:** State rank 52, Olympiad rank 771.
