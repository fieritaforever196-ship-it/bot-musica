import { SlashCommandBuilder } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';
import { validateVoiceChannel, validateBotPermissions } from '../utils/validators';

export const data = new SlashCommandBuilder()
  .setName('play')
  .setDescription('Play a song from YouTube, Spotify, or SoundCloud')
  .addStringOption(option =>
    option.setName('query')
      .setDescription('Song name or URL')
      .setRequired(true));

export async function execute(interaction: any) {
  await interaction.deferReply();

  const voiceChannel = validateVoiceChannel(interaction.member);
  if (!voiceChannel) {
    await interaction.editReply({ content: 'You need to be in a voice channel!' });
    return;
  }

  if (!validateBotPermissions(interaction.member)) {
    await interaction.editReply({ content: 'I dont have permission to join your voice channel!' });
    return;
  }

  const query = interaction.options.getString('query');
  const queue: Queue<QueueMetadata> | null = interaction.client.player.nodes.get(interaction.guildId);

  try {
    if (!queue) {
      const newQueue = await interaction.client.player.nodes.create(interaction.guild, {
        metadata: {
          guildId: interaction.guildId,
          textChannel: interaction.channelId,
          voiceChannel: voiceChannel.id,
          requestedBy: interaction.user.id,
          loopMode: { type: 'off' },
          is24_7: false,
          history: []
        },
        selfDeaf: true,
        volume: 80
      });

      await newQueue.connect(voiceChannel);
      Logger.info(`Created queue for guild ${interaction.guildId}`);
    }

    const currentQueue = interaction.client.player.nodes.get(interaction.guildId)!;
    const result = await currentQueue.search(query, { requestedBy: interaction.user });

    if (!result.hasTracks()) {
      await interaction.editReply({ content: 'No results found!' });
      return;
    }

    if (result.hasPlaylist()) {
      currentQueue.addTrack(result.playlist.tracks);
      await interaction.editReply({ 
        content: `Added **${result.playlist.tracks.length}** tracks from **${result.playlist.title}** to the queue!` 
      });
    } else {
      currentQueue.addTrack(result.tracks[0]);
      await interaction.editReply({ 
        content: `Added **${result.tracks[0].title}** to the queue!` 
      });
    }

    if (!currentQueue.isPlaying()) {
      await currentQueue.node.play();
    }

    Logger.info(`Played ${query} in guild ${interaction.guildId}`);
  } catch (error) {
    Logger.error('Error in play command:', error);
    await interaction.editReply({ content: 'There was an error trying to play that song!' });
  }
}
