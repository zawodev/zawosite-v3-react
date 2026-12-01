# Serving Godot and Unity Game Builds

Research for [#4](https://github.com/zawodev/zawosite-v3-react/issues/4). Question: how must Game Builds be served from the home server (Cloudflare Tunnel -> Nginx Proxy Manager -> container) so they work and load fast?

Researched 2026-12-01 against official Godot, Unity, Cloudflare, nginx and MDN docs, the Godot 4.6 and nginx source, and the v2 Game Builds in `/mnt/e/GitHub/zawodev/zawosite-v2-vue/frontend/public/games/`.

## Summary

- **Godot 4 (wtz)** single-threaded export needs no special headers: HTTPS (secure context) and WebGL 2 are the only hard requirements. COOP/COEP are needed only for a threaded export, and then they constrain the Hub page that embeds the Game, not just the Game.
- **Unity (archived Games)** pre-compressed `.br`/`.gz` files work only if every one of them is served with `Content-Encoding` matching its suffix, plus the right `Content-Type`. Nothing on the path adds that header automatically.
- **Cloudflare** keeps an origin's Brotli response as long as the origin sends `Content-Encoding: br`; it does not cache `.wasm`, `.data`, `.pck` or `.br` files by default.
- **Likely cause of the v2 Brotli failure:** the server never sent `Content-Encoding: br` for the `.br` files. The v2 `vercel.json` has no such rule, and its patterns cannot even match `*.br` paths. Cloudflare is not the culprit, per its documented behavior.

## Evidence from the v2 Game Builds

| Game Build | Engine | Files (bytes) | Compression |
| --- | --- | --- | --- |
| cleaning-time | Unity | `v1.wasm` 46,440,759, `v1.data` 18,583,056, `v1.framework.js` 424,190 | none in use; stale `.br` siblings present |
| wtz | Godot 4.6.stable | `index.wasm` 35,740,641, `index.pck` 6,725,140, `index.js` 280,834 | none |
| other Unity Games (full-life, ping-pong-in-space, the-last-raccoon, zawomons) | Unity | 42-53 MB `.wasm`, 13-86 MB `.data` each | none |

- `cleaning-time/index.html` loads `Build/v1.data`, `Build/v1.framework.js`, `Build/v1.wasm`. No URL ends in `.br`, so the `.br` files are dead weight.
- The `.br` files are stale. They were committed in `5ec4289` (2025-09-03 15:26). Eight minutes later, `a838e52` ("Update Cleaning Time game build files") replaced `v1.wasm` and `v1.data` with a new uncompressed build (`wasmFileSize` 46437965 -> 46440759) and left the `.br` files untouched. The pattern fits a Brotli build that failed, followed by a rebuild with compression disabled.
- The v2 `frontend/vercel.json` at every revision (`0742770`, `5ec4289`, `7424e7c`) sets only `Content-Type` and `Cache-Control`. It sets no `Content-Encoding`, and its sources (`/games/:gameName/Build/:file.wasm` and similar) do not match `v1.wasm.br`.
- The Unity loader (`v1.loader.js`) has a dedicated error for exactly this case: if `frameworkUrl` ends in `.br`/`.gz` and the script did not parse, it reports "build compression was enabled but web server hosting the content was misconfigured to not serve the file with HTTP Response Header "Content-Encoding: br"". For `br` over `http:`, it also warns about Firefox ([bug 1670675](https://bugzilla.mozilla.org/show_bug.cgi?id=1670675)).
- wtz `index.html`: `GODOT_THREADS_ENABLED = false`, `"ensureCrossOriginIsolationHeaders": true`, no `serviceWorker` key (PWA disabled), `fileSizes` given for `.pck`/`.wasm`. The `ensureCrossOriginIsolationHeaders` flag is inert here; see below.
- v2 play page `frontend/pages/play/[slug].vue` embeds the Game Build in a same-origin `<iframe allowfullscreen>`.

Measured compression of the wtz files on this machine (`gzip -6`, `brotli -q 11`):

| File | Raw | gzip | Brotli |
| --- | --- | --- | --- |
| `index.wasm` | 35.7 MB | 10.0 MB | 6.8 MB |
| `index.pck` | 6.7 MB | 6.4 MB | 6.2 MB |

For cleaning-time, the stale `.br` set totals 18.4 MB against 65.4 MB raw (`.wasm` 8.4 vs 46.4 MB). At the server's 50 Mbps upload (about 6.25 MB/s ceiling), an uncached cold load of raw cleaning-time takes at least about 10.5 s per visitor. The Brotli build takes about 2.9 s; raw wtz about 6.8 s, wtz with Brotli `.wasm` about 2.1 s.

## Godot 4 web exports

### Threads vs no threads

- Since Godot 4.3, single-threaded export is supported; it is "the preferred and now default way to export your games on the Web" and "more compatible overall with stores like itch.io" ([Godot docs: Exporting for the Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)).
- Threads buy one thing the docs name: "low-latency audio playback when the playback type is set to **Stream**". They require "specific server-side headers and complete cross-origin isolation" ([same page](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)).
- The headers, only for **Use Threads**: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp`. Without them (or the service-worker workaround), "the project will not run" ([same page](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)).
- In the Godot 4.6 engine loader, `getMissingFeatures` always requires WebGL 2, Fetch and a secure context (HTTPS). It checks `crossOriginIsolated` and `SharedArrayBuffer` only when `threads` is true ([`platform/web/js/engine/features.js` @ 4.6-stable](https://github.com/godotengine/godot/blob/4.6-stable/platform/web/js/engine/features.js)).
- `ensureCrossOriginIsolationHeaders` is the export option `progressive_web_app/ensure_cross_origin_isolation_headers`, default `true` ([`platform/web/export/export_plugin.cpp` @ 4.6-stable](https://github.com/godotengine/godot/blob/4.6-stable/platform/web/export/export_plugin.cpp)). It is consumed only by the PWA service worker, which rewrites responses to add `COEP: require-corp` and `COOP: same-origin` ([`misc/dist/html/service-worker.js` @ 4.6-stable](https://github.com/godotengine/godot/blob/4.6-stable/misc/dist/html/service-worker.js)). The generated `index.html` only takes that path when `GODOT_CONFIG.serviceWorker` is set (v2 wtz `index.html`, lines 170ff). In the v2 wtz build, PWA is off, so the flag has no effect.

### Cross-origin isolation and embedding

These facts apply only if a threaded Godot Game Build (or a Unity build with native multithreading) is ever shipped:

- A document is cross-origin isolated when served with `COOP: same-origin` plus `COEP: require-corp` or `credentialless`. The `cross-origin-isolated` Permissions-Policy (default allowlist `self`) must also allow it ([MDN: crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated)).
- COOP is applied only to top-level navigations ([HTML spec, cross-origin opener policies](https://html.spec.whatwg.org/multipage/browsers.html#cross-origin-opener-policies)). An iframed Game therefore cannot isolate itself: "The entire chain of the documents, including parent frames and child frames, must be cross-origin isolated", and a cross-origin iframe also needs `allow="cross-origin-isolated"` ([web.dev: COOP and COEP](https://web.dev/articles/coop-coep)).
- If the parent has COEP `require-corp`/`credentialless`, a child iframe whose response lacks a compatible COEP is blocked ("cross-origin embedder policy inheritance violation") ([HTML spec, check a navigation response's adherence to its embedder policy](https://html.spec.whatwg.org/multipage/browsers.html#cross-origin-opener-policies)).
- Under `require-corp`, cross-origin `no-cors` resources (images, scripts, iframes) load only if they send a permissive `Cross-Origin-Resource-Policy` or are fetched in CORS mode. `credentialless` drops that requirement but strips cookies from such requests ([MDN: COEP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)). `credentialless` support: Chrome 96, Firefox 119, Safari none ([MDN browser-compat-data](https://github.com/mdn/browser-compat-data/blob/main/http/headers/Cross-Origin-Embedder-Policy.json)).
- `COOP: same-origin` puts cross-origin popups in a new browsing context group, so they cannot reach back via `window.opener`. MDN names "a cross-origin service for OAuth or payments" as the case for `same-origin-allow-popups`, which does not give cross-origin isolation ([MDN: COOP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy)). This touches popup-based sign-in with a Sign-in Provider on any isolated Hub page; redirect-based sign-in is not affected.
- Godot notes that a Game in an `iframe` needs third-party cookies enabled ([Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)). This matters only for a cross-site iframe.

### Compression and MIME types

- `.wasm` should be `application/wasm`, since other types "can prevent some start-up optimizations". `.pck` is usually `application/octet-stream`. Server-side compression is "recommended especially for the `.pck` and `.wasm` files", and "Consider using Brotli precompression" ([Godot docs](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)).
- The Godot loader fetches `index.wasm`/`index.pck` by their plain names and uses `fileSizes` from `GODOT_CONFIG` for progress (v2 wtz `index.html`). Compression must therefore be transparent HTTP content negotiation (`Accept-Encoding` -> `Content-Encoding`), not renamed `.br` URLs as in Unity.
- nginx options for that: `gzip_static on` serves a `.gz` sibling when the client accepts gzip. The module is not built by default ([nginx docs](https://nginx.org/en/docs/http/ngx_http_gzip_static_module.html)), but the official nginx.org packages build it ([nginx/pkg-oss alpine/Makefile](https://github.com/nginx/pkg-oss/blob/master/alpine/Makefile)). Brotli needs the third-party `ngx_brotli` module (`brotli_static on|off|always`) ([google/ngx_brotli](https://github.com/google/ngx_brotli)), which nginx.org packages as a separate dynamic module ([pkg-oss Makefile.module-brotli](https://github.com/nginx/pkg-oss/blob/master/debian/Makefile.module-brotli)).
- nginx's `mime.types` maps `wasm` to `application/wasm` and `js` to `application/javascript`. It has no entry for `pck`, so `.pck` falls to `default_type` ([nginx conf/mime.types](https://github.com/nginx/nginx/blob/master/conf/mime.types)).

## Unity Web builds

- Compression Format options: gzip (default), Brotli ("Chrome and Firefox only natively support Brotli compression over HTTPS"), Disabled ([Unity 6 manual: Deploy a Web application](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/deploying)). Development builds are never compressed ([same page](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/deploying)).
- Without Decompression Fallback (the default), files keep the `.br`/`.gz` suffix. The server must send `Content-Encoding: br` for `.br` and `Content-Encoding: gzip` for `.gz`. `.wasm`, `.wasm.gz`, `.wasm.br` need `Content-Type: application/wasm` for streaming compilation; `.js`, `.js.gz`, `.js.br` need `application/javascript` ([same page](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/deploying)).
- Decompression Fallback embeds a JavaScript decompressor and renames files to `.unityweb`. Unity says it "results in a large loader size and a less efficient loading scheme", and WebAssembly streaming does not work with it ([same page](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/deploying)).
- Unity's own nginx sample puts each pre-compressed type in a regex `location` with `gzip off`, `add_header Content-Encoding br|gzip` and `default_type` set to the real MIME type. `.data.gz` uses `application/gzip` because of [WebKit bug 247421](https://bugs.webkit.org/show_bug.cgi?id=247421). COOP/COEP/CORP lines appear only for "Enable Native C/C++ Multithreading" builds ([Unity 6 manual: nginx server configuration](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/server-configuration-code-samples/web-server-config-nginx)).
- Because the `.br` URL is requested directly, the header must be sent regardless of `Accept-Encoding`. This is a fixed mapping per file suffix, not negotiation.
- Loader behavior (v2 `v1.loader.js`):
  - It reads `Content-Length` to size its download buffer (×2 for `br`, ×1.6 for `gzip`) and warns "[UnityCache] Response is served without Content-Length header".
  - Its IndexedDB cache stores `.data` as `must-revalidate` and revalidates with `Last-Modified`/`ETag` (`If-Modified-Since` / `If-None-Match`, or a `HEAD` request).

## The Cloudflare Tunnel -> Nginx Proxy Manager -> container chain

### Cloudflare edge

- Cloudflare keeps origin Brotli/gzip if the origin sends `content-encoding` naming it, the visitor supports it, and no content-altering features are on ([Cloudflare: Content compression](https://developers.cloudflare.com/speed/optimization/content/compression/)). Otherwise it can "serve it to visitors uncompressed (or vice versa)", and it decompresses and recompresses when features such as Automatic HTTPS Rewrites, Email Address Obfuscation, Rocket Loader, Polish or RUM are enabled ([same page](https://developers.cloudflare.com/speed/optimization/content/compression/)).
- Cloudflare requests content from the origin with `accept-encoding: br, gzip` on all plans ([same page](https://developers.cloudflare.com/speed/optimization/content/compression/)).
- Cloudflare itself compresses only listed content types. The list includes `application/wasm` and `application/javascript` but not `application/octet-stream` ([same page](https://developers.cloudflare.com/speed/optimization/content/compression/)). Consequence:
  - An uncompressed `.wasm` is compressed edge -> visitor, but still crosses the tunnel and the 50 Mbps uplink at full size.
  - `.data`/`.pck` are never compressed by Cloudflare.
- `cache-control: no-transform` from the origin stops Cloudflare from altering compression and preserves `Content-Length`, which Cloudflare may otherwise drop when it compresses ([same page](https://developers.cloudflare.com/speed/optimization/content/compression/)).
- Caching is by file extension, not MIME type. The default list includes `js` and `gz` but not `wasm`, `data`, `pck` or `br`. HTML is not cached by default. Free-plan cacheable file size limit is 512 MB ([Cloudflare: Default cache behavior](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/)).
- To cache other extensions, use a Cache Rule with "Eligible for cache". Its Edge TTL can follow the origin's `Cache-Control` ("Use cache-control header if present, ...") or override it ([Cloudflare: Cache Rules settings](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/)).
- Service terms: on Free/Pro/Business, serving "video and other large files" or "a disproportionate percentage of pictures, audio files, or other large files" through the CDN without the matching Paid Services may lead Cloudflare to limit or disable access ([Cloudflare Service-Specific Terms, CDN](https://www.cloudflare.com/service-specific-terms-application-services/)).

### cloudflared

- The documented origin parameters cover TLS, Host header, timeouts, keepalive, HTTP/2 to origin and `disableChunkedEncoding`. None of them touches `Content-Encoding` or compression ([Cloudflare: Tunnel origin parameters](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/configure-tunnels/cloudflared-parameters/origin-parameters/)).

### Nginx Proxy Manager

- NPM's base `nginx.conf` has `gzip on` with no `gzip_types`, so the default applies (`text/html` only). It also has `proxy_cache off` ([NPM nginx.conf](https://github.com/NginxProxyManager/nginx-proxy-manager/blob/develop/docker/rootfs/etc/nginx/nginx.conf)). Its proxy include only sets forwarding headers and adds `X-Served-By` ([NPM proxy.conf](https://github.com/NginxProxyManager/nginx-proxy-manager/blob/develop/docker/rootfs/etc/nginx/conf.d/include/proxy.conf)).
- nginx's gzip filter skips any response that already has a non-empty `Content-Encoding`, and any status other than 200/403/404 ([`ngx_http_gzip_filter_module.c`](https://github.com/nginx/nginx/blob/master/src/http/modules/ngx_http_gzip_filter_module.c)). A pre-compressed response from the container therefore passes through NPM untouched.

### nginx pitfalls inside the container

- `add_header` directives are inherited from the outer level "if and only if there are no `add_header` directives defined on the current level". They are added only for 200/201/204/206/301-308 unless `always` is given ([nginx: ngx_http_headers_module](https://nginx.org/en/docs/http/ngx_http_headers_module.html)). Consequence: a server-level COOP/COEP or `Cache-Control` disappears inside Unity's per-suffix `location` blocks that set `add_header Content-Encoding`, unless it is repeated there or `add_header_inherit merge` (nginx 1.29.3+) is used ([same page](https://nginx.org/en/docs/http/ngx_http_headers_module.html)).
- Unity's sample sets `gzip off` in each pre-compressed location to prevent double compression ([Unity nginx sample](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/server-configuration-code-samples/web-server-config-nginx)).

## Likely cause of the earlier Brotli failure

Every documented way to break pre-compressed Unity files comes down to one thing: the browser receives `.br` bytes without `Content-Encoding: br`.

- Unity shows the "Unable to parse ... .framework.js.br" error when the header is missing (v2 loader).
- Without the header, Cloudflare may compress the already-compressed body again if its `Content-Type` is a compressible one, such as `application/javascript` ([Cloudflare compression](https://developers.cloudflare.com/speed/optimization/content/compression/)).

The v2 repository shows exactly that gap: `vercel.json` never sets `Content-Encoding`, and its sources do not match `*.br` paths. Over a Cloudflare Tunnel with plain nginx, the same gap appears unless locations like Unity's sample are added. Stock nginx `mime.types` has no `br` entry, so `.br` files go out as `default_type` with no encoding. Cloudflare preserves a correctly labelled `br` response, so Cloudflare by itself is not the cause.

Uncertainties:

- The `index.html` that pointed at `.br` URLs was never committed, so the failing configuration is inferred, not observed.
- The commit history points to Vercel as the v2 host at that time, not the home server.

## Checklist: Godot 4 Game Build (single-threaded, as wtz is today)

- [ ] Served over HTTPS (secure context). Cloudflare provides this; local dev on `localhost` is exempt.
- [ ] `index.wasm`: `Content-Type: application/wasm`.
- [ ] `index.pck`: `Content-Type: application/octet-stream`. Add a `types`/`default_type` entry, since nginx has no `pck` mapping.
- [ ] `index.js`, `*.worklet.js`: `Content-Type: application/javascript`.
- [ ] Compression is negotiated, keeping the plain file names: pre-compress `index.wasm` and optionally `index.pck` to `.br`/`.gz` siblings and serve them with `brotli_static on` (ngx_brotli) / `gzip_static on` plus `Vary: Accept-Encoding`, or rely on on-the-fly compression.
- [ ] No COOP/COEP needed; the export option `ensure_cross_origin_isolation_headers` is inert without PWA.
- [ ] Cloudflare: a Cache Rule if `.wasm`/`.pck` should be edge-cached (not cached by default).
- [ ] `Cache-Control` long-lived only if URLs change per Game Build. Godot names files `index.*`, so either version the directory path or use revalidation (`no-cache` + `ETag`).

Additional items if a threaded Godot export is ever used:

- [ ] `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`) on the Game's HTML, JS and workers, and on the top-level Hub page that embeds it.
- [ ] `<iframe allow="cross-origin-isolated">` if the Game is on another origin. Every subresource and third-party embed on the isolated Hub page sends CORP or is loaded via CORS.
- [ ] Popup-based Sign-in Provider flows checked against `COOP: same-origin`.
- [ ] Headers repeated in every nginx `location` that has its own `add_header`.

## Checklist: Unity Game Build

- [ ] Choose one: Compression Disabled (no special headers; largest transfer), gzip/Brotli without fallback (headers below), or Decompression Fallback (`.unityweb`, no headers, slower load, no Wasm streaming).
- [ ] `*.br`: `Content-Encoding: br`. `*.gz`: `Content-Encoding: gzip`. Both always, independent of `Accept-Encoding`.
- [ ] `*.wasm`, `*.wasm.br`, `*.wasm.gz`: `Content-Type: application/wasm`.
- [ ] `*.js`, `*.js.br`, `*.js.gz`: `Content-Type: application/javascript`.
- [ ] `*.data.br`, `*.symbols.json.br`: `application/octet-stream`. `*.data.gz`: `application/gzip` (WebKit bug).
- [ ] `gzip off` in those locations, so the server does not compress twice.
- [ ] `Content-Length` present (nginx static files send it). `Cache-Control: no-transform` if Cloudflare must not drop it or re-encode.
- [ ] `Last-Modified`/`ETag` present for the loader's `.data` revalidation (nginx static default).
- [ ] Brotli only over HTTPS for Chrome/Firefox. Test locally on `localhost`, or use gzip there.
- [ ] Delete stale artifacts. cleaning-time's `.br` files do not belong to the current `.wasm`/`.data`.
- [ ] Cloudflare: a Cache Rule if `.br`/`.wasm`/`.data` should be edge-cached.
- [ ] COOP/COEP/CORP only if built with "Enable Native C/C++ Multithreading".

## Implications for the decision

These are facts for the owner's later decision, not a recommendation.

- **Where compression happens.**
  - Pre-compressed at build time: Unity's own `.br`, or `.br`/`.gz` siblings for Godot. This uses no CPU per request on the i5-6400 and gives the best ratio (wtz `.wasm` 35.7 -> 6.8 MB).
  - Unity pre-compression requires per-suffix header rules.
  - Godot pre-compression requires ngx_brotli (not in stock nginx) or gzip only (10.0 MB).
  - On-the-fly compression costs CPU per uncached request and usually a lower ratio.
  - Leaving it to Cloudflare compresses only edge -> visitor: it does not reduce tunnel/uplink traffic, and it skips `.data`/`.pck`.
- **Unity: re-export or not.** The archived Unity Games exist only as uncompressed builds (42-86 MB `.data` and 42-53 MB `.wasm` each).
  - Serving them as-is works with plain MIME types but costs about 10 s or more per cold load at 50 Mbps upload.
  - Compressing them needs either a re-export from Unity (projects must still open) or an offline compress step plus a loader config change. Unity documents only its own build outputs, so the second option is unverified.
- **Edge caching.** Without a Cache Rule, every play hits the home server. With one, Cloudflare serves repeats, within the 512 MB per-file limit. The Service-Specific Terms clause on "other large files" is a stated risk on the Free plan; how Cloudflare applies it is not documented.
- **Threads.** Single-threaded Godot needs no isolation headers and embeds freely in a Hub iframe. Threads give low-latency streamed audio. They require the Hub page itself to be cross-origin isolated, which constrains third-party embeds and popup-based sign-in, and Safari lacks `credentialless`.
- **Cache-busting.** Unity names files after the build name (e.g. `v1.*`); Godot uses `index.*`. Long `immutable` caching is safe only if the URL changes per Game Build, for example a versioned directory. Otherwise use revalidation.
- **Where header rules live.** Header rules go in the container's nginx config (versioned with the code) or in NPM custom locations (outside git). NPM passes through anything that already has `Content-Encoding`, and its gzip touches only `text/html`.
