# {{project-name}}

Built with [Electrovite](https://github.com/ardzero/electrovite) by [ardzero](https://ardastroid.com).
Electron, React, TypeScript, Tailwind CSS and shadcn. MIT licensed.

## Develop

Requires Bun and Node.js 22.12+.

```sh
bun install
bun run dev
```

Edit `src/renderer/src/App.tsx`. Application identity is in `src/shared/app-info.json`,
`package.json`, `electron-builder.yml` and the renderer HTML title.

## Checks and builds

```sh
bun run check
bun run build
bun run build:unpack
bun run build:mac
bun run build:win
bun run build:linux
```

Every packaging command runs lint, TypeScript checks and the Vite build. Packaging
never publishes. Build on each target OS; configure your own signing and notarization
before distributing. Automatic updates are not configured.

## Boundaries

The renderer runs sandboxed with context isolation and no Node integration. The preload
exposes read-only runtime versions and a sender-validated action to copy the development
command, with no generic IPC transport or arbitrary clipboard access. Permissions, downloads, webviews,
navigation and redirects are denied. External links are restricted to HTTPS origins in
`src/main/security.ts`. Add only the origins your app uses. Development binds to loopback;
production CSP disallows remote scripts and websocket connections.

Use `bunx shadcn@latest add <component>` to add components to the configured UI directory.
Template and CLI publishing tooling is intentionally excluded from this app.
