import { Queue, Track } from '@discord-player/main';
import { QueueMetadata, LoopMode } from '../types';
import { Logger } from '../utils/logger';

export class QueueManager {
  static shuffleQueue(queue: Queue<QueueMetadata>): void {
    if (!queue.tracks.data.length) return;
    
    const currentTrack = queue.currentTrack;
    const tracks = queue.tracks.data;
    
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
    }
    
    queue.tracks.clear();
    tracks.forEach(track => queue.tracks.add(track));
    
    Logger.info(`Shuffled queue in guild ${queue.guild.id}`);
  }

  static toggleLoop(queue: Queue<QueueMetadata>): LoopMode {
    const currentMode = queue.metadata.loopMode;
    let newMode: LoopMode = { type: 'off' };

    switch (currentMode.type) {
      case 'off':
        newMode = { type: 'track' };
        queue.setRepeatMode(1);
        break;
      case 'track':
        newMode = { type: 'queue' };
        queue.setRepeatMode(2);
        break;
      case 'queue':
        newMode = { type: 'off' };
        queue.setRepeatMode(0);
        break;
    }

    queue.metadata.loopMode = newMode;
    Logger.info(`Loop mode changed to ${newMode.type} in guild ${queue.guild.id}`);
    return newMode;
  }

  static addToHistory(queue: Queue<QueueMetadata>, track: Track): void {
    if (queue.currentTrack) {
      queue.metadata.history.push(queue.currentTrack.url);
      if (queue.metadata.history.length > 20) {
        queue.metadata.history.shift();
      }
    }
  }

  static getPreviousTrack(queue: Queue<QueueMetadata>): string | null {
    if (queue.metadata.history.length === 0) return null;
    return queue.metadata.history.pop() || null;
  }
}
