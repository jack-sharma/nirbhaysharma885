export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  url: string;
  coverUrl: string;
  genre: string;
}

// Generate self-contained, offline synthetic lofi audio data URIs (Zero third-party links)
function createSyntheticLofiWav(baseFreq: number, pattern: number[]): string {
  const sampleRate = 8000;
  const duration = 12; // 12 seconds loop
  const totalSamples = sampleRate * duration;
  const buffer = new Uint8Array(44 + totalSamples);

  // RIFF header
  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) buffer[offset + i] = str.charCodeAt(i);
  };
  const writeUint32 = (offset: number, val: number) => {
    buffer[offset] = val & 0xff;
    buffer[offset + 1] = (val >> 8) & 0xff;
    buffer[offset + 2] = (val >> 16) & 0xff;
    buffer[offset + 3] = (val >> 24) & 0xff;
  };
  const writeUint16 = (offset: number, val: number) => {
    buffer[offset] = val & 0xff;
    buffer[offset + 1] = (val >> 8) & 0xff;
  };

  writeString(0, 'RIFF');
  writeUint32(4, 36 + totalSamples);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  writeUint32(16, 16); // SubChunk1Size (PCM)
  writeUint16(20, 1);  // AudioFormat (PCM = 1)
  writeUint16(22, 1);  // NumChannels (1 = Mono)
  writeUint32(24, sampleRate); // SampleRate
  writeUint32(28, sampleRate); // ByteRate (sampleRate * numChannels * bitsPerSample/8)
  writeUint16(32, 1);  // BlockAlign
  writeUint16(34, 8);  // BitsPerSample
  writeString(36, 'data');
  writeUint32(40, totalSamples);

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.floor(t * 2) % pattern.length;
    const noteFreq = baseFreq * pattern[noteIdx];
    const wave = Math.sin(2 * Math.PI * noteFreq * t) * 0.4 +
                 Math.sin(2 * Math.PI * (noteFreq * 1.5) * t) * 0.2 +
                 Math.sin(2 * Math.PI * (baseFreq * 0.5) * t) * 0.3;
    const env = Math.exp(-((t * 2) % 1) * 3);
    const sampleVal = 128 + Math.floor(wave * env * 110);
    buffer[44 + i] = Math.max(0, Math.min(255, sampleVal));
  }

  let binary = '';
  const len = buffer.length;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(buffer[i]);
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

// Generate cute SVG Data URI for album artwork (Zero third-party links)
function createSvgCover(title: string, bgCol1: string, bgCol2: string, icon: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${bgCol1}" />
        <stop offset="100%" stop-color="${bgCol2}" />
      </linearGradient>
    </defs>
    <rect width="300" height="300" rx="30" fill="url(#g)"/>
    <circle cx="150" cy="130" r="60" fill="rgba(255,255,255,0.2)"/>
    <text x="150" y="145" font-family="sans-serif" font-size="50" text-anchor="middle" fill="#ffffff">${icon}</text>
    <text x="150" y="235" font-family="sans-serif" font-weight="bold" font-size="18" text-anchor="middle" fill="#ffffff">${title}</text>
    <text x="150" y="260" font-family="sans-serif" font-size="13" text-anchor="middle" fill="rgba(255,255,255,0.85)">Sara Caring Vibes</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const CURATED_PLAYLIST: Song[] = [
  {
    id: "sara-lofi-1",
    title: "Chalo Chalein (Hindi Lofi)",
    artist: "Aesthetic Vibes",
    album: "Midnight Chai",
    url: createSyntheticLofiWav(261.63, [1, 1.25, 1.5, 1.33]),
    coverUrl: createSvgCover("Chalo Chalein", "#FF99CC", "#FF85A2", "☕"),
    genre: "Lofi"
  },
  {
    id: "sara-lofi-2",
    title: "Dil De Diya (Sufi Ambient)",
    artist: "Kabir & Friends",
    album: "Sufi Beats",
    url: createSyntheticLofiWav(220.00, [1, 1.2, 1.33, 1.5]),
    coverUrl: createSvgCover("Dil De Diya", "#B39DDB", "#9575CD", "🕊️"),
    genre: "Sufi"
  },
  {
    id: "sara-lofi-3",
    title: "Suno Na Dost (Hinglish Pop)",
    artist: "Rohan & Sara",
    album: "Friendship Days",
    url: createSyntheticLofiWav(293.66, [1, 1.125, 1.25, 1.5]),
    coverUrl: createSvgCover("Suno Na Dost", "#FF85A2", "#FF6B8B", "🌸"),
    genre: "Pop"
  },
  {
    id: "sara-lofi-4",
    title: "Baarish Ki Boondein (Chilling)",
    artist: "Monsoon Melodies",
    album: "Rainy Tea",
    url: createSyntheticLofiWav(196.00, [1, 1.33, 1.5, 1.8]),
    coverUrl: createSvgCover("Baarish", "#81D4FA", "#4FC3F7", "🌧️"),
    genre: "Ambient"
  }
];
