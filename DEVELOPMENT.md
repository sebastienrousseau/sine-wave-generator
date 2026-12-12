<!-- SPDX-FileCopyrightText: 2026 Sebastien Rousseau -->
<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Developing @sebastienrousseau/sine-wave-generator

The single entry point for working on this repository. User-facing
documentation lives in the [README](README.md) and [`docs/`](docs/);
contribution etiquette and review expectations live in
[`CONTRIBUTING.md`](CONTRIBUTING.md). This file is the _how_: toolchain,
tasks, and reproducing every CI gate locally.

## Toolchain

| What    | Version    | Why                                    |
| :------ | :--------- | :------------------------------------- |
| Node.js | >= 20.0.0  | Runtime engine                         |
| pnpm    | >= 10.0.0  | Package manager and lockfile           |
| make    | any recent | Task runner by convention (`Makefile`) |

```bash
git clone https://github.com/sebastienrousseau/sine-wave-generator
cd sine-wave-generator
make            # test + lint + typecheck
```

## Task map

| Task                        | Command      |
| :-------------------------- | :----------- |
| Everything a PR needs first | `make`       |
| Full test suite             | `make test`  |
| Lint and typecheck          | `make lint`  |
| Build bundles               | `make build` |
| Generate CycloneDX SBOM     | `make sbom`  |
| Clean build artifacts       | `make clean` |

## Reproducing CI gates locally

Run `make` before submitting a pull request. CI executes Jest with coverage,
ESLint, TypeScript typechecking, and production builds.

## Test layout

Tests reside in the `__tests__/` directory and are executed via `npm test`.

## Release model

Versioning follows SemVer strictly incrementing by **+0.0.1** per release. All changes land via pull requests targeting the default branch.
