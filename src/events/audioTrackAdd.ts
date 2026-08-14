import { Queue, QueueMetadata, Track } from '@discord-player/main';
import { Logger } from '../utils/logger';

export const name = 'audioTrackAdd';

export async function execute(queue: Queue<QueueMetadata>, track: Track) {
  Logger.info(`Added ${track.title} to queue in guild ${queue.guild.id}`);
}
