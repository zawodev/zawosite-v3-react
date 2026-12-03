# Unity Game Build compression: local test

Research for [#14](https://github.com/zawodev/zawosite-v3-react/issues/14). Question: which compression works for the archived Unity Game Builds when served through nginx with the configuration from the Game Build serving research ([#4](https://github.com/zawodev/zawosite-v3-react/issues/4), branch `research/4-game-build-serving`), and which exact headers go out.

Tested 2026-12-03 on this machine with docker, against the v2 Game Builds in `/mnt/e/GitHub/zawodev/zawosite-v2-vue/frontend/public/games/` (copied, never modified). No Unity project was re-exported. Cloudflare and Nginx Proxy Manager were not in the path.

## Verdict

- **Works, and the Hub should use it: transparent compression of the existing uncompressed Unity builds.** Pre-compress `Build/*.wasm`, `*.data`, `*.framework.js`, `*.loader.js` to `.br` and `.gz` siblings once at deploy time, and serve them with `brotli_static on` plus `gzip_static on`. The loader keeps requesting the plain names; the browser decompresses. All four archived Unity Games (cleaning-time, full-life, ping-pong-in-space, the-last-raccoon) booted to their menus in headless Chromium over HTTPS with `Content-Encoding: br`, and cleaning-time also in WebKit. No re-export and no `index.html` change are needed.
- **Also works: Unity's own `.br` naming** with the per-suffix `location` blocks from Unity's nginx sample. The only Unity-made Brotli set in v2 (cleaning-time's stale `.br` files) turned out to be a complete, internally consistent earlier build and booted. It is not the better choice: it needs a re-export for every other Game, sends `br` unconditionally, and fails over plain HTTP.
- **Reproduced: the v2 failure.** The same Unity `.br` set served without `Content-Encoding: br` fails with exactly Unity's error "Unable to parse Build/v1.framework.js.br! This can happen if build compression was enabled but web server hosting the content was misconfigured to not serve the file with HTTP Response Header "Content-Encoding: br" present." This confirms the cause guessed in the #4 research.
- `Content-Length` and `Cache-Control: no-cache, no-transform` are present on every response from nginx, including the pre-compressed ones. The Unity loader never logged "[UnityCache] Response is served without Content-Length header".
- Transfer per cold load drops to 27-54% of raw with Brotli (cleaning-time 65.5 -> 17.9 MB). `.wasm` shrinks 5.6-5.9x; `.data` only 1.3-1.9x.

## Test setup

- **nginx**: official `nginx:alpine` (nginx 1.31.10) plus the ngx_brotli dynamic module, built with the official [docker-nginx modules Dockerfile](https://github.com/nginx/docker-nginx/tree/master/modules) (`ENABLED_MODULES=brotli`). nginx.org publishes no binary `nginx-module-brotli` package (its Alpine and Debian repos list only acme, geoip, image-filter, njs, otel, perl and xslt), so the module has to be built. The build succeeded on the first try. Alternative checked: `alpine:3.24` with `apk add nginx nginx-mod-http-brotli` (Alpine's own nginx 1.30.8) ships `ngx_http_brotli_static_module.so` ready to load. Stock `nginx:alpine` has `gzip_static` built in, but no Brotli.
- **TLS**: self-signed certificate on port 8443 (HTTP/2), plain HTTP on 8080. Browsers ran in a separate container and reached nginx by its container name (not `localhost`), so HTTP is a real insecure origin.
- **Browsers**: `mcr.microsoft.com/playwright:v1.57.0-noble`. Headless Chromium with SwiftShader (`--use-angle=swiftshader --enable-unsafe-swiftshader`) and WebKit provide WebGL 2. Headless Firefox refused WebGL 2 ("AllowWebgl2:false restricts context creation"), so Firefox got a fetch-and-decode check only (below).
- **Boot criterion**: `createUnityInstance` resolves (the template hides `#unity-loading-bar`), the canvas shows the Game's menu in a screenshot 8 s later, and the console has no loader or decompression errors. Every run used a fresh browser context, so the Unity IndexedDB/Cache API cache was empty.
- **Console noise present in every run, the raw control included**: two "ERROR: Shader ... is not supported on this GPU" lines (URP debug shaders on SwiftShader), the Unity deprecation warning for `JS_FileSystem_Sync()`, and Game-specific warnings. None relate to compression.

Test scripts, nginx config, screenshots and JSON logs are in the session scratch dir (`unity-brotli/`), not in the repo.

## What the v2 Game Builds contain

| Game | Unity | Build files referenced by `index.html` | Raw total |
| --- | --- | --- | --- |
| cleaning-time | 6000.1.15f1 | `v1.loader.js`, `v1.framework.js`, `v1.wasm`, `v1.data` | 65.5 MB |
| full-life | 6000.3.10f1 | `web_v5.*` | 139.5 MB |
| ping-pong-in-space | 6000.1.15f1 | `Builds.*` | 64.9 MB |
| the-last-raccoon | 6000.1.15f1 | `v0.3.*` (also `v0.1.*`, `v0.2runtime.*` unreferenced) | 75.5 MB |

All are Unity uncompressed builds (Compression Format: Disabled). Only cleaning-time has Unity-made compressed files: `v1.wasm.br`, `v1.data.br`, `v1.framework.js.br`, each starting with Unity's brotli metadata comment "UnityWeb Compressed Content (brotli)".

### Is the cleaning-time `.br` set consistent?

It is stale relative to the plain files, but consistent with itself:

- `brotli -d v1.wasm.br` is byte-identical to the `v1.wasm` committed in v2 `5ec4289` (46,437,965 bytes), not to the current one (46,440,759).
- `v1.framework.js.br` decompresses to the current `v1.framework.js` (unchanged between builds).
- `v1.data.br` decompresses to 18,580,689 bytes, matching neither committed `.data`. Its `Il2CppData/Metadata/global-metadata.dat` is byte-identical to the one in the `5ec4289` `.data`, so its code metadata matches `v1.wasm.br`. Only `data.unity3d` (scene, 239 bytes smaller) and `boot.config` differ: it is a third export of the same code.
- The `v1.loader.js` committed in `5ec4289` has `wasmFileSize:46437965`, matching `v1.wasm.br`.

So the `.br` files plus the `5ec4289` loader form a complete Unity Brotli build, and the test below uses it as is. The only change was the three URLs in `index.html` (`v1.data` -> `v1.data.br` and so on), which is what Unity writes for a Brotli build. It boots to a menu that differs visibly from the current build ("Made By ZAWO" instead of "MADE BY ZAWODEV", no "Legacy Edition" label).

## Approach 1: negotiated pre-compressed siblings (recommended)

Pre-compression, with Brotli at quality 11 and gzip at level 9:

```sh
for f in Build/*.wasm Build/*.data Build/*.framework.js Build/*.loader.js; do
  brotli -q 11 -k -f "$f"
  gzip -9 -k -f "$f"
done
```

nginx config as tested (inside `server {}`; the module is loaded with `load_module modules/ngx_http_brotli_static_module.so;` at the top of `nginx.conf`):

```nginx
location /neg/ {
    brotli_static on;
    gzip_static on;
    gzip_vary on;
    # the precompressed sibling inherits the type of the plain name, so .wasm stays application/wasm
    types {
        text/html              html;
        text/css               css;
        application/javascript js;
        application/wasm       wasm;
        application/octet-stream data;
    }
    add_header Cache-Control "no-cache, no-transform";
}
```

The explicit `types` block is not required: stock nginx 1.31 `mime.types` already maps `js` to `application/javascript` and `wasm` to `application/wasm`, and `.data` falls to `default_type application/octet-stream`.

### Observed headers (curl over HTTPS, cleaning-time)

`v1.wasm`, `Accept-Encoding: gzip, deflate, br, zstd`:

```
HTTP/2 200
content-type: application/wasm
content-length: 8018139
last-modified: Thu, 03 Dec 2026 21:10:44 GMT
vary: Accept-Encoding
etag: "6b11dad4-7a58db"
content-encoding: br
cache-control: no-cache, no-transform
```

`v1.wasm`, `Accept-Encoding: gzip`:

```
HTTP/2 200
content-type: application/wasm
content-length: 12605007
last-modified: Thu, 03 Dec 2026 21:10:44 GMT
vary: Accept-Encoding
etag: "6b11dad4-c0564f"
content-encoding: gzip
cache-control: no-cache, no-transform
accept-ranges: bytes
```

`v1.wasm`, no `Accept-Encoding`:

```
HTTP/2 200
content-type: application/wasm
content-length: 46440759
last-modified: Thu, 03 Dec 2026 21:10:44 GMT
vary: Accept-Encoding
etag: "6b11dad4-2c4a137"
cache-control: no-cache, no-transform
accept-ranges: bytes
```

`v1.data` and `v1.framework.js` follow the same pattern with `content-type: application/octet-stream` and `application/javascript`. Notes:

- `Vary: Accept-Encoding` appears on every response in the location, also the uncompressed ones (from `gzip_vary on`; the `br` responses carry it as well).
- The ETag is computed from the file actually sent, so each variant has its own ETag. The Unity loader's revalidation of `.data` works per variant.
- `brotli_static` responses carry no `Accept-Ranges`; irrelevant for the Unity loader, which never sends `Range`.

### Browser results (approach 1)

| Run | Booted | Encoding received | Body bytes on the wire (loader + framework + wasm + data) |
| --- | --- | --- | --- |
| Chromium, HTTPS, cleaning-time | yes | br | 8,040 + 74,925 + 8,018,139 + 9,828,753 |
| Chromium, HTTPS, full-life | yes | br | 8,133 + 76,896 + 8,999,930 + 66,351,417 |
| Chromium, HTTPS, ping-pong-in-space | yes | br | 8,040 + 74,735 + 7,488,481 + 14,617,483 |
| Chromium, HTTPS, the-last-raccoon | yes | br | 8,040 + 76,219 + 7,589,637 + 24,054,047 |
| WebKit, HTTPS, cleaning-time | yes | br | same as Chromium |
| Chromium, HTTPS, cleaning-time, `gzip_static` only (no ngx_brotli) | yes | gzip | 9,228 + 88,771 + 12,605,007 + 10,761,969 |
| Chromium, plain HTTP, cleaning-time | yes | gzip (Chromium sent `Accept-Encoding: gzip, deflate`) | as the gzip row |
| Chromium, HTTPS, cleaning-time, no compression (control) | yes | none | 26,454 + 424,190 + 46,440,759 + 18,583,056 |

Firefox fetch-and-decode check over HTTPS: Firefox received `content-encoding: br` for all three files and decoded them to exactly the raw sizes; `WebAssembly.validate` accepted the decoded `.wasm`. WebKit and Chromium gave the same result.

Over plain HTTP none of the three engines advertises `br` (`Accept-Encoding: gzip, deflate`), so negotiation falls back to gzip and the Game still loads. Over HTTP the Unity loader also logs "[UnityCache] Error when initializing cache: Error: Could not connect to cache: Cache API is not supported." (no Cache API in an insecure context). That only disables its cache.

### Sizes

Brotli `-q 11` vs gzip `-9`, all four Build files per Game:

| Game | Raw | gzip | Brotli | Cold load at 6.25 MB/s, raw / gzip / Brotli |
| --- | --- | --- | --- | --- |
| cleaning-time | 65.5 MB | 23.5 MB (36%) | 17.9 MB (27%) | 10.5 s / 3.8 s / 2.9 s |
| full-life | 139.5 MB | 83.3 MB (60%) | 75.4 MB (54%) | 22.3 s / 13.3 s / 12.1 s |
| ping-pong-in-space | 64.9 MB | 26.7 MB (41%) | 22.2 MB (34%) | 10.4 s / 4.3 s / 3.6 s |
| the-last-raccoon | 75.5 MB | 36.5 MB (48%) | 31.7 MB (42%) | 12.1 s / 5.8 s / 5.1 s |

Per file:

| File | Raw | gzip -9 | Brotli -q 11 |
| --- | --- | --- | --- |
| cleaning-time `v1.wasm` | 46,440,759 | 12,605,007 | 8,018,139 |
| cleaning-time `v1.data` | 18,583,056 | 10,761,969 | 9,828,753 |
| full-life `web_v5.wasm` | 52,781,277 | 13,477,176 | 8,999,930 |
| full-life `web_v5.data` | 86,252,153 | 69,739,354 | 66,351,417 |
| ping-pong-in-space `Builds.wasm` | 42,166,865 | 11,081,131 | 7,488,481 |
| ping-pong-in-space `Builds.data` | 22,292,085 | 15,471,949 | 14,617,483 |
| the-last-raccoon `v0.3.wasm` | 42,645,072 | 11,231,570 | 7,589,637 |
| the-last-raccoon `v0.3.data` | 32,385,206 | 25,155,491 | 24,054,047 |
| `*.framework.js` (each) | 424-469 KB | 89-92 KB | 75-77 KB |

- The 6.25 MB/s is the 50 Mbps uplink from the #4 research, uncached at Cloudflare.
- `.data` holds textures and audio that are already compressed, hence the poor ratio for full-life.
- Brotli 11 is slow: 33-184 s per `.data` file and 79-97 s per `.wasm` file, one core each, 32 jobs in parallel on 16 cores. Fine for a one-off step per Game Build, too slow for on-the-fly compression. gzip 9 took 2-5 s per file.

### Pitfall: stale siblings are served silently

The same location over the untouched v2 cleaning-time folder (`.br` files next to the plain ones) served `v1.wasm`, `v1.data` and `v1.framework.js` from the stale Unity `.br` files (`content-length: 8419780` for `v1.wasm`). The Game booted, but it was the older export, with nothing in the logs to show it. `brotli_static`/`gzip_static` check only that a sibling exists, not that it is newer. The pre-compression step must therefore delete and regenerate every sibling whenever a Game Build changes. Unity's leftover `.br`/`.gz` files must never sit next to plain files.

## Approach 2: Unity's own `.br` file names

nginx config as tested, after [Unity's nginx sample](https://docs.unity.com/en-us/engine/6000.0/manual/platform-specific/webgl/building-distribution/server-configuration-code-samples/web-server-config-nginx):

```nginx
location /unitybr/ {
    add_header Cache-Control "no-cache, no-transform";

    location ~ .+\.(data|symbols\.json)\.br$ {
        gzip off;
        types { }
        default_type application/octet-stream;
        add_header Content-Encoding br;
        add_header Cache-Control "no-cache, no-transform";
    }
    location ~ .+\.js\.br$ {
        gzip off;
        types { }
        default_type application/javascript;
        add_header Content-Encoding br;
        add_header Cache-Control "no-cache, no-transform";
    }
    location ~ .+\.wasm\.br$ {
        gzip off;
        types { }
        default_type application/wasm;
        add_header Content-Encoding br;
        add_header Cache-Control "no-cache, no-transform";
    }
}
```

`Cache-Control` is repeated in each nested location because `add_header` there replaces the inherited set, as the #4 research describes. `types { }` makes `default_type` apply. Stock `mime.types` has no `br` entry, so this works without it too.

Observed headers, identical for any `Accept-Encoding` (including none):

```
GET /unitybr/cleaning-time/Build/v1.wasm.br
HTTP/2 200
content-type: application/wasm
content-length: 8419780
last-modified: Thu, 03 Dec 2026 21:10:47 GMT
etag: "6b11dad7-8079c4"
content-encoding: br
cache-control: no-cache, no-transform
accept-ranges: bytes
```

`v1.data.br`: `application/octet-stream`, `content-length: 9886073`, `content-encoding: br`. `v1.framework.js.br`: `application/javascript`, `content-length: 74920`, `content-encoding: br`. No `Vary`, since there is no negotiation.

| Run | Result |
| --- | --- |
| Chromium, HTTPS | booted; wire bytes 26,454 (loader, uncompressed) + 74,920 + 8,419,780 + 9,886,073 |
| WebKit, HTTPS | booted |
| Firefox, HTTPS (fetch only) | decoded to the raw sizes, valid wasm |
| Chromium, plain HTTP | failed: `net::ERR_CONTENT_DECODING_FAILED` for `v1.framework.js.br` and `v1.data.br`; banner "Unable to load file Build/v1.framework.js.br! Check that the file exists on the remote server." |
| Firefox, plain HTTP (fetch only) | `content-encoding: br` ignored; the body arrived still compressed (8,419,780 bytes for the wasm) |
| WebKit, plain HTTP (fetch only) | decoded correctly |
| Chromium, HTTPS, **without** the `Content-Encoding` rules | failed: page error "Invalid or unexpected token", banner "Unable to parse Build/v1.framework.js.br! This can happen if build compression was enabled but web server hosting the content was misconfigured to not serve the file with HTTP Response Header "Content-Encoding: br" present.", console "Failed to parse binary data file Build/v1.data.br (with "Content-Type: application/octet-stream"), because it is still brotli-compressed." |

Unity's Brotli set is about 0.45 MB larger than ours for a near-identical build (`.wasm.br` 8.42 vs 8.02 MB), and Unity does not compress the loader.

No Unity-made gzip (`.gz`) set exists in v2, so Unity's `.gz` naming and the `application/gzip` workaround for WebKit bug 247421 were not tested.

## Why approach 1 for the Hub

- It works with the archived Unity builds as they are: no re-export, no edits to Unity's `index.html`, plain URLs.
- It degrades safely. A client without `br` gets gzip or raw from the same URL, while Unity `.br` URLs break outright in Chromium and Firefox without HTTPS.
- It is the same mechanism Godot Game Builds need (#4: Godot fetches plain names), so one nginx location serves all engines.
- It gives a smaller `.wasm` than Unity's own Brotli and also compresses the loader.
- Its costs are a custom nginx image (ngx_brotli; or gzip only from stock nginx, 1.1-1.3x the Brotli transfer here) and a pre-compression step that must regenerate siblings on every Game Build change.
- Unity's own compressed builds (future In Development Unity Games, if any) would still need approach 2's locations, or should be exported with Compression Format "Disabled" and run through the same pre-compression step.

## Still to verify on the real server (Cloudflare Tunnel -> Nginx Proxy Manager -> container)

None of this was testable locally:

- [ ] Cloudflare passes `content-encoding: br` through to the visitor for `.wasm`, `.data`, `.js` from the origin. Check with `curl -sI -H 'Accept-Encoding: br' https://<host>/.../Build/<name>.wasm`, then the Game booting in a real browser.
- [ ] `Content-Length` survives to the browser (Cloudflare may drop it when it re-encodes; `no-transform` should prevent that), and the console shows no "[UnityCache] Response is served without Content-Length header".
- [ ] `Cache-Control: no-transform` arrives unchanged; no Cloudflare feature (Rocket Loader, Email Obfuscation, Automatic HTTPS Rewrites, Polish) decompresses and recompresses `.js`.
- [ ] Cloudflare's own request to the origin carries `accept-encoding: br, gzip`, so the container's `brotli_static` triggers. Check `ce="br"` in the container's access log.
- [ ] `Vary: Accept-Encoding` with a Cache Rule for `.wasm`/`.data`: Cloudflare must not serve a cached `br` body to a client that did not ask for it (Cloudflare documents that it handles encoding per visitor; confirm).
- [ ] Nginx Proxy Manager passes `Content-Encoding`, `Content-Length` and `Vary` through unchanged (expected from #4: its gzip skips responses that already have `Content-Encoding`).
- [ ] A real Safari on macOS/iOS boots a Game. Only Playwright's WebKit build was tested here.
- [ ] Real Firefox boots a Game; headless Firefox had no WebGL 2, so only decoding was verified.
