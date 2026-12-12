# Maintaining

## Reviewing a pull request

The Check workflow has already run `npm run check`. Read the code anyway: merging publishes it under `@kore-plugins`, which says it's been reviewed.

- It does what its README says, and nothing else.
- Commands it adds have sensible permission levels: nothing that changes the world or other players for any player.
- It doesn't take over what players see or do, like kicking or freezing them, unless that's plainly what it's for.
- Its name is plain, and not one that could be mistaken for Kore's, Mojang's or someone else's.
- An update bumps the version in both files.

## A new plugin's first release

npm only lets a package trust this repository once the package exists, so a new name takes one step on npm before it's merged, by an owner of the `kore-plugins` organization:

1. On npmjs.com, open the `kore-plugins` organization, then **Packages** and **Add Package**, and add `@kore-plugins/<name>`. npm reserves it with a placeholder.
2. On the package's **Settings**, add a trusted publisher: **GitHub Actions**, organization `KoreMC`, repository `plugins`, workflow `publish.yml`, no environment, and allow **npm publish** only.
3. Under **Publishing access**, pick **Require two-factor authentication and disallow bypass 2fa tokens**, and save.
4. Merge the pull request. The Publish workflow publishes it, and npm marks the trusted publisher validated. Merged first, the workflow warns that the name isn't on npm yet; do the steps above and run Publish again from the Actions tab.

## Updates

Merging a version bump publishes it. Nothing else to do.

## Taking a version back

npm lets the owner deprecate a version, `npm deprecate @kore-plugins/<name>@<version> "<why>"`, which installs still warn about. Unpublishing is only allowed for 72 hours after publishing.
