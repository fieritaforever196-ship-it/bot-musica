import { GuildMember, VoiceBasedChannel } from 'discord.js';
import { Logger } from './logger';

export function validateVoiceChannel(member: GuildMember): VoiceBasedChannel | null {
  const voiceChannel = member.voice.channel;
  
  if (!voiceChannel) {
    return null;
  }

  if (!voiceChannel.joinable) {
    Logger.warn(`Voice channel ${voiceChannel.name} is not joinable`);
    return null;
  }

  if (!voiceChannel.speakable) {
    Logger.warn(`Bot cannot speak in voice channel ${voiceChannel.name}`);
    return null;
  }

  return voiceChannel;
}

export function validateSameVoiceChannel(
  member: GuildMember,
  botVoiceChannel: VoiceBasedChannel | null
): boolean {
  if (!botVoiceChannel) {
    return true;
  }

  return member.voice.channelId === botVoiceChannel.id;
}

export function validateBotPermissions(member: GuildMember): boolean {
  const voiceChannel = member.voice.channel;
  if (!voiceChannel) return false;

  const permissions = voiceChannel.permissionsFor(member.guild.members.me!);
  if (!permissions) return false;

  return (
    permissions.has('Connect') &&
    permissions.has('Speak') &&
    permissions.has('ViewChannel')
  );
}
