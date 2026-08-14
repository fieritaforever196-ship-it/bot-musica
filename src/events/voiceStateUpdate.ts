import { Events, VoiceState } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';
import { handleVoiceDisconnect, resetReconnectAttempts } from '../music/reconnect';

export const name = Events.VoiceStateUpdate;

export async function execute(oldState: VoiceState, newState: VoiceState) {
  if (!oldState.guild) return;

  const queue: Queue<QueueMetadata> | null = newState.client.player.nodes.get(oldState.guild.id);
  
  if (!queue) return;

  const botMember = oldState.guild.members.me;
  if (!botMember) return;

  if (newState.id === botMember.id) {
    if (newState.channelId === null) {
      Logger.info(`Bot disconnected from voice in guild ${oldState.guild.id}`);
      await handleVoiceDisconnect(queue);
    } else if (oldState.channelId !== newState.channelId) {
      resetReconnectAttempts(oldState.guild.id);
      Logger.info(`Bot moved to new voice channel in guild ${oldState.guild.id}`);
    }
  }

  if (newState.channelId === null && oldState.channelId === queue.connection.channel.id) {
    const voiceChannel = queue.connection.channel;
    const members = voiceChannel.members.filter(member => !member.user.bot);
    
    if (members.size === 0 && !queue.metadata.is24_7) {
      Logger.info(`No users left in voice channel for guild ${oldState.guild.id}, leaving`);
      setTimeout(() => {
        const currentQueue = newState.client.player.nodes.get(oldState.guild.id);
        if (currentQueue && currentQueue.connection.channel.members.filter(m => !m.user.bot).size === 0) {
          currentQueue.delete();
        }
      }, 30000);
    }
  }
}
