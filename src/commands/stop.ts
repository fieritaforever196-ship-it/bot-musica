import { SlashCommandBuilder } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { validateVoiceChannel, validateSameVoiceChannel } from '../utils/validators';

export const data = new SlashCommandBuilder()
  .setName('stop')
  .setDescription('Stop the music and clear the queue');

export async function execute(interaction: any) {
  const voiceChannel = validateVoiceChannel(interaction.member);
  if (!voiceChannel) {
    await interaction.reply({ content: 'You need to be in a voice channel!', ephemeral: true });
    return;
  }

  const queue: Queue<QueueMetadata> | null = interaction.client.player.nodes.get(interaction.guildId);
  
  if (!queue) {
    await interaction.reply({ content: 'Nothing is playing right now!', ephemeral: true });
    return;
  }

  if (!validateSameVoiceChannel(interaction.member, queue.connection.channel)) {
    await interaction.reply({ content: 'You need to be in the same voice channel!', ephemeral: true });
    return;
  }

  queue.delete();
  await interaction.reply({ content: '⏹️ Stopped and cleared the queue!', ephemeral: true });
}
