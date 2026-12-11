### HOW TO PUBLISH

Publishing runs in CI (the `release` job in `.github/workflows/ci.yml`), right after
`build-test` goes green on `main`. Locally you only describe and bump.

#### 1. Describe the change

```shell
bun run changeset
```

Interactively select the affected packages (@react-text-game/core, @react-text-game/ui)
and the bump type:
• patch — bug fixes, minor changes.
• minor — backward-compatible features.
• major — breaking changes.
Write a short description (it will go into the CHANGELOG).

#### 2. Bump versions

```shell
bun run version-packages
```

This consumes the changeset files, rewrites versions and CHANGELOGs, and refreshes
`bun.lock` so CI's `--frozen-lockfile` install keeps working.

#### 3. Push to main

```shell
git add -A && git commit -m "Version Packages" && git push
```

CI then builds, lints, typechecks, tests, and — only if all of that passes — publishes
every package whose version is not yet on npm, pushes the `@react-text-game/<pkg>@<version>`
tags, and creates the matching GitHub Releases.

Nothing gets published when versions are unchanged, so ordinary pushes to `main` are safe.
A release can be re-run from **Actions → CI → Run workflow** if npm was unavailable.

#### Fallback: unversioned changesets on main

If a changeset file reaches `main` without step 2, CI opens a "Version Packages" PR with
the bumps instead of publishing. Merge it to release, or drop it and run step 2 locally.

#### One-time setup

- CI publishes through npm trusted publishing (OIDC): no npm token is stored anywhere.
  Every package needs a trusted publisher on npmjs.com (package → Settings → Trusted
  Publisher → GitHub Actions): user `laruss`, repository `react-text-game`, workflow
  `ci.yml`, no environment, "Allow npm publish". `npm trust github` sets the same thing
  up from the CLI (npm >= 11.15.0).
- A new trusted publisher expires unless a publish through it succeeds within 48 hours,
  so add it to a package right before that package's next release. As of core 0.13.0
  and ui 0.8.0, core and ui have one; mdx, messenger and devtools do not yet.
- The `release` job needs `id-token: write` and npm >= 11.5.1 (Node 24 bundles it).
  Keep `NODE_AUTH_TOKEN`/`NPM_TOKEN` and setup-node's `registry-url` out of it: npm
  answers a rejected token with E404 instead of falling back to OIDC.
  `GITHUB_TOKEN` is provided by Actions automatically.
- Provenance is enabled via `NPM_CONFIG_PROVENANCE`, which is why every publishable
  package carries an explicit `repository` object with its `directory`.
- `release` is the one script that deliberately skips `bunx --bun`. `--bun` also forces
  the `npm publish` that changesets spawns onto Bun's runtime, and signing the provenance
  attestation there dies with `ERR_OSSL_NO_DEFAULT_DIGEST` (BoringSSL). Plain
  `changeset publish` keeps npm on Node, where the signing works.
- `prepack` checks that `dist` exists rather than rebuilding it
  (`scripts/assert-built.ts`). It used to run `bun run build`, which cannot be done
  safely during a release: `changeset publish` packs several packages at once, every
  build begins with `rm -rf dist`, and the packages that depend on
  `@react-text-game/core` compile against the directory core's own build has just
  deleted. That is not hypothetical — it is what published `core@0.11.0` while
  `ui@0.7.0` and `devtools@0.1.1` failed with `TS2307: Cannot find module
  '@react-text-game/core'`. The workflow builds the whole workspace through Turborepo,
  in dependency order, immediately before publishing, so `dist` only needs checking.
  When a release does fail partway, fix the cause and push: the next run publishes
  whichever packages are still missing from npm and skips the rest.
