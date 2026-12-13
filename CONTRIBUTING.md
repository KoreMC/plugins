# Adding a plugin

Open a pull request that adds `plugins/<name>/`. Once a maintainer has read it and merged it, it's published to npm as `@kore-plugins/<name>`. You never need an npm account: this repository publishes it.

## What a plugin needs

`plugins/welcome` is a complete one to copy, and `plugins/example` a larger one, with commands, items, health and dynamic properties.

```
plugins/<name>/
  plugin.json     What Kore loads it by
  package.json    What npm publishes it as
  README.md       What it does, shown on its npm page
  src/index.ts    Its code: TypeScript or JavaScript, no build step
```

- **`plugin.json`**: `id` is `<name>`, the folder's name: lowercase letters, digits, and `-`, `_` or `.` after the first. It has a `name`, a `description`, a `version` like `"1.0.0"`, `main`, the file it starts from, and its `authors`.
- **`package.json`**: `name` is `@kore-plugins/<name>`, and `version` is the same as `plugin.json`'s. It needs a `description`, a `license`, `"kore-plugin"` in its `keywords`, a `repository` of `{ "type": "git", "url": "git+https://github.com/KoreMC/plugins.git", "directory": "plugins/<name>" }`, and `files` listing `plugin.json`, its code and its README.
- **No dependencies.** Kore gives plugins `@kore-bds/core`, `@kore-bds/admin` and `@kore-bds/vanilla-data`, and their own files, and nothing else, so a plugin can't import other packages. Nor can `package.json` have install or publish scripts: what's reviewed is exactly what's published.
- **Small.** A plugin's files can't come to more than 5 MB.

`npm install`, then `npm run check`, checks all of that, and type-checks every plugin against Kore's typings. Pull requests run it too.

## Writing it

The [`@kore-bds/core` README](https://github.com/KoreMC/kore/tree/main/packages/%40kore-bds/core) lists the API, shaped after Script API's `@minecraft/server`. Each world on a server runs its own copy of a plugin, sandboxed: it can't reach the network, the server's files or other plugins.

Try it on a server before you send it: copy the folder into the server's `plugins/` and start it.

## Updating it

Bump `version` in both `plugin.json` and `package.json`, and open a pull request. A version that's been published can't be published again.
