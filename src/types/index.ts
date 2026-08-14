import { Client, CommandInteraction, GuildMember } from 'discord.js';
import { Player, Queue } from '@discord-player/main';

export interface BotClient extends Client {
  player: Player;
  panels: Map<string, { messageId: string; channelId: string }>;
}

export interface LoopMode {
  type: 'off' | 'track' | 'queue';
}

export interface QueueMetadata {
  guildId: string;
  textChannel: string;
  voiceChannel: string;
  requestedBy: string;
  loopMode: LoopMode;
  is24_7: boolean;
  history: string[];
}

export interface ButtonInteractionContext {
  interaction: CommandInteraction;
  queue: Queue<QueueMetadata>;
  member: GuildMember;
}
