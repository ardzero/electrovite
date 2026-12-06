# Electrovite

A desktop starting point by [ardzero](https://ardastroid.com), built with Electron,
electron-vite, React, TypeScript, Tailwind CSS and shadcn. MIT licensed.
The starter takes its dark canvas, pill navigation and italic lavender headline from
[ardastroid.com's homepage](https://ardastroid.com).

## Create an app

Once the CLI is published:

```sh
bunx create-electrovite@latest my-app
bunx create-electrovite@latest my-app -y --no-install --no-git
```

For local development before publication:

```sh
bun install
bun install --cwd packages/create-electrovite
bun run cli:build
node packages/create-electrovite/dist/cli.js my-app --no-install --no-git
```

See [CLI options](packages/create-electrovite/README.md). Non-interactive runs use defaults;
explicit flags always win. The CLI shallow-clones the latest default branch of ardzero/electrovite.
Git and network access are required even with --no-install. Installing dependencies requires Bun.

## Work on the starter

```sh
bun run dev
bun run check
bun run build
bun run build:unpack
```

`build:win`, `build:mac` and `build:linux` all run the same checks before packaging and
explicitly disable publishing. Configure signing/notarization before distribution.
No update server is configured.

## Work on the CLI

```sh
bun run cli:check
bun run cli:pack
bun run check:all
```

The CLI follows [bunext](https://github.com/ardzero/bunext) and
[bunestro](https://github.com/ardzero/bunestro)'s Clack flow, using
[bunpack](https://github.com/ardzero/bunpack)'s Bun/TypeScript, yargs, execa and picocolors tooling.
After cloning, the CLI removes packages, workflows, agent configuration, local artifacts
and credentials, then rewrites app metadata. New template files flow through without a CLI release.

Security: sandbox, context isolation, no Node integration, read-only runtime versions and a sender-validated fixed-command clipboard action,
default-denied permissions/downloads/navigation/webviews, validated HTTPS external links,
loopback development server and production CSP. See `src/main/security.ts` to configure
external origins.

See [PUBLISHING.md](PUBLISHING.md) for the release process. Nothing is published automatically.
