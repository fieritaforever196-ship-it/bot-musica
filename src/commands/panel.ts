import { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ComponentType } from 'discord.js';
import { Queue, QueueMetadata } from '@discord-player/main';
import { createProgressBar, formatTime } from '../utils/progressBar';
import { Logger } from '../utils/logger';
import { validateVoiceChannel, validateSameVoiceChannel } from '../utils/validators';

export const data = new SlashCommandBuilder()
  .setName('panel')
  .setDescription('Open the music control panel');

export async function execute(interaction: any) {
  const voiceChannel = validateVoiceChannel(interaction.member);
  if (!voiceChannel) {
    await interaction.reply({ content: 'You need to be in a voice channel to use this command!', ephemeral: true });
    return;
  }

  const queue: Queue<QueueMetadata> | null = interaction.client.player.nodes.get(interaction.guildId);
  
  if (!queue || !queue.connection) {
    await interaction.reply({ content: 'Nothing is playing right now!', ephemeral: true });
    return;
  }

  if (!validateSameVoiceChannel(interaction.member, queue.connection.channel)) {
    await interaction.reply({ content: 'You need to be in the same voice channel as the bot!', ephemeral: true });
    return;
  }

  const panelEmbed = createPanelEmbed(queue);
  const actionRow = createActionRow(queue);

  await interaction.reply({ 
    embeds: [panelEmbed], 
    components: [actionRow],
    fetchReply: true 
  });

  const message = await interaction.fetchReply();
  
  interaction.client.panels.set(interaction.guildId, {
    messageId: message.id,
    channelId: interaction.channelId
  });

  const collector = message.createMessageComponentCollector({
    componentType: ComponentType.Button,
    time: 0
  });

  collector.on('collect', async (i: any) => {
    await handleButtonInteraction(i, queue, interaction);
  });

  collector.on('end', () => {
    interaction.client.panels.delete(interaction.guildId);
  });
}

function createPanelEmbed(queue: Queue<QueueMetadata>): EmbedBuilder {
  const track = queue.currentTrack;
  const progress = queue.node.getTimestamp();
  const bar = progress ? createProgressBar(progress.current, progress.total) : '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬';
  const currentTime = progress ? formatTime(progress.current) : '0:00';
  const totalTime = progress ? formatTime(progress.total) : '0:00';

  const status = queue.node.isPaused() ? '⏸️ En Pausa' : '▶️ Reproduciendo';
  const loopMode = queue.metadata.loopMode.type === 'off' ? '' : 
                   queue.metadata.loopMode.type === 'track' ? '🔂 Canción' : '🔁 Cola';
  const is24_7 = queue.metadata.is24_7 ? '💤 24/7' : '';

  return new EmbedBuilder()
    .setColor('#0099ff')
    .setTitle(`${status} ${loopMode} ${is24_7}`)
    .setDescription(`**${track.title}**`)
    .setThumbnail(track.thumbnail)
    .addFields(
      { name: 'Artista', value: track.author, inline: true },
      { name: 'Duración', value: `${currentTime} / ${totalTime}`, inline: true },
      { name: 'Solicitado por', value: `<@${queue.metadata.requestedBy}>`, inline: true },
      { name: 'Cola', value: `${queue.tracks.data.length} canciones`, inline: true }
    )
    .addFields({ name: 'Progreso', value: bar, inline: false })
    .setTimestamp();
}

function createActionRow(queue: Queue<QueueMetadata>): ActionRowBuilder<ButtonBuilder> {
  const isPaused = queue.node.isPaused();
  const loopType = queue.metadata.loopMode.type;

  return new ActionRowBuilder<ButtonBuilder>()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('previous')
        .setLabel('⏮️')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('play_pause')
        .setLabel(isPaused ? '▶️' : '⏸️')
        .setStyle(ButtonStyle.Primary),
      new ButtonBuilder()
        .setCustomId('skip')
        .setLabel('⏭️')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('shuffle')
        .setLabel('🔀')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('loop')
        .setLabel(loopType === 'off' ? '🔁' : loopType === 'track' ? '🔂' : '🔁')
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId('add_song')
        .setLabel('➕')
        .setStyle(ButtonStyle.Success)
    );
}

async function handleButtonInteraction(interaction: any, queue: Queue<QueueMetadata>, originalInteraction: any) {
  const customId = interaction.customId;

  switch (customId) {
    case 'play_pause':
      queue.node.setPaused(!queue.node.isPaused());
      await interaction.reply({ content: queue.node.isPaused() ? '⏸️ Pausado' : '▶️ Reproduciendo', ephemeral: true });
      break;
    case 'skip':
      queue.node.skip();
      await interaction.reply({ content: '⏭️ Saltado', ephemeral: true });
      break;
    case 'previous':
      const previousUrl = queue.metadata.history.pop();
      if (previousUrl) {
        await queue.node.insert(previousUrl, 0);
        queue.node.skip();
        await interaction.reply({ content: '⏮️ Volviendo a la anterior', ephemeral: true });
      } else {
        await interaction.reply({ content: 'No hay canciones anteriores', ephemeral: true });
      }
      break;
    case 'shuffle':
      shuffleQueue(queue);
      await interaction.reply({ content: '🔀 Cola mezclada', ephemeral: true });
      break;
    case 'loop':
      const newMode = toggleLoop(queue);
      const modeText = newMode.type === 'off' ? 'Desactivado' : newMode.type === 'track' ? 'Canción' : 'Cola';
      await interaction.reply({ content: `🔁 Loop: ${modeText}`, ephemeral: true });
      break;
    case 'add_song':
      await showAddSongModal(interaction);
      break;
  }

  await updatePanel(originalInteraction, queue);
}

function shuffleQueue(queue: Queue<QueueMetadata>): void {
  const tracks = queue.tracks.data;
  for (let i = tracks.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
  }
  queue.tracks.clear();
  tracks.forEach(track => queue.tracks.add(track));
}

function toggleLoop(queue: Queue<QueueMetadata>): { type: string } {
  const currentMode = queue.metadata.loopMode.type;
  let newMode: { type: string };

  switch (currentMode) {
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
    default:
      newMode = { type: 'off' };
  }

  queue.metadata.loopMode = newMode;
  return newMode;
}

async function showAddSongModal(interaction: any): Promise<void> {
  const modal = {
    title: 'Añadir Canción',
    custom_id: 'add_song_modal',
    components: [
      {
        type: 1,
        components: [
          {
            type: 4,
            custom_id: 'song_input',
            label: 'Nombre de la canción o URL',
            style: 1,
            placeholder: 'Ej: diabolica o https://youtube.com/...',
            required: true,
            min_length: 1,
            max_length: 400
          }
        ]
      }
    ]
  };

  await interaction.showModal(modal);
}

async function updatePanel(interaction: any, queue: Queue<QueueMetadata>): Promise<void> {
  const panelData = interaction.client.panels.get(interaction.guildId);
  if (!panelData) return;

  const channel = await interaction.client.channels.fetch(panelData.channelId);
  const message = await channel.messages.fetch(panelData.messageId);

  const panelEmbed = createPanelEmbed(queue);
  const actionRow = createActionRow(queue);

  await message.edit({ 
    embeds: [panelEmbed], 
    components: [actionRow] 
  });
}
