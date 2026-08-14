import { SlashCommandBuilder, ChannelType } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';
import prisma from '../database/prisma';

export const data = new SlashCommandBuilder()
  .setName('set247')
  .setDescription('Enable or disable 24/7 mode')
  .addChannelOption(option =>
    option.setName('channel')
      .setDescription('Voice channel for 24/7 mode')
      .setRequired(false)
      .addChannelTypes(ChannelType.GuildVoice));

export async function execute(interaction: any) {
  await interaction.deferReply();

  const channel = interaction.options.getChannel('channel');
  const queue: Queue<QueueMetadata> | null = interaction.client.player.nodes.get(interaction.guildId);

  try {
    let config = await prisma.guildConfig.findUnique({
      where: { guildId: interaction.guildId }
    });

    if (channel) {
      if (!channel.isVoiceBased()) {
        await interaction.editReply({ content: 'Please select a voice channel!' });
        return;
      }

      if (config) {
        await prisma.guildConfig.update({
          where: { guildId: interaction.guildId },
          data: { voiceChannel24_7: channel.id }
        });
      } else {
        await prisma.guildConfig.create({
          data: {
            guildId: interaction.guildId,
            voiceChannel24_7: channel.id
          }
        });
      }

      if (queue) {
        queue.metadata.is24_7 = true;
      }

      await interaction.editReply({ content: `24/7 mode enabled in ${channel.name}` });
      Logger.info(`24/7 mode enabled in guild ${interaction.guildId} for channel ${channel.id}`);
    } else {
      if (config) {
        await prisma.guildConfig.update({
          where: { guildId: interaction.guildId },
          data: { voiceChannel24_7: null }
        });
      }

      if (queue) {
        queue.metadata.is24_7 = false;
      }

      await interaction.editReply({ content: '24/7 mode disabled' });
      Logger.info(`24/7 mode disabled in guild ${interaction.guildId}`);
    }
  } catch (error) {
    Logger.error('Error in set247 command:', error);
    await interaction.editReply({ content: 'There was an error setting 24/7 mode!' });
  }
}
