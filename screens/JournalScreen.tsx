import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab, JournalEntry, SacredEventType } from '../types';
import { 
    ChevronLeft, 
    ChevronRight, 
    Sparkles, 
    Edit3, 
    Heart, 
    Activity, 
    Cake, 
    Droplets, 
    Flame, 
    CircleUser,
    Share2,
    History,
    Search,
    Plus,
    X,
    Check
} from 'lucide-react';
import { generateJournalReflection } from '../services/geminiService';
import { syncService } from '../services/syncService';
import { useAuth } from '../context/AuthContext';

const EVENT_CONFIG: Record<SacredEventType, { icon: any; label: string; question: string; color: string }> = {
    'Nota': { icon: Edit3, label: 'Reflexión', question: '', color: 'text-white' },
    'General': { icon: Sparkles, label: 'Aniversario Especial', question: '¿De quién es este aniversario?', color: 'text-sacred-gold' },
    'Nacimiento': { icon: Cake, label: 'Nacimiento', question: '¿Quién ha nacido para la gloria de Dios?', color: 'text-sacred-gold' },
    'Bautizo': { icon: Droplets, label: 'Bautizo', question: '¿Quién recibió el Sacramento?', color: 'text-blue-400' },
    'Comunión': { icon: Flame, label: 'Comunión', question: '¿De quién es la Primera Comunión?', color: 'text-sacred-gold' },
    'Boda': { icon: Heart, label: 'Boda / Matrimonio', question: '¿Quiénes unieron su vida en Cristo?', color: 'text-terracotta' },
    'Partida': { icon: Activity, label: 'Partida al Cielo', question: '¿A quién honramos en su partida?', color: 'text-white/60' }
};

const ORDERED_TYPES: SacredEventType[] = ['Nota', 'General', 'Nacimiento', 'Bautizo', 'Comunión', 'Boda', 'Partida'];
const RELATIONSHIPS = ['Mío', 'Hijo/a', 'Hermano/a', 'Padre', 'Madre', 'Amigo/a', 'Otro'];



export const JournalScreen: React.FC<{ hideLayout?: boolean; hideHeader?: boolean }> = ({ hideLayout = false, hideHeader = false }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [isAdding, setIsAdding] = useState(false);

    const [formStep, setFormStep] = useState<'type' | 'details'>('type');
    const [newEntry, setNewEntry] = useState<Partial<JournalEntry>>({
        eventType: 'Nota',
        date: new Date().toISOString().split('T')[0],
        content: '',
        subject: 'Mío'
    });

    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [guideReflection, setGuideReflection] = useState<string | null>(null);
    const [isReflectionLoading, setIsReflectionLoading] = useState(false);
    const [hasFetchedGuide, setHasFetchedGuide] = useState(false);
    const [reflectionsCache, setReflectionsCache] = useState<Record<string, string>>(() => {
        const stored = localStorage.getItem('vidda_reflections_cache');
        return stored ? JSON.parse(stored) : {};
    });

    useEffect(() => {
        // 1. Carga rápida local
        const stored = localStorage.getItem('vidda_journal');
        if (stored) {
            setEntries(JSON.parse(stored));
        } else {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day8Str = `${year}-${month}-08`;

            const seeds: JournalEntry[] = [
                { id: 1, content: "Día de mi Bautizo. Comienzo de mi nueva vida.", date: "2010-06-15", eventType: 'Bautizo', subject: 'Mío' },
                { id: 2, content: "Boda de mi hermana Lucía. Una unión bendecida ante el altar.", date: "2020-10-24", eventType: 'Boda', subject: 'Hermano/a', subjectName: 'Lucía', subjectNameSecondary: 'Andrés' },
                { id: 3, content: "Partida del abuelo Pedro. Ya descansa en los brazos del Padre.", date: "2023-02-12", eventType: 'Partida', subject: 'Padre', subjectName: 'Abuelo Pedro' },
                { id: 4, content: "Ejemplo: Hoy he sentido una paz profunda en la oración matutina.", date: day8Str, eventType: 'Nota' },
                { id: 5, content: "Reflexión sobre el Salmo 23.", date: new Date().toISOString().split('T')[0], eventType: 'Nota' }
            ];
            setEntries(seeds);
            localStorage.setItem('vidda_journal', JSON.stringify(seeds));
        }

        // 2. Sincronización con la nube
        if (user?.uid) {
            syncService.getJournal(user.uid).then(cloudEntries => {
                if (cloudEntries) {
                    setEntries(cloudEntries);
                    localStorage.setItem('vidda_journal', JSON.stringify(cloudEntries));
                }
            });
        }
    }, [user?.uid]);

    const calendarDays = useMemo(() => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const firstDayOfWeek = firstDay.getDay();
        const blanks = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
        const days = [];
        for (let i = 0; i < blanks; i++) days.push(null);
        for (let i = 1; i <= lastDay.getDate(); i++) days.push(new Date(year, month, i));
        return days;
    }, [currentMonth]);

    const filteredEntries = useMemo(() => {
        const dateString = selectedDate.toISOString().split('T')[0];
        const day = selectedDate.getDate();
        const month = selectedDate.getMonth();

        return entries.filter(entry => {
            const entryDate = new Date(entry.date);
            if ((entry.eventType as string) === 'Nota') {
                return entry.date === dateString;
            }
            return entryDate.getDate() === day && entryDate.getMonth() === month;
        });
    }, [entries, selectedDate]);

    const handleFetchGuide = async () => {
        const dateKey = selectedDate.toISOString().split('T')[0];
        setIsReflectionLoading(true);
        setHasFetchedGuide(true);

        let reflection = "";
        if (filteredEntries.length === 0) {
            // Generic biblical wisdom for days without records
            const genericWisdom = [
                "Que la paz de Cristo reine en tu corazón en este día de calma.",
                "En el silencio, Dios también habla. Descansa en Sus promesas.",
                "Cada día es un regalo precioso; vívelo con gratitud y fe.",
                "Confía en el Señor con todo tu corazón y Él enderezará tus sendas.",
                "La bondad y la misericordia de Dios te acompañan hoy y siempre."
            ];
            reflection = genericWisdom[Math.floor(Math.random() * genericWisdom.length)];
        } else {
            const entryTexts = filteredEntries.map(e => e.content);
            reflection = await generateJournalReflection(entryTexts);
        }

        setGuideReflection(reflection);
        setReflectionsCache(prev => {
            const updated = { ...prev, [dateKey]: reflection };
            localStorage.setItem('vidda_reflections_cache', JSON.stringify(updated));
            return updated;
        });
        setIsReflectionLoading(false);
    };

    // Restore or reset guide when date changes
    useEffect(() => {
        const dateKey = selectedDate.toISOString().split('T')[0];
        if (reflectionsCache[dateKey]) {
            setGuideReflection(reflectionsCache[dateKey]);
            setHasFetchedGuide(true);
        } else {
            setHasFetchedGuide(false);
            setGuideReflection(null);
        }
    }, [selectedDate, reflectionsCache]);

    const handleSave = () => {
        if (!newEntry.content?.trim() && newEntry.eventType === 'Nota') return;

        const entry: JournalEntry = {
            id: Date.now(),
            content: newEntry.content || '',
            date: newEntry.date || new Date().toISOString().split('T')[0],
            eventType: newEntry.eventType as SacredEventType,
            subject: newEntry.subject,
            subjectName: newEntry.subjectName,
            subjectNameSecondary: newEntry.subjectNameSecondary,
            mood: 'neutral'
        };

        const updated = [entry, ...entries];
        setEntries(updated);
        localStorage.setItem('vidda_journal', JSON.stringify(updated));
        if (user?.uid) syncService.saveJournal(user.uid, updated);
        resetForm();
    };

    const resetForm = () => {
        setNewEntry({ eventType: 'Nota', date: selectedDate.toISOString().split('T')[0], content: '', subject: 'Mío' });
        setFormStep('type');
        setIsAdding(false);
    };

    const monthYearString = currentMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

    const hasEntryOnDate = (date: Date) => {
        const dateString = date.toISOString().split('T')[0];
        const day = date.getDate();
        const month = date.getMonth();
        return entries.some(e => {
            if ((e.eventType as string) === 'Nota') return e.date === dateString;
            const ed = new Date(e.date);
            return ed.getDate() === day && ed.getMonth() === month;
        });
    };

    const content = (
        <div className="flex flex-col h-[100dvh] bg-transparent text-off-white overflow-hidden">


                {!hideHeader && (
                    <header className="px-6 pt-10 pb-2 flex items-center justify-between shrink-0 bg-midnight/40 backdrop-blur-2xl border-b border-white/5 z-50 min-h-[72px]">
                        <button onClick={() => navigate(-1)} className="size-10 rounded-full flex items-center justify-center bg-white/5 hover:bg-white/10 transition-all active:scale-90">
                            <ChevronLeft className="text-white/80" />
                        </button>

                        <div className="text-center">
                            <h1 className="text-xl font-serif font-bold tracking-tight">Diario del Camino</h1>
                        </div>
                        <div className="size-10"></div>
                    </header>
                )}


                <main className="flex-1 overflow-y-auto no-scrollbar pb-32">
                    {/* 1. EL GUÍA - COMPACTO & MANUAL */}
                    <section className="px-10 pt-4">
                        {!hasFetchedGuide ? (
                             <button
                                onClick={handleFetchGuide}
                                className="w-full glass-panel rounded-2xl p-4 border border-white/5 active:scale-[0.98] transition-all relative overflow-hidden group flex items-center justify-center"
                             >
                                <div className="absolute inset-0 bg-gradient-to-r from-sacred-gold/5 via-transparent to-sacred-gold/5 transition-opacity opacity-0 group-hover:opacity-100 pointer-events-none"></div>
                                <div className="flex items-center gap-3 relative z-10 pr-4">
                                    <Sparkles size={16} className="text-sacred-gold group-hover:scale-110 transition-transform" />
                                    <div className="text-center">
                                        <span className="block text-[10px] font-bold uppercase tracking-[0.2em] text-sacred-gold">Escuchar al Guía</span>
                                    </div>
                                </div>
                             </button>
                        ) : (
                            <Link to="/el-guia" className="block glass-panel rounded-[2rem] p-5 border border-sacred-gold/10 active:scale-[0.98] transition-all relative overflow-hidden group">
                                <div className="absolute top-4 right-5 text-sacred-gold group-hover:rotate-12 transition-transform opacity-30">
                                    <Sparkles size={18} />
                                </div>
                                <div className="flex flex-col items-center text-center justify-center">
                                    <p className="text-[8px] font-bold tracking-[0.25em] text-white/40 uppercase mb-2">El Guía</p>
                                    {isReflectionLoading ? (
                                        <div className="flex gap-1 items-center justify-center py-2">
                                            <div className="size-1 bg-sacred-gold/40 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
                                            <div className="size-1 bg-sacred-gold/40 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                            <div className="size-1 bg-sacred-gold/40 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                                        </div>
                                    ) : (
                                        <h3 className="text-sm font-serif italic text-white/90 leading-relaxed px-4 group-hover:text-white transition-colors animate-in fade-in duration-700">
                                            "{guideReflection || "¿Qué hay en tu corazón hoy?"}"
                                        </h3>
                                    )}
                                </div>
                            </Link>
                        )}
                    </section>

                    {/* 2. CALENDAR SECTION */}
                    <section className="px-10 py-6">
                        <div className="glass-panel p-3 rounded-3xl border border-white/10 shadow-xl relative overflow-hidden">
                            <div className="flex justify-between items-center mb-4 relative z-10">
                                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="size-8 rounded-full flex items-center justify-center text-white/40 hover:bg-white/5">
                                    <ChevronLeft size={18} />
                                </button>
                                <h3 className="text-xs font-serif text-white uppercase tracking-[0.1em]">{monthYearString}</h3>
                                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="size-8 rounded-full flex items-center justify-center text-white/40 hover:bg-white/5">
                                    <ChevronRight size={18} />
                                </button>
                            </div>

                            <div className="grid grid-cols-7 text-center text-white/20 text-[7px] uppercase font-bold tracking-widest mb-2">
                                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(day => <span key={day}>{day}</span>)}
                            </div>
                            <div className="grid grid-cols-7 gap-y-0.5 relative z-10">
                                {calendarDays.map((date, index) => {
                                    if (!date) return <div key={index} className="aspect-square"></div>;
                                    const dateString = date.toISOString().split('T')[0];
                                    const hasEvent = hasEntryOnDate(date);
                                    const isSelected = dateString === selectedDate.toISOString().split('T')[0];
                                    const isToday = dateString === new Date().toISOString().split('T')[0];

                                    return (
                                        <button
                                            key={dateString}
                                            onClick={() => setSelectedDate(date)}
                                            className={`aspect-square rounded-xl flex items-center justify-center text-[9px] font-semibold relative transition-all duration-300 ${isSelected
                                                ? 'bg-sacred-gold text-midnight shadow-lg scale-105'
                                                : isToday ? 'border border-sacred-gold/40 text-sacred-gold' : 'text-white/60'
                                                }`}
                                        >
                                            {date.getDate()}
                                            {hasEvent && (
                                                <div className={`absolute bottom-2.5 size-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-sacred-gold shadow-[0_0_8px_rgba(200,168,112,0.8)]'}`}></div>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* 3. DAILY RECORDS SECTION */}
                    <section className="px-6 space-y-4 pb-12">
                        <div className="flex justify-between items-end mb-1 px-2">
                            <h3 className="text-[9px] text-white/30 font-bold uppercase tracking-[0.25em]">
                                {selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}
                            </h3>
                            <div className="h-px flex-1 mx-4 bg-white/5 mb-1"></div>
                        </div>

                        {filteredEntries.length === 0 ? (
                            <div className="py-6 flex flex-col items-center justify-center text-center opacity-20 grayscale">
                                <span className="material-symbols-outlined text-2xl mb-2">history_edu</span>
                                <p className="text-[10px] font-serif italic">Sin registros este día.</p>
                            </div>
                        ) : (
                            filteredEntries.map(entry => (
                                <div key={entry.id} className={`relative overflow-hidden active:scale-[0.98] transition-all ${entry.eventType === 'Nota' ? 'glass-panel rounded-3xl p-5 border border-white/5' : 'glass-panel-gold rounded-3xl p-5 border border-sacred-gold/20'}`}>
                                    {entry.eventType !== 'Nota' && (
                                        <div className="flex items-center gap-3 mb-3">
                                            <div className="size-8 rounded-xl bg-sacred-gold/10 border border-sacred-gold/10 flex items-center justify-center">
                                                {React.createElement(EVENT_CONFIG[entry.eventType].icon, { className: `size-4 ${EVENT_CONFIG[entry.eventType].color}` })}
                                            </div>
                                            <div>
                                                <h4 className="text-[9px] font-bold uppercase tracking-widest text-sacred-gold">
                                                    {entry.eventType === 'General' ? 'Aniversario Sagrado' : `Sacramento de ${entry.eventType}`}
                                                </h4>
                                                <p className="text-xs font-serif text-white/90">
                                                    {entry.eventType === 'Boda' ? (
                                                        entry.subject === 'Mío' ? `Mi unión con ${entry.subjectName}` : `${entry.subjectName} y ${entry.subjectNameSecondary}`
                                                    ) : (
                                                        `${entry.subject}: ${entry.subjectName || 'N/A'}`
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                    <p className="text-white/90 font-serif leading-relaxed text-sm italic">
                                        "{entry.content}"
                                    </p>
                                    <div className="mt-3 flex justify-between items-center opacity-30">
                                        <span className="text-[8px] font-bold uppercase tracking-widest">Año: {new Date(entry.date).getFullYear()}</span>
                                        <Share2 size={14} />
                                    </div>
                                </div>
                            ))
                        )}
                    </section>
                </main>

                <button
                    onClick={() => setIsAdding(true)}
                    className="fixed bottom-28 right-8 size-14 bg-sacred-gold rounded-full flex items-center justify-center shadow-2xl text-midnight z-[60] active:scale-90 transition-all"
                >

                    <Plus size={24} />
                </button>

                {isAdding && (
                    <div className="fixed inset-0 z-[100] bg-midnight flex flex-col animate-in fade-in duration-500">
                        <div className="absolute inset-0 bg-sacred-dawn -z-10"></div>
                        <header className="px-6 pt-10 pb-4 grid grid-cols-3 items-center border-b border-white/5 shrink-0 min-h-[72px]">
                            <button onClick={resetForm} className="size-10 rounded-full flex items-center justify-start text-white/40 hover:text-white transition-colors">
                                <X />
                            </button>
                            <h2 className="text-lg font-serif text-white text-center whitespace-nowrap">Nueva Entrada</h2>
                            <div className="flex justify-end">
                                <button
                                    onClick={() => formStep === 'type' ? setFormStep('details') : handleSave()}
                                    className="size-10 rounded-full flex items-center justify-center text-sacred-gold active:scale-90 transition-transform"
                                >
                                    <Check size={28} />
                                </button>
                            </div>
                        </header>

                        <div className="flex-1 flex flex-col overflow-hidden">
                            {formStep === 'type' ? (
                                <div className="flex-1 overflow-y-auto p-6 space-y-8 animate-in fade-in duration-300 no-scrollbar">
                                    <h3 className="text-2xl font-serif text-center mb-8 mt-4">¿Qué deseas registrar?</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        {ORDERED_TYPES.map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setNewEntry({ ...newEntry, eventType: type })}
                                                className={`p-6 rounded-3xl border flex flex-col items-center gap-3 transition-all ${newEntry.eventType === type ? 'bg-sacred-gold/10 border-sacred-gold shadow-lg' : 'bg-white/5 border-white/5'}`}
                                            >
                                                <div className={`${newEntry.eventType === type ? 'text-sacred-gold' : 'text-white/20'}`}>
                                                    {React.createElement(EVENT_CONFIG[type].icon, { size: 32 })}
                                                </div>
                                                <span className="text-[9px] font-bold uppercase tracking-widest text-center">{EVENT_CONFIG[type].label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col overflow-hidden p-6 space-y-6 animate-in slide-in-from-right duration-400">
                                    {newEntry.eventType !== 'Nota' && (
                                        <section className="space-y-4 shrink-0">
                                            <div>
                                                <h4 className="text-[10px] text-white/30 uppercase font-bold tracking-widest mb-3">{EVENT_CONFIG[newEntry.eventType as SacredEventType].question}</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {RELATIONSHIPS
                                                        .filter(rel => newEntry.eventType !== 'Partida' || rel !== 'Mío')
                                                        .map(rel => (
                                                            <button
                                                                key={rel}
                                                                onClick={() => setNewEntry({ ...newEntry, subject: rel, subjectName: '', subjectNameSecondary: '' })}
                                                                className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${newEntry.subject === rel ? 'bg-sacred-gold text-midnight' : 'bg-white/5 text-white/40'}`}
                                                            >
                                                                {rel}
                                                            </button>
                                                        ))}
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                {newEntry.eventType === 'Boda' ? (
                                                    newEntry.subject === 'Mío' ? (
                                                        <input
                                                            value={newEntry.subjectName || ''}
                                                            onChange={(e) => setNewEntry({ ...newEntry, subjectName: e.target.value })}
                                                            className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none text-sm"
                                                            placeholder="Nombre de tu cónyuge ante el Señor"
                                                        />
                                                    ) : (
                                                        <>
                                                            <input
                                                                value={newEntry.subjectName || ''}
                                                                onChange={(e) => setNewEntry({ ...newEntry, subjectName: e.target.value })}
                                                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none text-sm"
                                                                placeholder="Nombre del Esposo ante Dios"
                                                            />
                                                            <input
                                                                value={newEntry.subjectNameSecondary || ''}
                                                                onChange={(e) => setNewEntry({ ...newEntry, subjectNameSecondary: e.target.value })}
                                                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none text-sm"
                                                                placeholder="Nombre de la Esposa ante Dios"
                                                            />
                                                        </>
                                                    )
                                                ) : (
                                                    <input
                                                        value={newEntry.subjectName || ''}
                                                        onChange={(e) => setNewEntry({ ...newEntry, subjectName: e.target.value })}
                                                        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none text-sm"
                                                        placeholder="Nombre del protagonista (opcional)"
                                                    />
                                                )}
                                            </div>
                                        </section>
                                    )}

                                    <section className="flex-1 flex flex-col min-h-0 space-y-2 pb-4">
                                        <label className="text-[10px] text-white/30 uppercase font-bold tracking-widest shrink-0">Contenido de la Entrada</label>
                                        <div className="flex-1 bg-white/5 border border-white/10 rounded-3xl p-6 overflow-hidden">
                                            <textarea
                                                value={newEntry.content}
                                                onChange={(e) => setNewEntry({ ...newEntry, content: e.target.value })}
                                                className="w-full h-full bg-transparent border-none resize-none text-lg font-serif italic text-white/90 placeholder:text-white/10 focus:ring-0 p-0"
                                                placeholder="Describe el momento o la reflexión..."
                                                autoFocus
                                            ></textarea>
                                        </div>
                                    </section>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        );

    return hideLayout ? content : (
        <Layout activeNav={Tab.CAMINO} showHeader={false} showNav={false}>
            {content}
        </Layout>
    );
};
