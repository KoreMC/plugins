import { world } from '@kore-bds/core';

// Each player is greeted as they first spawn, and everyone else hears they're here. A respawn after dying isn't a join.
world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
	if (!initialSpawn) return;
	player.sendMessage(`§eWelcome to the server, ${player.name}!`);
	for (const other of world.getPlayers()) {
		if (other.id !== player.id) other.sendMessage(`§7${player.name} is here.`);
	}
});
