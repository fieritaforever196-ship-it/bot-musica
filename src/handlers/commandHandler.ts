import { Client, REST, Routes, SlashCommandBuilder } from 'discord.js';
import { Logger } from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';

interface Command {
  data: SlashCommandBuilder;
  execute: (...args: any[]) => Promise<void>;
}

export async function loadCommands(client: Client): Promise<void> {
  const commandsPath = path.join(__dirname, '../commands');
  const commandFiles = fs.readdirSync(commandsPath).filter((file: string) => file.endsWith('.ts'));

  const commands: SlashCommandBuilder[] = [];

  for (const file of commandFiles) {
    const filePath = path.join(commandsPath, file);
    const command: Command = require(filePath);
    
    if ('data' in command && 'execute' in command) {
      client.commands.set(command.data.name, command);
      commands.push(command.data);
      Logger.info(`Loaded command: ${command.data.name}`);
    } else {
      Logger.warn(`Command at ${filePath} is missing required "data" or "execute" property.`);
    }
  }

  const rest = new REST().setToken(process.env.DISCORD_TOKEN!);

  try {
    Logger.info(`Started refreshing ${commands.length} application (/) commands.`);

    const guildId = process.env.GUILD_ID;
    if (guildId) {
      await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID!, guildId),
        { body: commands }
      );
      Logger.info(`Successfully registered ${commands.length} guild commands.`);
    } else {
      await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID!),
        { body: commands }
      );
      Logger.info(`Successfully registered ${commands.length} global commands.`);
    }
  } catch (error) {
    Logger.error('Error registering commands:', error);
  }
}
