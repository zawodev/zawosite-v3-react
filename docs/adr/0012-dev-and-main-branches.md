# Work lands on `dev`, and `main` is what the server runs

There are two long-lived branches. All work, tickets and docs alike, merges into `dev`, which is GitHub's default branch. `main` receives only two kinds of change:

- **releases**, a `dev → main` PR made when the owner decides a minor is complete;
- **hotfixes**, branched from `main`.

Every tag on `main` deploys automatically ([ADR-0011](0011-ci-built-images-and-deploys.md)), so `main` must never hold half a feature. Tickets on the way to a minor routinely do.

## Versions

`dev` carries the next minor as a semver prerelease, `3.1.0-dev.N`, and every ticket bumps N and is tagged. `main` gets `3.1.0` at release and `3.1.1` for a hotfix. The prerelease suffix keeps the two lines apart. Without it, the fourth ticket after v3.1.0 and the first hotfix would both claim `3.1.1`.

Releases are tags with GitHub Releases, not branches. Rolling back means deploying an older tag. The working rules live in [`docs/agents/git.md`](../agents/git.md).

## Considered Options

- **Trunk with feature flags:** every merge would stay deployable by hiding unfinished features behind env flags. Rejected because every feature would carry flag code, and every flag would have to be removed later.
- **One `release/X.Y` branch per minor:** this gives the same isolation, but the integration branch changes its name every release, and agents would have to find the current one.
- **Patch versions for tickets on `dev` (the owner's first idea):** the numbers collide with hotfixes, as described above.

## Consequences

- After a release or a hotfix, `main` is merged back into `dev`. After a release, `dev` moves on to the next minor's `-dev.0`.
- Dependabot PRs target `dev`.
- The major version stays 3, because a new major means rewriting the site.
