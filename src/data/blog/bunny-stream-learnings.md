---
author: Argha Ray
pubDatetime: 2026-04-05T18:00:00Z
title: "From Self-Hosted HLS to Bunny Stream: What Changes and What Breaks"
slug: from-self-hosted-hls-to-bunny-stream
modDatetime: 2026-09-15T18:30:00Z
featured: true
draft: false
tags:
  - streaming
  - nestjs
  - architecture
description: "Part 2 of the streaming POC series. Swapping self-hosted HLS for Bunny Stream looked like a backend service change. The token auth took two days."
---

_Part 2 of 2. Part 1: [Streaming Video on a $0 Server](https://argha.dev/posts/streaming-video-on-a-zero-dollar-server/)._

> **Correction, 15 September 2026.** The first version of this post said directory-scoped tokens (`token_path`) do not work on Bunny Stream pull zones. In September I re-read my signer and found it hashed only the key, the path and the expiry. `token_path` never entered the hashed string, which explains the 403 on its own. Bunny's Stream docs recommend path-style directory tokens for HLS. The affected sections below now say so, and the per-segment workaround carries a warning it should have had from the start.

In Part 1 I ran a TVOD streaming platform end to end on an Oracle Always Free ARM VPS: Shaka Player, HLS from Caddy, NestJS for auth and sessions, Cloudflare Tunnel for TLS. It cost zero dollars a month and the architecture held.

That setup said nothing about scale. One VPS in Hyderabad delivers ~200 ms first-byte latency to a viewer in New Jersey. There is no encoding pipeline, so every rendition is a manual `ffmpeg` run. There is no DRM. Storage for 500 titles at five renditions each is ~2-3 TB, and the VPS has 200 GB.

So I swapped the delivery layer for a managed CDN, Bunny Stream. The code change took a few hours. Fifteen files changed, with no changes to auth, sessions or the frontend apart from the manifest URL. The cost goes from ~$0/mo to ~$400-700/mo at 5,000 MAU.

Then I tried to secure the playback URLs with Bunny's token authentication. That took two days, and the POC first shipped with CDN token auth disabled. One of the failures was a bug in my own signer, which I found only in September. I am writing the whole thing down so I don't re-learn it next time.

## Table of contents

## What did the self-hosted setup not cover?

I had four gaps, listed here from the hardest to work around to the easiest.

- **CDN egress.** Cloudflare Tunnel is free, but it proxies from a single machine in Hyderabad. For a global audience the latency is too high. Streaming to viewers worldwide needs edge PoPs worldwide.
- **Encoding pipeline.** `ffmpeg` is fine for a dozen test clips. For 500 titles at five renditions (H.264 plus HEVC), it becomes a compute problem that a script does not solve.
- **Storage.** HLS segments across all renditions for a two-hour movie total ~4.5 GB (H.264 only), ~7 GB with HEVC. 500 titles is 2-3.5 TB. The VPS has 200 GB.
- **DRM.** Licensed content cannot ship as plain HLS. Content owners require Widevine plus FairPlay at minimum. My self-hosted HLS has no DRM.

## Which provider?

I looked at three.

### VdoCipher

VdoCipher is the Indian option. It is Gurugram-based, established with Indian OTT, and has full multi-DRM including PlayReady.

What ruled it out for me is the player. As far as I can tell, VdoCipher requires their own player SDK, and their DRM license flow is coupled to their custom Video.js-based player. I could not use Shaka Player with it.

This is the kind of coupling I wanted to avoid. The player is the most visible and most customized part of my stack: ABR behavior, buffering strategy, error UX, DRM configuration. Encoding, CDN and DRM keys are backend plumbing that I can swap later. Moving to VdoCipher's player means giving up control over all of that with no path back, so I moved on.

### AWS pipeline

This gives full control: MediaConvert for encoding, S3 for storage, CloudFront for egress, PallyCon for DRM. It is the production target, and more than Phase 1 needs.

The problem is cost. It is 3-5× more expensive at every scale. One-time encoding for 500 titles runs ~$21,500 on MediaConvert versus ~$6,000 on Bunny. Monthly cost at 5,000 MAU lands around $2,100-2,770 versus $400-700 on Bunny. By my numbers the gap widens as scale goes up.

### Bunny Stream

I chose Bunny Stream, for these reasons.

- **Shaka Player compatible.** The documentation says so. Direct HLS manifest URLs work with any HLS-capable player.
- **CDN pricing is 8-17× cheaper than CloudFront**, at $0.005-0.01/GB versus $0.085/GB.
- **Enterprise DRM at $99/mo.** Widevine plus FairPlay via MediaCage, launched in 2025.
- **No PlayReady.** Chromium-based Edge uses Widevine anyway, so the gap is Xbox, Roku and legacy smart TVs. I accepted that for a mobile-first audience.

### Cost at 5,000 MAU

| Provider | Monthly | One-time encoding |
|---|---|---|
| Bunny Stream | $400-700 | ~$6,000 |
| VdoCipher | $400-800 | $0 (included) |
| AWS pipeline | $2,100-2,770 | ~$21,500 |

Two more notes on Bunny's encoding. The free encoding is H.264 only. H.265/VP9/AV1 run $0.025-0.15/min depending on resolution, so for 500 titles of 2 hours each, premium codecs add ~$1,500-9,000 one-time. And Bunny can upload by fetching from a URL: give it a public URL and it downloads, encodes and returns a GUID. The seed content needed no multipart upload code.

## The code change

The diff was small. The Caddy config went from four route blocks to three:

```caddyfile
# Before (self-hosted)
:80 {
    handle /api/*    { reverse_proxy backend:3200 }
    handle /session  { reverse_proxy backend:3200 }
    handle /content/* { root * /srv/media; file_server }
    handle           { root * /srv/frontend; try_files {path} /index.html; file_server }
}

# After (Bunny Stream)
:80 {
    handle /api/*    { reverse_proxy backend:3200 }
    handle /session  { reverse_proxy backend:3200 }
    handle           { root * /srv/frontend; try_files {path} /index.html; file_server }
}
```

The `/content/*` route is gone. The player fetches HLS directly from Bunny CDN. The proxy container lost its media volume mount. I deleted `media/encode.sh` and the `media/output/` directory.

What came in was a single service of 85 lines, plus four env vars:

```typescript
@Injectable()
export class BunnyService {
  private readonly apiKey: string;
  private readonly libraryId: string;
  private readonly cdnHostname: string;
  private readonly tokenAuthKey: string;

  constructor(config: ConfigService) {
    this.apiKey = config.getOrThrow('BUNNY_API_KEY');
    this.libraryId = config.getOrThrow('BUNNY_LIBRARY_ID');
    this.cdnHostname = config.getOrThrow('BUNNY_CDN_HOSTNAME');
    this.tokenAuthKey = config.getOrThrow('BUNNY_TOKEN_AUTH_KEY');
  }

  getSignedManifestUrl(videoId: string, expiresInSec = 3600): string {
    const expires = Math.floor(Date.now() / 1000) + expiresInSec;
    const token = createHash('sha256')
      .update(this.tokenAuthKey + videoId + expires)
      .digest('hex');
    return `https://${this.cdnHostname}/${videoId}/playlist.m3u8?token=${token}&expires=${expires}`;
  }

  async getVideo(videoId: string): Promise<BunnyVideoResponse> {
    const res = await fetch(
      `https://video.bunnycdn.com/library/${this.libraryId}/videos/${videoId}`,
      { headers: { AccessKey: this.apiKey } },
    );
    if (!res.ok) throw new Error(`Failed to fetch video: ${res.statusText}`);
    return res.json();
  }
}
```

The frontend change was one line:

```javascript
// Before: local path constructed from asset data
await player.load('/content/' + asset.hlsPath + '/master.m3u8');

// After: signed Bunny CDN URL from the API response
await player.load(manifestUrlRef.current);
```

The `manifestUrl` comes from `POST /api/stream/initiate`, which calls `BunnyService.getSignedManifestUrl()` on the backend. To the player it is an HLS manifest URL like any other. Nothing in the player depends on it pointing to Bunny CDN.

The `movie_assets.cdn_url` column used to store a local path like `/content/big-buck-bunny/`. It now stores a Bunny video GUID (`a1b2c3d4-e5f6-7890-abcd-ef1234567890`). Same column, different content, so the column means one thing in the self-hosted branch and another in the Bunny branch. That is enough for a POC. A production schema would want a `provider` discriminator and a dedicated identifier column.

This part took a few hours. Then I started trying to secure the URLs.

## Signing the playback URLs

Bunny Stream offers per-URL token authentication for CDN assets. The backend signs a short-lived URL, the CDN validates the signature, and unauthenticated requests get 403. I wanted it as a second layer on top of the backend JWT.

Getting this working with Shaka Player took me two days. I hit four separate 403s, and I tell them here in the order I hit them.

### The first 403: I signed with the wrong key

Bunny's dashboard shows two GUIDs for every Stream library, a library API key and a token auth key. They look alike.

- **Library API key**: for REST API calls (upload, list, delete videos).
- **Token auth key**: for signing playback URLs.

I used the library API key for URL signing. Every request returned 403. The token auth key sits under **Stream → Library → Security → Token authentication key**. It is a different GUID, and it is in a different section from the API key.

### The second 403: "Block direct URL file access"

With the right key I still got 403. The cause was a pull zone security setting called "Block direct URL file access", which was ON by default. It blocks any request missing a `Referer` header. My reading at the time was that the backend generates signed URLs on the server, with no browser context and no referer, so every request got 403 whether or not the token was correct.

I did not find this setting mentioned as a prerequisite for API-generated signed URLs. I turned it off under the pull zone security settings.

### Three signing formats

Bunny's docs describe two token systems, and I did not keep them apart at first:

- **Embed tokens** (for their iframe player): `SHA256_HEX(key + videoId + expiry)` in the URL query.
- **CDN pull-zone tokens** (for direct HLS URLs): `Base64URL(SHA256_RAW(key + path + expiry + params))` with `token_path` for directory scoping. Bunny's reference signer has since moved to HMAC-SHA256 with an `HS256-` prefix over the same fields; the older form still validates.

After fixing the key and the referer setting, I tested three approaches against the manifest URL:

| Format | Hash | Path | Encoding | Result |
|---|---|---|---|---|
| Full-path hex | SHA256 | `/{videoId}/playlist.m3u8` | hex digest | 200 |
| Full-path Base64URL | SHA256 | `/{videoId}/playlist.m3u8` | Base64URL | 200 |
| Directory-scoped | SHA256 | `/{videoId}/` | Base64URL + `token_path` | 403 |

Formats 1 and 2 both worked for the manifest. Format 3 is the one Bunny's CDN documentation recommends for HLS, because it authorizes any path under the video directory. It returned 403 every time.

In April I took that 403 to mean directory tokens did not work on Stream pull zones, and the first version of this post said so.

The 403 was mine. A directory token needs two things my signer did not do. First, `token_path=/{videoId}/` has to be part of the hashed string, sorted in with any other parameters, and the signed path has to be the directory. Second, the token has to sit in the URL path, as `/bcdn_token=...&token_path=%2F{videoId}%2F&expires=.../{videoId}/playlist.m3u8`, so that relative URIs in the playlist inherit it. I hashed `key + path + expires` and nothing else, so no pull zone would have accepted it. I found this in September 2026 when I re-read the signer.

### The segments

All of the above was about signing the manifest. Shaka Player fetches more than the manifest, because HLS has sub-resources:

1. The player requests `/{videoId}/playlist.m3u8`, the master manifest. This returns 200, because the token matches this exact path.
2. The master manifest references `360p/video.m3u8`. Shaka constructs `/{videoId}/360p/video.m3u8` and fetches it.
3. The sub-manifest references `seg-1.ts`, `seg-2.ts`. Shaka constructs `/{videoId}/360p/seg-1.ts` and fetches each one.

As far as I can tell, Shaka reuses the manifest's token on every segment request. That token was signed for `/{videoId}/playlist.m3u8`, and a full-path token is valid for that one path. `/{videoId}/360p/seg-1.ts` is a different path, so every segment request returned 403.

![Visual of the HLS sub-resource problem: manifest request returns 200 but each sub-manifest and segment fetch uses the same token and returns 403](/assets/blog/hls-token-break.svg)

Directory-scoped tokens carried in the URL path are what Bunny documents for this case. They authorize any path under `/{videoId}/`, and because the token is a path segment and no longer a query string, every relative URI in the playlist resolves to a URL that still carries it. My April attempt failed for the signing reason above, so the POC went a different way.

The conclusion I drew in April was that CDN token auth on Bunny Stream was not designed for custom HLS players. That was wrong. Bunny's Stream security docs say to use path-style tokens for HLS so the segments are covered too. The supported route for a custom player is one directory token for `/{videoId}/` in the URL path, signed on the server, with the key staying on the server.

## What I did instead

In April, believing the directory token was closed to me, I had three options.

**Option A: disable CDN token auth.** Rely on the backend JWT to gate `POST /api/stream/initiate`. The manifest URL itself is not secret: the POC has no DRM content, so a leaked URL plays a public test movie. Referrer restrictions in the Bunny dashboard give basic protection against hotlinking. This is what the POC first shipped with.

**Option B: per-segment signing via Shaka's request filter.** Shaka Player exposes `NetworkingEngine.registerRequestFilter()`, which intercepts every network request before it goes out and can rewrite the URL and add parameters. A fresh token can be computed per segment using the Web Crypto API. This works, and I shipped it for [the live Bunny deployment](https://globo-bunny.argha.dev). It adds a small per-segment latency for the hash and a noticeable amount of complexity in the player layer. It also hands the token key to the browser, since the player has to sign with it. For a demo playing public Blender films I can live with that. For anything else it leaks the pull zone's secret, and the directory token from the correction above is what a production build should use.

**Option C: enable MediaCage DRM ($99/mo).** Widevine and FairPlay handle authentication at the CDM and license-server level. The player requests a DRM license from Bunny's license server, which validates the viewer. No URL signing is needed, because the content is encrypted and useless without a valid license. For TVOD in production this is the route I would take. It also matches the original design, which was Bunny Stream with DRM.

## What stayed the same

| Component | Details |
|---|---|
| Shaka Player config | Zero changes to initialization, error handling, or ABR config |
| JWT auth flow | AuthGuard, session endpoint, token storage: identical |
| Stream session lifecycle | `POST /api/stream/initiate`, then heartbeat, then `POST /api/stream/stop` |
| Same-origin reverse proxy | Caddy still fronts everything on one domain, no CORS |
| DB schema | Same tables, same columns. `cdn_url` holds a GUID instead of a path |
| Frontend UI | MovieList, Player, Header: untouched except the manifest URL source |
| Docker Compose structure | Same services, same network topology |

Part 1 separated the platform into three concerns: auth (who can watch), sessions (what, when, for how long) and delivery (how the bits reach the player). I swapped delivery, and the auth, session and frontend code did not need to know.

## The two deployments

Both POCs run on the same Oracle ARM VPS, both are fronted by Cloudflare Tunnel, and both have identical UIs:

- [The self-hosted POC](https://globo.argha.dev): self-hosted HLS from Caddy.
- [The Bunny POC](https://globo-bunny.argha.dev): Bunny Stream CDN with per-segment token auth via Shaka's request filter.

They are different Docker Compose stacks with different Cloudflare Tunnel routes on the same machine. I had to rename container names and Postgres ports to avoid conflicts with the existing deployment. Docker network namespaces keep port 80 isolated between the two proxy containers. Cloudflared routes by container name and does not use the host port, so both can listen on 80 internally without conflict.

The Bunny POC still runs the per-segment signing from Option B, which is the approach from before the correction, with the token key in the browser. The directory token in the URL path is what Bunny documents for a custom player, and it is what a production build should use.
