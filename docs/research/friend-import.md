# Friend import from Sign-in Providers

Research for [#3](https://github.com/zawodev/zawosite-v3-react/issues/3). Question: what can the Hub read from Discord and Google to import or suggest Friends, with which scopes, approval requirements and rate limits, and which modes are feasible for a hobby app.

Researched 2026-12-01 against Discord's and Google's own documentation. Terms follow `CONTEXT.md`: a **Friend** is a mutual relationship managed in the Hub; anything read from a **Sign-in Provider** can at most seed or suggest one.

## Summary

| Mode | Provider | Scope | Approval | Feasible for the Hub? |
| --- | --- | --- | --- | --- |
| Real Discord friends list | Discord | `relationships.read` (or Social SDK scopes) | Social SDK enrolment form and Social SDK Terms; no documented HTTP endpoint; SDK ships only for native C++/Unity/Unreal | No, not from a browser-based Hub |
| Mutual Discord servers | Discord | `guilds` | None | Yes |
| Membership details in one server | Discord | `guilds.members.read` | None | Yes, but it reads one known server, not other people |
| Google Contacts | Google | `contacts.readonly` | Sensitive scope: Google verification, or stay under the 100-user lifetime cap with an "unverified app" warning | Technically yes, with a verification burden |
| Google "Other contacts" | Google | `contacts.other.readonly` | Same as above | Same as above |

## Discord

### Real friends list (`relationships.read`)

- The OAuth2 scope table describes `relationships.read` as "Allows your app to access a user's Discord Friends list, their pending requests, and blocked users", and adds "This scope is part of our Social SDK", with a "submit for access here" link to the Social SDK getting-started page in the Developer Portal and the note that the Social SDK Terms apply, "including Section 5(a)(ii) to the data you obtain". Source: https://docs.discord.com/developers/topics/oauth2
- The same page warns: "Some scopes require approval from Discord to use. Requesting them from a user without approval from Discord may cause errors or undocumented behavior in the OAuth2 flow." Source: https://docs.discord.com/developers/topics/oauth2
- Enabling the Social SDK is done in the Developer Portal: "click the Getting Started link under Discord Social SDK", "Fill out the form to share details about your game", submit, and binaries appear under Downloads. The guide describes no further review step. Source: https://docs.discord.com/developers/discord-social-sdk/getting-started/using-c++.md
- The current Social SDK scope page does not list `relationships.read`. It lists `openid`, `sdk.social_layer_presence` (used "to use features like rich presence and friends list") and `sdk.social_layer` (adds limited-access communication features). Source: https://docs.discord.com/developers/discord-social-sdk/core-concepts/oauth2-scopes.md
- The friends list is read through SDK client calls: `Client::GetRelationships` and `Client::GetRelationshipsByGroup` (groups `OnlinePlayingGame`, `OnlineElsewhere`, `Offline`); "All relationships for the current user are loaded when the Client connects." Source: https://docs.discord.com/developers/discord-social-sdk/development-guides/creating-a-unified-friends-list.md
- The relationships guide distinguishes Discord relationships (persist across games and the Discord client, capped at 1,000 friends) from per-game relationships, and says relationship APIs should be called only in response to explicit user action. It lists no HTTP endpoints. Source: https://docs.discord.com/developers/discord-social-sdk/development-guides/managing-relationships.md
- The public REST user resource documents no relationships or friends endpoint; its OAuth2-reachable endpoints are `/users/@me`, `/users/@me/guilds`, `/users/@me/guilds/{guild.id}/member`, `/users/@me/connections` and the role-connection endpoints. Source: https://docs.discord.com/developers/resources/user.md
- The Social SDK is distributed as "Standalone C++", "Unity" and "Unreal Engine" packages. Source: https://docs.discord.com/developers/discord-social-sdk/getting-started.md
- Supported platforms are Windows, macOS, Linux (experimental, glibc 2.31+), Android, iOS, Xbox and PlayStation. Web, browser or WebAssembly targets are not listed, and Godot is not a listed engine. Source: https://docs.discord.com/developers/discord-social-sdk/core-concepts/platform-compatibility.md
- The Social SDK Terms (https://support-dev.discord.com/hc/en-us/articles/30225844245271-Discord-Social-SDK-Terms) returned HTTP 403 to automated fetching during this research, so the text of Section 5(a)(ii) was **not verified**. Read it by hand before any decision that depends on it.
- Discord's Developer Policy (2022 revision, the version fetchable from Discord's own docs repo) says: "Do not use API Data to: profile Discord users, their identities, or relationships with other users" and "Do not use API Data for any purpose outside of what is necessary to provide your stated functionality". Source: https://raw.githubusercontent.com/discord/discord-api-docs/48d3c2d324796d8236355262ace3b22c1d29acb0/docs/policies_and_agreements/Developer_Policy.md (the current policy page, https://support-dev.discord.com/hc/en-us/articles/8563934450327-Discord-Developer-Policy, returned 403 and was not checked against the 2022 text).
- Reading the friends list with a user's own Discord token, outside OAuth2, is not a sanctioned route. Discord's help article on automated user accounts ("self-bots") forbids it (https://support.discord.com/hc/en-us/articles/115002192352). That article returned 403 during this research. The claim comes from prior knowledge and was not re-verified.

Net: the documented route to a real Discord friends list goes through the Social SDK, which is native-only and reads the list client-side. A browser-based Hub has no documented HTTP way to call it. A native Game Build (Unity, or C++ in a custom engine) could use it.

### Mutual servers (`guilds`)

- `guilds` "allows `/users/@me/guilds` to return basic information about all of a user's guilds". Discord's approval and partner-only notes on the OAuth2 page do not cover it. Source: https://docs.discord.com/developers/topics/oauth2
- `GET /users/@me/guilds` takes `before`, `after` and `limit` (1-200, default 200); "This endpoint returns 200 guilds by default, which is the maximum number of guilds a non-bot user can join." So one request returns the whole list. The partial guild object includes `id`, `name`, `icon`, `banner`, `owner`, `permissions`, `features` and, with counts requested, `approximate_member_count` and `approximate_presence_count`. Source: https://docs.discord.com/developers/resources/user.md
- The endpoint returns only the signed-in user's own servers. It does not list members. Mutual servers therefore work only between Hub Users who have each granted `guilds`: the Hub stores each User's guild ids and intersects them. Source: same page (the endpoint set above contains no member-listing call reachable with a user token).
- Access tokens expire (`"expires_in": 604800`, i.e. 7 days) and come with a `refresh_token`. A stored guild list goes stale unless the Hub refreshes it on later sign-ins or with the refresh token. Source: https://docs.discord.com/developers/topics/oauth2
- The `prompt` parameter controls re-consent (`prompt=none` skips the screen for already-granted scopes, `prompt=consent` forces it). Discord does not document an incremental-authorization feature. Adding `guilds` later means a new authorization request that includes it. Source: https://docs.discord.com/developers/topics/oauth2

### One server's membership (`guilds.members.read`)

- `guilds.members.read` "allows `/users/@me/guilds/{guild.id}/member` to return a user's member information in a guild". No approval is listed. Source: https://docs.discord.com/developers/topics/oauth2
- It returns the current user's membership in a guild id the app already knows. It cannot discover other people. Source: https://docs.discord.com/developers/resources/user.md
- For the Hub this fits a narrower case, such as checking whether a User belongs to the owner's own Discord server. It does not help with Friend suggestions on its own.

### Discord rate limits

- "All bots can make up to 50 requests per second to our API". Per-route limits exist and must be read from `X-RateLimit-*` headers instead of being hard-coded. On a 429 the client waits for `Retry-After`. IPs that make 10,000 invalid requests (401, 403, 429) in 10 minutes are temporarily restricted ("Cloudflare bans"). Source: https://docs.discord.com/developers/topics/rate-limits.md
- That page does not state separate numbers for OAuth2 bearer-token requests. At Hub scale (one `/users/@me/guilds` call per sign-in) the documented limits are far from binding. Source: same page.

## Google

### Contacts (`contacts.readonly`) and Other contacts (`contacts.other.readonly`)

- `people.connections.list` (`GET https://people.googleapis.com/v1/{resourceName=people/*}/connections`) requires `contacts` or `contacts.readonly`. `personFields` is required. `pageSize` is 1-1000. Sync tokens expire 7 days after a full sync. Source: https://developers.google.com/people/api/rest/v1/people.connections/list
- `otherContacts.list` (`GET https://people.googleapis.com/v1/otherContacts`) requires `contacts.other.readonly`. These are "contacts that are not in a contact group", typically auto-created from interactions. With the contact source type the readable fields are `emailAddresses`, `metadata`, `names`, `phoneNumbers` and `photos`. `pageSize` is 1-1000. Source: https://developers.google.com/people/api/rest/v1/otherContacts/list
- Scope descriptions shown to users: `contacts.readonly` "See and download your contacts", `contacts.other.readonly` "See and download contact info automatically saved in your 'Other contacts'". Source: https://developers.google.com/identity/protocols/oauth2/scopes
- A contact is identified to the app by its email addresses and phone numbers (at most 100 emails per person in list calls). Its sources (`CONTACT`, `PROFILE`, `OTHER_CONTACT`, ...) carry source-specific ids. The docs do not say that any of these ids equals the OpenID `sub` the Hub receives at sign-in. Source: https://developers.google.com/people/api/rest/v1/people
- Google says to key users on `sub` ("unique among all Google Accounts and never reused"), not on `email`, which "may not be unique to this account and could change over time". Matching contacts to Hub Users therefore means comparing contact emails with Users' verified emails, a weaker join than an id match. Source: https://developers.google.com/identity/openid-connect/openid-connect
- A contacts read returns personal data of people who are not Hub Users. The Hub would have to match it and discard it.

### Verification burden

- Sensitive scopes "require review by Google before any Google Account can grant access". Verification needs a public home page, a privacy policy on the same domain that discloses how Google user data is used, domain ownership verified in Search Console, a per-scope justification (including why a narrower scope is insufficient) and an unlisted YouTube demo video of the consent flow. It "can take up to 10 days". Source: https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification
- Restricted scopes additionally need an annual third-party security assessment. Source: https://developers.google.com/identity/protocols/oauth2/production-readiness/restricted-scope-verification
- Classification of the contacts scopes: Google's docs give "storing a new contact in Google Contacts" as an example of a sensitive scope, and point to the Cloud Console Data Access page as the authoritative per-scope classification (https://developers.google.com/identity/protocols/oauth2/production-readiness/sensitive-scope-verification). No first-party page fetched here names `contacts.readonly` or `contacts.other.readonly` explicitly. They are commonly treated as sensitive, not restricted. **Confirm in the Console** when adding the scope.
- Verification is not needed when the app is in Personal mode (single user), "intended for a limited audience (fewer than 100 users)", in development/testing/staging, or internal to a Workspace organisation. Limited-audience users "will be allowed to click through 'unverified app' warning screens during sign-in". The 100-user cap "is removed only after an app has been successfully verified". Source: https://support.google.com/cloud/answer/13464323?hl=en
- The unverified-app user cap is "100 new users in total", counted over the project's lifetime, and "cannot be reset or changed". In Testing status only up to 100 listed test users can authorise, and their authorisations (and refresh tokens) expire seven days after consent. The exception is basic identity scopes (name, email, profile), which skip the list and do not expire. Source: https://support.google.com/cloud/answer/15549945?hl=en
- Consequence for one Google project: sign-in alone (`openid email profile`) needs no sensitive-scope verification. Adding a contacts scope to the same project triggers the unverified-app screen and the lifetime 100-user cap for that scope until verification passes. Google's sources above do not say whether two separate projects (sign-in vs. contacts import) avoid this.
- Google's API Services User Data Policy applies "Limited Use" requirements to sensitive and restricted scopes: "Limit your use of data to providing or improving user-facing features", transfers are disallowed with listed exceptions, "Only request access to the permissions necessary", and "Only request access to user data in context (via incremental auth) whenever you can." Source: https://developers.google.com/terms/api-services-user-data-policy

### Google rate limits

- The People API quota page could not be retrieved during this research (https://developers.google.com/people/v1/limits returned 404). Google's general quota mechanism supports per-project and per-user per-minute limits, visible and adjustable on the API's Quotas page in the Cloud Console. Source: https://docs.cloud.google.com/apis/docs/capping-api-usage
- At Hub scale (an opt-in import, at most a few paged list calls per User) quota is unlikely to be the constraint. Verification is.

## Implications for the decision

Options and their trade-offs, as facts. The choice belongs to the owner's grilling ticket.

1. **Hub-native Friends only (no import).** Friend requests or invite links inside the Hub. No extra scopes, no provider review, nothing to keep fresh. Every Friend is created by hand.
2. **Mutual Discord servers as suggestions.** Needs only `guilds`, with no Discord approval, and one call per sign-in returns the whole list. It works only between Hub Users who both signed in with Discord and granted `guilds`. A shared server is a weaker signal than a real friendship (large public servers produce noise). The stored guild ids go stale unless refreshed. The consent screen grows by one line.
3. **Real Discord friends list.** It is the strongest signal, but the only documented route is the native Social SDK (C++/Unity/Unreal, no web target). That route requires the Social SDK enrolment and Terms, whose Section 5(a)(ii) on data use is unverified here. A browser-based Hub has no documented HTTP endpoint for it. It could matter later for native clients or a Unity Game Build, not for the v3.2.0 Hub.
4. **Google Contacts matching.** Needs `contacts.readonly` and/or `contacts.other.readonly`. It takes either full sensitive-scope verification (privacy policy, Search Console domain proof, demo video, up to ~10 days; the proofs are tied to the authorized domains, and the Hub's domain is configuration and will change) or living with the unverified-app warning and a lifetime cap of 100 users for that scope. Matching is by email, not by stable id. The Hub would receive personal data of non-Users and would need to discard it. Limited Use rules apply.
5. **Combination.** For example, option 1 as the baseline with option 2 as opt-in suggestions. Options 2 and 4 can be requested incrementally, only when a User asks for suggestions, so sign-in stays at basic scopes.

Open items not settled by this research: the text of Discord Social SDK Terms §5(a)(ii); the Console classification of the two contacts scopes; the People API's per-minute quotas.
