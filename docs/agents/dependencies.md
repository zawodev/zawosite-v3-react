# Dependency updates

Dependabot (`.github/dependabot.yml`) opens two kinds of PR into `dev`:

- a weekly grouped PR each for npm, Docker images in Dockerfiles, Docker images in compose files and GitHub Actions; a version is proposed only once it is 3 days old, because pnpm refuses packages younger than a day;
- a security PR as soon as an advisory lands; these skip the waiting period, so one for a package released that same day can fail the install until the day has passed.

nginx in `infra/nginx` is the one image Dependabot does not follow: its tag comes from an `ARG` and its source and the Brotli module are pinned by sha256. Bump it by hand when a new nginx release is out, updating the version and every checksum, which must be checked against the nginx.org PGP signature.

Alerts and security PRs are switched on for the repository, not in the file: `gh api -X PUT repos/zawodev/zawosite-v3-react/vulnerability-alerts` and `.../automated-security-fixes`.

Every PR runs the CI checks (`.github/workflows/ci.yml`), and branch protection keeps a red PR from merging ([git.md](git.md)).

Agents work these PRs through to a mergeable state. The owner only gives merge consent.

1. **Collect.** List the open Dependabot PRs with their checks:

   ```sh
   gh pr list --author app/dependabot --state open --json number,title,headRefName,statusCheckRollup
   ```

   List the open alerts:

   ```sh
   gh api repos/zawodev/zawosite-v3-react/dependabot/alerts --jq '.[] | select(.state == "open") | {number, package: .dependency.package.name, severity: .security_advisory.severity}'
   ```

   Security PRs and alerts go first.
2. **Make each PR green.**
   - Red CI: check out the PR branch, fix it there test-first, and push. Once anyone else commits to a branch, Dependabot stops rebasing it, so merge `dev` into it yourself from then on.
   - A major bump, or any minor bump of Better Auth (which breaks in minors, [ADR-0008](../adr/0008-sessions-and-game-tokens.md)): read the upgrade guide, apply what it asks, and note what changed.
   - An alert with no PR: open one yourself on `chore/<package>-security`.
3. **Respect the pins.** Some versions are held back on purpose. Prisma stays on 7 while Better Auth's adapter lacks 8, and no prerelease goes into production ([ADR-0005](../adr/0005-postgresql-prisma-no-prereleases.md)). A PR that breaks a pin gets closed with a comment naming the reason, plus an `ignore` entry in `dependabot.yml`; Prisma's major updates are ignored there already. Dependabot never proposes a prerelease for a package on a stable version.
4. **Report** in Polish, one line per PR: unchanged and green, fixed (and how), or closed (and why). Then ask "mergować?". One "merguj" covers every PR on the list. Merge them with `close-out`; each merge is tagged like any other merge into `dev`.
