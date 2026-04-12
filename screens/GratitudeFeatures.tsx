
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';

interface GratitudeEntry {
    id: number;
    text: string;
    timestamp: Date;
    top?: string;
    left?: string;
    size?: string;
}

const INITIAL_GRATITUDES: GratitudeEntry[] = [
    { id: 1, text: "Por la salud de mi familia y el pan de cada día...", timestamp: new Date(Date.now() - 7200000), top: '20%', left: '30%', size: 'w-2 h-2' },
    { id: 2, text: "La paz que sentí durante la oración de esta mañana.", timestamp: new Date(Date.now() - 86400000), top: '50%', left: '45%', size: 'w-3 h-3' },
    { id: 3, text: "Un nuevo comienzo y fuerzas renovadas.", timestamp: new Date(Date.now() - 172800000), top: '65%', left: '35%', size: 'w-2.5 h-2.5' }
];

export const GratitudeInputScreen: React.FC = () => {
    const navigate = useNavigate();
    const [input, setInput] = useState("");
    const [entries, setEntries] = useState<GratitudeEntry[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('vidda_gratitude');
        if (stored) {
            setEntries(JSON.parse(stored).map((e: any) => ({...e, timestamp: new Date(e.timestamp)})));
        } else {
            setEntries(INITIAL_GRATITUDES);
        }
    }, []);

    const handleSow = () => {
        if (!input.trim()) return;
        
        const newEntry: GratitudeEntry = {
            id: Date.now(),
            text: input,
            timestamp: new Date(),
            top: `${Math.floor(Math.random() * 60) + 15}%`,
            left: `${Math.floor(Math.random() * 80) + 10}%`,
            size: Math.random() > 0.5 ? 'w-2 h-2' : 'w-3 h-3'
        };

        const updated = [newEntry, ...entries];
        setEntries(updated);
        localStorage.setItem('vidda_gratitude', JSON.stringify(updated));
        setInput("");
        // Navigate back to galaxy to show the new star
        navigate('/gratitud-galaxia');
    };

    const getTimeAgo = (date: Date) => {
        const diff = Date.now() - new Date(date).getTime();
        const hours = Math.floor(diff / 3600000);
        if (hours < 1) return "Hace un momento";
        if (hours < 24) return `Hace ${hours} horas`;
        const days = Math.floor(hours / 24);
        return `Hace ${days} días`;
    };

    return (
        <Layout activeNav={Tab.VIDA} showHeader={false}>
            <header className="flex items-center justify-between px-6 pt-14 pb-4 w-full z-10 relative shrink-0">
                <h1 className="text-2xl font-serif font-bold tracking-tight text-white/90">Vidda</h1>
            </header>
            
            <main className="flex-1 w-full flex flex-col gap-8 pb-32 overflow-y-auto no-scrollbar">
                <section className="px-6 flex items-center gap-3">
                    <button onClick={() => navigate(-1)}>
                        <span className="material-symbols-outlined text-white/80 text-3xl cursor-pointer">arrow_back</span>
                    </button>
                    <h2 className="text-white text-4xl font-serif leading-tight">Mi gratitud</h2>
                </section>
                
                <section className="px-6">
                    <div className="glass-panel rounded-3xl p-6 shadow-2xl relative border-white/10">
                        <p className="text-white/60 text-sm font-medium mb-4 italic">¿Por qué damos gracias hoy?</p>
                        <div className="relative group">
                            <textarea 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                className="w-full bg-transparent border-none focus:ring-0 text-white/90 text-lg font-serif placeholder-white/20 min-h-[140px] resize-none p-0" 
                                placeholder="Hoy agradezco por..."
                            ></textarea>
                            <div className="absolute bottom-0 right-0 p-2">
                                <button className="flex items-center justify-center size-12 rounded-full bg-sacred-gold/10 border border-sacred-gold/30 hover:bg-sacred-gold/20 transition-all">
                                    <span className="material-symbols-outlined text-sacred-gold text-2xl">mic</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </section>
                
                <section className="px-6">
                    <button 
                        onClick={handleSow}
                        className="w-full bg-sacred-gold py-5 rounded-2xl flex items-center justify-center gap-3 active:scale-[0.98] transition-all shadow-lg shadow-sacred-gold/20"
                    >
                        <span className="material-symbols-outlined text-black font-bold">deceased</span>
                        <span className="text-black font-bold tracking-[0.2em] text-xs uppercase">Sembrar</span>
                    </button>
                </section>
                
                <section className="flex flex-col gap-4">
                    <div className="px-6">
                        <h3 className="text-white/40 text-[10px] font-bold tracking-[0.2em] uppercase">Semillas Plantadas Recientemente</h3>
                    </div>
                    <div className="flex overflow-x-auto px-6 gap-4 no-scrollbar pb-2">
                        {entries.slice(0, 5).map(entry => (
                            <div key={entry.id} className="flex-shrink-0 w-44 glass-panel p-5 rounded-2xl border-white/5">
                                <div className="flex flex-col gap-3">
                                    <span className="material-symbols-outlined text-sacred-gold/60 text-lg">spa</span>
                                    <p className="text-[13px] text-white/70 line-clamp-3 leading-relaxed italic font-serif">"{entry.text}"</p>
                                    <span className="text-[9px] text-white/30 uppercase tracking-widest font-semibold">{getTimeAgo(entry.timestamp)}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
            
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-1/3 bg-indigo-500/5 blur-[120px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-0 left-0 w-full h-2/3 bg-gradient-to-t from-terracotta/40 via-clay/20 to-transparent pointer-events-none -z-10"></div>
        </Layout>
    );
};

export const GratitudeGalaxyScreen: React.FC = () => {
    const navigate = useNavigate();
    const [entries, setEntries] = useState<GratitudeEntry[]>([]);
    const [selectedEntry, setSelectedEntry] = useState<GratitudeEntry | null>(null);
    const [filter, setFilter] = useState<'ALL' | 'MONTH' | 'WEEK'>('ALL');

    useEffect(() => {
        const stored = localStorage.getItem('vidda_gratitude');
        if (stored) {
            setEntries(JSON.parse(stored).map((e: any) => ({...e, timestamp: new Date(e.timestamp)})));
        } else {
            setEntries(INITIAL_GRATITUDES);
        }
    }, []);

    const getTimeAgo = (date: Date) => {
        const diff = Date.now() - new Date(date).getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return "Sembrado hoy";
        return `Sembrado hace ${days} días`;
    };

    const getFilteredEntries = () => {
        const now = Date.now();
        const ONE_DAY = 1000 * 60 * 60 * 24;
        
        return entries.filter(entry => {
            const timeDiff = now - entry.timestamp.getTime();
            if (filter === 'WEEK') {
                return timeDiff <= ONE_DAY * 7;
            }
            if (filter === 'MONTH') {
                return timeDiff <= ONE_DAY * 30;
            }
            return true;
        });
    };

    const filteredEntries = getFilteredEntries();

    return (
        <div className="bg-[#0A1128] h-[100dvh] overflow-hidden flex flex-col relative" style={{background: 'radial-gradient(circle at top, #0A1128 0%, #050814 50%, #5d3a2e 100%)'}}>
            {/* Nebulas */}
            <div className="absolute w-[300px] h-[300px] rounded-full blur-[100px] opacity-15 pointer-events-none bg-sacred-gold top-1/4 left-1/4"></div>
            <div className="absolute w-[300px] h-[300px] rounded-full blur-[100px] opacity-15 pointer-events-none bg-terracotta bottom-1/3 right-1/4"></div>
            <div className="absolute w-[300px] h-[300px] rounded-full blur-[100px] opacity-15 pointer-events-none bg-blue-500 top-1/2 right-1/2"></div>

            <header className="flex items-center justify-between px-6 pt-14 pb-4 w-full z-30 relative shrink-0">
                <h1 className="text-xl font-serif font-bold tracking-tight text-white/90">Vidda</h1>
            </header>

            <main className="flex-1 w-full flex flex-col relative overflow-hidden">
                <div className="px-6 flex items-start gap-4 z-30">
                    <button onClick={() => navigate(-1)} className="mt-1">
                        <span className="material-symbols-outlined text-white/80 text-3xl">arrow_back</span>
                    </button>
                    <div className="flex flex-col">
                        <h2 className="text-white text-3xl font-serif leading-tight">Mi Gratitud</h2>
                        <p className="text-white/40 text-[10px] uppercase tracking-[0.2em] mt-1 font-bold">Galaxia de Luz</p>
                    </div>
                </div>

                <div className="px-6 mt-6 z-30 flex justify-center">
                    <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 p-1 rounded-full flex gap-1 w-full max-w-xs">
                        <button 
                            onClick={() => setFilter('ALL')}
                            className={`flex-1 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all duration-300 ${filter === 'ALL' ? 'text-sacred-gold bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'text-white/40'}`}
                        >
                            TODO
                        </button>
                        <button 
                            onClick={() => setFilter('MONTH')}
                            className={`flex-1 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all duration-300 ${filter === 'MONTH' ? 'text-sacred-gold bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'text-white/40'}`}
                        >
                            MES
                        </button>
                        <button 
                            onClick={() => setFilter('WEEK')}
                            className={`flex-1 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all duration-300 ${filter === 'WEEK' ? 'text-sacred-gold bg-white/10 shadow-[0_0_10px_rgba(255,255,255,0.05)]' : 'text-white/40'}`}
                        >
                            SEMANA
                        </button>
                    </div>
                </div>

                <div className="flex-1 relative w-full overflow-hidden" onClick={() => setSelectedEntry(null)}>
                    {filteredEntries.map((entry) => (
                        <div 
                            key={entry.id}
                            className={`absolute rounded-full cursor-pointer transition-transform duration-300 hover:scale-150 ${entry.size || 'w-2 h-2'} ${entry.id === selectedEntry?.id ? 'scale-150 shadow-[0_0_20px_2px_rgba(212,175,55,0.9)] bg-[#d4af37]' : 'bg-white shadow-[0_0_10px_1px_rgba(212,175,55,0.5)]'}`}
                            style={{ top: entry.top || '50%', left: entry.left || '50%' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedEntry(entry);
                            }}
                        ></div>
                    ))}

                    {/* Show simple message if no stars match filter */}
                    {filteredEntries.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <p className="text-white/20 text-xs tracking-widest uppercase">No hay estrellas en este periodo</p>
                        </div>
                    )}

                    {selectedEntry && (
                        <div 
                            className="absolute z-40"
                            style={{ 
                                top: `calc(${selectedEntry.top} - 120px)`, 
                                left: '50%', 
                                transform: 'translateX(-50%)' 
                            }}
                        >
                            <div className="bg-[#0A1128]/80 backdrop-blur-xl border border-sacred-gold/30 rounded-2xl p-4 w-56 shadow-[0_8px_32px_0_rgba(0,0,0,0.8)] animate-in zoom-in fade-in duration-300">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="material-symbols-outlined text-sacred-gold text-xs" style={{fontVariationSettings: "'FILL' 1"}}>eco</span>
                                    <span className="text-[9px] font-bold text-sacred-gold tracking-widest uppercase">{getTimeAgo(selectedEntry.timestamp)}</span>
                                </div>
                                <p className="text-xs text-white/90 font-serif leading-relaxed italic">
                                    "{selectedEntry.text}"
                                </p>
                                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#0A1128]/80 backdrop-blur-xl border-b border-r border-sacred-gold/30 rotate-45"></div>
                            </div>
                        </div>
                    )}
                    
                    <div className="absolute bottom-10 left-0 w-full text-center px-6 pointer-events-none">
                        <p className="text-[10px] text-white/30 uppercase tracking-[0.3em]">Pulsa una estrella para revelar tu gratitud</p>
                    </div>

                    {/* Floating Action Button for Sowing */}
                    <button 
                        onClick={() => navigate('/mi-gratitud')}
                        className="absolute bottom-28 right-6 size-14 rounded-full bg-sacred-gold shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center justify-center text-midnight z-50 active:scale-90 transition-transform hover:scale-105"
                    >
                        <span className="material-symbols-outlined text-3xl font-light">add</span>
                    </button>
                </div>
            </main>

            <nav className="fixed bottom-0 left-0 right-0 h-24 bg-black/60 backdrop-blur-3xl border-t border-white/5 flex items-center justify-around px-4 pb-4 z-50">
                <button onClick={() => navigate('/')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/40 hover:text-white/70 transition-colors">
                    <div className="h-8 flex items-center justify-center">
                        <div className="cross-icon"><div className="cross-line-v"></div><div className="cross-line-h"></div></div>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">INICIO</span>
                </button>
                <button onClick={() => navigate('/camino')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/40 hover:text-white/70 transition-colors">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'FILL' 0, 'wght' 200"}}>conversion_path</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">CAMINO</span>
                </button>
                <button onClick={() => navigate('/verdad')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/40 hover:text-white/70 transition-colors">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'FILL' 0, 'wght' 200"}}>local_fire_department</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VERDAD</span>
                </button>
                <button onClick={() => navigate('/vida')} className="flex flex-col items-center justify-center gap-1 w-16 text-sacred-gold">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'FILL' 1, 'wght' 200"}}>water_drop</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VIDA</span>
                </button>
            </nav>
        </div>
    );
};
