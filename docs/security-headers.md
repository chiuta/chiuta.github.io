# Security headers for chiuta.ro

## Why this file exists

The site is published with GitHub Pages. GitHub Pages **cannot send custom HTTP response headers**, so the following can only be set when the site is served through a reverse proxy you control:

- `frame-ancestors` (clickjacking protection). Browsers **ignore `frame-ancestors` in a `<meta http-equiv="Content-Security-Policy">`**, and also ignore `report-uri`, `report-to` and `sandbox` there. `tools/fff-frameguard.js` is only a JavaScript fallback.
- `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy` (and `Cross-Origin-Resource-Policy`).

`docs/Caddyfile.example` is a ready configuration. Validate it with `caddy validate --config docs/Caddyfile.example --adapter caddyfile`.

## What the pages actually load

Derived from `index.html`, `sw.js` and `apps/*`:

| Resource | Finding | Directive |
|---|---|---|
| Scripts | `tools/fff-frameguard.js` (same origin) plus inline scripts (pinned by SHA-256 in each page's own meta CSP) | `script-src 'self' 'unsafe-inline'` |
| Styles | inline `<style>` blocks | `style-src 'self' 'unsafe-inline'` |
| Images | same origin, `data:` and `blob:` (generated previews) | `img-src 'self' data: blob:` |
| Fonts | same origin and `data:` | `font-src 'self' data:` |
| Media | same origin, `blob:`, `data:` | `media-src 'self' blob: data:` |
| Workers | `sw.js` (same origin, no `importScripts`) and app workers from `blob:` | `worker-src 'self' blob:` |
| Network | `sw.js` fetches only own pages; the hub itself uses `connect-src 'none'` in its meta | `connect-src 'self'` |
| Outbound links | plain `<a href>` navigation to other `*.chiuta.ro` hosts and github.com (not governed by CSP) | none |

## How the header and the meta CSP combine

When both exist, the browser enforces **both**; the effective policy is the intersection. So:

- The header is a bounded baseline for the whole host, and the only place for `frame-ancestors 'none'`.
- Each page keeps its own stricter meta CSP (hash-based `script-src`, `connect-src 'none'`, `style-src-attr 'none'`, ...).
- `'unsafe-inline'` in the header exists only so hash-pinned inline scripts are not blocked by the header; the meta policy still rejects any inline script whose hash is not listed. Pages without a meta CSP are therefore only as strict as the header, so keep a meta CSP on every page.

If an app must be embedded by another origin, change `frame-ancestors` for that path only (use a Caddy `@path` matcher); do not relax it site-wide.

## Header reference

| Header | Value | Purpose |
|---|---|---|
| `Content-Security-Policy` | see Caddyfile (includes `frame-ancestors 'none'`) | injection and clickjacking defence |
| `X-Content-Type-Options` | `nosniff` | no MIME sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | limit referrer leakage |
| `Permissions-Policy` | camera, microphone, geolocation, payment, usb, ... disabled | the hub needs none of them. If an app uses one (for example a microphone), allow it for that path only. |
| `Cross-Origin-Opener-Policy` | `same-origin` | isolate the browsing context group |
| `Cross-Origin-Resource-Policy` | `same-origin` | stop other origins embedding our files. Remove it if other `*.chiuta.ro` sites load assets from this host. |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | HTTPS only. Add `preload` only after every subdomain serves HTTPS. |

## Testing after deployment

```sh
curl -sI https://chiuta.ro/ | grep -iE 'content-security|x-content|referrer|permissions|cross-origin|strict-transport'
```

Open the site with the browser console visible and confirm there are no "Refused to ..." CSP messages, then try framing it from another origin and confirm the frame is blocked.
