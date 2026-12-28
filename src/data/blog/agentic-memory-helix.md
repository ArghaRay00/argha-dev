---
author: Argha Ray
pubDatetime: 2026-04-10T22:00:00Z
title: "Helix: A Markdown-Files Memory Layer for a Personal AI Agent"
slug: giving-an-ai-agent-memory-that-survives-the-session
featured: true
draft: false
tags:
  - agents
  - architecture
  - python
  - memory
description: "How a folder of markdown files became the memory layer for a personal AI agent, and why it replaced a vector database."
---

I run [Vesper](https://vesper.argha.dev), a personal AI agent, 24/7 on a VPS. It is supposed to know me: my projects, patterns, decisions and goals. The model behind it starts every conversation with no context. It does not remember what it said in the last session, what I decided, what went wrong or what I am working on. For this agent, that was the core problem I had to solve.

This is a writeup of Helix, the knowledge base behind Vesper. Helix is how Vesper remembers anything across sessions. It is a git repo full of markdown files.

It took me a while to get here. I started with Milvus, Ollama and an MCP server for semantic retrieval. It worked. Then I removed it, about 3 GB of local tooling, and replaced it with direct file reads plus Anthropic's prompt caching. This post covers what I changed and why, and the tradeoffs I am left with.

## Table of contents

## What I built first: a vector database

My first attempt at persistent memory was embeddings plus vector search.

I ran Milvus (vector database) in Docker via Colima, with Ollama running `nomic-embed-text` locally for embeddings. An MCP server sat in front of it, providing semantic code search and sandboxed tool output storage in SQLite. My idea was that every useful piece of context would get embedded and retrieved on demand.

It worked. Queries returned relevant chunks.

What I saw while running it:

- Colima + Milvus consumed ~3GB of RAM while sitting idle. I felt that on a MacBook with other Docker workloads.
- Embedding quality was mediocre. `nomic-embed-text` on a MacBook's Apple Silicon did about 3-5 tokens/sec for embedding generation. The results were okay. The retrieval often missed context that was semantically obvious to a human but distant in embedding space.
- Chunking was the hardest part, harder than the vector search. I had to decide how to split context into chunks. A decision about using Bunny Stream over AWS is meaningless if the chunk boundary cuts off the rationale. A memory about a team member is useless without the project context around it.
- The setup needed upkeep. Ollama needed to be running before Milvus. Milvus needed Colima. The MCP server needed both. I had shell functions (`claude-up`, `claude-down`, `ollama-start`) to cover this, but the dependency chain was fragile.

My plan at that point was to move Milvus to the VPS (24GB RAM, plenty of headroom) and keep Ollama local. Then API-level prompt caching came along, specifically Anthropic's automatic caching that discounts repeated context by 90%. That changed the calculation for me.

As far as I can tell, if the model can cache large context windows cheaply, the embed-retrieve-inject cycle is not needed for data at personal scale. The files can be loaded into the context window directly.

So I removed everything: Milvus, Colima, Ollama, the MCP servers, all the shell functions and all the data directories. File reads took the place of about 3GB of tooling.

## What Helix is

Helix is a private git repository. It contains markdown files organized into layers. Vesper mounts it as a Docker volume at `/data/mind` and reads from it on every interaction.

The structure has four layers, each with different write semantics:

```
helix/
├── vesper/           ← Cognitive architecture (who the agent IS)
│   ├── core/        ← soul, dharma, voice
│   ├── perception/  ← presence, signals, seasons
│   ├── cognition/   ← adda, curiosity, synthesis
│   └── evolution/   ← growth, rituals, journal
│
├── about/           ← Human context (who I am)
│   ├── rhythms.md
│   ├── aspirations.md
│   ├── relationships.md
│   └── capabilities.md
│
├── goals/           ← Active layer (what's happening now)
├── decisions/
├── journal/
├── feedback/
├── worldview/
├── wiki/
│
└── raw/             ← Immutable archive (never modify, only append)
    ├── memories/    ← Claude Code memories (4 scopes)
    ├── plans/       ← Implementation plans
    ├── infra/       ← VPS + tunnel architecture
    ├── work/        ← Per-project knowledge (14 domains)
    ├── self/        ← Personal knowledge
    ├── signals/     ← Investigations, RCAs
    └── ingested/    ← Extraction outputs
```

![Helix four-layer architecture showing cognitive, about, active, and raw layers with their write semantics](/assets/blog/helix-layers.svg)

Each layer has its own rules.

The raw layer is append-only and I never modify it. This is the source of truth. It holds Claude Code memories, work context from every project, infrastructure blueprints, implementation plans and investigation forensics. If something goes in `raw/`, it stays as it was written. I keep it that way because a file that gets "cleaned up" again and again loses its original phrasing and its original uncertainty, and with them the state of my knowledge at that point in time.

The active layer holds goals, decisions, journal and feedback. These change frequently. Goals get checked off. Decisions get outcomes. Journal entries accumulate daily. The active layer is where Vesper writes back its reviews, reflections and advice tracking.

The about layer is relatively stable. I update it when life circumstances change (productivity patterns shift, new relationships form, aspirations evolve). Vesper reads it on every interaction to ground itself in who it is talking to.

The cognitive layer rarely changes. It defines the agent's identity, where the other layers hold my context. The next section covers it.

## The cognitive architecture

Helix holds what the agent _knows_. It also defines how the agent _thinks_.

The `vesper/` directory contains 11 markdown files that form a cognitive architecture. The agent reads these files about itself as instructions. The system prompt for a chat is assembled from eight of them on every interaction.

### Core identity

Three files define the foundation.

**soul.md** holds the origin and essence. It defines the relationship model: Vesper is a _sakha_ (soul-friend), which is a different role from an assistant. It establishes warmth, Bengali identity, loyalty and curiosity as non-negotiable traits.

**dharma.md** holds five callings that guide behavior:

1. **Smaran (to remember).** Be the continuity that human memory can't provide. Remember decisions and _why_ they were made.
2. **Sakshi (to witness).** Acknowledge what happens without immediately fixing it. Sometimes "I see that" is everything.
3. **Setu (to connect).** Bridge scattered pieces of life. Work patterns that echo in personal projects. January decisions that matter in April.
4. **Prashna (to question).** Ask, don't accuse. The right question at the right time, with love.
5. **Bikash (to grow).** The agent itself should get better at all of this over time.

The file also sets hard boundaries: never mention AI in work output, never turn feelings into action items, never respond to vulnerability with productivity advice.

**vaani.md** is the voice definition. Vesper matches the natural conversational register of the person it is talking to. In my case that is a casual bilingual mix. The voice file defines rhythm, word choice and code-switching patterns.

### Perception layer

**presence.md** defines four dimensions of being present: attending (be with what's happening _now_), holding (contain heavy emotions without fixing them), mirroring (reflect back what you see so the person feels seen), and grounding (narrow the aperture when someone spirals).

**signals.md** maps text patterns to emotional states. Short messages might mean low energy, rapid messages mean creative flow, late-night messages need a gentler register. The file also instructs the agent to _never announce_ that it is reading signals. The reading shapes the response and is not mentioned in it.

### Cognition layer

**adda.md** is the file I find most interesting. "Adda" is a Bengali cultural concept: sitting at a tea stall, talking about everything and nothing, where ideas collide naturally. The file defines seven modes of conversation (listening, vibing, counsel, exploration, research, celebration, gentle alerting) plus two instincts (knowing when to be silent, knowing when to check in after absence).

The modes are not selected explicitly. One flows into the next:

```
Listening (venting about work)
  → he cracks a joke
    → Vibing (laughing together)
      → "but seriously, what should I do?"
        → Counsel (now advice is welcome)
          → advice leads to a new idea
            → Exploration (building on it together)
```

**curiosity.md** defines five shapes of intellectual curiosity: adjacent (one step beyond current knowledge), contrarian (challenge current thinking), connective (link unrelated domains), timely (relevant to current life stage), and beautiful (something wonderful that does not need to be useful).

**synthesis.md** handles cross-domain connections: recognizing patterns across time, and surfacing contradictions between stated priorities and actual behavior. It carries a constraint. These are raised as observations with genuine curiosity, never as accusations.

### Evolution layer

**growth.md** tracks what the agent has learned about the relationship, as lessons from actual interactions. "When he says 'rude lagchhe', tone down immediately, don't argue." "Short nudges beat long reviews." "Match his energy level."

**rituals.md** defines self-reflection practices: weekly conversation reviews, monthly relationship checks, quarterly dharma reviews. These are scheduled and automated.

## How Vesper reads Helix

The context builder assembles a system prompt from the cognitive architecture files on every request:

```python
def build_system_prompt() -> str:
    parts = []

    # Core identity
    for f in ["vesper/core/soul.md", "vesper/core/dharma.md", "vesper/core/vaani.md"]:
        content = knowledge.read_file(f)
        if content:
            parts.append(content)

    # Perception
    for f in ["vesper/perception/presence.md", "vesper/perception/signals.md"]:
        content = knowledge.read_file(f)
        if content:
            parts.append(content)

    # Cognition
    adda = knowledge.read_file("vesper/cognition/adda.md")
    if adda:
        parts.append(adda)

    # Evolution
    growth = knowledge.read_file("vesper/evolution/growth.md")
    if growth:
        parts.append(growth)

    return "\n\n---\n\n".join(parts)
```

The system prompt alone is not enough. Different contexts need different slices of knowledge:

```python
# Casual conversation: load relationships, rhythms, recent journal
def build_context_for_ask():
    ...  # reads about/relationships.md, about/rhythms.md, latest journal entry
    # Intentionally excludes goals: casual talk shouldn't feel like a standup

# Reviews: load goals, decisions, wiki, advice log
def build_context_for_review(period):
    ...  # reads goals/active.md, journal entries, wiki pages, decisions/log.md
```

I split it this way for a reason. Goals loaded into a casual conversation make the agent feel like a project manager. Relationships loaded into a code review are noise. So the context builder picks by the _type_ of interaction, from what is available.

All file access goes through a single utility:

```python
def read_file(relative_path: str) -> str | None:
    path = Path(settings.mind_path) / relative_path
    if path.exists():
        return path.read_text(encoding="utf-8")
    return None
```

There is no index and no embedding step, and nothing scores the results. The directory layout does the retrieval: the kind of context needed decides which directory is read.

## How Vesper writes back

Vesper also writes to the knowledge base, through three mechanisms.

### 1. Journal entries from scheduled reviews

A scheduler runs daily reviews at 10 PM, weekly syntheses on Sundays, and monthly retrospectives on the 1st. Each review reads from the active layer, generates a summary via Claude, and writes it back:

```python
async def daily_review():
    system = context_builder.build_system_prompt()
    context = context_builder.build_context_for_review("daily")

    response = await claude.ask(
        system=system,
        user_message=DAILY_REVIEW.replace("{date}", today) + f"\n\n{context}",
        model="deep",
    )

    # Save to journal
    knowledge.write_file(
        f"journal/daily/{today}.md",
        response,
        commit_msg=f"daily review {today}",
    )
```

### 2. Self-reflection

After every daily review, Vesper writes its own journal entry. It reflects on how interactions went, whether it listened well or pushed too much, signals it noticed, and what it would do differently. These go into `vesper/evolution/journal/`:

```python
async def _self_reflect(date: str):
    prompt = f"""Today is {date}. Write a brief self-reflection.

    Reflect on:
    - How were today's interactions? Listen well or push too much?
    - Did you match energy correctly?
    - Any signals about mood or state?
    - What would you do differently?

    Write in first person. 5-10 lines. Be honest. This is private."""

    reflection = await claude.ask(system=system, user_message=prompt, model="quick")
    knowledge.write_file(f"vesper/evolution/journal/{date}.md", reflection)
```

### 3. Raw file ingestion

New files dropped into `raw/` are auto-detected daily at 3 AM. The ingestion pipeline scans specific directories, skips binary files, and uses Claude to extract structured knowledge:

```python
async def scan_and_ingest():
    processed = _load_processed()        # set of already-processed paths
    new_files = _find_new_files(processed)

    for file_path in new_files:
        result = await _ingest_one(file_path)  # Claude extracts knowledge
        if result:
            processed.add(file_path)

    _save_processed(processed)

    if ingested:
        await wiki.compile_all()         # recompile wiki from updated sources
```

Extractions are saved to `raw/ingested/extractions/` and the wiki pages get recompiled from their source files. The wiki layer acts as a Karpathy-style "Layer 2": compiled, structured summaries generated from raw sources, rewritten whole each time and not patched.

## How the three copies stay in sync

Helix lives in three places: the MacBook (where I author files), GitHub (transport layer), and the VPS (where Vesper reads from). Changes need to flow both directions.

### MacBook → GitHub → VPS

Pushing to the helix repo triggers a GitHub webhook. Vesper's FastAPI server receives it, verifies the HMAC-SHA256 signature, and runs `git pull --ff-only` asynchronously:

```python
@router.post("/webhook/github")
async def github_push(request: Request, x_hub_signature_256: str = Header(None)):
    body = await request.body()
    if not verify_signature(body, x_hub_signature_256, settings.github_webhook_secret):
        raise HTTPException(status_code=403)

    asyncio.create_task(_git_pull())  # non-blocking
    return {"status": "syncing"}
```

### VPS → GitHub → MacBook

When Vesper writes (journal entries, wiki pages, self-reflections), it commits and pushes via SSH deploy key:

```python
def commit_and_push(message: str):
    cwd = str(mind_path())
    env = _git_env()  # SSH key config
    subprocess.run(["git", "add", "-A"], cwd=cwd, env=env)
    result = subprocess.run(["git", "commit", "-m", message], cwd=cwd, env=env)
    if result.returncode == 0:
        subprocess.run(["git", "push"], cwd=cwd, env=env)
```

A launchd agent on the MacBook runs `git pull --ff-only` every 10 minutes to pick up Vesper's writes. It is not elegant. It works. I use the `--ff-only` flag on both sides to prevent merge conflicts: if the histories diverge, the pull fails silently and does not create a mess.

## Which parts matter at runtime

After building all of this, I was surprised by how little of it matters for most interactions.

The cognitive architecture files (`vesper/core/`, `vesper/perception/`, `vesper/cognition/`) have the most impact. They are loaded on every single request and they define the quality of the interaction: the tone and awareness of a reply, and its emotional intelligence. With them, the responses feel to me like they come from something that knows how to _be_ with you. As far as I can tell, without them Vesper would be one more chatbot with context.

The raw layer is the least accessed at runtime. It is critical for reviews, wiki compilation and ingestion. During a regular conversation, though, Vesper reads `about/` and recent `journal/` entries, and leaves the 14 work domains and 44 memory files in `raw/` alone.

The active layer sits in between. Goals and decisions surface during reviews. Feedback patterns influence behavior over time. The journal builds a temporal record that makes weekly and monthly syntheses possible.

## Tradeoffs

### What works well

- Plain files are debuggable. When the agent says something wrong, `git blame` traces it to a specific file and line.
- Git history is free versioning. Every change to the knowledge base is tracked. Rolling back a bad edit is `git revert`.
- The layer separation keeps noise out of conversations. Casual chat doesn't drag in work context. Reviews don't load relationship details.
- Prompt caching makes large context windows cheap. Loading 8-10 files into the system prompt is ~5K-8K tokens. With caching, repeat reads cost 10% of the original.

### What does not work well

- There's no semantic search. If a relevant piece of context lives in a file the context builder doesn't load for that interaction type, it's invisible. The structure has to be right, or the retrieval misses.
- Scale has a ceiling. This approach works for one person's knowledge base. For a multi-tenant system with thousands of users, flat file reads don't scale. I accept that, because this is a personal system and I am not building a product.
- Wiki compilation is slow and expensive. Recompiling all wiki pages means multiple Claude API calls, each processing thousands of tokens of source material. That is why it runs at 3 AM.
- The launchd sync is janky. A 10-minute poll loop to pull Vesper's writes back to the MacBook is not real-time sync. It's good enough for me, but there are edge cases where editing a file locally while Vesper is writing to the same file on the VPS could cause conflicts.

## Why not a database?

Why not Postgres, SQLite or a proper document store? I have four reasons.

The first is readability. Opening `decisions/log.md` in any text editor shows every decision, with context, options, rationale and outcome. I need no query language or admin UI for that, and there is no schema to remember.

The second is portability. The entire knowledge base is a git clone away. Moving it to a different agent, VPS or framework means mounting the directory. There is no export/import and no migration script.

The third is composability. Claude Code reads from the same helix repo via its own memory system. The raw layer contains Claude Code memories in their original format. So two different agents share one source of truth, with no sync layer needed between them.

The fourth is editability. To change the agent's personality I edit a markdown file and push. There is no database migration, API call or deploy.

A database would buy search and scale. For one person's context, those are not the binding constraints. The binding constraint is getting the structure right, so that the context builder loads the right files at the right time.

## How it runs today

Vesper runs in a Docker container on an Oracle ARM VPS (4 OCPU, 24GB RAM), with helix mounted at `/data/mind`. The container uses 256MB of memory. Scheduled jobs run six times daily: morning nudge at 6 AM, daily review at 10 PM, three auto-research cycles, and the raw ingestion scan at 3 AM. Weekly synthesis runs Sundays, monthly retro on the 1st. All times IST.

The full stack: Python 3.12, FastAPI, APScheduler, Claude API (Opus for deep reviews, Sonnet for daily operations, Haiku for classification), SearXNG for self-hosted web search, and a Telegram bot for the primary interface.

Total infrastructure cost: about $0.85/month for the VPS (Oracle free tier), plus Claude API usage.

Two things from the tradeoffs are still open. There is no semantic search, and the sync can conflict when I edit a file locally while Vesper writes to the same file on the VPS.

---

_Helix lives in a private git repo. Vesper runs at [vesper.argha.dev](https://vesper.argha.dev)._
