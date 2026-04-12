
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab, Huella } from '../types';
import { useHuellas } from '../context/HuellasContext';
import { CheckCircle2, ChevronRight, Footprints, Sparkles, Flame, Droplets, Trash2, ChevronLeft } from 'lucide-react';

export const TuSenderoScreen: React.FC<{ hideLayout?: boolean; hideHeader?: boolean }> = ({ hideLayout = false, hideHeader = false }) => {
    const navigate = useNavigate();
    const { huellas, completarHuella, eliminarHuella } = useHuellas();
    const [filter, setFilter] = useState<'Todas' | 'Camino' | 'Verdad' | 'Vida'>('Todas');

    const filteredHuellas = huellas.filter(h => filter === 'Todas' || h.category === filter);

    const activeHuellas = filteredHuellas.filter(h => !h.completed).sort((a, b) => b.timestamp - a.timestamp);
    const completedHuellas = filteredHuellas.filter(h => h.completed).sort((a, b) => b.timestamp - a.timestamp);

    const getCategoryIcon = (category: string) => {
        switch (category) {
            case 'Camino': return <Footprints className="text-terracotta" size={16} />;
            case 'Verdad': return <Flame className="text-sacred-gold" size={16} />;
            case 'Vida': return <Droplets className="text-blue-400" size={16} />;
            default: return <Sparkles className="text-sacred-gold" size={16} />;
        }
    };

    const renderHuellaCard = (huella: Huella, canDelete: boolean) => (
        <div
            key={huella.id}
            className={`glass-panel rounded-[2rem] border transition-all relative overflow-hidden ${huella.completed
                ? 'bg-midnight/40 border-white/5 opacity-50'
                : 'border-white/10'
                }`}
        >
            <div className="p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                            {getCategoryIcon(huella.category)}
                            <span className={`text-[8px] font-bold tracking-[0.2em] uppercase ${huella.category === 'Camino' ? 'text-terracotta' :
                                huella.category === 'Verdad' ? 'text-sacred-gold' : 'text-blue-400'
                                }`}>
                                {huella.category}
                            </span>
                        </div>
                        <h4 className={`text-lg font-serif mb-1 leading-tight ${huella.completed ? 'text-white/60' : 'text-white'}`}>
                            {huella.title}
                        </h4>
                        <p className="text-xs text-white/40 leading-relaxed italic">
                            {huella.description}
                        </p>
                    </div>

                    {canDelete && (
                        <button
                            onClick={() => eliminarHuella(huella.id)}
                            className="size-8 rounded-full flex items-center justify-center bg-white/5 text-white/20 hover:text-red-400/60 transition-colors active:scale-90"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>

                {!huella.completed ? (
                    <button
                        onClick={() => navigate(huella.targetScreen)}
                        className="w-full py-3.5 bg-sacred-gold text-midnight rounded-xl font-bold text-[10px] tracking-[0.2em] uppercase active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                        Dar el paso <ChevronRight size={14} />
                    </button>
                ) : (
                    <div className="w-full py-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-center gap-2 text-[10px] font-bold tracking-widest text-white/20 uppercase pointer-events-none">
                        <CheckCircle2 size={14} className="text-sacred-gold" /> Paso Completado
                    </div>
                )}
            </div>
        </div>
    );

    const mainContent = (
        <div className="min-h-full flex flex-col font-display relative">

            {/* Compact Header with Back Button - Semi-transparent to show gradient */}
            {!hideHeader && (
                <header className="flex items-center px-6 pt-12 pb-3 w-full z-20 shrink-0 border-b border-white/5 bg-midnight/60 backdrop-blur-xl sticky top-0">
                    <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform">
                        <ChevronLeft className="text-white/80" size={28} />
                    </button>
                    <h1 className="flex-1 text-center text-lg font-serif font-bold text-white/90 pr-8">Tu Sendero</h1>
                </header>
            )}

            <main className="flex-1 flex flex-col min-h-0">
                {/* Filters - Exact duplicate of Oraciones/Verdad Bubble Menu */}
                <div className="fixed top-[110px] left-0 right-0 z-[40] px-6 flex gap-2 overflow-x-auto no-scrollbar bg-midnight border-b border-white/5 h-[60px] items-center pt-1 shadow-md">
                    {['Todas', 'Camino', 'Verdad', 'Vida'].map((f) => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as any)}
                            className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${filter === f
                                ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10'
                                : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                                }`}
                        >
                            {f === 'Todas' ? 'TODO' : f.toUpperCase()}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar px-6 pt-20 pb-32">
                    {/* Section: PASOS DE FE */}
                    <div className="mb-4">
                        <h3 className="text-[10px] font-bold tracking-[0.3em] text-white/20 uppercase">Pasos de Fe</h3>
                    </div>

                    <div className="flex flex-col gap-4 mb-10">
                        {activeHuellas.length === 0 ? (
                            <div className="py-10 flex flex-col items-center text-center gap-4 opacity-20">
                                <span className="material-symbols-outlined text-4xl">done_all</span>
                                <p className="text-xs font-serif italic">No hay pasos pendientes en esta senda.</p>
                            </div>
                        ) : (
                            activeHuellas.map((huella) => renderHuellaCard(huella, true))
                        )}
                    </div>

                    {/* Section: PASOS COMPLETADOS */}
                    {completedHuellas.length > 0 && (
                        <>
                            <div className="mb-4 pt-4 border-t border-white/5">
                                <h3 className="text-[10px] font-bold tracking-[0.3em] text-white/20 uppercase">Pasos Completados</h3>
                            </div>
                            <div className="flex flex-col gap-4">
                                {completedHuellas.map((huella) => renderHuellaCard(huella, false))}
                            </div>
                        </>
                    )}

                    {/* Wisdom Footer */}
                    <div className="mt-12 opacity-20 text-center">
                        <p className="text-[10px] font-serif italic text-white/70">"Fija tus pasos en Su luz"</p>
                    </div>
                </div>
            </main>
        </div>
    );

    return hideLayout ? mainContent : (
        <Layout showHeader={false} showNav={true} activeNav={Tab.INICIO}>
            {mainContent}
        </Layout>
    );
};
