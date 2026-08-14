import { Events, ModalSubmitInteraction } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { Logger } from '../utils/logger';

export const name = Events.InteractionCreate;

export async function execute(interaction: ModalSubmitInteraction) {
  if (!interaction.isModalSubmit()) return;

  if (interaction.customId === 'add_song_modal') {
    await handleAddSongModal(interaction);
  }
}

async function handleAddSongModal(interaction: ModalSubmitInteraction) {
  await interaction.deferReply();

  const query = interaction.fields.getTextInputValue('song_input');
  const queue: Queue<QueueMetadata> | null = interaction.client.player.nodes.get(interaction.guildId);

  if (!queue || !queue.connection) {
    await interaction.editReply({ content: 'No active queue!' });
    return;
  }

  try {
    const result = await queue.search(query, { requestedBy: interaction.user });

    if (!result.hasTracks()) {
      await interaction.editReply({ content: 'No results found!' });
      return;
    }

    if (result.hasPlaylist()) {
      queue.addTrack(result.playlist.tracks);
      await interaction.editReply({ 
        content: `Added **${result.playlist.tracks.length}** tracks from **${result.playlist.title}**!` 
      });
    } else {
      queue.addTrack(result.tracks[0]);
      await interaction.editReply({ 
        content: `Added **${result.tracks[0].title}**!` 
      });
    }

    if (!queue.isPlaying()) {
      await queue.node.play();
    }

    Logger.info(`Added ${query} via modal in guild ${interaction.guildId}`);
  } catch (error) {
    Logger.error('Error in modal submit:', error);
    await interaction.editReply({ content: 'Error adding song!' });
  }
}
