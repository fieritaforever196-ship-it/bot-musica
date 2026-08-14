# 🎵 Discord Music Bot

A high-quality, production-ready Discord music bot built with TypeScript, Node.js v20+, Discord.js v14, and Discord-Player. Features support for YouTube, Spotify, and SoundCloud with a professional UI panel.

## ✨ Features

### 🎧 Music Playback
- **Multi-platform support**: YouTube, Spotify (songs, albums, playlists), and SoundCloud
- **High-quality audio**: Continuous buffering to prevent stuttering
- **Queue management**: Persistent in-memory queue with history tracking
- **Search functionality**: Search by song name or paste direct URLs

### 🎛️ Professional Control Panel
- **Dynamic embed display**: Shows current song, artist, duration, progress bar, and thumbnail
- **Interactive buttons**: Play/Pause, Skip, Previous, Shuffle, Loop
- **Visual progress bar**: Real-time playback progress with emoji indicator
- **Status indicators**: Playing, Paused, or 24/7 standby mode
- **Add songs via modal**: Clean popup form to add songs without chat spam

### 🔁 Playback Controls
- **Loop modes**: Off, Track repeat, Queue repeat
- **Shuffle**: Randomize the current queue
- **History**: Go back to previously played songs
- **Skip**: Skip to the next track

### 🛡️ 24/7 Mode & Reliability
- **24/7 mode**: Keep bot in voice channel even when queue is empty
- **Auto-reconnect**: Exponential backoff reconnection on connection loss
- **Permission validation**: Ensures bot and users have proper permissions
- **Error handling**: Graceful handling of region blocks, private links, and network issues

### 🗄️ Database & Persistence
- **SQLite with Prisma**: Lightweight database for server configurations
- **Per-server settings**: Custom 24/7 channels, default volume, panel channels
- **Configuration storage**: Persistent settings across bot restarts

## 🏗️ Architecture

### Tech Stack
- **Language**: TypeScript
- **Runtime**: Node.js v20+
- **Framework**: Discord.js v14
- **Music Engine**: @discord-player/main
- **Extractors**: YouTube, Spotify, SoundCloud
- **Database**: SQLite with Prisma ORM
- **Deployment**: Docker & Docker Compose

### Project Structure
```
bot-musica/
├── src/
│   ├── commands/       # Slash commands (play, panel, skip, etc.)
│   ├── events/         # Discord event handlers
│   ├── handlers/       # Command and event loaders
│   ├── music/          # Player, queue management, reconnection
│   ├── database/       # Prisma client
│   ├── types/          # TypeScript interfaces
│   ├── utils/          # Helpers (logger, validators, progress bar)
│   └── index.ts        # Entry point
├── prisma/
│   └── schema.prisma   # Database schema
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## 🚀 Setup Instructions

### Prerequisites
- Node.js v20 or higher
- npm or yarn
- Discord Bot Token ([Discord Developer Portal](https://discord.com/developers/applications))
- Discord Client ID
- (Optional) Guild ID for testing

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd bot-musica
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your credentials:
```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
GUILD_ID=your_guild_id_for_testing  # Optional, for faster command registration
```

4. **Set up the database**
```bash
npx prisma generate
npx prisma migrate dev
```

5. **Build the project**
```bash
npm run build
```

6. **Start the bot**
```bash
npm start
```

For development with hot-reload:
```bash
npm run dev
```

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

1. **Build and start**
```bash
docker-compose up -d
```

2. **View logs**
```bash
docker-compose logs -f
```

3. **Stop the bot**
```bash
docker-compose down
```

### Using Docker directly

1. **Build the image**
```bash
docker build -t discord-music-bot .
```

2. **Run the container**
```bash
docker run -d \
  --name discord-music-bot \
  --env-file .env \
  -v $(pwd)/database.db:/app/database.db \
  discord-music-bot
```

## 🌐 Cloud Deployment

### Discloud (Recomendado para bots de Discord)

Discloud es una plataforma especializada para bots de Discord con límite de 100MB.

**Configuración previa:**
1. Instala la CLI de Discloud:
```bash
npm i -g @discloud/cli
```

2. Inicia sesión en Discloud:
```bash
discloud login
```

**Subir el bot:**
1. Asegúrate de tener el archivo `discloud.config` en la raíz del proyecto
2. Configura las variables de entorno en el panel de Discloud:
   - `DISCORD_TOKEN`: Tu token del bot
   - `CLIENT_ID`: Tu ID de aplicación
   - `GUILD_ID`: (Opcional) ID del servidor para pruebas

3. Sube el proyecto:
```bash
discloud upload
```

**Archivos excluidos:**
El archivo `.discloudignore` excluye automáticamente:
- `node_modules/`
- `dist/`
- `.env`
- Archivos de base de datos
- Archivos de Docker
- Archivos de documentación

**Optimizaciones aplicadas:**
- Eliminada dependencia `play-dl` (usando extractores de discord-player)
- Instalación con `--production --no-optional`
- Límite de tamaño configurado a 100MB
- RAM configurada a 512MB
- CPU configurada a 0.5

### Render
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set environment variables in Render dashboard
4. Deploy

### Railway
1. Create a new project on Railway
2. Import from GitHub
3. Add environment variables
4. Deploy

### DigitalOcean
1. Create a new Droplet with Docker
2. SSH into the server
3. Clone the repository
4. Run `docker-compose up -d`

## 📋 Commands

| Command | Description | Usage |
|---------|-------------|-------|
| `/play` | Play a song or add to queue | `/play query:song_name_or_url` |
| `/panel` | Open the music control panel | `/panel` |
| `/skip` | Skip the current song | `/skip` |
| `/stop` | Stop music and clear queue | `/stop` |
| `/set247` | Enable/disable 24/7 mode | `/set247 channel:#voice_channel` |

## 🎛️ Panel Controls

The `/panel` command provides an interactive control panel with:

- **⏮️ Previous**: Go back to the last played song
- **▶️/⏸️ Play/Pause**: Toggle playback
- **⏭️ Skip**: Skip to the next song
- **🔀 Shuffle**: Randomize the queue
- **🔁 Loop**: Toggle loop mode (Off → Track → Queue)
- **➕ Add Song**: Open modal to add songs

All button interactions respond with ephemeral messages to keep the chat clean.

## 🔧 Configuration

### Database Schema
The bot uses SQLite with the following schema:
- `GuildConfig`: Stores per-server settings
  - `voiceChannel24_7`: Channel for 24/7 mode
  - `defaultVolume`: Default volume (100)
  - `panelChannel`: Channel for panel updates

### Environment Variables
- `DISCORD_TOKEN`: Your bot's token
- `CLIENT_ID`: Your bot's application ID
- `GUILD_ID`: (Optional) Guild ID for testing
- `DEBUG`: (Optional) Set to `true` for debug logs

## 🛠️ Development

### Adding New Commands
1. Create a new file in `src/commands/`
2. Export `data` (SlashCommandBuilder) and `execute` function
3. The command will be automatically loaded

### Adding New Events
1. Create a new file in `src/events/`
2. Export `name` and `execute` function
3. The event will be automatically loaded

### Database Changes
1. Modify `prisma/schema.prisma`
2. Run `npx prisma migrate dev`
3. Run `npx prisma generate`

## 📝 Logging

The bot uses structured logging with four levels:
- `INFO`: General information
- `WARN`: Warnings
- `ERROR`: Errors
- `DEBUG`: Debug information (when `DEBUG=true`)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙋 Support

For issues and questions:
- Open an issue on GitHub
- Check existing issues for solutions
- Review the documentation

## 🔐 Security Best Practices

- Never commit your `.env` file
- Use environment variables for sensitive data
- Keep dependencies updated
- Use Docker for isolated deployment
- Monitor logs for suspicious activity

## 🎯 Performance Tips

- Use 24/7 mode sparingly (keeps bot in voice channel)
- Clear queue regularly to prevent memory buildup
- Monitor database size (SQLite is lightweight but not unlimited)
- Use appropriate Discord intents (only what's needed)

## 📊 Monitoring

Monitor the following in production:
- Memory usage
- Database size
- Connection stability
- Error rates in logs
- Voice connection quality

---

**Built with ❤️ using TypeScript, Discord.js, and Discord-Player**
