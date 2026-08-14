import { Events, Client } from 'discord.js';
import { Logger } from '../utils/logger';

export const name = Events.ClientReady;
export const once = true;

export async function execute(client: Client) {
  Logger.info(`Ready! Logged in as ${client.user?.tag}`);
  client.user?.setActivity('/play | /panel', { type: 'WATCHING' });
}
