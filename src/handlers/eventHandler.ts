import { Client } from 'discord.js';
import { Logger } from '../utils/logger';
import * as fs from 'fs';
import * as path from 'path';

interface Event {
  name: string;
  once?: boolean;
  execute: (...args: any[]) => Promise<void> | void;
}

export async function loadEvents(client: Client): Promise<void> {
  const eventsPath = path.join(__dirname, '../events');
  const eventFiles = fs.readdirSync(eventsPath).filter((file: string) => file.endsWith('.ts'));

  for (const file of eventFiles) {
    const filePath = path.join(eventsPath, file);
    const event: Event = require(filePath);

    if (event.once) {
      client.once(event.name, (...args: any[]) => event.execute(...args));
    } else {
      client.on(event.name, (...args: any[]) => event.execute(...args));
    }

    Logger.info(`Loaded event: ${event.name}`);
  }
}
