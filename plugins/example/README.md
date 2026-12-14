# Example

A small survival kit for [Kore](https://github.com/KoreMC/kore) servers, written to learn from and to start your own plugin with. Each file does one thing and says what it shows.

```sh
npx kore-bds plugin install example
```

## What it does

| Command | Who | What |
| --- | --- | --- |
| `/kit` | Everyone | A stone sword, 8 bread and 16 torches, once every 20 minutes. The sword has a name, lore, and its owner kept on it, so whoever else picks it up is told whose it was. |
| `/heal [players]` | Operators | Full health, and two golden hearts on top. With no players, whoever ran it. |
| `/hearts <players> set <hearts>` | Operators | How many hearts players can have, from 1 to 40, the four rows Bedrock's heart bar shows. It lasts through deaths and restarts. |
| `/hearts <players> reset` | Operators | Back to 10 hearts. |

Each player is welcomed with a title as their loading screen closes: newcomers by which player they are, counted with the world, and everyone else by how many times they've visited.

## What it shows

| File | What's in it |
| --- | --- |
| [`src/index.ts`](src/index.ts) | Where the plugin starts: registering commands at startup, subscribing to events, logging, and importing its own files. |
| [`src/kit.ts`](src/kit.ts) | A command anyone can run, items with names, lore and dynamic properties, `@kore-bds/vanilla-data`'s item identifiers, a player's inventory, and a cooldown kept on the player. |
| [`src/healing.ts`](src/healing.ts) | Commands with optional parameters and subcommands, operators only, and a player's health, max hearts and absorption. |
| [`src/visits.ts`](src/visits.ts) | `playerLoad`, titles, and dynamic properties on players and on the world. |

Dynamic properties are saved: a player's with them, the world's with the world, an item's on the item. A plugin sees only its own.

## Making it yours

Copy this folder into your server's `plugins/` folder, rename it, and change `id` in `plugin.json` to its new name. For your editor to check it against Kore's typings:

```sh
npm install --save-dev @kore-bds/core @kore-bds/vanilla-data typescript
```

Then `/reload <id>` in the server runs your changes. A command you add or change waits for a restart, as players' clients have the commands the server started with.

It needs a Kore with `@kore-bds/core` 1.2.0's API: health, inventories and dynamic properties came then.
