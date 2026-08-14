import { Player } from '@discord-player/main';
import { Client } from 'discord.js';
import { YouTubeExtractor, SoundCloudExtractor, SpotifyExtractor } from '@discord-player/extractor';
import { Logger } from '../utils/logger';

export async function createPlayer(client: Client): Promise<Player> {
  const player = new Player(client);

  await player.extractors.register(YouTubeExtractor);
  await player.extractors.register(SoundCloudExtractor);
  await player.extractors.register(SpotifyExtractor);

  player.events.on('error', (queue, error) => {
    Logger.error(`Player error in guild ${queue.guild.id}:`, error);
  });

  player.events.on('playerError', (queue, error) => {
    Logger.error(`Player error in guild ${queue.guild.id}:`, error);
  });

  player.events.on('connectionError', (queue, error) => {
    Logger.error(`Connection error in guild ${queue.guild.id}:`, error);
  });

  Logger.info('Discord Player initialized with extractors');
  return player;
}
