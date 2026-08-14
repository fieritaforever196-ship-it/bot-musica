export function createProgressBar(current: number, total: number, length: number = 20): string {
  if (total === 0) return '▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬▬';
  
  const progress = Math.min(current / total, 1);
  const position = Math.min(Math.floor(progress * length), length - 1);
  const indicator = '🔘';
  
  let bar = '';
  for (let i = 0; i < length; i++) {
    if (i === position) {
      bar += indicator;
    } else {
      bar += '▬';
    }
  }
  
  return bar;
}

export function formatTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}
