// Where the plugin starts: Kore runs this file, as plugin.json's `main` says, once for each world that runs the plugin.
// Each feature is a file of its own, to show how a plugin's files import each other.
import { system } from '@kore-bds/core';
import { registerHealing } from './healing.ts';
import { noticeKitPickups, registerKit } from './kit.ts';
import { welcomePlayers } from './visits.ts';

// Commands are registered as the server starts, and only then.
system.beforeEvents.startup.subscribe(({ commandRegistry }) => {
	registerKit(commandRegistry);
	registerHealing(commandRegistry);
});

// Events can be subscribed to straight away.
welcomePlayers();
noticeKitPickups();

// What a plugin logs shows in the server's console under its name.
console.log('Ready: /kit, /heal and /hearts');
