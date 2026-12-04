# Work lands on `dev`, and `main` holds only releases

There are two long-lived branches. All work, tickets and docs alike, merges into `dev`, which is GitHub's default branch. `main` receives only two kinds of change:

- **releases**, a `dev → main` PR made whenever the owner wants something new on the server;
- **hotfixes**, branched from `main`.

Every GitHub Release deploys automatically ([ADR-0011](0011-ci-built-images-and-deploys.md)), so `main` must never hold half a feature. `dev` routinely does. The server itself may run any version for a while ([ADR-0011](0011-ci-built-images-and-deploys.md)), but only what reaches `main` is released.

## Versions

A version is `3.MINOR.PATCH`, kept only in git tags. The minor counts releases: whenever the owner wants something new on the server, the tip of `dev` is released, and the next merge opens a new minor. The patch counts merges: every PR merged into `dev` is tagged with the next patch, whatever it changes. A release is the tag on the tip of `dev`, say `v3.0.17`, marked by a GitHub Release; nothing is bumped for it. The first merge after it opens the next line, `v3.1.0`.

A hotfix continues the released line: `v3.0.18` on `main`. `dev` has moved on to `v3.1.*` by then, so the two never claim the same number.

Rolling back means deploying an older tag. The working rules live in [`docs/agents/git.md`](../agents/git.md).

## Considered Options

- **Trunk with feature flags:** every merge would stay deployable by hiding unfinished features behind env flags. Rejected because every feature would carry flag code, and every flag would have to be removed later.
- **One `release/X.Y` branch per minor:** this gives the same isolation, but the integration branch changes its name every release, and agents would have to find the current one.
- **Prereleases on `dev`, `3.1.0-dev.N` (used until v3.0.5):** the owner found the suffix ugly, and every ticket needed a version commit, which also blocked Dependabot from rebasing its own PRs.
- **Classic semver, a minor for a feature and a patch for a fix:** every PR would need that judgement, and a fix merged into `dev` right after a release would take the number the first hotfix needs. The Hub has no API consumers whom the number would promise anything.
- **A separate release tag, such as `release-v3.0.17` or `v3.0.17-release`:** two names for one version, and in semver a `-` suffix marks a prerelease, which sorts before `3.0.17`.
- **The version in `package.json`:** every merge would need a version commit, and two open PRs would race for the same number. A tag is created after the merge, when the order is known.

## Consequences

- After a hotfix, `main` is merged back into `dev`. A release needs no merge-back: `main` holds nothing `dev` lacks.
- The roadmap orders features but names no versions. A release ships whatever is ready, and no release waits for a planned feature.
- Dependabot PRs target `dev`.
- The major version stays 3, because a new major means rewriting the site.
