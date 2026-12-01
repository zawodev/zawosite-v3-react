# API style from game clients: REST vs GraphQL (and RPC for the web)

Research for [#7](https://github.com/zawodev/zawosite-v3-react/issues/7), feeding the backend and API decision in [#9](https://github.com/zawodev/zawosite-v3-react/issues/9). Sources were read on 2026-12-01; repository activity figures are from the GitHub API on that date.

**Question.** What does each API style cost per client type? Consumers: a Godot 4 Game Build (GDScript, web export), a Unity Game Build (WebGL), the Hub's web frontend, and, from the map, a headless Godot Game Server and later native clients.

## Starting point

- The current v3 code already runs GraphQL end to end: `apps/api` is NestJS with `@nestjs/graphql` and `@apollo/server` 5, and `apps/web` uses `@apollo/client` 4 with `@graphql-codegen/client-preset` (see `apps/api/package.json`, `apps/web/package.json`). The map says a full rewrite is acceptable, so this is a starting point, not a constraint.
- The map says Unity Games are archived and offline only. v2 passed the auth token to Unity through `postMessage` ([#2](https://github.com/zawodev/zawosite-v3-react/issues/2), Notes). The only Online Game planned, wtz, is Godot 4 with a headless Godot Game Server.

## The transport is the same for both styles

In a browser, both engines send HTTP through the browser's Fetch API. A GraphQL operation is an HTTP POST (or GET) with a JSON body, so at the transport level GraphQL is "one REST-like endpoint" to the engine.

- **Godot web export.** Only the HTTP client, HTTP requests, WebSocket (client) and WebRTC are supported. HTTP has these limits: no `StreamPeer` access, no threaded or blocking mode, "cannot progress more than once per frame, so polling in a loop will freeze", no chunked responses, host verification cannot be disabled, and requests are "subject to same-origin policy" ([Godot 4.7, Exporting for the Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)). The web backend calls `fetch(url, {method, headers, body})` and sets no `credentials` or `cache` option ([`platform/web/js/libs/library_godot_fetch.js`](https://github.com/godotengine/godot/blob/master/platform/web/js/libs/library_godot_fetch.js)).
- **Godot C#.** "Projects written in C# using Godot 4 currently cannot be exported to the web" ([Exporting for the Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)). Any Godot web client is GDScript, so .NET GraphQL or OpenAPI clients are not an option for it.
- **Godot `HTTPRequest`.** `request(url, custom_headers, method, request_data)` takes headers as a `PackedStringArray` and a string body. One node handles one request at a time (otherwise it returns `ERR_BUSY`), so concurrent calls need several nodes. `timeout` defaults to 0, meaning none ([HTTPRequest, Godot 4.7](https://docs.godotengine.org/en/stable/classes/class_httprequest.html)). Responses are raw bytes; `JSON.parse_string` returns an untyped `Variant` ([JSON](https://docs.godotengine.org/en/stable/classes/class_json.html)).
- **Unity Web.** `UnityWebRequest` is implemented on the JavaScript Fetch API and is subject to CORS. Blocking waits (`while(!www.isDone) {}`) are not allowed; use coroutines. `System.Net.Sockets`, `System.Net.Http` and `System.Net.WebSockets` are not supported on Web ([Unity 6.6, Web networking](https://docs.unity.com/en-us/engine/current/manual/platform-specific/webgl/develop/networking)). So any Unity library built on `HttpClient` fails in WebGL, and so does any library built on `ClientWebSocket`.
- **Unity headers.** On Web, `Cookie`, `Cookie2` and `User-Agent` are filled by the browser and cannot be set ([SetRequestHeader, Unity 6.6](https://docs.unity.com/en-us/engine/current/script-reference/unityengine/networking/unitywebrequest/setrequestheader)).
- **Headless Godot Game Server and native clients** are not in a browser, so the web limits (same-origin policy, CORS, forbidden headers, single-threaded polling) do not apply to them. The web-only limits are listed as such on the Godot export page above.

## Client libraries and their maintenance

### Godot 4 (GDScript)

| Option | Style | State |
| --- | --- | --- |
| Plain `HTTPRequest` + `JSON` | either | engine built-in ([HTTPRequest](https://docs.godotengine.org/en/stable/classes/class_httprequest.html)) |
| OpenAPI Generator `gdscript` | REST | listed as "STABLE"; "Generates a GDScript client (Godot 4+)" ([docs](https://openapi-generator.tech/docs/generators/gdscript)) |
| [Dracks/GodotGraphQL](https://github.com/Dracks/GodotGraphQL) | GraphQL | 27 stars, MIT, last push 2025-04-02, no releases; asset library entry version 0.1 for Godot 4.0 ([asset 2529](https://godotengine.org/asset-library/asset/2529)) |

- **OpenAPI Generator `gdscript`.** Supports API key, bearer and OAuth2 auth, plus path, query, header and JSON body parameters. It does not support `oneOf`/`anyOf`/`allOf`/polymorphism, maps, multipart, cookie parameters or basic auth ([docs](https://openapi-generator.tech/docs/generators/gdscript)). The templates were added in Nov 2024 ([#19267](https://github.com/OpenAPITools/openapi-generator/pull/19267)); the only later change to the template directory is a typo fix in Jan 2025 (GitHub commits API, path `modules/openapi-generator/src/main/resources/gdscript`). The generated `ApiBee` base class drives a raw `HTTPClient`: it calls `poll()` and then `await`s `process_frame`, and it calls `OS.delay_msec` when `polling_interval_ms` is set ([`core/ApiBee.handlebars`](https://github.com/OpenAPITools/openapi-generator/blob/master/modules/openapi-generator/src/main/resources/gdscript/core/ApiBee.handlebars)). One poll per frame fits the web rule quoted above, and `OS.delay_msec` blocks the main thread. Whether the generated client actually works in a web export is **not verified** by any source found; it would need a test export.
- **Dracks/GodotGraphQL.** Builds queries from its own `GQLQuery` objects or raw strings and emits a `graphql_response` signal. Its README asks for the GUT test framework in the project and says it was "tested with a django-graphene server". The source tree includes a `gql_query_subscriber.gd` and a `websocket_client.gd` ([repo](https://github.com/Dracks/GodotGraphQL)). It has no code generation or typing from a schema.
- **No GraphQL codegen targets GDScript.** No source found offers one; [GraphQL Code Generator](https://the-guild.dev/graphql/codegen) targets TypeScript and other languages. With GraphQL, a Godot client writes query strings by hand and reads untyped `Dictionary` results.

### Unity (WebGL)

| Option | Style | State |
| --- | --- | --- |
| Plain `UnityWebRequest` + `JsonUtility` | either | engine built-in ([Web networking](https://docs.unity.com/en-us/engine/current/manual/platform-specific/webgl/develop/networking)) |
| OpenAPI Generator `csharp`, `library=unityWebRequest` | REST | "Experimental. Subject to breaking changes without notice." ([docs](https://openapi-generator.tech/docs/generators/csharp)) |
| [NavidK0/SimpleGraphQL-For-Unity](https://github.com/NavidK0/SimpleGraphQL-For-Unity) | GraphQL | archived 2023-05-10; WebGL supports queries and mutations but not subscriptions (README platform table) |
| [statespacelabs fork](https://github.com/statespacelabs/SimpleGraphQL-For-Unity) | GraphQL | 1 star, last push 2025-06-04 |
| [gazuntype/graphQL-client-unity](https://github.com/gazuntype/graphQL-client-unity) | GraphQL | 294 stars, last push 2022-07-27; subscriptions return a `ClientWebSocket`, which is unsupported on Web |
| [graphql-dotnet/graphql-client](https://github.com/graphql-dotnet/graphql-client) | GraphQL | 647 stars, last push 2024-07-10; built on `System.Net.Http`, which is unsupported on Unity Web |

### Web frontend (TypeScript)

- **REST with OpenAPI.** [openapi-typescript](https://github.com/openapi-ts/openapi-typescript) plus `openapi-fetch` (about 6 kB, a thin `fetch` wrapper typed from generated `.d.ts` files) ([openapi-fetch](https://openapi-ts.dev/openapi-fetch/)). The project's README now says: "This project is in maintenance mode and is no longer receiving future updates." Its last releases were openapi-typescript 7.13.0 and openapi-react-query 0.5.4 on 2026-02-11 ([repo](https://github.com/openapi-ts/openapi-typescript)). Active alternatives: [orval](https://github.com/orval-labs/orval) (v8.51.0, 2026-11-30) and [Hey API](https://github.com/hey-api/hey-api) (last push 2026-11-08). [OpenAPI Generator](https://github.com/OpenAPITools/openapi-generator) is v7.28.0 (2026-11-26).
- **GraphQL.** GraphQL Code Generator's `client-preset` generates a typed `graphql()` function and fragment masking, with "no impact on your application bundle size". It works with Apollo Client, urql, graphql-request and TanStack Query ([guide](https://the-guild.dev/graphql/codegen/docs/guides/react-vue)). All of these are actively maintained: graphql-code-generator, apollo-client and urql were pushed in the last two weeks (GitHub API).
- **tRPC (web only).** tRPC "lets you build & consume fully typesafe APIs without schemas or code generation" for full-stack TypeScript ([docs](https://trpc.io/docs)); v11.35.2 was released on 2026-12-01 ([releases](https://github.com/trpc/trpc/releases)). On the wire, queries are `GET /trpc/<path>?input=<url-encoded JSON>` and mutations are `POST`, with a `{result: {data}}` envelope and optional batching ([HTTP RPC spec](https://trpc.io/docs/rpc)).
  - Non-TypeScript clients get no types from tRPC itself. `@trpc/openapi` generates an OpenAPI 3.1 document from a router by static type analysis, to "generate a typed API client in any language" ([package README](https://github.com/trpc/trpc/tree/main/packages/openapi)). It is published only under the `alpha` tag: npm `latest` is `11.35.2-alpha` (registry, 2026-12-01). Its TODO list includes SSE subscriptions and non-JSON content types.
  - The earlier community `trpc/trpc-openapi` is archived; [mcampa/trpc-to-openapi](https://github.com/mcampa/trpc-to-openapi) is an active fork.

## Code generation and typing

- **OpenAPI** is one schema document (the latest spec is v3.2.1, per [spec.openapis.org](https://spec.openapis.org/oas/)). Generators exist for both engines (above) and for TypeScript.
  - On the server, NestJS's `@nestjs/swagger` "generates such a specification from decorators in your code" and targets OpenAPI 3.0 ([NestJS OpenAPI](https://docs.nestjs.com/openapi/introduction)). So the current NestJS backend could emit it.
  - The GDScript generator does not support composition or polymorphism ([docs](https://openapi-generator.tech/docs/generators/gdscript)), so the schema must avoid `oneOf`/`anyOf` if Godot is to consume it.
- **GraphQL** has its schema built in, through introspection.
  - Typed codegen is first class for TypeScript (above).
  - Neither engine has a maintained schema-to-typed-code tool in the sources found. gazuntype's client uses introspection only to build queries in the Unity editor ([README](https://github.com/gazuntype/graphQL-client-unity)).
- **tRPC** shares types only through TypeScript inference. It reaches other languages only through the alpha OpenAPI generator.

## Caching

- **URL-keyed HTTP caching.** "In an endpoint-based API, clients can use HTTP caching … The URL in these APIs is a globally unique identifier"; "In GraphQL, there's no URL-like primitive" ([graphql.org, Caching](https://graphql.org/learn/caching/)).
- **GraphQL over HTTP (still a working draft).**
  - Servers must support POST; GET is optional and "MUST NOT be used for executing mutation operations".
  - Errors without `data` use 4xx/5xx; partial success uses status `294` ([GraphQL over HTTP draft](https://http-spec.graphql.org/draft/)).
  - GraphQL errors can arrive with status 200 and an `errors` array. A game client that only checks the status code misses them.
- **Cloudflare.** Caches only `GET`, and "does not cache HTML or JSON by default"; extra content needs Cache Rules ([default cache behavior](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/)). A POST GraphQL request is never edge cached.
- **Apollo Server.** Supports automatic persisted queries by default and can send hashed queries as `GET` (`useGETForHashedQueries`) for CDN caching. `@cacheControl` produces a `Cache-Control` header ([Apollo APQ](https://www.apollographql.com/docs/apollo-server/performance/apq)). This needs client support for the hash protocol; Apollo Client has it, and none of the engine libraries above document it.
- **Browser HTTP cache in Godot web.** A Fetch request's cache mode defaults to `default`, so it uses the browser HTTP cache unless told otherwise ([Fetch Standard](https://fetch.spec.whatwg.org/)). Godot's web fetch sets no cache option (source above), so cacheable `GET` responses get browser caching in a Godot web export with no engine code. This is not verified for Unity's Fetch wrapper.
- **No engine-side normalized cache.** Neither engine has an Apollo- or urql-style normalized cache; none of the engine libraries listed document one.

## Auth implications

- **Bearer tokens work the same in every client and style.** `Authorization` is an ordinary header in Godot (`custom_headers`), Unity (`SetRequestHeader`), browsers and the GraphQL libraries (SimpleGraphQL: "Custom headers and auth tokens are natively supported"). The OpenAPI GDScript generator supports bearer and API-key schemes ([docs](https://openapi-generator.tech/docs/generators/gdscript)).
- **Cookies.** `Cookie` is a forbidden request header in browsers, and a request's credentials mode defaults to `same-origin` ([Fetch Standard](https://fetch.spec.whatwg.org/)).
  - Godot web fetch sets no `credentials` (source above), so cookies are sent only when the Game Build and the API share an origin.
  - Unity Web also cannot set `Cookie` ([SetRequestHeader](https://docs.unity.com/en-us/engine/current/script-reference/unityengine/networking/unitywebrequest/setrequestheader)).
  - This applies equally to REST and GraphQL. Which origin serves Game Builds and the API is the subject of [#4](https://github.com/zawodev/zawosite-v3-react/issues/4) and [#10](https://github.com/zawodev/zawosite-v3-react/issues/10).
- **CORS preflight.** `Authorization` is not a CORS-safelisted request header, and `Content-Type: application/json` is not a safelisted content type ([Fetch Standard](https://fetch.spec.whatwg.org/)). So any cross-origin JSON or authenticated call triggers a preflight, for REST and GraphQL alike. Unity's docs show the `Access-Control-*` headers the server must return ([Web networking](https://docs.unity.com/en-us/engine/current/manual/platform-specific/webgl/develop/networking)).
- **Authorization granularity.** REST can apply rules per route. GraphQL applies them per field or resolver, behind one endpoint. Neither source above prescribes a method; this is a property of the styles, not a library finding.

## Real-time (only as it touches API style)

- **GraphQL subscriptions** run over WebSocket (for example the [graphql-ws](https://github.com/enisdenjo/graphql-ws) protocol, actively maintained).
- **Godot web** supports a WebSocket client ([Exporting for the Web](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html)).
- **Unity Web** lacks `System.Net.WebSockets`, and the SimpleGraphQL README says subscriptions do not work on WebGL.
- **Live play** traffic for an Online Game goes to its Game Server, which is outside this question ([#5](https://github.com/zawodev/zawosite-v3-react/issues/5)).

## Implications for the decision

These are facts and trade-offs, not a recommendation. The choice belongs to [#9](https://github.com/zawodev/zawosite-v3-react/issues/9).

1. **REST + OpenAPI for everyone.**
   - Godot gets a "STABLE" GDScript generator with typed model classes, but its web-export behaviour is unverified and it cannot express `oneOf`/polymorphism.
   - Unity gets only an "Experimental" generator, or hand-written `UnityWebRequest` calls. Given offline-only Unity Games, it may need nothing.
   - GET responses can be cached by Cloudflare (with a Cache Rule) and by the browser cache in Godot web.
   - The web frontend's best-known typed client (openapi-typescript/openapi-fetch) is in maintenance mode; orval and Hey API are active.
   - The current v3 code would move off GraphQL; NestJS can emit OpenAPI 3.0.
2. **GraphQL for everyone (the current v3 setup).**
   - The web frontend keeps a mature typed toolchain (codegen client-preset, Apollo Client).
   - Godot has one small hand-maintained library (0.1, last push April 2025) or hand-written POSTs, with no schema-derived typing.
   - Unity's open-source clients are archived or dormant; WebGL queries and mutations work, subscriptions do not.
   - Edge caching needs GET plus persisted queries, which no engine library documents.
   - Error handling must read the body, not just the status.
3. **Hybrid: GraphQL (or tRPC) for the web frontend, plus a small REST surface for Games and Game Servers.**
   - Each client gets the tooling that is mature for it.
   - The cost is two API surfaces to keep consistent, test and secure. Auth must work across both.
   - The game-facing REST surface can be small: the map's named needs are the signed-in User, Friends and lobbies.
4. **tRPC for the web frontend.**
   - Gives end-to-end types only while frontend and backend are both TypeScript.
   - Games would call its HTTP RPC shape untyped, or through `@trpc/openapi`, which is alpha as of 2026-12-01.
   - It replaces GraphQL on the web side; it does not remove the need for a game-facing contract.
5. **What applies to every option.**
   - Auth from Game Builds is the same in every style: bearer header, or same-origin cookies.
   - CORS cost depends on origin layout ([#10](https://github.com/zawodev/zawosite-v3-react/issues/10)), not on API style.
   - Engine clients have no normalized cache in any style.
   - One open fact: whether the OpenAPI GDScript client runs in a Godot web export. A one-endpoint test export would settle it.
