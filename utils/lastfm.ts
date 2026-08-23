export interface LastFMTrack {
  name: string;
  artist: string;
  listeners?: string;
  playcount?: string;
  image?: string;
  duration?: string;
  summary?: string;
  tags?: string[];
}

const LOCAL_TRACKS: LastFMTrack[] = [
  {
    name: "Chalo Chalein",
    artist: "Aesthetic Vibes",
    listeners: "245,120",
    playcount: "1,420,800",
    duration: "184",
    summary: "A soothing Hindi lofi song celebrating quiet midnight conversations and deep friendships.",
    tags: ["Lofi", "Acoustic", "Chill", "Hindi"]
  },
  {
    name: "Dil De Diya",
    artist: "Kabir & Friends",
    listeners: "189,450",
    playcount: "950,200",
    duration: "210",
    summary: "Heartfelt Sufi melody with calm acoustic rhythms and soulful ambient textures.",
    tags: ["Sufi", "Ambient", "Peaceful"]
  },
  {
    name: "Suno Na Dost",
    artist: "Rohan & Sara",
    listeners: "310,800",
    playcount: "2,100,500",
    duration: "195",
    summary: "Upbeat Hinglish pop anthem about caring friends and unforgettable moments.",
    tags: ["Pop", "Friendship", "Hinglish"]
  },
  {
    name: "Baarish Ki Boondein",
    artist: "Monsoon Melodies",
    listeners: "165,300",
    playcount: "890,100",
    duration: "240",
    summary: "Relaxing rain-infused melodies perfect for studying, reading, or relaxing with warm tea.",
    tags: ["Ambient", "Rain", "Study", "Focus"]
  }
];

export async function fetchTopTracks(): Promise<LastFMTrack[]> {
  return LOCAL_TRACKS;
}

export async function searchTracks(query: string): Promise<LastFMTrack[]> {
  const q = query.toLowerCase().trim();
  if (!q) return LOCAL_TRACKS;
  const filtered = LOCAL_TRACKS.filter(t => 
    t.name.toLowerCase().includes(q) || 
    t.artist.toLowerCase().includes(q) ||
    t.tags?.some(tag => tag.toLowerCase().includes(q))
  );
  return filtered.length > 0 ? filtered : LOCAL_TRACKS;
}

export async function fetchTrackDetails(track: string, artist: string): Promise<LastFMTrack | null> {
  const found = LOCAL_TRACKS.find(t => 
    t.name.toLowerCase() === track.toLowerCase() || 
    (t.artist.toLowerCase() === artist.toLowerCase() && t.name.toLowerCase().includes(track.toLowerCase()))
  );
  return found || LOCAL_TRACKS[0];
}
