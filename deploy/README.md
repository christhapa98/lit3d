# Deploying Lit3D on a VPS (Docker)

One VPS, three containers: the Next.js app, an Nginx cache in front of it, and the internal
MakerWorld proxy the app reads the catalog through (`makerworld-proxy:4000`, never published).

```
browser ──► nginx :80 (gzip, edge cache) ──► app :3000 (Next.js standalone)
                │                                  │
           nginx-cache volume               next-cache volume (.next/cache)
           images, /api/catalog             data cache, optimized images, GIF previews
```

## First deploy

1. Install Docker and the compose plugin on the VPS.
2. Copy the repo, then create `.env.production` from `.env.example` with real values.
   `NEXT_PUBLIC_APP_URL` must be the exact public origin (scheme and host, e.g. `https://shop.example.com`):
   orders and studio saves from any other origin get a 403.
   `NEXT_PUBLIC_*` values are baked in at build time, so rebuild after changing them.
3. Build and start:

   ```sh
   docker compose --env-file .env.production up -d --build
   ```

4. Check health: `curl -i http://localhost/api/health`.

## Updates

```sh
git pull
docker compose --env-file .env.production up -d --build
```

The `next-cache` volume keeps model details, settings, optimized images and GIF previews across
redeploys, so the first visitors after a deploy are not slow. Model details refresh every hour;
store settings refresh as soon as they are saved in the studio.

## HTTPS

Either put Cloudflare in front (proxied DNS record, SSL mode "Full"), or add a TLS server block to
`deploy/nginx.conf` with certificates from certbot and publish port 443 in `compose.yaml`.
With Cloudflare, also cache `/_next/static/*` and `/_next/image*` at the edge.

Nginx already reads the visitor's address from Cloudflare, so limits apply per visitor.
Update the ranges in `deploy/nginx.conf` if Cloudflare changes them.

## Security headers

The app sends them on every response (`src/core/lib/security-headers.ts`), built from the `NEXT_PUBLIC_*` values.

- The browser blocks scripts, images, frames and requests from any origin not on the list. Before adding
  analytics, chat, maps or a payment widget, add its origins there and rebuild.
- Cloudflare features that inject third-party scripts, such as Web Analytics, are blocked until
  `https://static.cloudflareinsights.com` is added to `script-src`.
- With an `https://` `NEXT_PUBLIC_APP_URL`, browsers are told to use only HTTPS for this host for a year
  (`Strict-Transport-Security`). Keep the certificate valid: visitors cannot click past a certificate error.

## Limits

- Requests per visitor (`deploy/nginx.conf`): images 50/s, API 20/s, pages 20/s, plus bursts. Over the limit: 429.
  Watch for false positives: `docker compose logs nginx | grep "limiting requests"`.
- Image work: 8 downloads and 2 encodes at once, 200 waiting. Beyond that: 503 with `Retry-After`.
- Disk: GIF/WebP previews 500 MB, model pages 500 MB, model data 200 MB, optimized images 300 MB,
  Nginx 2 GB. The oldest entries are deleted first.

## Checking speed

- `Server-Timing` on `/api/catalog` and `/api/catalog/image` shows time spent on each upstream call
  (browser devtools → Network → Timing).
- `X-Cache: HIT|MISS|STALE` from Nginx shows edge cache use.
- Container logs show `[slow-upstream] <name> <ms>` for calls slower than `SLOW_UPSTREAM_MS`:
  `docker compose logs -f app | grep slow-upstream`.

## Clearing caches

```sh
docker compose down
docker volume rm lit3d_next-cache lit3d_nginx-cache   # names start with the project folder name
docker compose --env-file .env.production up -d
```

## Sizing

`mem_limit: 1g` and `--max-old-space-size=768` fit a 2 GB VPS. In-memory caches are capped
(about 32 MB of source images and 16 MB of previews). On a larger VPS raise both limits.
