---
author: Argha Ray
pubDatetime: 2026-04-05T14:00:00Z
title: "Streaming Video on a $0 Server: Building an HLS POC from Scratch"
slug: streaming-video-on-a-zero-dollar-server
featured: true
draft: false
tags:
  - streaming
  - nestjs
  - architecture
description: A working HLS video streaming proof of concept on an Oracle Always Free ARM server, the six bugs I hit while building it, and what I changed for each.
---

_Part 1 of 2. Part 2: [From Self-Hosted HLS to Bunny Stream: What Changes and What Breaks](https://argha.dev/posts/from-self-hosted-hls-to-bunny-stream/)._

I have been building the backend of a streaming platform for a freelance client. It is TVOD (transactional video-on-demand): users buy a ticket to watch a movie, the way Apple TV rentals work, and there is no monthly subscription. The backend was coming along: a NestJS monolith, PostgreSQL, JWT auth, a movie catalog, ticket purchases, all test-driven. One question was still open, and it was the most important one. Can the thing stream video?

The design docs described CMAF packaging, multi-DRM with Widevine and FairPlay, CloudFront signed cookies and adaptive bitrate ladders. I had not run any of it.

So I built a proof of concept: a movie catalog, authentication, click play, video streams. I deployed it on a server that costs nothing. It took longer than I expected, about three days of building and debugging. This post is my record of those three days, including the six bugs I hit on the way.

## Table of contents

## Why I Built a POC Before Adding DRM

Multi-DRM (Widevine, FairPlay, PlayReady) is complex. Providers like PallyCon charge per license. AWS MediaConvert bills per minute of encoding. CloudFront bills per GB of egress. Before committing to any of that, I wanted to prove that the architecture works: the reverse proxy routing, the player integration, the session lifecycle and the deployment pipeline.

Plain HLS without encryption lets me check all of this. DRM is a layer on top, and I expected to add it later as configuration.

## The Architecture I Wanted to Test

The player does not get a hardcoded manifest URL. The design is same-origin:

![Single-origin reverse proxy routing browser traffic through Cloudflare Tunnel to Caddy, which serves frontend, API, and HLS segments under one domain](/assets/blog/streaming-architecture.svg)

```
Browser → single domain → Reverse Proxy
                            ├── /           → Frontend (SPA)
                            ├── /api/*      → Backend (REST API)
                            └── /content/*  → Media files (HLS segments)
```

Everything sits behind one domain, so there is no CORS. Same-origin cookies work without `SameSite=None`. CloudFront signed cookies (when added later) scope to the domain. There are no preflight `OPTIONS` requests eating into the latency budget.

I used Caddy as the reverse proxy and it worked well here. The entire config is 25 lines.

## The Stack

- Backend: NestJS 11, TypeORM, PostgreSQL 16. These are the same patterns as the main codebase, so features can migrate without a rewrite.
- Frontend: React 19, Vite. Two pages in total (movie list and player).
- Player: Shaka Player (Google, Apache 2.0). It handles HLS natively and supports DRM when I need it later.
- Proxy: Caddy 2, as reverse proxy and static file server.
- Media: ffmpeg encoding Big Buck Bunny to HLS. I find the Blender open movies good test content.
- Infra: Oracle ARM Always Free (4 OCPU, 24GB RAM), Cloudflare Tunnel, Docker Compose.

Total hosting cost is zero. The Oracle Always Free tier is free without a trial period or a credit balance that runs out. With Cloudflare Tunnel in front, I get HTTPS, DDoS protection and a custom domain without exposing a single port.

## The Stream Lifecycle

Before the player touches a manifest URL, the backend manages a session:

1. User clicks Play
2. Frontend calls `POST /api/stream/initiate` with the movie ID
3. Backend validates auth, looks up the movie asset, creates a `stream_sessions` row, returns the manifest URL
4. Frontend initializes Shaka Player with the manifest
5. Every 30 seconds, a heartbeat call updates watch position
6. On close/navigate away, a stop call marks the session ended

This gives an audit trail: who watched what, when, for how long, and where they left off (for resume). In production, step 3 would also validate the user's ticket, check the rental window, enforce concurrent stream limits, and generate a signed cookie. The POC skips all of that, but the skeleton is identical.

## The Six Bugs

### 1. Path Aliases Left in the Compiled Output

The NestJS code uses `@/*` path aliases (`import { ResponseFactory } from '@/utils/response.factory.js'`). TypeScript compiles them without complaint. The output `dist/` directory still contains the `@/` references, and Node.js has no idea what `@/` means.

My first attempt was `tsconfig-paths/register` as a runtime flag. It needs `tsconfig.json` in the Docker image, with `baseUrl` pointing to the right place. That worked on my machine and broke in Docker. The cause was `baseUrl: "./"`, which resolves differently depending on the working directory.

I switched to `tsc-alias`, a post-build step that rewrites path aliases to relative imports in the compiled JavaScript. It is one line: `"build": "nest build && tsc-alias"`. The output is self-contained and needs no path resolution at runtime.

### 2. A Seed UUID With a Letter That Is Not Hex

PostgreSQL validates UUID format strictly. My test seed data had `u1000000-0000-4000-a000-000000000001`. To me it looked like a UUID. UUIDs are hexadecimal, so only the characters `0-9` and `a-f` are allowed, and the `u` is invalid.

The error message (`invalid input syntax for type uuid`) does not say which character is wrong. I stared at the value for about twenty minutes before I spotted the `u` prefix.

I changed the prefix from `u1` to `c1`. Two characters.

### 3. Symlinked Media Missing Inside the Container

I had encoded one test video and symlinked three other movie IDs to the same HLS output. On the host this worked. Inside the Docker container, all the symlinks resolved to nothing.

As far as I can tell, the bind mount could not follow the absolute symlinks because the target path (`/home/ubuntu/infra/apps/...`) does not exist inside the container. I tried relative symlinks next and they did not help either. My reading at the time was that Caddy's file server does not follow those. I have not confirmed it.

In the end I used `cp -r` and copied the files. It is a POC and the test content is 60MB.

### 4. A Cached 404 on the Manifest

This is the bug that cost me the most. My Caddy config had `Cache-Control: max-age=31536000, immutable` on all files under `/content/*`. My reasoning was that HLS segments do not change once encoded.

I had deployed the proxy before the media files existed. The browser requested the manifest and got a 404. After the files were in place, Chrome still showed the 404. Hard refresh did not help. Force reload did not help. Only clearing the entire browser cache did.

As far as I can tell, Chrome had cached the 404 along with the `immutable` header and took it to mean that the resource will not change, so it did not ask the server again.

I split the cache policies by file type:

```
@segments path_regexp \.ts$
header @segments Cache-Control "max-age=31536000, immutable"

@manifests path_regexp \.m3u8$
header @manifests Cache-Control "no-cache"
```

Segments do not change after encoding, so they are cached for a year. Manifests can change (different bitrates, updated content), and a manifest is a pointer to other resources, so they get `no-cache`. The player also puts a timestamp query parameter on manifest URLs as a second guard.

I now keep `immutable` off manifests, and off any path where the file may not exist yet at the time of deploy.

### 5. A Fetch Wrapper That Dropped Content-Type

The stream initiate call was failing validation with "movieId must be a UUID." The movie ID was reaching the server as `undefined`.

I spent a lot of time debugging the wrong thing. I checked the movie IDs, the database queries and the entity mappings. Then I saw that the request body was empty on the server side.

My API client had this pattern:

```js
const res = await fetch(path, {
  headers: { 'Content-Type': 'application/json', ...options.headers },
  ...options,
});
```

The `...options` spread comes second and it includes `options.headers`, which replaces the merged headers object. On an authenticated endpoint, the `Authorization` header survived but `Content-Type: application/json` was dropped. Without it the server could not parse the request body.

I now destructure the headers before spreading:

```js
const { headers: optHeaders, ...rest } = options;
const res = await fetch(path, {
  ...rest,
  headers: { 'Content-Type': 'application/json', ...optHeaders },
});
```

### 6. Shaka Player Initialising Before the Video Element Mounted

My first player component was a tangle of `useEffect` hooks and `useCallback` with stale closures. The flow was: fetch the movie, check auth, and if logged in call `startPlayback()`. But `startPlayback` was a `useCallback` that captured `token` at creation time. After login the state updated and the component re-rendered, but the callback still held the old null token.

There was a second problem, and it was worse. I was rendering the `<video>` element conditionally. When the auth state changed, the effect tried to initialize Shaka Player on a ref that pointed to nothing, because the video element had not mounted yet.

I rewrote the player as an explicit state machine:

1. **Loading**: fetching movie data (no video element)
2. **Login**: showing auth form (no video element)
3. **Ready**: showing movie details + Play button (no video element)
4. **Playing**: `<video>` element mounted, Shaka initializes via a dedicated `useEffect`

Each state renders a different component tree. The video element exists in the DOM only in the playing state. Shaka Player initialization runs in a `useEffect` that depends on the `playing` state. That removed the stale closures and the refs to unmounted elements.

## Keeping the POC Isolated on a Shared VPS

The POC runs on the same VPS that hosts my monitoring (Uptime Kuma), analytics (Umami) and log viewer (Dozzle). I wanted it isolated from all of that, with its own database and no access to the other services' credentials.

I did this with Docker Compose networks. The POC has its own network (`poc-internal`) with its own PostgreSQL container. The proxy container joins both `poc-internal` (to reach the backend) and the shared `web` network (so Cloudflare Tunnel's `cloudflared` container can route traffic to it).

The backend can talk to `poc-postgres` but cannot discover or connect to the shared `postgres` on the infrastructure network. The network is different and so are the credentials.

## What the POC Confirmed

After the three days, four things were confirmed for me.

The same-origin reverse proxy works for streaming. The Caddy config is short. Frontend, API and media all live behind one domain. When CloudFront signed cookies come in later, I expect them to scope to this domain.

Shaka Player needed very little from me. I point it at an HLS manifest, call `player.load()`, and the video plays with adaptive bitrate. As I understand it, adding DRM means passing a license server URL and a token in the player configuration, and the rest of the player integration stays as it is. I have not tried this yet.

The stream sessions give me a base to build on. The `stream_sessions` table tracks every playback: who, what, when, how long, last position. As far as I can tell, resume playback, concurrent stream limits, analytics and forensic watermarking can all be built on it without changing the session model.

The deployment is repeatable. It is Docker Compose on an ARM VPS with Cloudflare Tunnel: build, push, pull, `docker compose up`. The whole thing runs on the free ARM instance with 24GB of RAM.

## What Is Still Open

The POC streams unencrypted HLS. Production needs more, and none of the following is in the POC. This was the plan when I wrote this post. In Part 2 the delivery layer went to Bunny Stream.

- DRM: PallyCon for multi-DRM (Widevine L1 on Android, FairPlay on Apple, PlayReady on Edge). This is a configuration layer on top of the existing player and manifest setup.
- Encoding pipeline: AWS MediaConvert with SPEKE v2 for DRM key exchange. Content is encrypted once and served via both HLS and DASH manifests (CMAF).
- CDN: CloudFront with signed cookies scoped to the rental window. With the reverse proxy already in place, I expect this to be a routing change.
- Payments: Stripe integration with the existing ticket model. Purchase creates a ticket, playback validates the ticket.

These are known problems with known solutions. The question that had no known answer for me was whether the architecture holds up when real bytes flow through it, and after the debugging above, it does.

---

_Continue to Part 2: [From Self-Hosted HLS to Bunny Stream: What Changes and What Breaks](https://argha.dev/posts/from-self-hosted-hls-to-bunny-stream/)._
