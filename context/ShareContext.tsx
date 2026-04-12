
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { SharePayload } from '../types';

interface ShareContextType {
    abrirMenuCompartir: (payload: SharePayload) => void;
    closeShare: () => void;
}

const ShareContext = createContext<ShareContextType | undefined>(undefined);

export const ShareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [activePayload, setActivePayload] = useState<SharePayload | null>(null);
    const [view, setView] = useState<'options' | 'preview'>('options');
    const [destination, setDestination] = useState<string | null>(null);

    const abrirMenuCompartir = (payload: SharePayload) => {
        setActivePayload(payload);
        setView('options');
    };

    const closeShare = () => {
        setActivePayload(null);
        setView('options');
        setDestination(null);
    };

    const handleSelectDestination = (dest: string) => {
        setDestination(dest);
        setView('preview');
    };

    const handleConfirmShare = () => {
        if (!activePayload) return;
        alert(`Compartido con éxito en ${destination}`);
        closeShare();
    };

    return (
        <ShareContext.Provider value={{ abrirMenuCompartir, closeShare }}>
            {children}
            {activePayload && (
                <div className="fixed inset-0 z-[1000] flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="w-full max-w-lg glass-panel rounded-t-[2.5rem] sm:rounded-[2.5rem] p-8 pb-12 shadow-2xl border-t border-white/10 animate-in slide-in-from-bottom duration-500">
                        {view === 'options' ? (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-serif text-white">Compartir Gracia</h3>
                                    <button onClick={closeShare} className="size-10 rounded-full hover:bg-white/5 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-white/40">close</span>
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 gap-3">
                                    <button onClick={() => handleSelectDestination('Comunidad')} className="w-full p-5 bg-white/5 rounded-2xl flex items-center gap-4 hover:bg-white/10 transition-all border border-white/5 group">
                                        <span className="material-symbols-outlined text-sacred-gold group-hover:scale-110 transition-transform">public</span>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-white uppercase tracking-wider">Publicar en Comunidad</p>
                                            <p className="text-[10px] text-white/40 uppercase tracking-widest">Feed Global de Koinonía</p>
                                        </div>
                                    </button>
                                    <button onClick={() => handleSelectDestination('Círculo')} className="w-full p-5 bg-white/5 rounded-2xl flex items-center gap-4 hover:bg-white/10 transition-all border border-white/5 group">
                                        <span className="material-symbols-outlined text-terracotta group-hover:scale-110 transition-transform">diversity_1</span>
                                        <div className="text-left">
                                            <p className="text-sm font-bold text-white uppercase tracking-wider">Compartir en Círculo</p>
                                            <p className="text-[10px] text-white/40 uppercase tracking-widest">Tus grupos de fe privados</p>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-8">
                                <div className="flex items-center gap-3">
                                    <button onClick={() => setView('options')} className="size-10 rounded-full hover:bg-white/5 flex items-center justify-center">
                                        <span className="material-symbols-outlined text-white/40 text-sm">arrow_back_ios_new</span>
                                    </button>
                                    <h3 className="text-xl font-serif text-white">Previsualización</h3>
                                </div>

                                <div className="px-4">
                                    <p className="text-[10px] font-bold text-sacred-gold uppercase tracking-[0.3em] mb-4 text-center">CÁPSULA DE FE</p>
                                    <div className="glass-panel-gold p-8 rounded-[2rem] border border-sacred-gold/30 relative overflow-hidden shadow-xl">
                                        <div className="flex flex-col items-center text-center gap-4 relative z-10">
                                            {activePayload.type === 'musica' && <span className="material-symbols-outlined text-sacred-gold">music_note</span>}
                                            {activePayload.type === 'podcast' && <span className="material-symbols-outlined text-sacred-gold">podcasts</span>}
                                            <h4 className="text-lg font-serif text-white">{activePayload.title}</h4>
                                            <p className="text-sm font-serif italic text-white/70 leading-relaxed">
                                                "{activePayload.content}"
                                            </p>
                                            <p className="text-[8px] text-white/30 uppercase tracking-[0.2em] font-bold">Vidda • {destination}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4 pt-2">
                                    <button 
                                        onClick={handleConfirmShare}
                                        className="w-full py-5 bg-sacred-gold text-midnight font-bold rounded-2xl text-[10px] uppercase tracking-[0.25em] shadow-xl active:scale-[0.98] transition-transform"
                                    >
                                        CONFIRMAR Y COMPARTIR
                                    </button>
                                    <button onClick={closeShare} className="w-full text-[10px] text-white/30 font-bold uppercase tracking-widest">Cancelar</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </ShareContext.Provider>
    );
};

export const useShare = () => {
    const context = useContext(ShareContext);
    if (!context) throw new Error("useShare debe usarse dentro de un ShareProvider");
    return context;
};
