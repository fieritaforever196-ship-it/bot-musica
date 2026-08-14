import { Client, GatewayIntentBits, Collection } from 'discord.js';
import dotenv from 'dotenv';
import { loadCommands } from './handlers/commandHandler';
import { loadEvents } from './handlers/eventHandler';
import { createPlayer } from './music/player';
import { BotClient } from './types';
import { Logger } from './utils/logger';
import prisma from './database/prisma';

dotenv.config();

const client = new BotClient({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages
  ]
});

client.commands = new Collection();
client.panels = new Map();

async function start() {
  try {
    Logger.info('Starting bot...');

    await prisma.$connect();
    Logger.info('Connected to database');

    client.player = await createPlayer(client);

    await loadCommands(client);
    await loadEvents(client);

    await client.login(process.env.DISCORD_TOKEN);
  } catch (error) {
    Logger.error('Error starting bot:', error);
    process.exit(1);
  }
}

start();

process.on('unhandledRejection', (error) => {
  Logger.error('Unhandled rejection:', error);
});

process.on('uncaughtException', (error) => {
  Logger.error('Uncaught exception:', error);
  process.exit(1);
});
