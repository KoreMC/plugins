# Maintaining

## Reviewing a pull request

The Check workflow has already run `npm run check`. Read the code anyway: merging publishes it under `@kore-plugins`, which says it's been reviewed.

- It does what its README says, and nothing else.
- Commands it adds have sensible permission levels: nothing that changes the world or other players for any player.
- It doesn't take over what players see or do, like kicking or freezing them, unless that's plainly what it's for.
- Its name is plain, and not one that could be mistaken for Kore's, Mojang's or someone else's.
- An update bumps the version in both files.

## A new plugin's first release

npm only lets a package trust this repository once the package exists, so a new plugin's first version is published by hand, by an owner of the `kore-plugins` organization on npm. npm refuses placeholder versions, so it's the real plugin.

1. Merge the pull request. The Publish workflow warns that the plugin isn't on npm yet, and leaves it.
2. From the merged `main`, in the plugin's folder, run `npm login`, then `npm publish --access public`. A new package can take a while to show on npm after it's published, while npm checks it.
3. On the package's npm page, under **Settings**, add a trusted publisher: **GitHub Actions**, organization `KoreMC`, repository `plugins`, workflow `publish.yml`, no environment.
4. Under **Publishing access**, pick **Require two-factor authentication and disallow bypass 2fa tokens**, and save.

From then on, the workflow publishes it. The first version has no provenance attestation, as it wasn't published from here; every later one has.

## Updates

Merging a version bump publishes it. Nothing else to do.

## Taking a version back

npm lets the owner deprecate a version, `npm deprecate @kore-plugins/<name>@<version> "<why>"`, which installs still warn about. Unpublishing is only allowed for 72 hours after publishing.
