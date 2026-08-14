import { VoiceState, Guild } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';
import prisma from '../database/prisma';

let reconnectAttempts = new Map<string, number>();
const MAX_RECONNECT_ATTEMPTS = 5;
const BASE_DELAY = 1000;

export async function handleVoiceDisconnect(queue: Queue<QueueMetadata>): Promise<void> {
  const guildId = queue.guild.id;
  const config = await prisma.guildConfig.findUnique({
    where: { guildId }
  });

  if (config?.voiceChannel24_7 && queue.metadata.is24_7) {
    Logger.info(`24/7 mode enabled for guild ${guildId}, attempting reconnect`);
    await attemptReconnect(queue, config.voiceChannel24_7);
  } else {
    Logger.info(`No 24/7 mode for guild ${guildId}, destroying queue`);
    queue.delete();
  }
}

async function attemptReconnect(queue: Queue<QueueMetadata>, channelId: string): Promise<void> {
  const guildId = queue.guild.id;
  const attempts = reconnectAttempts.get(guildId) || 0;

  if (attempts >= MAX_RECONNECT_ATTEMPTS) {
    Logger.error(`Max reconnection attempts reached for guild ${guildId}`);
    reconnectAttempts.delete(guildId);
    queue.delete();
    return;
  }

  const delay = BASE_DELAY * Math.pow(2, attempts);
  Logger.info(`Reconnection attempt ${attempts + 1}/${MAX_RECONNECT_ATTEMPTS} for guild ${guildId} in ${delay}ms`);

  setTimeout(async () => {
    try {
      const channel = queue.guild.channels.cache.get(channelId);
      if (!channel || !channel.isVoiceBased()) {
        Logger.error(`Voice channel ${channelId} not found for guild ${guildId}`);
        queue.delete();
        return;
      }

      await queue.connection.voice.join();
      reconnectAttempts.delete(guildId);
      Logger.info(`Successfully reconnected to voice channel for guild ${guildId}`);
    } catch (error) {
      Logger.error(`Reconnection failed for guild ${guildId}:`, error);
      reconnectAttempts.set(guildId, attempts + 1);
      await attemptReconnect(queue, channelId);
    }
  }, delay);
}

export function resetReconnectAttempts(guildId: string): void {
  reconnectAttempts.delete(guildId);
}
