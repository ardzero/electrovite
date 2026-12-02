# Publishing create-electrovite

Publishing is intentionally manual. No release, tag or npm publication has been created.
The root app is private; only `packages/create-electrovite` is publishable.

1. Install both dependency sets with Bun (`bun install --frozen-lockfile` at the root and
   `bun install --frozen-lockfile --cwd packages/create-electrovite`).
2. Run `bun run check:all`, then `bun run cli:pack`. The latter runs checks and an npm
   pack dry run without publishing. Inspect that the package contains only `dist`,
   README, LICENSE and its manifest. No app template should appear in the package.
3. Bump the CLI version in `packages/create-electrovite/package.json`. Rebuild and repeat
   the checks; the version printed by the CLI is embedded at build time.
4. For an actual release, an authorized maintainer can run `npm publish --access public`
   from `packages/create-electrovite`. Its prepublish hook builds and tests again.
   Confirm npm account ownership and availability of `create-electrovite` beforehand.

The CI workflow checks builds, tests and the pack dry run on Linux, macOS and Windows;
it has read-only repository permissions and no registry credentials or publish step.

Before first publication, push the tested app template to the repository default branch.
The CLI clones that branch at runtime, so future template changes need no CLI release.
Keep the metadata file paths compatible with the released CLI; changes to scaffolding
logic or metadata paths require a CLI update.
Preserve both MIT license files and ardzero attribution. App binaries require their own
signing/notarization setup; automatic app updates and app publication are not configured.
