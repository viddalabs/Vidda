import React from 'react';
import { useAudio } from '../context/AudioContext';
import { Play, Pause, X } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export const GlobalMiniPlayer: React.FC = () => {
    const { playback, togglePlayback, stopPlayback } = useAudio();
    const navigate = useNavigate();

    // Si no hay track seleccionado, el componente no se renderiza
    if (!playback.currentTrack) return null;

    const handleExpand = () => {
        // Redirigir siempre al contexto de CAMINO -> MUSICA para mantener la navegación superior
        navigate('/camino?tab=musica', { state: { openPlayer: true } });
    };

    return (
        <div
            onClick={handleExpand}
            className="fixed bottom-24 left-0 right-0 z-[60] animate-in slide-in-from-bottom duration-500 cursor-pointer"
        >
            <div className="bg-[#0A0E29]/95 backdrop-blur-2xl px-6 py-3 border-t border-white/10 flex items-center gap-4 relative overflow-hidden">
                {/* Progress Bar (at the top for Amazon style) */}
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-white/5">
                    <div className="h-full bg-sacred-gold transition-all duration-300 shadow-[0_0_8px_rgba(200,168,112,0.8)]" style={{ width: `${playback.progress}%` }}></div>
                </div>

                <div className="size-11 rounded-lg overflow-hidden shrink-0 border border-white/10 shadow-lg">
                    <img src={playback.currentTrack.thumbnail} className="w-full h-full object-cover" alt="Art" />
                </div>

                <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate leading-tight">{playback.currentTrack.title}</h4>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold mt-0.5 truncate">{playback.currentTrack.artist}</p>
                </div>

                <div className="flex items-center gap-4">
                    <button
                        onClick={(e) => { e.stopPropagation(); togglePlayback(); }}
                        className="size-10 rounded-full flex items-center justify-center text-white active:scale-90 transition-transform"
                    >
                        {playback.isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-0.5" />}
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); stopPlayback(); }}
                        className="size-8 rounded-full flex items-center justify-center text-white/20 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};
