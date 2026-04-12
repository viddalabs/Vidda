
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { useHuellas } from '../context/HuellasContext';

type Period = '1d' | '7d' | '4sem' | '1a';

export const ActivityStats: React.FC = () => {
    const navigate = useNavigate();
    const { getCategoryProgress } = useHuellas();
    const [selectedPeriod, setSelectedPeriod] = useState<Period>('1d');
    const [navigatedDayOffset, setNavigatedDayOffset] = useState(0);
    
    // Generación de datos simulados según el período
    const statsData = useMemo(() => {
        if (selectedPeriod === '1d') {
            // Si el offset es 0 (hoy), usamos datos reales
            if (navigatedDayOffset === 0) {
                return [{
                    camino: getCategoryProgress('Camino'),
                    verdad: getCategoryProgress('Verdad'),
                    vida: getCategoryProgress('Vida'),
                    label: 'Hoy'
                }];
            }
            // Para días pasados generamos algo plausible
            return [{
                camino: Math.floor(Math.random() * 40) + 40,
                verdad: Math.floor(Math.random() * 30) + 50,
                vida: Math.floor(Math.random() * 50) + 30,
                label: `Hace ${Math.abs(navigatedDayOffset)}d`
            }];
        }

        const count = selectedPeriod === '7d' ? 7 : selectedPeriod === '4sem' ? 4 : 12;
        return Array.from({ length: count }, (_, i) => ({
            camino: Math.floor(Math.random() * 60) + 30,
            verdad: Math.floor(Math.random() * 50) + 40,
            vida: Math.floor(Math.random() * 70) + 20,
            label: selectedPeriod === '7d' ? ['D','L','M','X','J','V','S'][i % 7] : 
                   selectedPeriod === '4sem' ? `S${i+1}` : 
                   ['E','F','M','A','M','J','J','A','S','O','N','D'][i]
        }));
    }, [selectedPeriod, navigatedDayOffset, getCategoryProgress]);

    const averageStats = useMemo(() => {
        const sum = statsData.reduce((acc, curr) => ({
            camino: acc.camino + curr.camino,
            verdad: acc.verdad + curr.verdad,
            vida: acc.vida + curr.vida
        }), { camino: 0, verdad: 0, vida: 0 });
        
        return {
            camino: Math.round(sum.camino / statsData.length),
            verdad: Math.round(sum.verdad / statsData.length),
            vida: Math.round(sum.vida / statsData.length)
        };
    }, [statsData]);

    const dayName = useMemo(() => {
        const date = new Date();
        date.setDate(date.getDate() + navigatedDayOffset);
        if (navigatedDayOffset === 0) return "Hoy";
        return date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
    }, [navigatedDayOffset]);

    const periodLabel = {
        '1d': 'Actividad del Día',
        '7d': 'Últimos 7 Días',
        '4sem': 'Últimas 4 Semanas',
        '1a': 'Crecimiento Anual'
    }[selectedPeriod];

    return (
        <Layout activeNav={Tab.INICIO} showHeader={false}>
            <div className="flex flex-col h-full overflow-hidden">
                
                <header className="px-6 pt-10 pb-4 sticky top-0 z-50 bg-midnight/60 backdrop-blur-xl border-b border-white/5">
                    <div className="flex items-center justify-between mb-6">
                        <button onClick={() => navigate(-1)} className="size-10 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform">
                            <span className="material-symbols-outlined text-white/80">arrow_back</span>
                        </button>
                        <h1 className="text-xl font-serif font-bold text-white tracking-tight">Actividad Espiritual</h1>
                        <div className="size-10"></div>
                    </div>

                    {/* Selector de Período Superior */}
                    <div className="flex justify-center">
                        <div className="p-1 bg-white/5 rounded-2xl flex border border-white/5 w-full max-w-sm">
                            {(['1d', '7d', '4sem', '1a'] as Period[]).map(p => (
                                <button 
                                    key={p}
                                    onClick={() => { setSelectedPeriod(p); setNavigatedDayOffset(0); }}
                                    className={`flex-1 py-1.5 rounded-xl text-[8px] font-bold tracking-widest transition-all ${selectedPeriod === p ? 'text-sacred-gold bg-white/10 shadow-lg' : 'text-white/20'}`}
                                >
                                    {p.toUpperCase()}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto no-scrollbar px-6 py-4 space-y-8">
                    
                    <section className="flex flex-col items-center animate-in fade-in zoom-in duration-700">
                        <div className="text-center mb-6 space-y-2">
                            <h2 className="text-lg font-serif text-white/90 font-semibold leading-none">{periodLabel}</h2>
                            
                            {/* Navegador de Días (Solo en modo 1d) */}
                            {selectedPeriod === '1d' && (
                                <div className="flex items-center justify-center gap-4">
                                    <button 
                                        onClick={() => setNavigatedDayOffset(prev => prev - 1)}
                                        className="size-7 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white"
                                    >
                                        <span className="material-symbols-outlined text-sm">chevron_left</span>
                                    </button>
                                    <div className="text-center min-w-[100px]">
                                        <p className="text-[9px] text-sacred-gold font-bold uppercase tracking-[0.2em]">{dayName}</p>
                                    </div>
                                    <button 
                                        disabled={navigatedDayOffset === 0}
                                        onClick={() => setNavigatedDayOffset(prev => Math.min(0, prev + 1))}
                                        className={`size-7 rounded-full bg-white/5 flex items-center justify-center transition-opacity ${navigatedDayOffset === 0 ? 'opacity-0' : 'text-white/40 hover:text-white'}`}
                                    >
                                        <span className="material-symbols-outlined text-sm">chevron_right</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {selectedPeriod === '1d' ? (
                            /* Visualización en Anillo Comprimido */
                            <div className="relative size-56 mb-8">
                                <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                                    <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="7" fill="transparent" className="text-terracotta/5" />
                                    <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="7" fill="transparent" className="text-sacred-gold/5" />
                                    <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="7" fill="transparent" className="text-off-white/5" />
                                    <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="7" fill="transparent" strokeDasharray="263.9" strokeDashoffset={263.9 - (263.9 * (averageStats.camino/100))} strokeLinecap="round" className="text-terracotta transition-all duration-1000 ease-out" />
                                    <circle cx="50" cy="50" r="32" stroke="currentColor" strokeWidth="7" fill="transparent" strokeDasharray="201.1" strokeDashoffset={201.1 - (201.1 * (averageStats.verdad/100))} strokeLinecap="round" className="text-sacred-gold transition-all duration-1000 ease-out delay-150" />
                                    <circle cx="50" cy="50" r="22" stroke="currentColor" strokeWidth="7" fill="transparent" strokeDasharray="138.2" strokeDashoffset={138.2 - (138.2 * (averageStats.vida/100))} strokeLinecap="round" className="text-off-white transition-all duration-1000 ease-out delay-300" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                    <span className="text-3xl font-serif font-bold text-white leading-none">
                                        {Math.round((averageStats.camino + averageStats.verdad + averageStats.vida) / 3)}%
                                    </span>
                                </div>
                            </div>
                        ) : (
                            /* Visualización en Barras para Periodos */
                            <div className="w-full h-56 flex items-end justify-between gap-1 mb-8 px-2 animate-in fade-in duration-500">
                                {statsData.map((d, i) => {
                                    const total = d.camino + d.verdad + d.vida;
                                    const h = (total / 300) * 100;
                                    return (
                                        <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                                            <div className="w-full bg-white/5 rounded-t-full overflow-hidden flex flex-col-reverse transition-all duration-500" style={{ height: `${h}%`, minHeight: '4px' }}>
                                                <div className="w-full bg-terracotta" style={{ height: `${(d.camino / total) * 100}%` }}></div>
                                                <div className="w-full bg-sacred-gold" style={{ height: `${(d.verdad / total) * 100}%` }}></div>
                                                <div className="w-full bg-off-white" style={{ height: `${(d.vida / total) * 100}%` }}></div>
                                            </div>
                                            <span className="text-[7px] font-bold text-white/20 uppercase">{(d as any).label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        <div className="grid grid-cols-3 w-full gap-2 px-1">
                             <div className="flex flex-col items-center">
                                <span className="text-lg font-bold text-terracotta leading-none">{averageStats.camino}%</span>
                                <span className="text-[8px] uppercase font-bold tracking-widest text-white/30 mt-1">Camino</span>
                             </div>
                             <div className="flex flex-col items-center border-x border-white/5">
                                <span className="text-lg font-bold text-sacred-gold leading-none">{averageStats.verdad}%</span>
                                <span className="text-[8px] uppercase font-bold tracking-widest text-white/30 mt-1">Verdad</span>
                             </div>
                             <div className="flex flex-col items-center">
                                <span className="text-lg font-bold text-off-white leading-none">{averageStats.vida}%</span>
                                <span className="text-[8px] uppercase font-bold tracking-widest text-white/30 mt-1">Vida</span>
                             </div>
                        </div>
                    </section>

                    <section className="space-y-4 pb-12">
                         <h3 className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/20 text-center">Revelaciones de tu Sendero</h3>
                         
                         <div className="glass-panel rounded-3xl p-6 border border-white/5 relative overflow-hidden group transition-all">
                            <div className="absolute top-4 right-4 group-hover:scale-110 transition-transform opacity-30">
                                <span className="material-symbols-outlined text-2xl text-sacred-gold">conversion_path</span>
                            </div>
                            <div className="flex flex-col">
                                <h4 className="text-sm font-bold text-white/80">Constancia en la Verdad</h4>
                                <p className="text-xs text-white/40 leading-relaxed mt-1 font-serif italic">
                                    "Tu perseverancia muestra un alma que busca la Roca Firme."
                                </p>
                            </div>
                         </div>

                         <div className="glass-panel rounded-3xl p-6 border border-white/5 relative overflow-hidden group transition-all">
                            <span className="material-symbols-outlined absolute top-4 right-4 text-terracotta text-2xl group-hover:rotate-6 transition-transform opacity-30">wb_twilight</span>
                            <div className="flex flex-col">
                                <h4 className="text-sm font-bold text-white/80">Sinfonía del Crecimiento</h4>
                                <p className="text-xs text-white/40 leading-relaxed mt-1 font-serif italic">
                                    "Cada día cuenta una historia de fidelidad. El Padre se regocija en ti."
                                </p>
                            </div>
                         </div>
                    </section>
                </main>
            </div>
        </Layout>
    );
};
