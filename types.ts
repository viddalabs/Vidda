
export interface Prayer {
    id: string;
    title: string;
    date: string;
    content: string;
    audioUrl?: string;
}

export interface UserState {
    name: string;
    hasSeenTutorial: boolean;
    spiritualLevel: {
        camino: number;
        verdad: number;
        vida: number;
    }
}

export enum Tab {
    INICIO = 'inicio',
    CAMINO = 'camino',
    VERDAD = 'verdad',
    VIDA = 'vida'
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
    timestamp: Date;
}

export enum SubscriptionTier {
    FREE = 'caminante',
    PRO = 'discipulo',
    ELITE = 'apostol'
}

export enum AudioProvider {
    SPOTIFY = 'Spotify',
    APPLE = 'Apple Music',
    YOUTUBE = 'YouTube Music',
    AMAZON_MUSIC = 'Amazon Music',
    NONE = 'Ninguno'
}

export interface UserProfile {
    uid: string;
    name: string;
    email: string;
    initials: string;
    photoUrl?: string;
    phoneNumber?: string;
    phoneNumberHash?: string;
    tier: SubscriptionTier;
    joinDate: string;
    audioProvider?: AudioProvider;
    lastSeen?: string;
}

export interface SpiritualProfile {
    heridasRaiz: string[];
    patronesRecurrentes: string[];
    victoriasRecientes: string[];
    estadoActual: string;
    focoPastoralRecomendado: string;
    lastUpdated: number;
}

export interface Huella {
    id: string;
    title: string;
    description: string;
    category: HuellaCategory;
    targetScreen: string;
    timestamp: number;
    completed: boolean;
}

export type HuellaCategory = 'Camino' | 'Verdad' | 'Vida';

export interface JournalEntry {
    id: number;
    content: string;
    date: string; // YYYY-MM-DD
    mood?: string;
    eventType: SacredEventType;
    subject?: string;
    subjectName?: string;
    subjectNameSecondary?: string;
}

export type SacredEventType = 'Bautizo' | 'Comunión' | 'Boda' | 'Partida' | 'Nacimiento' | 'Nota' | 'General';

// --- Audio Features Types ---

export interface Song {
    id: string;
    title: string;
    artist: string;
    albumArt: string;
    genre: string;
    url: string;
}

export type EpisodeStatus = 'new' | 'in-progress' | 'listened';

export interface PodcastEpisode {
    id: string;
    podcastId: string;
    title: string;
    description: string;
    audioUrl: string;
    duration: string;
    pubDate: string;
    thumbnail: string;
    author: string;
    isDownloaded?: boolean;
    playbackPosition?: number;
    status?: EpisodeStatus;
    insight?: string;
}

export interface PodcastSource {
    id: string;
    name: string;
    author: string;
    rssUrl: string;
    thumbnail: string;
    category: string;
    isOriginal?: boolean;
    isAmbiente?: boolean;
    isFeatured?: boolean;
}

export interface AudioPlaybackState {
    isPlaying: boolean;
    playbackRate: number;
    sleepTimerMinutes: number | null;
    currentTrack: {
        id: string;
        title: string;
        artist: string;
        thumbnail: string;
        type: 'music' | 'podcast';
        url?: string;
    } | null;
    progress: number;
    currentTime: number;
    duration: number;
}

// --- Share Engine Types ---

export interface SharePayload {
    title: string;
    content: string;
    citation?: string;
    type: 'peticion' | 'testimonio' | 'versiculo' | 'oracion' | 'musica' | 'podcast';
    url?: string;
    sourceScreen?: string;
}
