// /kit: a few things to start with, once every 20 minutes for each player.
//
// It shows a command anyone can run, items with names, lore and dynamic properties, a player's inventory, and
// remembering something about a player, when they last claimed it, in their dynamic properties, which are saved with
// them, so it lasts through restarts.
import {
	CommandPermissionLevel,
	CommandStatus,
	EntityComponentTypes,
	ItemStack,
	world,
	type CommandRegistry,
	type Player,
} from '@kore-bds/core';
import { MinecraftItemTypes } from '@kore-bds/vanilla-data';

const COOLDOWN_MINUTES = 20;

/** Each item's owner is kept on it as a dynamic property, which players can't see or change. */
const OWNER = 'owner';

/** What the kit has in it, made afresh for each claim, with whose it is in its lore and on it. */
function kitFor(player: Player): ItemStack[] {
	const sword = new ItemStack(MinecraftItemTypes.StoneSword);
	sword.nameTag = '§bStarter Sword';
	sword.setLore(['§7From /kit', `§7Claimed by ${player.name}`]);
	sword.setDynamicProperty(OWNER, player.name);

	const bread = new ItemStack(MinecraftItemTypes.Bread, 8);
	const torches = new ItemStack(MinecraftItemTypes.Torch, 16);
	return [sword, bread, torches];
}

export function registerKit(commands: CommandRegistry) {
	// /example:kit, and /kit, while no other plugin has that name.
	commands.registerCommand(
		{
			name: 'example:kit',
			description: 'Gives you a sword, bread and torches to start with',
			permissionLevel: CommandPermissionLevel.Any,
			cheatsRequired: false,
		},
		(origin) => {
			const player = origin.sourceEntity;
			if (!player) return { status: CommandStatus.Failure, message: 'Only a player can claim a kit' };

			const claimedAt = player.getDynamicProperty('kitClaimedAt');
			const waited = typeof claimedAt === 'number' ? Date.now() - claimedAt : Infinity;
			const left = Math.ceil(COOLDOWN_MINUTES - waited / 60_000);
			if (left > 0) return { status: CommandStatus.Failure, message: `You can claim another kit in ${left} minute${left === 1 ? '' : 's'}` };

			const kit = kitFor(player);
			const inventory = player.getComponent(EntityComponentTypes.Inventory).container;
			if (inventory.emptySlotsCount < kit.length) {
				return { status: CommandStatus.Failure, message: `Make room for ${kit.length} stacks in your inventory first` };
			}
			for (const item of kit) inventory.addItem(item);

			player.setDynamicProperty('kitClaimedAt', Date.now());
			return { status: CommandStatus.Success, message: `§aHere's your kit. Come back in ${COOLDOWN_MINUTES} minutes for another.` };
		},
	);
}

/** A kit's sword that someone else picks up says whose it was. */
export function noticeKitPickups() {
	world.afterEvents.entityItemPickup.subscribe(({ entity, items }) => {
		for (const item of items) {
			const owner = item.getDynamicProperty(OWNER);
			if (typeof owner === 'string' && owner !== entity.name) entity.sendMessage(`§7You picked up ${owner}'s ${item.nameTag ?? 'kit'}.`);
		}
	});
}
