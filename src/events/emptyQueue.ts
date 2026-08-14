import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';

export const name = 'emptyQueue';

export async function execute(queue: Queue<QueueMetadata>) {
  if (queue.metadata.is24_7) {
    Logger.info(`Queue empty but 24/7 mode enabled in guild ${queue.guild.id}, staying in channel`);
  } else {
    Logger.info(`Queue empty in guild ${queue.guild.id}, leaving voice channel`);
    setTimeout(() => {
      const currentQueue = queue.player.nodes.get(queue.guild.id);
      if (currentQueue && !currentQueue.isPlaying()) {
        currentQueue.delete();
      }
    }, 5000);
  }
}
