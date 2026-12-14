// /heal and /hearts, for operators.
//
// They show commands with parameters, optional ones and subcommands, and a player's health and absorption: the
// golden hearts a hurt takes first. Health is counted in half hearts, so 20 is ten hearts.
import {
	CommandParamType,
	CommandPermissionLevel,
	CommandStatus,
	EntityComponentTypes,
	type CommandOrigin,
	type CommandRegistry,
	type Player,
} from '@kore-bds/core';

/** The golden hearts /heal adds: two, as a golden apple gives. */
const BONUS_ABSORPTION = 4;

/**
 * The most hearts /hearts gives: four rows, all Bedrock's heart bar shows. Kore lets a player have up to 512, but
 * they'd see only 40 of them, and a hurt would seem to do nothing until they were down to 40.
 */
const MOST_HEARTS = 40;

/** Who a command is about: the players it named, or whoever ran it. */
function targets(origin: CommandOrigin, players: Player[] | undefined): Player[] {
	if (players) return players;
	if (origin.sourceEntity) return [origin.sourceEntity];
	throw new Error('Name the players to heal');
}

const names = (players: Player[]) => players.map((player) => player.name).join(', ');

export function registerHealing(commands: CommandRegistry) {
	// /heal [players]: full health, and two golden hearts on top.
	commands.registerCommand(
		{
			name: 'example:heal',
			description: 'Heals players fully and gives them two golden hearts',
			permissionLevel: CommandPermissionLevel.GameDirectors,
			optionalParameters: [{ name: 'players', type: CommandParamType.PlayerSelector }],
		},
		// A callback that throws fails, and whoever ran the command sees the error's message.
		(origin, players) => {
			const healed = targets(origin, players);
			for (const player of healed) {
				player.getComponent(EntityComponentTypes.Health).resetToMaxValue();
				const absorption = player.getComponent(EntityComponentTypes.Absorption);
				absorption.setCurrentValue(Math.max(absorption.currentValue, BONUS_ABSORPTION));
				player.sendMessage('§aYou feel much better.');
			}
			return { status: CommandStatus.Success, message: `Healed ${names(healed)}` };
		},
	);

	// /hearts <players> set <hearts> and /hearts <players> reset: how many hearts players can have.
	// It's kept with each player, through deaths and restarts, until it's reset.
	commands.registerCommand({
		name: 'example:hearts',
		description: 'Sets how many hearts players can have',
		permissionLevel: CommandPermissionLevel.GameDirectors,
		mandatoryParameters: [{ name: 'players', type: CommandParamType.PlayerSelector }],
		subcommands: [
			{
				name: 'set',
				mandatoryParameters: [{ name: 'hearts', type: CommandParamType.Integer }],
				callback: (origin, players, hearts) => {
					if (hearts < 1 || hearts > MOST_HEARTS) return { status: CommandStatus.Failure, message: `Hearts go from 1 to ${MOST_HEARTS}, all Bedrock's heart bar shows` };
					for (const player of players) player.getComponent(EntityComponentTypes.Health).setMaxValue(hearts * 2);
					return { status: CommandStatus.Success, message: `${names(players)} can have ${hearts} heart${hearts === 1 ? '' : 's'}` };
				},
			},
			{
				name: 'reset',
				callback: (origin, players) => {
					for (const player of players) player.getComponent(EntityComponentTypes.Health).resetMaxValue();
					return { status: CommandStatus.Success, message: `${names(players)} can have 10 hearts again` };
				},
			},
		],
	});
}
