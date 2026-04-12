
// Fix: Import React to resolve 'Cannot find namespace React' error
import React, { createContext, useContext, useState, useRef, useEffect, ReactNode } from 'react';
import { AudioPlaybackState, PodcastEpisode, EpisodeStatus } from '../types';

interface AudioContextType {
    playback: AudioPlaybackState;
    playEpisode: (episode: PodcastEpisode) => void;
    togglePlayback: () => void;
    stopPlayback: () => void;
    skip: (seconds: number) => void;
    setPlaybackRate: (rate: number) => void;
    getEpisodeMetadata: (id: string) => { status: EpisodeStatus, progress: number, isDownloaded: boolean, downloadProgress?: number };
    toggleDownload: (id: string) => void;
    clearAllDownloads: () => void;
    playPlaylist: (list: PodcastEpisode[], startIndex: number) => void;
    skipToNext: () => void;
    skipToPrevious: () => void;
    seekTo: (percent: number) => void;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const AudioProviderComponent: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [playback, setPlayback] = useState<AudioPlaybackState>({
        isPlaying: false,
        playbackRate: 1.0,
        sleepTimerMinutes: null,
        currentTrack: null,
        progress: 0,
        currentTime: 0,
        duration: 0
    });

    // Motores de Audio
    const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
    const ambientMusicRef = useRef<HTMLAudioElement | null>(null);
    const [currentPlaylist, setCurrentPlaylist] = useState<PodcastEpisode[]>([]);
    const [currentIndex, setCurrentIndex] = useState(-1);
    const [naturalEndOccurred, setNaturalEndOccurred] = useState(false);

    // Refs para evitar cierres de estado obsoletos en callbacks
    const currentIndexRef = useRef(-1);
    const currentPlaylistRef = useRef<PodcastEpisode[]>([]);

    // Estados persistentes
    const [playbackPositions, setPlaybackPositions] = useState<Record<string, number>>(() => {
        const s = localStorage.getItem('vidda_audio_positions');
        return s ? JSON.parse(s) : {};
    });
    const [listenedEpisodes, setListenedEpisodes] = useState<string[]>(() => {
        const s = localStorage.getItem('vidda_audio_listened');
        return s ? JSON.parse(s) : [];
    });
    const [downloadedEpisodes, setDownloadedEpisodes] = useState<string[]>(() => {
        const s = localStorage.getItem('vidda_audio_downloaded');
        return s ? JSON.parse(s) : [];
    });

    useEffect(() => {
        ambientMusicRef.current = new Audio("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-17.mp3");
        ambientMusicRef.current.loop = true;
        ambientMusicRef.current.volume = 0.05;
    }, []);

    // Sincronización LocalStorage
    useEffect(() => {
        localStorage.setItem('vidda_audio_positions', JSON.stringify(playbackPositions));
    }, [playbackPositions]);

    useEffect(() => {
        localStorage.setItem('vidda_audio_listened', JSON.stringify(listenedEpisodes));
    }, [listenedEpisodes]);

    useEffect(() => {
        localStorage.setItem('vidda_audio_downloaded', JSON.stringify(downloadedEpisodes));
    }, [downloadedEpisodes]);

    const [downloadingEpisodes, setDownloadingEpisodes] = useState<Record<string, number>>({});

    const getEpisodeMetadata = (id: string) => {
        const isDownloaded = downloadedEpisodes.includes(id);
        const isListened = listenedEpisodes.includes(id);
        const positionSecs = playbackPositions[id] || 0;
        const downloadProgress = downloadingEpisodes[id];

        let status: EpisodeStatus = 'new';
        if (isListened) status = 'listened';
        else if (positionSecs > 10) status = 'in-progress';

        return {
            status,
            progress: positionSecs > 0 ? 10 : 0,
            isDownloaded,
            downloadProgress
        };
    };

    const toggleDownload = (id: string) => {
        if (downloadedEpisodes.includes(id)) {
            setDownloadedEpisodes(prev => prev.filter(i => i !== id));
            return;
        }

        // Simulación de descarga "Roca" (v5.0)
        setDownloadingEpisodes(prev => ({ ...prev, [id]: 0 }));

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 30;
            if (progress >= 100) {
                clearInterval(interval);
                setDownloadingEpisodes(prev => {
                    const next = { ...prev };
                    delete next[id];
                    return next;
                });
                setDownloadedEpisodes(prev => [...prev, id]);
            } else {
                setDownloadingEpisodes(prev => ({ ...prev, [id]: progress }));
            }
        }, 400);
    };

    const clearAllDownloads = () => {
        setDownloadedEpisodes([]);
    };

    const stopPlayback = () => {
        if (voiceAudioRef.current) {
            if (playback.currentTrack) {
                const id = playback.currentTrack.id;
                const pos = voiceAudioRef.current.currentTime;
                setPlaybackPositions(prev => ({ ...prev, [id]: pos }));
            }
            voiceAudioRef.current.pause();
            voiceAudioRef.current.src = "";
        }
        if (ambientMusicRef.current) {
            ambientMusicRef.current.pause();
            ambientMusicRef.current.currentTime = 0;
        }
        setNaturalEndOccurred(false);
        setPlayback(prev => ({
            ...prev,
            isPlaying: false,
            currentTrack: null,
            progress: 0,
            currentTime: 0
        }));
    };

    const playEpisode = (episode: PodcastEpisode) => {
        setNaturalEndOccurred(false);
        
        // Limpieza total del canal
        if (voiceAudioRef.current) {
            voiceAudioRef.current.pause();
            voiceAudioRef.current.src = "";
            voiceAudioRef.current.onended = null;
            voiceAudioRef.current.ontimeupdate = null;
            voiceAudioRef.current.onplay = null;
            voiceAudioRef.current.onpause = null;
        }

        if (!voiceAudioRef.current) voiceAudioRef.current = new Audio();

        const audio = voiceAudioRef.current;
        audio.src = episode.audioUrl;
        audio.playbackRate = playback.playbackRate;

        // Siempre empezamos desde el principio a petición del usuario
        audio.currentTime = 0;

        audio.play().catch(e => console.error("Playback failed:", e));
        
        const isMusic = episode.podcastId === 'hits';
        const isAmbientSource = ['mar', 'monte', 'lluvia', 'fuego', 'binaural'].includes(episode.podcastId);

        if (ambientMusicRef.current) {
            // Solo reproducir música de fondo si es un podcast de VOZ (no música, no sonidos ambiente)
            if (isMusic || isAmbientSource) {
                ambientMusicRef.current.pause();
                ambientMusicRef.current.currentTime = 0;
            } else {
                ambientMusicRef.current.play().catch(e => console.error("Ambient playback failed:", e));
            }
        }

        setPlayback(prev => ({
            ...prev,
            isPlaying: true,
            currentTrack: {
                id: episode.id,
                title: episode.title,
                artist: episode.author,
                thumbnail: episode.thumbnail,
                type: (isMusic || isAmbientSource) ? 'music' : 'podcast',
                url: episode.audioUrl
            }
        }));

        audio.ontimeupdate = () => {
            const cur = audio.currentTime;
            const dur = audio.duration;
            setPlayback(prev => ({
                ...prev,
                currentTime: cur,
                duration: dur || 0,
                progress: dur > 0 ? (cur / dur) * 100 : 0
            }));

            // Guardar posición cada 2 segundos (Precisión v5.0)
            if (Math.floor(cur) % 2 === 0) {
                setPlaybackPositions(prev => ({ ...prev, [episode.id]: cur }));
            }
        };

        audio.onplay = () => {
            setPlayback(prev => ({ ...prev, isPlaying: true }));
        };

        audio.onpause = () => {
            setPlayback(prev => ({ ...prev, isPlaying: false }));
        };

        audio.onended = () => {
            setListenedEpisodes(prev => Array.from(new Set([...prev, episode.id])));
            
            const list = currentPlaylistRef.current;
            const idx = currentIndexRef.current;
            const isEndOfPlaylist = list.length > 0 && idx === list.length - 1;

            setPlayback(prev => ({ ...prev, isPlaying: false }));

            // Si hay una lista de reproducción, saltamos a la siguiente automáticamente
            if (!isEndOfPlaylist && list.length > 0) {
                console.log("[AudioContext] Fin pista. Saltando a la siguiente...");
                setTimeout(() => {
                    skipToNext();
                }, 500); // Pequeño delay para transiciones suaves
            }
        };
    };

    // El manejo se ha movido directamente al evento onended para mayor fiabilidad

    const playPlaylist = (list: PodcastEpisode[], startIndex: number) => {
        setCurrentPlaylist(list);
        currentPlaylistRef.current = list;
        setCurrentIndex(startIndex);
        currentIndexRef.current = startIndex;
        playEpisode(list[startIndex]);
    };

    const skipToNext = () => {
        const nextIdx = currentIndexRef.current + 1;
        if (nextIdx < currentPlaylistRef.current.length) {
            setCurrentIndex(nextIdx);
            currentIndexRef.current = nextIdx;
            playEpisode(currentPlaylistRef.current[nextIdx]);
        }
    };

    const skipToPrevious = () => {
        if (!voiceAudioRef.current) return;
        
        // Si la canción ha avanzado más de 3 segundos, reiniciamos
        if (voiceAudioRef.current.currentTime > 3) {
            voiceAudioRef.current.currentTime = 0;
            return;
        }

        // Si estamos al principio, vamos a la anterior
        const prevIdx = currentIndexRef.current - 1;
        if (prevIdx >= 0) {
            setCurrentIndex(prevIdx);
            currentIndexRef.current = prevIdx;
            playEpisode(currentPlaylistRef.current[prevIdx]);
        } else {
            // Si es la primera pista, solo reiniciamos
            voiceAudioRef.current.currentTime = 0;
        }
    };

    const seekTo = (percent: number) => {
        if (voiceAudioRef.current && voiceAudioRef.current.duration) {
            voiceAudioRef.current.currentTime = (percent / 100) * voiceAudioRef.current.duration;
        }
    };

    const togglePlayback = () => {
        if (!voiceAudioRef.current || !playback.currentTrack) return;
        const audio = voiceAudioRef.current;
        
        if (playback.isPlaying) {
            audio.pause();
            if (ambientMusicRef.current) ambientMusicRef.current.pause();
        } else {
            audio.play().catch(e => console.error("Play failed:", e));
            const isMusic = playback.currentTrack.type === 'music';
            if (ambientMusicRef.current && !isMusic) {
                ambientMusicRef.current.play().catch(e => console.error("Ambient play failed:", e));
            }
        }
        // Nota: isPlaying se actualizará vía eventos onplay/onpause (Fuente Única de Verdad)
    };

    const skip = (seconds: number) => {
        if (voiceAudioRef.current) {
            const audio = voiceAudioRef.current;
            audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds));
        }
    };

    const setPlaybackRate = (rate: number) => {
        if (voiceAudioRef.current) voiceAudioRef.current.playbackRate = rate;
        setPlayback(prev => ({ ...prev, playbackRate: rate }));
    };

    return (
        <AudioContext.Provider value={{
            playback, playEpisode, togglePlayback, stopPlayback, skip, setPlaybackRate,
            getEpisodeMetadata, toggleDownload, clearAllDownloads, playPlaylist,
            skipToNext, skipToPrevious, seekTo
        }}>
            {children}
        </AudioContext.Provider>
    );
};

export const useAudio = () => {
    const context = useContext(AudioContext);
    if (!context) throw new Error("useAudio debe usarse dentro de un AudioProviderComponent");
    return context;
};
