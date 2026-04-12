
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab, JournalEntry } from '../types';
import { CLASSIC_PRAYERS } from './PrayerFeatures';
import { useHuellas } from '../context/HuellasContext';
import { useAuth } from '../context/AuthContext';
import { ChevronRight } from 'lucide-react';

import { LOCAL_BIBLE } from '../data/gospels';

export const HomeMain: React.FC = () => {
    const navigate = useNavigate();
    const [todaysPrayer, setTodaysPrayer] = useState<{ title: string, content: string, type: string, audioUrl?: string, lyrics?: any } | null>(null);
    const [timeLabel, setTimeLabel] = useState("Oración del Día");
    const [greeting, setGreeting] = useState("Hola");
    const [todayEventsCount, setTodayEventsCount] = useState(0);

    const { huellas, getPendingHuellas, getCategoryProgress, progressUpdate } = useHuellas();
    const { userProfile, signOut } = useAuth();
    const pendingHuellas = getPendingHuellas();
    const activeHuella = pendingHuellas.length > 0 ? pendingHuellas[0] : null;

    const progress = useMemo(() => ({
        camino: getCategoryProgress('Camino'),
        verdad: getCategoryProgress('Verdad'),
        vida: getCategoryProgress('Vida')
    }), [progressUpdate, huellas]);

    const dailyReading = useMemo(() => {
        // Aplanamos el contenido de la biblia local para tener un pool de verdades
        const pool: any[] = [];
        Object.entries(LOCAL_BIBLE).forEach(([book, chapters]) => {
            Object.entries(chapters).forEach(([chapter, data]) => {
                pool.push({
                    book,
                    chapter: parseInt(chapter),
                    summary: data.summary,
                    preview: data.content.substring(0, 80) + '...'
                });
            });
        });

        if (pool.length === 0) return { book: 'Salmos', chapter: 23, summary: 'El Señor es mi pastor; nada me faltará.' };

        // Semilla basada en la fecha completa (Año + Mes + Día) para que cambie cada día pero sea la misma para todos hoy
        const now = new Date();
        const seed = now.getFullYear() * 1000 + (now.getMonth() + 1) * 50 + now.getDate();
        
        // Función de mezcla simple para mayor aleatoriedad sin repetición cíclica obvia
        const index = (seed * 13 + 7) % pool.length;
        return pool[index];
    }, []);

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) setGreeting("Buenos días");
        else if (hour >= 12 && hour < 20) setGreeting("Buenas tardes");
        else setGreeting("Buenas noches");

        setTimeLabel("Oración del Día");

        const storedPrayers = localStorage.getItem('vidda_saved_prayers');
        const savedPrayers = storedPrayers ? JSON.parse(storedPrayers) : [];
        const normalizedClassics = CLASSIC_PRAYERS.map(p => ({
            id: p.id,
            title: p.name,
            content: p.content,
            type: 'Clásica',
            audioUrl: (p as any).audioUrl,
            lyrics: (p as any).lyrics,
            storagePath: (p as any).storagePath
        }));
        const allPrayers = [...normalizedClassics, ...savedPrayers];
        
        if (allPrayers.length > 0) {
            // Seleccionamos la oración de forma persistente según la fecha del día
            const now = new Date();
            const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
            const dailyIndex = (dayOfYear + now.getFullYear()) % allPrayers.length;
            setTodaysPrayer(allPrayers[dailyIndex]);
        }

        const storedJournal = localStorage.getItem('vidda_journal');
        if (storedJournal) {
            const allEntries: JournalEntry[] = JSON.parse(storedJournal);
            const todayStr = new Date().toISOString().split('T')[0];
            const filtered = allEntries.filter(e => e.date === todayStr);
            setTodayEventsCount(filtered.length);
        }
    }, []);

    const rhythms = useMemo(() => {
        const stored = localStorage.getItem('vidda_awakenings');
        const defaultDespertar = "--:--";
        const defaultReposo = "--:--";
        if (!stored) return { despertar: defaultDespertar, reposo: defaultReposo };
        
        const list = JSON.parse(stored);
        const despertarAlarm = list.find((a: any) => a.type === 'despertar' && a.active);
        const reposoAlarm = list.find((a: any) => a.type === 'reposo' && a.active);

        return {
            despertar: despertarAlarm ? `${despertarAlarm.hour.toString().padStart(2, '0')}:${despertarAlarm.minute.toString().padStart(2, '0')}` : defaultDespertar,
            reposo: reposoAlarm ? `${reposoAlarm.hour.toString().padStart(2, '0')}:${reposoAlarm.minute.toString().padStart(2, '0')}` : defaultReposo
        };
    }, []);

    const todayFormatted = useMemo(() => {
        const now = new Date();
        const day = now.getDate();
        const month = now.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
        return { day, month: month.toUpperCase() };
    }, []);

    return (
        <Layout activeNav={Tab.INICIO} showProfile={true}>
            <div className="flex flex-col gap-6 px-6 mt-6 pb-28">

                {/* EL GUÍA - TARJETA DE BIENVENIDA */}
                <Link to="/el-guia" className="block glass-panel rounded-[2rem] p-6 border border-white/10 active:scale-[0.98] transition-all relative overflow-hidden group">
                    <span className="material-symbols-outlined absolute top-5 right-6 text-sacred-gold text-xl group-hover:rotate-12 transition-transform opacity-40">auto_awesome</span>
                    <div className="flex flex-col">
                        <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase mb-3">El Guía</p>
                        <h2 className="text-2xl font-serif leading-tight text-off-white group-hover:text-white transition-colors">
                            {greeting}, <span className="italic text-sacred-gold">{userProfile?.name?.split(' ')[0] || 'Caminante'}</span>.
                        </h2>
                        <h3 className="text-base font-serif italic text-white/60 mt-1 leading-relaxed">
                            ¿Qué hay en tu corazón hoy?
                        </h3>
                    </div>
                </Link>

                {/* GRID: MI DIARIO Y DESPERTAR */}
                <div className="grid grid-cols-2 gap-4">
                    <Link to="/diario" className="block glass-panel rounded-[2rem] p-4 border border-white/10 active:scale-[0.98] transition-all relative overflow-hidden group">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-full flex items-center justify-center relative mb-1">
                                <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase">Diario</p>
                                <span className="material-symbols-outlined absolute right-0 text-sacred-gold text-lg group-hover:rotate-6 transition-transform opacity-60">edit_note</span>
                            </div>
                            <div className="flex flex-col items-center mb-0.5">
                                <span className="text-3xl font-light text-off-white tracking-tighter leading-none">{todayFormatted.day}</span>
                                <span className="text-[10px] font-bold text-sacred-gold tracking-widest">{todayFormatted.month}</span>
                            </div>
                            <p className="text-[9px] text-white/40 italic font-serif truncate w-full px-2">
                                {todayEventsCount === 0 ? 'Sin registros' : `${todayEventsCount} registros hoy`}
                            </p>
                        </div>
                    </Link>

                    <Link to="/mis-despertares" className="block glass-panel rounded-[2rem] p-4 border border-white/10 active:scale-[0.98] transition-all relative overflow-hidden group">
                        <div className="flex flex-col items-center text-center h-full">
                            <div className="w-full flex items-center justify-center relative mb-2">
                                <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase">Ritmos</p>
                                <span className="material-symbols-outlined absolute right-0 text-sacred-gold text-lg group-hover:scale-110 transition-transform opacity-60">sync</span>
                            </div>
                            <div className="flex flex-col w-full px-1 space-y-2 mt-4">
                                <div className="flex justify-between items-center text-left">
                                    <span className="text-[9px] text-white/60 uppercase">Despertar</span>
                                    <span className="text-xs font-bold text-sacred-gold">{rhythms.despertar}</span>
                                </div>
                                <div className="flex justify-between items-center text-left border-t border-white/5 pt-1.5">
                                    <span className="text-[9px] text-white/60 uppercase">Reposo</span>
                                    <span className="text-xs font-bold text-white">{rhythms.reposo}</span>
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* CÁPSULA DE VERDAD - DISEÑO HOMOGÉNEO CON MI DIARIO */}
                <button
                    onClick={() => {
                        navigate('/lectura-biblica?bsrc=daily', {
                            state: {
                                initialBook: dailyReading.book,
                                initialChapter: dailyReading.chapter,
                                returnTo: '/' // Guardar contexto para volver aquí
                            }
                        });
                    }}
                    className="w-full glass-panel p-5 rounded-[2rem] border border-white/10 active:scale-[0.98] transition-all relative overflow-hidden group text-center"
                >
                    <span className="material-symbols-outlined absolute top-3 right-4 text-sacred-gold text-lg group-hover:rotate-12 transition-transform opacity-60">flare</span>
                    <div className="flex flex-col items-center">
                        <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase mb-3 w-full text-left">Cápsula de Verdad</p>
                        <div className="mb-4 px-4 overflow-hidden">
                            <p className="text-2xl font-serif italic text-white/95 leading-tight group-hover:text-white transition-colors">
                                "{dailyReading.summary}"
                            </p>
                        </div>
                        <div className="flex items-center gap-2 opacity-60">
                            <div className="h-[1px] w-4 bg-sacred-gold/40"></div>
                            <span className="text-[9px] font-bold text-sacred-gold tracking-widest uppercase">
                                {dailyReading.book} {dailyReading.chapter}
                            </span>
                            <div className="h-[1px] w-4 bg-sacred-gold/40"></div>
                        </div>
                        <p className="text-[8px] text-white/20 uppercase font-bold tracking-widest mt-1">Sumergirse en la Verdad</p>
                    </div>
                </button>

                {/* Actividad Espiritual Rings - MAESTRO TARGET */}
                <Link to="/estadisticas" className="block glass-panel rounded-[2rem] p-6 border border-white/10 active:scale-[0.98] transition-all group relative overflow-hidden" data-maestro-target="crecimiento espiritual">
                    <span className="material-symbols-outlined absolute top-4 right-5 text-white/20 text-lg">analytics</span>
                    <div className="flex items-center gap-8">
                        <div className="relative size-28 shrink-0">
                            <svg className="size-full -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-terracotta/10" />
                                <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-sacred-gold/10" />
                                <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-off-white/5" />
                                <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray="251.3" strokeDashoffset={251.3 - (251.3 * (progress.camino / 100))} strokeLinecap="round" className="text-terracotta transition-all duration-1000 ease-out" />
                                <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray="175.9" strokeDashoffset={175.9 - (175.9 * (progress.verdad / 100))} strokeLinecap="round" className="text-sacred-gold transition-all duration-1000 ease-out delay-100" />
                                <circle cx="50" cy="50" r="16" stroke="currentColor" strokeWidth="10" fill="transparent" strokeDasharray="100.5" strokeDashoffset={100.5 - (100.5 * (progress.vida / 100))} strokeLinecap="round" className="text-off-white transition-all duration-1000 ease-out delay-200" />
                            </svg>
                        </div>
                        <div className="flex flex-col gap-2 flex-1">
                            <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase mb-1">Tu Crecimiento</p>
                            <div className="space-y-1.5">
                                <div className="flex justify-between items-center"><span className="text-[9px] text-white/60 uppercase">Camino</span><span className="text-xs font-bold text-white">{Math.round(progress.camino)}%</span></div>
                                <div className="flex justify-between items-center border-t border-white/5 pt-1"><span className="text-[9px] text-white/60 uppercase">Verdad</span><span className="text-xs font-bold text-sacred-gold">{Math.round(progress.verdad)}%</span></div>
                                <div className="flex justify-between items-center border-t border-white/5 pt-1"><span className="text-[9px] text-white/60 uppercase">Vida</span><span className="text-xs font-bold text-white">{Math.round(progress.vida)}%</span></div>
                            </div>
                        </div>
                    </div>
                </Link>

                {/* TU SENDERO - DISEÑO HOMOGÉNEO CON CÁPSULA DE VERDAD */}
                <Link to="/tu-sendero" className="block glass-panel p-5 rounded-[2rem] border border-white/10 active:scale-[0.98] transition-all relative overflow-hidden group text-center">
                    <span className="material-symbols-outlined absolute top-3 right-4 text-sacred-gold text-lg group-hover:rotate-12 transition-transform opacity-60">conversion_path</span>
                    <div className="flex flex-col items-center">
                        <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase mb-3 w-full text-left">Tu Sendero</p>
                        <div className="mb-4 px-4">
                            <h3 className="text-xl font-serif italic text-off-white leading-relaxed group-hover:text-white transition-colors">
                                {pendingHuellas.length === 0
                                    ? "Senda en Plenitud"
                                    : pendingHuellas.length === 1
                                        ? "Un Paso de Fe espera"
                                        : `${pendingHuellas.length} Pasos Pendientes`}
                            </h3>
                        </div>
                        <div className="flex flex-col items-center">
                            <p className="text-[9px] font-bold text-sacred-gold uppercase tracking-[0.25em]">
                                {pendingHuellas.length === 0 ? "Sigue en Su Luz" : "Explorar mi camino"}
                            </p>
                            <p className="text-[8px] text-white/20 uppercase font-bold tracking-widest mt-1">Crecimiento Espiritual</p>
                        </div>
                    </div>
                </Link>

                {/* Oración del Día */}
                <button onClick={() => navigate('/oracion-reproductor', { state: { prayer: todaysPrayer } })} className="relative block group w-full text-left">
                    <div className="relative glass-panel rounded-[2rem] p-6 border border-white/10 flex flex-col items-center text-center overflow-hidden">
                        <span className="material-symbols-outlined absolute top-4 right-5 text-sacred-gold text-xl opacity-40 group-hover:rotate-12 transition-transform">auto_awesome</span>
                        <span className="text-[9px] font-bold tracking-[0.3em] text-sacred-gold uppercase mb-3">{timeLabel}</span>
                        <h3 className="text-xl font-serif text-off-white mb-2">{todaysPrayer?.title || "Cargando..."}</h3>
                        <p className="text-xs text-white/50 font-serif italic mb-6 line-clamp-1 px-4 opacity-80">"{todaysPrayer?.content?.substring(0, 60) || "..."}..."</p>
                        <div className="w-full bg-sacred-gold text-midnight font-bold py-3.5 rounded-xl transition-all text-[10px] uppercase tracking-[0.2em] shadow-lg group-hover:bg-white flex items-center justify-center gap-2">
                            <span className="material-symbols-outlined text-base font-bold">play_arrow</span> ORAR AHORA
                        </div>
                    </div>
                </button>
            </div>
        </Layout>
    );
};
