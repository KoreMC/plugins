// A welcome that counts each player's visits.
//
// It shows events, a title on a player's screen, and dynamic properties on players and on the world: a player's own
// count is saved with them, and how many players have ever come with the world.
import { world, type TitleDisplayOptions } from '@kore-bds/core';

/** How long a title fades in, stays and fades out, in ticks: 20 a second. */
const TIMING: TitleDisplayOptions = { fadeInDuration: 10, stayDuration: 70, fadeOutDuration: 20 };

export function welcomePlayers() {
	// playerLoad comes once a player's loading screen has closed, so they see what they're told.
	world.afterEvents.playerLoad.subscribe(({ player }) => {
		const before = player.getDynamicProperty('visits');
		const visits = (typeof before === 'number' ? before : 0) + 1;
		player.setDynamicProperty('visits', visits);

		if (visits === 1) {
			const counted = world.getDynamicProperty('visitors');
			const visitors = (typeof counted === 'number' ? counted : 0) + 1;
			world.setDynamicProperty('visitors', visitors);

			player.onScreenDisplay.setTitle('§eWelcome!', { ...TIMING, subtitle: `You're player number ${visitors} here` });
			player.sendMessage('§7Type §f/kit§7 for a sword, bread and torches to start with.');
		} else {
			player.onScreenDisplay.setTitle(`§eWelcome back, ${player.name}`, { ...TIMING, subtitle: `Visit number ${visits}` });
		}
	});
}
