# Kore plugins

Reviewed plugins for [Kore](https://github.com/KoreMC/kore), the Minecraft Bedrock server. Each one is a folder in [`plugins/`](plugins), checked and read by a maintainer before it's merged, and published to npm as `@kore-plugins/<name>` straight from this repository, with a [provenance attestation](https://docs.npmjs.com/generating-provenance-statements) tying each version after a plugin's first to the commit it was built from.

## Installing a plugin

From your server's folder, with [Node.js](https://nodejs.org) installed:

```sh
npx kore-bds plugin search            # every plugin there is
npx kore-bds plugin info example      # what one is, before installing it
npx kore-bds plugin install example   # into plugins/
```

A bare name like `example` means `@kore-plugins/example`. Then restart the server, or run `/reload example` in it.

## Plugins by anyone

Plugins don't have to live here. Anyone can publish one to npm under their own name: give it the `kore-plugin` keyword, and ship its `plugin.json`, and `kore-bds plugin search` finds it and `kore-bds plugin install <package>` installs it. Those aren't reviewed, and `kore-bds` says so; the ones here are.

## Adding yours

[CONTRIBUTING.md](CONTRIBUTING.md) says what a plugin needs and how to send it. Maintainers: [MAINTAINERS.md](MAINTAINERS.md).
