import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab, PodcastEpisode, PodcastSource } from '../types';
import { generatePodcastInsight } from '../services/geminiService';
import { fetchPodcastRSS, getPodcastCache, clearPodcastCache } from '../services/rssService';
import { useAudio } from '../context/AudioContext';
import { useShare } from '../context/ShareContext';
import {
    Play, Pause, FastForward, Rewind,
    Download, Share2, Sparkles,
    ArrowLeft, ListMusic, RefreshCw, AlertCircle,
    ArrowUpDown, CheckCircle2, ChevronDown, ChevronRight, Zap, Terminal, Search, Filter,
    Music, Heart, Shuffle, MoreHorizontal, Clock, Headphones, MoreVertical
} from 'lucide-react';
import { db } from '../services/firebase';
import { collection, getDocs, query } from 'firebase/firestore';

// Helper function to get official art from localStorage
const getOfficialArt = (sourceId: string): string | null => {
    const storedArt = localStorage.getItem(`podcast_art_${sourceId}`);
    return storedArt ? storedArt : null;
};


// Componente optimizado para la barra de progreso (ULTRA- SMOOTH VERSION)
const PlaybackSlider: React.FC<{
    playback: { currentTime: number; duration: number; progress: number };
    onSeek: (percent: number) => void;
}> = ({ playback, onSeek }) => {
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = React.useRef<HTMLInputElement>(null);
    const timeRef = React.useRef<HTMLSpanElement>(null);
    const lastSeekRef = React.useRef<number>(0); // Ref para evitar el "ghosting" / saltos atrás

    const formatTime = (seconds: number) => {
        if (!seconds || isNaN(seconds)) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Sincronizar UI cuando el audio avanza (si no estamos arrastrando ni acabamos de soltar)
    React.useEffect(() => {
        const now = Date.now();
        const hasJustSeeked = now - lastSeekRef.current < 1000;

        if (!isDragging && !hasJustSeeked && inputRef.current && timeRef.current) {
            const percent = (playback.currentTime / (playback.duration || 100)) * 100;
            inputRef.current.value = playback.currentTime.toString();
            inputRef.current.style.background = `linear-gradient(to right, white 0%, white ${percent}%, rgba(255,255,255,0.1) ${percent}%, rgba(255,255,255,0.1) 100%)`;
            timeRef.current.innerText = formatTime(playback.currentTime);
        }
    }, [playback.currentTime, playback.duration, isDragging]);

    return (
        <div className="w-full mb-8 px-1">
            <input 
                ref={inputRef}
                type="range"
                min="0"
                max={playback.duration || 100}
                step="0.1"
                defaultValue={playback.currentTime}
                onMouseDown={() => {
                    setIsDragging(true);
                }}
                onTouchStart={() => {
                    setIsDragging(true);
                }}
                onInput={(e) => {
                    const val = parseFloat(e.currentTarget.value);
                    const percent = (val / (playback.duration || 100)) * 100;
                    if (inputRef.current) {
                        inputRef.current.style.background = `linear-gradient(to right, white 0%, white ${percent}%, rgba(255,255,255,0.1) ${percent}%, rgba(255,255,255,0.1) 100%)`;
                    }
                    if (timeRef.current) {
                        timeRef.current.innerText = formatTime(val);
                    }
                }}
                onChange={(e) => {
                    const val = parseFloat(e.currentTarget.value);
                    const percent = (val / (playback.duration || 100)) * 100;
                    lastSeekRef.current = Date.now(); // Marcamos el tiempo del seek para bloquear sync
                    onSeek(percent);
                }}
                onMouseUp={() => setIsDragging(false)}
                onTouchEnd={() => setIsDragging(false)}
                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                style={{
                    background: `linear-gradient(to right, white 0%, white ${(playback.currentTime / (playback.duration || 100)) * 100}%, rgba(255,255,255,0.1) ${(playback.currentTime / (playback.duration || 100)) * 100}%, rgba(255,255,255,0.1) 100%)`,
                }}
            />
            <div className="flex justify-between mt-3 text-[10px] font-black text-white/40 tracking-widest">
                <span ref={timeRef}>{formatTime(playback.currentTime)}</span>
                <div className="flex items-center gap-1 group cursor-pointer">
                    <span className="text-white/20">HD</span>
                </div>
                <span>{formatTime(playback.duration)}</span>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                input[type=range]::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    height: 14px;
                    width: 14px;
                    border-radius: 50%;
                    background: white;
                    cursor: pointer;
                    border: none;
                    box-shadow: 0 0 10px rgba(255,255,255,0.3);
                    transition: transform 0.1s ease;
                }
                input[type=range]:active::-webkit-slider-thumb {
                    transform: scale(1.4);
                }
                input[type=range]::-moz-range-thumb {
                    height: 14px;
                    width: 14px;
                    border-radius: 50%;
                    background: white;
                    cursor: pointer;
                    border: none;
                    box-shadow: 0 0 10px rgba(255,255,255,0.3);
                }
            `}} />
        </div>
    );
};

const PODCAST_SOURCES: PodcastSource[] = [
    { id: '365dios', name: '365 con Dios', author: 'Wenddy Neciosup', rssUrl: 'https://feeds.simplecast.com/YhB6WdXx', thumbnail: 'https://images.unsplash.com/photo-1519331379826-f10be5486c6f?q=80&w=400', category: 'Devocional', isFeatured: true },
    { id: 'itiel', name: 'Itiel Arroyo', author: 'Itiel Arroyo', rssUrl: 'https://anchor.fm/s/ef9b164/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400', category: 'Liderazgo' },
    { id: 'bibliaano', name: 'La Biblia en un Año', author: 'Camilo Burbano', rssUrl: 'https://anchor.fm/s/ff70a468/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1504052434139-441ad906596b?q=80&w=400', category: 'Estudio Bíblico', isFeatured: true },
    { id: 'alducin', name: 'Armando Alducin', author: 'Dr. Armando Alducin', rssUrl: 'https://anchor.fm/s/13e1dbe8/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400', category: 'Exposición' },
    { id: 'imperfectos', name: 'IMPERFECTOS', author: 'Yiye Ávila & Otros', rssUrl: 'https://anchor.fm/s/1616be10/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1529070538774-1843cb1665e8?q=80&w=400', category: 'Vida Cristiana' },
    { id: 'devocionales', name: 'Devocionales y Prédicas', author: 'Ministerios Cristianos', rssUrl: 'https://anchor.fm/s/106a31798/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=400', category: 'Devocional' },
    { id: 'pandario', name: 'Nuestro Pan Diario', author: 'Ministerios Nuestro Pan Diario', rssUrl: 'https://anchor.fm/s/cded3c8/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1493612276216-ee3925520721?q=80&w=400', category: 'Reflexión', isFeatured: true },
    { id: 'sugel', name: 'Apologética y Doctrina', author: 'Pr. Sugel Michelen', rssUrl: 'https://www.sermonaudio.com/rss_search.rss?speakeronly=true&sourceid=ibsj&keyword=Sugel+Michelen', thumbnail: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=400', category: 'Teología' },
    { id: 'asolas', name: 'A Solas con Dios', author: 'Devocional', rssUrl: 'https://anchor.fm/s/512ac6cc/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1444464666168-49d633b86747?q=80&w=400', category: 'Vida Cristiana' },
    { id: 'aprendeycrece', name: 'Aprende y Crece', author: 'Vida Nueva', rssUrl: 'https://anchor.fm/s/11def830/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1529070538774-1843cb1665e8?q=80&w=400', category: 'Crecimiento' },
    { id: 'generacion', name: 'Adoración Gen12', author: 'Generación 12', rssUrl: 'https://anchor.fm/s/b0d1b4b4/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?q=80&w=400', category: 'Jóvenes' },

    // --- AMBIENTES (RELAJACIÓN) ---
    { id: 'mar', name: 'Olas del Mar', author: 'Sintonía Vidda', rssUrl: 'https://anchor.fm/s/e48229b0/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=400', category: 'Agua', isAmbiente: true, isFeatured: true },
    { id: 'bosque', name: 'Bosque Sagrado', author: 'Sintonía Vidda', rssUrl: 'https://feeds.megaphone.fm/DMLLC5553222113', thumbnail: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?q=80&w=400', category: 'Naturaleza', isAmbiente: true },
    { id: 'lluvia', name: 'Lluvia de Gracia', author: 'Sintonía Vidda', rssUrl: 'https://anchor.fm/s/9bcc0880/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=400', category: 'Lluvia', isAmbiente: true, isFeatured: true },
    { id: 'rio', name: 'Río de Vida', author: 'Sintonía Vidda', rssUrl: 'https://anchor.fm/s/e821a604/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?q=80&w=400', category: 'Agua', isAmbiente: true },
    { id: 'tormenta', name: 'Paz en la Tormenta', author: 'Sintonía Vidda', rssUrl: 'https://feeds.megaphone.fm/rainsoundspodcast', thumbnail: 'https://images.unsplash.com/photo-1511289081-d06eda4c05e1?q=80&w=400', category: 'Elementos', isAmbiente: true },
    { id: 'pajaros', name: 'Cantos del Edén', author: 'Sintonía Vidda', rssUrl: 'https://anchor.fm/s/1f3bd78c/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1444464666168-49d633b86747?q=80&w=400', category: 'Vida', isAmbiente: true },
    { id: 'fuego', name: 'Fuego Sagrado', author: 'Sintonía Vidda', rssUrl: 'https://feeds.megaphone.fm/ILQNN9509889700', thumbnail: 'https://images.unsplash.com/photo-1521758609514-41147a749361?q=80&w=400', category: 'Elementos', isAmbiente: true, isFeatured: true },
    { id: 'viento', name: 'Viento del Espíritu', author: 'Sintonía Vidda', rssUrl: 'https://feeds.megaphone.fm/BRCM8035374729', thumbnail: 'https://images.unsplash.com/photo-1454178051740-4f51e39a38f3?q=80&w=400', category: 'Aire', isAmbiente: true },

    // - NUEVOS AMBIENTES PRO -
    { id: 'brown', name: 'Brown Noise', author: 'Sintonía Sleep', rssUrl: 'https://anchor.fm/s/9cd66f54/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400', category: 'Ruido Blanco', isAmbiente: true },
    { id: 'rain_roof', name: 'Rain on a Tin Roof', author: 'Sleep Podcast by Slow', rssUrl: 'https://anchor.fm/s/3095d14/podcast/rss', thumbnail: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=400', category: 'Lluvia', isAmbiente: true, isFeatured: true },
    { id: 'tibetan', name: 'Tibetan Singing Bowls', author: 'Zen Meditation', rssUrl: 'https://feeds.megaphone.fm/deep-sleep-tibetan-singing-bowls-sounds', thumbnail: 'https://images.unsplash.com/photo-1519097893149-1d4dbed8690f?q=80&w=400', category: 'Meditación', isAmbiente: true },
    { id: 'deep_focus', name: 'Deep Focus Ambient', author: 'Atmos Music', rssUrl: 'https://media.rss.com/atmos-music-podcast-calming-ambient-background-music/feed.xml', thumbnail: 'https://images.unsplash.com/photo-1507608616759-54f48f0af0ee?q=80&w=400', category: 'Concentración', isAmbiente: true },
    { id: 'guided_sleep', name: 'Guided Sleep Meditation', author: 'Sleep With', rssUrl: 'https://feeds.transistor.fm/sleep-with-guided-meditations', thumbnail: 'https://images.unsplash.com/photo-1518241353312-ea626a4b12fe?q=80&w=400', category: 'Guiado', isAmbiente: true, isFeatured: true },
    { id: 'thunderstorm', name: 'Thunderstorm Sounds', author: 'Tranquility', rssUrl: 'https://www.spreaker.com/show/6211524/episodes/feed', thumbnail: 'https://images.unsplash.com/photo-1429552054928-2d0fe2c61bc8?q=80&w=400', category: 'Elementos', isAmbiente: true },
];

export const AudioScreen: React.FC<{ hideLayout?: boolean; hideHeader?: boolean }> = ({ hideLayout = false, hideHeader = false }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Dedicated image handler for rock-solid fallbacks
    const PodcastImage = ({ src, fallbackSrc, alt, className }: { src: string | null, fallbackSrc: string, alt: string, className?: string }) => {
        const [imgSrc, setImgSrc] = useState(src || fallbackSrc);

        useEffect(() => {
            setImgSrc(src || fallbackSrc);
        }, [src, fallbackSrc]);

        return (
            <img
                src={imgSrc}
                alt={alt}
                className={className}
                referrerPolicy="no-referrer"
                onError={() => {
                    if (imgSrc !== fallbackSrc) {
                        setImgSrc(fallbackSrc);
                    }
                }}
            />
        );
    };

    const { abrirMenuCompartir } = useShare();
    const { playback, playEpisode, togglePlayback, stopPlayback, skip, setPlaybackRate, getEpisodeMetadata, toggleDownload, playPlaylist, skipToNext, skipToPrevious, seekTo } = useAudio();

    const [searchParams, setSearchParams] = useSearchParams();
    
    // Navigation state derived from URL
    const activeTab = (searchParams.get('at') as 'podcast' | 'ambiente' | 'hits') || 'hits';
    const selectedCategory = searchParams.get('ac');
    const sourceId = searchParams.get('as');

    const selectedSource = useMemo(() => 
        PODCAST_SOURCES.find(s => s.id === sourceId) || null
    , [sourceId]);

    const updateAudioParams = (updates: Record<string, string | null>) => {
        setSearchParams(prev => {
            Object.entries(updates).forEach(([key, value]) => {
                if (value === null) prev.delete(key);
                else prev.set(key, value);
            });
            return prev;
        });
    };

    const setActiveTab = (tab: string) => updateAudioParams({ at: tab, ac: null, as: null });
    const setSelectedCategory = (cat: string | null) => updateAudioParams({ ac: cat });
    const setSelectedSource = (source: PodcastSource | null) => updateAudioParams({ as: source?.id || null });

    const [episodes, setEpisodes] = useState<PodcastEpisode[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [displayLimit, setDisplayLimit] = useState(20);
    const [hits, setHits] = useState<PodcastEpisode[]>([]);
    const [isLoadingHits, setIsLoadingHits] = useState(false);
    
    // Draggable progress states will be moved to a dedicated component to optimize performance

    useEffect(() => {
        if (activeTab === 'hits' && hits.length === 0) {
            loadHits();
        }
    }, [activeTab]);

    const loadHits = async () => {
        setIsLoadingHits(true);
        try {
            const hitsQuery = query(collection(db, 'hits'));
            const querySnapshot = await getDocs(hitsQuery);
            const hitsData = querySnapshot.docs.map(doc => {
                const data = doc.data();
                return {
                    id: doc.id,
                    podcastId: 'hits',
                    ...data,
                    thumbnail: data.thumbnail || '/rebeca_v_album.png'
                } as PodcastEpisode;
            });
            setHits(hitsData);
        } catch (error) {
            console.error("Error fetching hits:", error);
        } finally {
            setIsLoadingHits(false);
        }
    };


    const [selectedEpisode, setSelectedEpisode] = useState<PodcastEpisode | null>(null);
    const [isGeneratingInsight, setIsGeneratingInsight] = useState(false);
    const [currentInsight, setCurrentInsight] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    // Auto-expand player if coming from Mini Player
    useEffect(() => {
        if (location.state?.openPlayer && playback.currentTrack) {
            // Reconstruir un PodcastEpisode mínimo para la vista del reproductor
            const track = playback.currentTrack;
            setSelectedEpisode({
                id: track.id,
                podcastId: '', // Desconocido si no buscamos, pero valdrá para la vista
                title: track.title,
                description: 'Cargando detalles de Sintonía...',
                audioUrl: track.url || '',
                thumbnail: track.thumbnail,
                author: track.artist,
                duration: '...',
                pubDate: 'RECIENCIA'
            });

            // Limpiar el estado para no repetirlo
            window.history.replaceState({}, document.title);
        }
    }, [location.state, playback.currentTrack]);

    const categories = useMemo(() => {
        const relevantSources = PODCAST_SOURCES.filter(s => activeTab === 'ambiente' ? s.isAmbiente : !s.isAmbiente);
        return Array.from(new Set(relevantSources.map(s => s.category)));
    }, [activeTab]);

    const { featuredSources, trendingSources } = useMemo(() => {
        // If hits, we show featured content that isn't ambiance
        const hitTab = activeTab === 'hits';
        const searchTab = activeTab === 'ambiente';
        
        const allForTab = PODCAST_SOURCES.filter(s => {
            if (hitTab) return s.isFeatured && !s.isAmbiente;
            if (searchTab) return s.isAmbiente;
            return !s.isAmbiente;
        });

        let featured = allForTab.filter(s => s.isFeatured);
        let trending = allForTab.filter(s => !s.isFeatured);

        if (selectedCategory) {
            trending = trending.filter(s => s.category === selectedCategory);
        }

        return {
            featuredSources: featured,
            trendingSources: trending
        };
    }, [activeTab, selectedCategory]);


    useEffect(() => {
        if (selectedSource) loadEpisodes(selectedSource);
    }, [selectedSource]);

    const loadEpisodes = async (source: PodcastSource, isDeepSync: boolean = false) => {
        setError(null);
        setDisplayLimit(20);

        if (isDeepSync) clearPodcastCache(source.id);

        const cached = getPodcastCache(source.id);
        if (cached && !isDeepSync) {
            setEpisodes(cached);
        } else {
            setEpisodes([]);
        }

        setIsLoading(true);

        try {
            const results = await fetchPodcastRSS(source.rssUrl, source.id, source.author, source.thumbnail);
            if (results.length > 0) {
                setEpisodes(results);
                setError(null);
            } else {
                setError(`Señal débil en ${source.author}.`);
            }
        } catch (e: any) {
            console.error(e);
            setError("Error de sintonía espiritual. Espera unos segundos e intenta de nuevo.");
        } finally {
            setIsLoading(false);
        }
    };


    const handleBack = () => {
        if (selectedEpisode) {
            setSelectedEpisode(null);
        } else if (selectedSource) {
            setSelectedSource(null);
            setEpisodes([]);
            setError(null);
        } else {
            navigate(-1);
        }
    };

    const episodesToRender = useMemo(() => {
        let list = [...episodes];
        if (sortOrder === 'asc') list = list.reverse();
        return list.slice(0, displayLimit);
    }, [episodes, sortOrder, displayLimit]);

    const handleSelectEpisode = async (ep: PodcastEpisode) => {
        setSelectedEpisode(ep);
        setCurrentInsight(null);
        setIsGeneratingInsight(true);
        const insight = await generatePodcastInsight(ep.title, ep.description);
        setCurrentInsight(insight);
        setIsGeneratingInsight(false);
    };

    const handleShareEpisode = (ep: PodcastEpisode) => {
        abrirMenuCompartir({
            title: ep.title,
            content: ep.description.substring(0, 150) + "...",
            type: activeTab === 'podcast' ? 'podcast' : 'musica',
            url: ep.audioUrl
        });
    };

    const content = (
        <>
            <div className="flex flex-col h-full w-full bg-transparent overflow-x-hidden relative">

                {/* --- HEADER (Reemplaza a Layout Header) --- */}
                {/* --- SUB-SELECTOR (visible when hideHeader is true) --- */}
                {!selectedSource && !selectedEpisode && hideHeader && (
                    <div className="fixed top-[110px] left-0 right-0 z-[40] px-6 flex gap-3 overflow-x-auto no-scrollbar bg-midnight border-b border-white/5 shadow-md h-[60px] items-center pt-1">
                        <button
                            onClick={() => setActiveTab('hits')}
                            className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeTab === 'hits' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold' : 'bg-white/5 border-white/5 text-white/40'}`}
                        >
                            MÚSICA
                        </button>
                        <button
                            onClick={() => setActiveTab('podcast')}
                            className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeTab === 'podcast' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold' : 'bg-white/5 border-white/5 text-white/40'}`}
                        >
                            PODCASTS
                        </button>
                        <button
                            onClick={() => setActiveTab('ambiente')}
                            className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeTab === 'ambiente' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold' : 'bg-white/5 border-white/5 text-white/40'}`}
                        >
                            AMBIENTES
                        </button>
                    </div>
                )}


                {!selectedSource && !selectedEpisode && !hideHeader && (
                    <header className="px-6 border-b border-white/5 bg-midnight fixed top-0 left-0 right-0 z-50 h-[110px] flex items-end pt-14 pb-2">
                        <div className="flex items-center gap-8 overflow-x-auto no-scrollbar w-full">
                             <button
                                onClick={() => setActiveTab('hits')}
                                className={`text-lg font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${activeTab === 'hits' ? 'text-white' : 'text-white/40'}`}
                            >
                                Música
                                <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${activeTab === 'hits' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                            </button>
                            <button
                                onClick={() => setActiveTab('podcast')}
                                className={`text-lg font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${activeTab === 'podcast' ? 'text-white' : 'text-white/40'}`}
                            >
                                Podcasts
                                <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${activeTab === 'podcast' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                            </button>
                            <button
                                onClick={() => setActiveTab('ambiente')}
                                className={`text-lg font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${activeTab === 'ambiente' ? 'text-white' : 'text-white/40'}`}
                            >
                                Ambientes
                                <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${activeTab === 'ambiente' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                            </button>
                        </div>
                    </header>
                )}



                {selectedSource && !selectedEpisode && (
                    <header className="px-6 pt-14 pb-4 flex items-center justify-between fixed top-0 left-0 right-0 z-[100] bg-midnight border-b border-white/5 shrink-0 min-h-[110px]">
                        <div className="flex items-center gap-4 flex-1 min-w-0 mr-4">
                            <button onClick={handleBack} className="size-10 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform shrink-0">
                                <ArrowLeft size={20} className="text-white/60" />
                            </button>
                            <div className="min-w-0">
                                <h3 className="text-lg font-serif text-white truncate leading-tight">{selectedSource.name}</h3>
                                <p className="text-[9px] text-sacred-gold font-bold uppercase tracking-widest truncate">{selectedSource.author}</p>
                            </div>
                        </div>
                        <button
                            onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                            className={`size-10 rounded-xl bg-white/5 flex items-center justify-center transition-all ${sortOrder === 'asc' ? 'text-sacred-gold' : 'text-white/40'}`}
                        >
                            <ArrowUpDown size={18} />
                        </button>
                    </header>
                )}

                {!selectedSource && !selectedEpisode && activeTab !== 'hits' && (
                    <main className={`flex-1 overflow-y-auto no-scrollbar pb-44 space-y-8 ${hideHeader ? 'pt-[60px]' : 'pt-[110px]'}`}>
                        <div className="animate-in fade-in duration-500 space-y-10">
                            {/* --- DESTACADO --- */}
                            {featuredSources.length > 0 && (
                                <div className="mb-10 w-full">
                                    <div className="flex items-center justify-between mb-4 px-6">
                                        <h3 className="text-xl font-bold tracking-tight">Destacado</h3>
                                        <span className="text-[9px] text-white/50 uppercase tracking-widest font-bold">Recomendado</span>
                                    </div>
                                    <div className="flex overflow-x-auto gap-4 snap-x snap-mandatory pb-4 hide-scrollbar pr-6 pl-6">
                                        {featuredSources.map(source => {
                                            const storedMeta = localStorage.getItem(`vidda_source_meta_${source.id}`);
                                            const officialArt = storedMeta ? JSON.parse(storedMeta).officialImage : null;

                                            return (
                                                <div
                                                    key={source.id}
                                                    onClick={() => setSelectedSource(source)}
                                                    className="flex gap-4 group active:scale-[0.98] transition-all cursor-pointer snap-center shrink-0 w-[90%] md:w-[60%] lg:w-[45%] bg-white/5 rounded-[2rem] p-4 border border-white/5 shadow-2xl backdrop-blur-sm"
                                                >
                                                    <div className="relative size-24 md:size-32 rounded-2xl overflow-hidden shadow-lg border border-white/5 bg-midnight shrink-0">
                                                        <PodcastImage
                                                            src={officialArt || source.thumbnail}
                                                            fallbackSrc={source.thumbnail}
                                                            alt={source.author}
                                                            className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                                                        />
                                                        <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 to-transparent"></div>
                                                        <div className="absolute bottom-2 left-2"><ListMusic size={14} className="text-sacred-gold opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0" /></div>
                                                    </div>
                                                    <div className="flex flex-col justify-center flex-1">
                                                        <span className="text-[9px] text-sacred-gold uppercase tracking-widest font-bold mb-1">{source.category}</span>
                                                        <h2 className="text-lg md:text-xl font-bold text-white/90 leading-tight mb-1 line-clamp-2">
                                                            {source.name}
                                                        </h2>
                                                        <p className="text-[10px] md:text-xs text-white/40 uppercase tracking-widest">{source.author}</p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            {/* ---------------- */}

                            <section className="space-y-6">
                                {/* Category Pills (Ahora bajo Destacado) */}
                                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 px-6">
                                    <button
                                        onClick={() => setSelectedCategory(null)}
                                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${!selectedCategory ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold' : 'bg-white/5 border-white/5 text-white/40'}`}
                                    >
                                        TODOS
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat === selectedCategory ? null : cat)}
                                            className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${selectedCategory === cat ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold' : 'bg-white/5 border-white/5 text-white/40'}`}
                                        >
                                            {cat.toUpperCase()}
                                        </button>
                                    ))}
                                </div>
                                {/* ---------------- */}

                                <div className="flex justify-between items-center px-6">
                                    <h3 className="text-lg font-bold tracking-tight">
                                        Tendencia
                                    </h3>
                                    <span className="text-[9px] text-white/20 uppercase tracking-widest font-bold">{trendingSources.length} CANALES</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4 px-6 pb-6">
                                    {trendingSources.map(source => {
                                        // Sistema "Roca": Intentamos recuperar la carátula oficial guardada tras la primera sintonía
                                        const storedMeta = localStorage.getItem(`vidda_source_meta_${source.id}`);
                                        const officialArt = storedMeta ? JSON.parse(storedMeta).officialImage : null;

                                        return (
                                            <div key={source.id} onClick={() => setSelectedSource(source)} className="flex flex-col gap-3 group active:scale-[0.95] transition-all cursor-pointer">
                                                <div className="relative aspect-square rounded-[2rem] overflow-hidden shadow-lg border border-white/5 bg-midnight">
                                                    <PodcastImage
                                                        src={officialArt || source.thumbnail}
                                                        fallbackSrc={source.thumbnail}
                                                        alt={source.author}
                                                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 to-transparent"></div>


                                                    <div className="absolute bottom-4 left-4"><ListMusic size={18} className="text-sacred-gold opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0" /></div>
                                                </div>
                                                <div className="px-1 text-center">
                                                    <h5 className="text-sm font-bold text-white/90 truncate leading-tight">{source.name}</h5>
                                                    <p className="text-[9px] text-white/40 uppercase tracking-widest mt-1">{source.category}</p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {trendingSources.length === 0 && featuredSources.length === 0 && (
                                    <div className="py-20 flex flex-col items-center opacity-30 gap-4">
                                        <AlertCircle size={40} />

                                        <p className="text-xs uppercase font-bold tracking-widest">No se encontraron resultados</p>
                                    </div>
                                )}
                            </section>
                        </div>
                    </main>
                )}

                {/* --- SECCIÓN HITS --- */}
                {!selectedSource && !selectedEpisode && activeTab === 'hits' && (
                    <main className={`flex-1 overflow-y-auto no-scrollbar pb-44 space-y-8 ${hideHeader ? 'pt-[60px]' : 'pt-[110px]'}`}>
                        <div className="animate-in fade-in duration-500 space-y-8 px-6 pt-4">
                            {isLoadingHits ? (
                                <div className="flex flex-col items-center py-24 opacity-40 text-center">
                                    <RefreshCw size={40} className="animate-spin mb-4 text-sacred-gold" />
                                    <p className="text-xs uppercase font-bold tracking-[0.3em]">Cargando Álbum...</p>
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    {/* --- CABECERA DE ÁLBUM ESTILO AMAZON MUSIC --- */}
                                    <div className="flex flex-col items-center pt-2 mb-10 w-full animate-in zoom-in duration-1000">
                                        <div className="w-72 h-72 rounded-3xl overflow-hidden shadow-[0_25px_80px_rgba(0,0,0,0.8)] border border-white/10 mb-10 relative group">
                                            <img src="/rebeca_v_album.png" className="w-full h-full object-cover transition-transform duration-[2000ms] group-hover:scale-110" alt="Album" />
                                            <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                                        </div>
                                        
                                        <div className="w-full px-6 flex items-center justify-between gap-6 border-b border-white/5 pb-10">
                                            <div className="flex-1">
                                                <h2 className="text-3xl font-black text-white tracking-tight leading-tight mb-2">El Reino Interior</h2>
                                                <h3 className="text-lg font-bold text-sacred-gold uppercase tracking-widest mb-4">Rebeca V.</h3>
                                                <div className="flex items-center gap-3 text-[10px] text-white/40 font-bold uppercase tracking-widest">
                                                    <span>8 CANCIONES</span>
                                                    <div className="size-1 bg-white/20 rounded-full"></div>
                                                    <span>37 MINUTOS</span>
                                                    <div className="size-1 bg-white/20 rounded-full"></div>
                                                    <span>24 MAR 2026</span>
                                                </div>
                                            </div>

                                            <button 
                                                onClick={() => {
                                                    playPlaylist(hits, 0);
                                                    setSelectedEpisode(hits[0]);
                                                }}
                                                className="size-20 rounded-full bg-sacred-gold flex items-center justify-center shadow-[0_15px_40px_rgba(200,168,112,0.4)] active:scale-90 transition-all text-midnight hover:shadow-[0_20px_50px_rgba(200,168,112,0.6)] shrink-0"
                                            >
                                                <Play size={40} fill="currentColor" className="ml-1" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* --- LISTA DE CANCIONES NUMERADAS --- */}
                                    <div className="space-y-1">
                                        {hits.map((hit, idx) => (
                                            <div 
                                                key={hit.id} 
                                                onClick={() => {
                                                    playPlaylist(hits, idx);
                                                    setSelectedEpisode(hit);
                                                }}
                                                className={`flex items-center gap-5 p-4 rounded-2xl active:bg-white/5 transition-colors group ${playback.currentTrack?.id === hit.id ? 'bg-white/5' : ''}`}
                                            >
                                                <div className="w-6 flex justify-center">
                                                    {playback.currentTrack?.id === hit.id && playback.isPlaying ? (
                                                        <div className="flex items-end gap-0.5 h-3">
                                                            <div className="w-1 bg-sacred-gold animate-bounce" style={{ animationDuration: '0.5s' }}></div>
                                                            <div className="w-1 bg-sacred-gold animate-bounce" style={{ animationDuration: '0.8s' }}></div>
                                                            <div className="w-1 bg-sacred-gold animate-bounce" style={{ animationDuration: '0.6s' }}></div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs font-bold text-white/20 group-hover:text-white/40">{idx + 1}</span>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className={`text-sm font-bold truncate leading-tight transition-colors ${playback.currentTrack?.id === hit.id ? 'text-sacred-gold' : 'text-white/90'}`}>
                                                        {hit.title}
                                                    </h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="px-1 py-0.5 rounded-[2px] bg-white/5 border border-white/10 text-[6px] font-black text-white/40">HD</span>
                                                        <span className="text-[7px] text-white/20 uppercase tracking-widest font-bold">LETRA</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <button className="text-white/20 hover:text-white/60 p-1">
                                                        <Heart size={16} />
                                                    </button>
                                                    <button className="text-white/20 hover:text-white/60 p-1">
                                                        <MoreHorizontal size={18} />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="py-20 flex justify-center opacity-10">
                                        <p className="text-[9px] font-black uppercase tracking-[1em]">VIDDA LOUDER</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>
                )}

                {selectedSource && !selectedEpisode && (
                    <div className="flex-1 overflow-y-auto no-scrollbar px-6 pb-32 pt-[106px]">
                        <div className="animate-in slide-in-from-right duration-500 space-y-4 pt-4">
                            {isLoading && episodes.length === 0 ? (
                                <div className="flex flex-col items-center py-24 opacity-40 text-center">
                                    <RefreshCw size={40} className="animate-spin mb-4 text-sacred-gold" />
                                    <p className="text-xs uppercase font-bold tracking-[0.3em]">Sintonizando señal...</p>
                                </div>
                            ) : error && episodes.length === 0 ? (
                                <div className="flex flex-col items-center py-24 opacity-60 text-center gap-6">
                                    <div className="size-16 rounded-full bg-sacred-gold/10 flex items-center justify-center">
                                        <AlertCircle size={32} className="text-sacred-gold" />
                                    </div>
                                    <div className="space-y-2">
                                        <p className="text-xs uppercase font-bold tracking-[0.3em] text-white">Error de señales</p>
                                        <p className="text-sm font-serif italic max-w-[240px] text-white/60 mx-auto">{error}</p>
                                    </div>
                                    <p className="text-[10px] text-sacred-gold/40 uppercase tracking-[0.2em] font-bold">Intentando reconectar automáticamente...</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* --- Pocket Casts Style Header --- */}
                                    {(() => {
                                        const storedMetaStr = localStorage.getItem(`vidda_source_meta_${selectedSource.id}`);
                                        const officialArt = storedMetaStr ? JSON.parse(storedMetaStr).officialImage : selectedSource.thumbnail;
                                        const description = episodes[0]?.description ? episodes[0].description.replace(/<[^>]+>/g, '') : "Sintonía de Vidda preparada para tu vida interior.";

                                        return (
                                            <div className="flex flex-col gap-5 mb-8 pt-2 px-1">
                                                <div className="flex items-start gap-5 cursor-default">
                                                    <div className="w-28 h-28 rounded-[2rem] overflow-hidden shadow-2xl shrink-0 border border-white/10 relative bg-midnight">
                                                        <PodcastImage
                                                            src={officialArt}
                                                            fallbackSrc={selectedSource.thumbnail}
                                                            alt={selectedSource.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1 flex flex-col justify-center py-2 h-full">
                                                        <span className="text-[9px] text-sacred-gold uppercase tracking-widest font-bold mb-2 bg-sacred-gold/10 self-start px-2 py-1 rounded-full">
                                                            {selectedSource.category}
                                                        </span>
                                                        <h2 className="text-xl font-bold text-white/90 leading-tight mb-1">
                                                            {selectedSource.name}
                                                        </h2>
                                                        <p className="text-[11px] text-white/40 uppercase tracking-widest">{selectedSource.author}</p>
                                                    </div>
                                                </div>
                                                <div className="bg-white/5 rounded-3xl p-5 border border-white/5 relative overflow-hidden backdrop-blur-md">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-sacred-gold/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
                                                    <p className="text-xs text-white/60 leading-relaxed font-serif italic line-clamp-3">
                                                        {description}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    {/* --------------------------------- */}

                                    {isLoading && episodes.length > 0 && (
                                        <div className="flex items-center justify-center gap-2 py-2 opacity-50 bg-white/5 rounded-2xl animate-pulse">
                                            <RefreshCw size={12} className="animate-spin text-sacred-gold" />
                                            <span className="text-[9px] font-bold uppercase tracking-widest">Actualizando en segundo plano...</span>
                                        </div>
                                    )}

                                    {episodesToRender.map(ep => {
                                        const meta = getEpisodeMetadata(ep.id);
                                        return (
                                            <div key={ep.id} className="relative glass-panel rounded-3xl border border-white/5 overflow-hidden group active:scale-[0.98] transition-all">
                                                <div onClick={() => handleSelectEpisode(ep)} className="p-5 flex items-center gap-5">
                                                    <div className="size-14 rounded-2xl overflow-hidden shrink-0 relative bg-midnight border border-white/5 shadow-lg">
                                                        <img src={ep.thumbnail} className="w-full h-full object-cover" alt="Ep" />
                                                        <div className="absolute inset-0 bg-sacred-gold/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <Play size={20} className="text-midnight fill-midnight" />
                                                        </div>
                                                        {meta.status === 'listened' && (
                                                            <div className="absolute top-1 right-1 size-4 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-midnight">
                                                                <CheckCircle2 size={10} className="text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className={`text-sm font-bold truncate leading-tight ${meta.status === 'listened' ? 'text-white/30' : 'text-white'}`}>{ep.title}</h4>
                                                        <p className="text-[8px] text-white/20 uppercase tracking-widest mt-1 font-bold">{ep.pubDate}</p>
                                                    </div>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); toggleDownload(ep.id); }}
                                                        className={`size-10 rounded-full flex items-center justify-center transition-all ${meta.isDownloaded ? 'text-sacred-gold bg-sacred-gold/10' : 'text-white/20 hover:text-white bg-white/5'}`}
                                                    >
                                                        {meta.downloadProgress !== undefined ? (
                                                            <div className="relative size-10 flex items-center justify-center">
                                                                <RefreshCw size={14} className="animate-spin text-sacred-gold" />
                                                                <span className="absolute text-[7px] font-bold text-sacred-gold">{Math.round(meta.downloadProgress)}%</span>
                                                            </div>
                                                        ) : meta.isDownloaded ? <CheckCircle2 size={18} /> : <Download size={18} />}
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {episodes.length > displayLimit && (
                                        <div className="pt-6 pb-12 flex justify-center">
                                            <button
                                                onClick={() => setDisplayLimit(prev => prev + 50)}
                                                className="px-10 py-5 bg-white/5 border border-white/10 rounded-3xl text-[10px] font-bold uppercase tracking-widest text-white/60 hover:text-white hover:bg-white/10 transition-all flex items-center gap-3 active:scale-95 group shadow-2xl"
                                            >
                                                Cargar más episodios
                                                <ChevronRight size={14} className="text-sacred-gold group-hover:translate-x-1 transition-transform" />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {selectedEpisode && (
                <div className="fixed inset-0 z-[200] bg-[#0A0E29] flex flex-col animate-in slide-in-from-bottom duration-500">
                    <div className="relative flex-1 flex flex-col overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-midnight/90 via-midnight/60 to-[#0A0E29] z-10"></div>
                        <img src={selectedEpisode.thumbnail} className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 scale-150" alt="F" />

                        <header className="px-6 pt-14 pb-4 flex items-center justify-between shrink-0 z-20 relative">
                            <button onClick={() => setSelectedEpisode(null)} className="size-10 rounded-full bg-white/5 backdrop-blur-md flex items-center justify-center active:scale-90 transition-transform">
                                <ChevronDown size={24} className="text-white/80" />
                            </button>
                            <div className="text-center">
                                <p className="text-[8px] font-bold text-sacred-gold uppercase tracking-[0.4em] mb-0.5">
                                    {activeTab === 'podcast' ? 'Voz de Sabiduría' : 'El Reino Interior'}
                                </p>
                                <h2 className="text-[10px] font-bold text-white/40 uppercase tracking-widest truncate max-w-[160px]">{selectedEpisode.author}</h2>
                            </div>
                            <button onClick={() => handleShareEpisode(selectedEpisode)} className="size-10 rounded-full bg-white/5 flex items-center justify-center">
                                <Share2 size={20} className="text-white/60" />
                            </button>
                        </header>

                         <div className="flex-1 flex flex-col items-center justify-center px-6 z-20 relative pt-4">
                            <div className="w-full aspect-square max-w-[280px] rounded-xl overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.7)] border border-white/5 mb-12 animate-in zoom-in duration-700">
                                <img src={selectedEpisode.thumbnail} className="w-full h-full object-cover" alt="Cover" />
                            </div>
                            
                            <div className="w-full max-w-[320px]">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="px-2 py-0.5 rounded-[4px] bg-white/10 text-[9px] font-black tracking-widest text-white/60">LETRA</span>
                                    <span className="px-2 py-0.5 rounded-[4px] bg-white/10 text-[9px] font-black tracking-widest text-white/60">X-RAY</span>
                                </div>
                                <div className="flex items-start justify-between gap-4 mb-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-2xl font-bold text-white leading-tight truncate">{selectedEpisode.title}</h3>
                                        <p className="text-base font-bold text-white/40 uppercase tracking-widest mt-1">{selectedEpisode.author}</p>
                                    </div>
                                    <button className="text-white/40 hover:text-white transition-colors mt-2">
                                        <Heart size={24} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                            {/* --- PLAYER FOOTER (NUEVO COMPONENTE OPTIMIZADO) --- */}
                            <footer className="shrink-0 bg-[#0A0E29] px-8 pt-8 pb-16 shadow-[0_-15px_40px_rgba(0,0,0,0.4)] relative">
                                <PlaybackSlider 
                                    playback={playback} 
                                    onSeek={(percent) => seekTo(percent)} 
                                />

                                <div className="flex items-center justify-between mb-10 px-2">
                                     <button className="text-white/40 active:scale-90 transition-transform"><Shuffle size={20}/></button>
                                     <div className="flex items-center gap-10">
                                        <button onClick={() => skipToPrevious()} className="text-white transition-colors active:scale-90">
                                            <Rewind size={32} fill="currentColor" />
                                        </button>

                                        <button onClick={() => togglePlayback()} className="size-20 rounded-full bg-white flex items-center justify-center shadow-lg active:scale-95 transition-all">
                                            {playback.isPlaying ? (
                                                <Pause size={40} className="text-midnight fill-midnight" />
                                            ) : (
                                                <Play size={40} className="text-midnight fill-midnight ml-1" />
                                            )}
                                        </button>

                                        <button onClick={() => skipToNext()} className="text-white transition-colors active:scale-90">
                                            <FastForward size={32} fill="currentColor" />
                                        </button>
                                     </div>
                                     <button className="text-white/40 active:scale-90 transition-transform"><Clock size={20}/></button>
                                </div>

                                <div className="flex justify-center pb-4">
                                    <p className="text-[10px] font-black text-white/10 uppercase tracking-[0.6em]">Vidda • El Reino Interior</p>
                                </div>
                            </footer>
                </div>
            )}
        </>
    );

    return hideLayout ? content : (
        <Layout
            activeNav={Tab.CAMINO}
            title=""
            showProfile={false}
            showHeader={false}
        >
            {content}
        </Layout>
    );
};