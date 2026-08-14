import { Queue, QueueMetadata, Track } from '@discord-player/main';
import { Logger } from '../utils/logger';

export const name = 'playerStart';

export async function execute(queue: Queue<QueueMetadata>, track: Track) {
  Logger.info(`Started playing ${track.title} in guild ${queue.guild.id}`);
  
  const metadata = queue.metadata;
  metadata.requestedBy = track.requestedBy?.id || metadata.requestedBy;
}
