
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
    ChevronRight, Book, Share2, X,
    ChevronLeft, Library, Settings, Minus, Plus, Loader2, Sparkles, Lightbulb, Route,
    CircleCheck, ListTodo, GraduationCap, Heart, Coins, Users, Rocket, CloudRain, ShieldCheck, Zap
} from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { useHuellas } from '../context/HuellasContext';
import { GraceAnimation } from '../components/GraceAnimation';
import {
    getBibleChapter,
    BibleResponse,
    getReadingPlan,
    ReadingPlanStep,
    generateChapterInsights
} from '../services/geminiService';
import { useShare } from '../context/ShareContext';

const BIBLE_CACHE: Record<string, BibleResponse> = {};

const BIBLE_CATEGORIES = [
    {
        id: 'pentateuco', name: 'Pentateuco', testament: 'Antiguo', icon: 'menu_book',
        books: [
            { id: 'gen', name: 'Génesis', chapters: 50 }, { id: 'exo', name: 'Éxodo', chapters: 40 },
            { id: 'lev', name: 'Levítico', chapters: 27 }, { id: 'num', name: 'Números', chapters: 36 },
            { id: 'deu', name: 'Deuteronomio', chapters: 34 }
        ]
    },
    {
        id: 'historicos', name: 'Libros Históricos', testament: 'Antiguo', icon: 'history_edu',
        books: [
            { id: 'jos', name: 'Josué', chapters: 24 }, { id: 'jue', name: 'Jueces', chapters: 21 },
            { id: 'rut', name: 'Rut', chapters: 4 }, { id: '1sa', name: '1 Samuel', chapters: 31 },
            { id: '2sa', name: '2 Samuel', chapters: 24 }, { id: '1re', name: '1 Reyes', chapters: 22 },
            { id: '2re', name: '2 Reyes', chapters: 25 }, { id: '1cr', name: '1 Crónicas', chapters: 29 },
            { id: '2cr', name: '2 Crónicas', chapters: 36 }, { id: 'esd', name: 'Esdras', chapters: 10 },
            { id: 'neh', name: 'Nehemías', chapters: 13 }, { id: 'est', name: 'Ester', chapters: 10 }
        ]
    },
    {
        id: 'poesia', name: 'Poesía y Sabiduría', testament: 'Antiguo', icon: 'auto_awesome',
        books: [
            { id: 'job', name: 'Job', chapters: 42 }, { id: 'sal', name: 'Salmos', chapters: 150 },
            { id: 'pro', name: 'Proverbios', chapters: 31 }, { id: 'ecl', name: 'Eclesiastés', chapters: 12 },
            { id: 'can', name: 'Cantares', chapters: 8 }
        ]
    },
    {
        id: 'profetas', name: 'Profetas', testament: 'Antiguo', icon: 'campaign',
        books: [
            { id: 'isa', name: 'Isaías', chapters: 66 }, { id: 'jer', name: 'Jeremías', chapters: 52 },
            { id: 'lam', name: 'Lamentaciones', chapters: 5 }, { id: 'eze', name: 'Ezequiel', chapters: 48 },
            { id: 'dan', name: 'Daniel', chapters: 12 }, { id: 'ose', name: 'Oseas', chapters: 14 },
            { id: 'joe', name: 'Joel', chapters: 3 }, { id: 'amo', name: 'Amós', chapters: 9 },
            { id: 'abd', name: 'Abdías', chapters: 1 }, { id: 'jon', name: 'Jonás', chapters: 4 },
            { id: 'mic', name: 'Miqueas', chapters: 7 }, { id: 'nah', name: 'Nahúm', chapters: 3 },
            { id: 'hab', name: 'Habacuc', chapters: 3 }, { id: 'sof', name: 'Sofonías', chapters: 3 },
            { id: 'hag', name: 'Hageo', chapters: 2 }, { id: 'zac', name: 'Zacarías', chapters: 14 },
            { id: 'mal', name: 'Malaquías', chapters: 4 }
        ]
    },
    {
        id: 'evangelios', name: 'Nuevo Testamento', testament: 'Nuevo', icon: 'flare',
        books: [
            { id: 'mat', name: 'Mateo', chapters: 28 }, { id: 'mar', name: 'Marcos', chapters: 16 },
            { id: 'luc', name: 'Lucas', chapters: 24 }, { id: 'jua', name: 'Juan', chapters: 21 },
            { id: 'hch', name: 'Hechos', chapters: 28 }
        ]
    },
    {
        id: 'epistolas', name: 'Epístolas y Revelación', testament: 'Nuevo', icon: 'mail',
        books: [
            { id: 'rom', name: 'Romanos', chapters: 16 }, { id: '1co', name: '1 Corintios', chapters: 16 },
            { id: '2co', name: '2 Corintios', chapters: 13 }, { id: 'gal', name: 'Gálatas', chapters: 6 },
            { id: 'efe', name: 'Efesios', chapters: 6 }, { id: 'fil', name: 'Filipenses', chapters: 4 },
            { id: 'col', name: 'Colosenses', chapters: 4 }, { id: '1ts', name: '1 Tesalonicenses', chapters: 5 },
            { id: '2ts', name: '2 Tesalonicenses', chapters: 3 }, { id: '1ti', name: '1 Timoteo', chapters: 6 },
            { id: '2ti', name: '2 Timoteo', chapters: 4 }, { id: 'tit', name: 'Tito', chapters: 3 },
            { id: 'flm', name: 'Filemón', chapters: 1 }, { id: 'heb', name: 'Hebreos', chapters: 13 },
            { id: 'san', name: 'Santiago', chapters: 5 }, { id: '1pe', name: '1 Pedro', chapters: 5 },
            { id: '2pe', name: '2 Pedro', chapters: 3 }, { id: '1ju', name: '1 Juan', chapters: 5 },
            { id: '2ju', name: '2 Juan', chapters: 1 }, { id: '3ju', name: '3 Juan', chapters: 1 },
            { id: 'jud', name: 'Judas', chapters: 1 }, { id: 'apo', name: 'Apocalipsis', chapters: 22 }
        ]
    }
];

const TOPICS = [
    { id: 'ansiedad', name: 'Paz en la Ansiedad', icon: 'spa', color: 'text-blue-400', desc: 'Vence el temor con Su calma' },
    { id: 'estres', name: 'Alivio del Estrés', icon: 'battery_charging_full', color: 'text-emerald-400', desc: 'Descansa en el Dios Altísimo' },
    { id: 'salud', name: 'Sanidad y Fuerza', icon: 'health_and_safety', color: 'text-rose-400', desc: 'Restauración integral del alma' },
    { id: 'identidad', name: 'Identidad Firmada', icon: 'fingerprint', color: 'text-indigo-400', desc: '¿Quién dice Dios que eres?' },
    { id: 'finanzas', name: 'Mayordomía Fiel', icon: 'account_balance_wallet', color: 'text-sacred-gold', desc: 'Provisión y paz financiera' },
    { id: 'digital', name: 'Propósito Digital', icon: 'cell_tower', color: 'text-orange-400', desc: 'Fe en un mundo conectado' },
    { id: 'duelo', name: 'Consuelo Eterno', icon: 'favorite', color: 'text-terracotta', desc: 'Esperanza en medio del dolor' },
    { id: 'relaciones', name: 'Relaciones de Luz', icon: 'groups_3', color: 'text-sky-400', desc: 'Amor y perdón en el prójimo' }
];

// --- Subcomponent: Loading with Logo and Particles (Reusable) ---
const LoadingOverlay = ({ message = "Orando...", submessage = "Sintonizando Palabra de Vidda" }) => (
    <div className="fixed inset-0 z-[250] bg-midnight flex flex-col items-center justify-center animate-in fade-in duration-700">
        <div className="relative mb-6">
            <div className="absolute inset-0 bg-sacred-gold/10 blur-[60px] animate-pulse rounded-full"></div>
            <h1 className="text-6xl font-serif font-bold text-white tracking-tight animate-pulse relative z-10 drop-shadow-2xl">
                Vidda
            </h1>
        </div>
        <div className="text-center space-y-3 z-10">
            <p className="text-sacred-gold/80 font-serif italic text-xl tracking-[0.1em] animate-in fade-in slide-in-from-bottom-2 duration-1000">{message}</p>
            <p className="text-[9px] text-white/30 uppercase tracking-[0.4em]">{submessage}</p>
        </div>
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(30)].map((_, i) => (
                <div
                    key={i}
                    className="absolute bg-sacred-gold rounded-full opacity-20"
                    style={{
                        width: `${Math.random() * 3 + 1}px`,
                        height: `${Math.random() * 3 + 1}px`,
                        top: `${Math.random() * 100}%`,
                        left: `${Math.random() * 100}%`,
                        animation: `float-particle ${3 + Math.random() * 5}s infinite ease-in-out`,
                        animationDelay: `${Math.random() * 5}s`
                    }}
                ></div>
            ))}
        </div>
        <style>{`
            @keyframes float-particle {
                0%, 100% { transform: translateY(0) translateX(0) scale(1); opacity: 0.1; }
                50% { transform: translateY(-40px) translateX(20px) scale(1.5); opacity: 0.4; }
            }
        `}</style>
    </div>
);

export const LecturaBiblica: React.FC<{ hideHeader?: boolean; hideLayout?: boolean }> = ({ hideHeader = false, hideLayout = false }) => {

    const navigate = useNavigate();
    const location = useLocation();
    const { generarHuella } = useHuellas();
    const { abrirMenuCompartir } = useShare();

    const [searchParams, setSearchParams] = useSearchParams();
    
    // Navigation state derived from URL to support system back button
    const view = (searchParams.get('bv') as any) || 'menu';
    const catId = searchParams.get('bc');
    const bookId = searchParams.get('bb');
    const chapterNum = parseInt(searchParams.get('bcap') || '1');
    const sourceOfReading = (searchParams.get('bsrc') || 'menu') as 'menu' | 'navigation' | 'daily';

    const selectedCategory = useMemo(() => BIBLE_CATEGORIES.find(c => c.id === catId), [catId]);
    const selectedBook = useMemo(() => BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.id === bookId), [bookId]);
    const selectedChapter = chapterNum;

    const updateBibleParams = (updates: Record<string, string | null>, options?: { replace?: boolean }) => {
        setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            Object.entries(updates).forEach(([key, value]) => {
                if (value === null) next.delete(key);
                else next.set(key, value);
            });
            return next;
        }, options);
    };

    const setView = (v: string) => updateBibleParams({ bv: v });
    const setSelectedCategory = (cat: any) => updateBibleParams({ bc: cat?.id || null });
    const setSelectedBook = (book: any) => updateBibleParams({ bb: book?.id || null });
    const setSelectedChapter = (cap: number) => updateBibleParams({ bcap: cap.toString() });
    const setSourceOfReading = (src: string) => updateBibleParams({ bsrc: src });


    const [activePlan, setActivePlan] = useState<{ title: string, steps: ReadingPlanStep[], currentStep: number } | null>(null);
    const [pendingPlan, setPendingPlan] = useState<{ title: string, steps: ReadingPlanStep[] } | null>(null);
    const [generatingId, setGeneratingId] = useState<string | null>(null);

    const [theme, setTheme] = useState<'dark' | 'sepia'>('dark');
    const [fontSize, setFontSize] = useState(22);
    const [showSettings, setShowSettings] = useState(false);

    const [chapterData, setChapterData] = useState<BibleResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isInsightsLoading, setIsInsightsLoading] = useState(false);
    const [showGrace, setShowGrace] = useState(false);
    const [lastRead, setLastRead] = useState<any>(null);
    const [isHuellaAdded, setIsHuellaAdded] = useState(false);

    useEffect(() => {
        const storedLast = localStorage.getItem('vidda_last_read');
        if (storedLast) setLastRead(JSON.parse(storedLast));

        const storedPlan = localStorage.getItem('vidda_active_plan');
        if (storedPlan) setActivePlan(JSON.parse(storedPlan));

        const storedTheme = localStorage.getItem('vidda_bible_theme');
        if (storedTheme) setTheme(storedTheme as any);

        const storedSize = localStorage.getItem('vidda_bible_font_size');
        if (storedSize) setFontSize(parseInt(storedSize));

        // Manejar navegación directa (ej. desde Cápsula de Verdad en Inicio)
        if (location.state?.initialBook) {
            const foundBook = BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.name.toLowerCase() === location.state.initialBook.toLowerCase());
            
            // Check if we are coming from a special source like 'daily'
            const currentSrc = searchParams.get('bsrc') || location.state?.source || 'menu';
            
            updateBibleParams({
                bb: foundBook?.id || null,
                bcap: (location.state.initialChapter || 1).toString(),
                bsrc: currentSrc,
                bv: 'reading'
            }, { replace: true });
        }
    }, [location]);

    useEffect(() => {
        if (view === 'reading' && selectedBook) {
            fetchChapterContent();
        }
        
        // Ensure scroll resets to top on every view/chapter/book change
        // We target both window and the main scrollable container in the Layout
        window.scrollTo({ top: 0, behavior: 'auto' });
        const mainContainer = document.querySelector('main');
        if (mainContainer) {
            mainContainer.scrollTo({ top: 0, behavior: 'auto' });
        }
        // Reset states for the new chapter
        setIsHuellaAdded(false);
    }, [view, selectedBook, selectedChapter]);

    const fetchChapterContent = async () => {
        const cacheKey = `${selectedBook.name}-${selectedChapter}`;
        if (BIBLE_CACHE[cacheKey]) {
            const cachedData = BIBLE_CACHE[cacheKey];
            setChapterData(cachedData);
            setIsHuellaAdded(false); // Reset when loading from cache too
            if (sourceOfReading === 'daily') {
                handleDailyChapterInsights(selectedBook.name, selectedChapter, cachedData.content);
            }
            return;
        }
        setIsLoading(true);
        let contentData = null;
        try {
            contentData = await getBibleChapter(selectedBook.name, selectedChapter);
            BIBLE_CACHE[cacheKey] = contentData;
            setChapterData(contentData);
        } catch (e) {
            console.error("Critical error fetching chapter", e);
        } finally {
            setIsLoading(false);
        }

        const readingData = { book: selectedBook, chapter: selectedChapter, category: selectedCategory };
        localStorage.setItem('vidda_last_read', JSON.stringify(readingData));
        setLastRead(readingData);

        if (sourceOfReading === 'daily' && contentData) {
            handleDailyChapterInsights(selectedBook.name, selectedChapter, contentData.content);
        }
    };

    const handleDailyChapterInsights = async (book: string, chapter: number, content: string) => {
        setIsInsightsLoading(true);
        try {
            // Check Firebase Cache first
            const today = new Date().toISOString().split('T')[0];
            const cacheKey = `daily-${today}-${book.replace(/\s+/g, '-')}-${chapter}`;
            const cacheDoc = doc(db, "daily_bible_insights", cacheKey);
            const docSnap = await getDoc(cacheDoc);

            if (docSnap.exists()) {
                const results = docSnap.data() as { summary: string, insight: string };
                setChapterData(prev => prev ? { ...prev, ...results } : null);
            } else {
                // Generate and Cache
                const insights = await generateChapterInsights(book, chapter, content);
                setChapterData(prev => prev ? { ...prev, ...insights } : null);
                
                // Save to Firebase for other users
                await setDoc(cacheDoc, {
                    ...insights,
                    createdAt: today,
                    book,
                    chapter
                });
            }
        } catch (e) {
            console.error("Error handling daily insights cache", e);
        } finally {
            setIsInsightsLoading(false);
        }
    };

    const handleFetchInsights = async () => {
        if (!chapterData || isInsightsLoading) return;
        setIsInsightsLoading(true);
        try {
            const insights = await generateChapterInsights(selectedBook.name, selectedChapter, chapterData.content);
            const updatedData = { ...chapterData, ...insights };
            setChapterData(updatedData);
            // Actualizar el caché para que persista en la sesión
            const cacheKey = `${selectedBook.name}-${selectedChapter}`;
            BIBLE_CACHE[cacheKey] = updatedData;
        } catch (e) {
            console.error("Error fetching insights", e);
        } finally {
            setIsInsightsLoading(false);
        }
    };

    const handleTopicClick = async (topicId: string, topicName: string) => {
        try {
            const plan = await getReadingPlan(topicName);
            setPendingPlan(plan);
            setView('plan-preview');
        } catch (e) {
            console.error("Critical error fetching plan", e);
        }
    };

    const startReadingPlan = () => {
        if (!pendingPlan) return;
        const planState = { ...pendingPlan, currentStep: 0 };
        setActivePlan(planState);
        localStorage.setItem('vidda_active_plan', JSON.stringify(planState));

        const firstStep = pendingPlan.steps[0];
        const foundBook = BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.name.toLowerCase() === firstStep.book.toLowerCase());
        
        updateBibleParams({
            bb: foundBook?.id || null,
            bcap: firstStep.chapter.toString(),
            bsrc: 'menu',
            bv: 'reading'
        });
    };


    const handleShare = () => {
        if (!selectedBook || !chapterData) return;
        abrirMenuCompartir({
            title: `${selectedBook.name} ${selectedChapter}`,
            content: chapterData.content.substring(0, 200),
            citation: "Reina Valera 1960",
            type: 'versiculo'
        });
    };

    const SelectionHeader = ({ title, onBack }: { title: string, onBack: () => void }) => (
        <header className={`flex items-center justify-between px-6 ${hideHeader ? 'pt-6' : 'pt-[calc(1rem+env(safe-area-inset-top,2.5rem))]'} pb-4 sticky top-0 z-30 bg-midnight/80 backdrop-blur-xl border-b border-white/5`}>
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="size-10 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform">
                    <ChevronLeft size={24} />
                </button>
                <h2 className="text-xl font-serif font-bold text-white tracking-tight truncate max-w-[220px]">{title}</h2>
            </div>
        </header>
    );

    const MainMenu = () => {
        const progressPercent = activePlan ? Math.round(((activePlan.currentStep) / activePlan.steps.length) * 100) : 0;

        return (
            <div className="space-y-6 animate-in fade-in duration-500 pb-32 px-6 pt-10">

                {!hideHeader && (
                    <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center">
                        <button
                            onClick={() => navigate(-1)}
                            className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                        >
                            <ChevronLeft size={26} />
                        </button>

                        <div className="flex flex-col items-center gap-4">
                            <div className="flex flex-col items-center gap-2">
                                <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>auto_stories</span>
                                <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Palabra de Vidda</h2>
                            </div>
                            <div className="max-w-[300px] space-y-2">
                                <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                                    “Lámpara es a mis pies tu palabra, y lumbrera a mi camino”
                                </p>
                                <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">Salmos 119:105</span>
                            </div>
                        </div>
                    </header>
                )}


                <button
                    onClick={() => updateBibleParams({ bv: 'categories' })}
                    className="w-full p-8 glass-panel border border-white/5 rounded-[2.5rem] flex items-center justify-between group active:scale-[0.98] transition-all relative overflow-hidden"
                >

                    <div className="flex items-center gap-6 relative z-10">
                        <div className="size-14 bg-sacred-gold/10 rounded-2xl text-sacred-gold flex items-center justify-center border border-sacred-gold/20">
                            <Library size={28} strokeWidth={1.5} />
                        </div>
                        <div className="text-left">
                            <h2 className="text-xl font-serif text-white">Explorar Las Escrituras</h2>
                            <p className="text-[9px] text-white/40 uppercase tracking-widest mt-0.5">Los 66 libros sagrados</p>
                        </div>
                    </div>
                    <ChevronRight size={18} className="text-white/20 relative z-10" />
                </button>

                {activePlan && (
                    <div className="space-y-3 animate-in slide-in-from-bottom-4 duration-500">
                        <h3 className="text-[9px] font-bold text-white/30 uppercase tracking-[0.3em] px-2">Ruta Activa</h3>
                        <button
                            onClick={() => {
                                const step = activePlan.steps[activePlan.currentStep];
                                const foundBook = BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.name.toLowerCase() === step.book.toLowerCase());
                                updateBibleParams({
                                    bb: foundBook?.id || null,
                                    bcap: step.chapter.toString(),
                                    bsrc: 'menu',
                                    bv: 'reading'
                                });
                            }}
                            className="w-full glass-panel p-6 rounded-[2.2rem] border border-white/10 flex flex-col gap-4 group active:scale-[0.98] transition-transform relative overflow-hidden"
                        >

                            <div className="flex items-center justify-between w-full relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="size-10 rounded-xl bg-white/5 flex items-center justify-center text-sacred-gold border border-white/5">
                                        <Route size={18} />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[8px] font-bold text-white/30 uppercase tracking-[0.2em]">Continuar</p>
                                        <h3 className="text-base font-serif text-white">{activePlan.title}</h3>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end">
                                    <span className="text-base font-bold text-sacred-gold">{progressPercent}%</span>
                                </div>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full relative z-10 overflow-hidden">
                                <div className="h-full bg-sacred-gold rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
                            </div>
                        </button>
                    </div>
                )}

                <section className="space-y-4 pt-2">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="text-[9px] font-bold text-sacred-gold uppercase tracking-[0.3em]">Rutas de Crecimiento</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        {TOPICS.map(topic => (
                            <button
                                key={topic.id}
                                onClick={() => handleTopicClick(topic.id, topic.name)}
                                className="glass-panel p-5 rounded-[2rem] border border-white/5 flex flex-col items-center text-center gap-2 active:scale-95 transition-all group hover:border-sacred-gold/30"
                            >
                                <div className={`size-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/5 shadow-inner mb-0.5`}>
                                    <span className={`material-symbols-outlined text-2xl ${topic.color}`}>{topic.icon}</span>
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-[12px] font-serif text-white leading-tight">{topic.name}</h4>
                                    <p className="text-[7px] text-white/20 uppercase font-bold tracking-widest">{topic.desc}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>
            </div>
        );
    };

    const PlanPreview = () => {
        const topRef = useRef<HTMLDivElement>(null);

        useEffect(() => {
            if (topRef.current) {
                topRef.current.scrollIntoView({ behavior: 'auto', block: 'start' });
            } else {
                window.scrollTo({ top: 0, behavior: 'auto' });
            }
        }, []);

        if (!pendingPlan) return null;
        return (
            <div ref={topRef} className="animate-in slide-in-from-bottom duration-500 min-h-screen pb-32 flex flex-col pt-12">
                <div className="px-6 mb-4">
                    <button onClick={() => setView('menu')} className="size-10 flex items-center justify-center text-white/40 hover:text-white transition-colors active:scale-90">
                        <X size={32} strokeWidth={1.5} />
                    </button>
                </div>

                <div className="px-6 space-y-8 flex-1">
                    <div className="text-center space-y-3">
                        <div className="size-20 mx-auto rounded-[2rem] bg-sacred-gold/10 flex items-center justify-center text-sacred-gold border border-sacred-gold/20 mb-2 shadow-2xl animate-in zoom-in duration-700">
                            <Route size={40} />
                        </div>
                        <h3 className="text-4xl font-serif text-white tracking-tight px-4">{pendingPlan.title}</h3>
                        <p className="text-[10px] text-sacred-gold font-bold uppercase tracking-[0.4em] opacity-60">Senda de 6 Pasos de Verdad</p>
                    </div>

                    <div className="space-y-4 pt-4">
                        {pendingPlan.steps.map((step, i) => (
                            <div key={i} className="glass-panel p-5 rounded-2xl border border-white/5 flex gap-4 transition-all hover:bg-white/5 animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="size-10 rounded-full bg-white/5 flex items-center justify-center text-sacred-gold/40 border border-white/5 shrink-0 font-serif font-bold">
                                    {i + 1}
                                </div>
                                <div className="flex-1 space-y-1">
                                    <h4 className="font-serif text-white/90 text-lg">{step.book} {step.chapter}</h4>
                                    <p className="text-xs text-white/40 italic leading-relaxed">"{step.reason}"</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pt-8 sticky bottom-10 pb-4 bg-transparent">
                        <button
                            onClick={startReadingPlan}
                            className="w-full py-5 bg-sacred-gold text-midnight font-bold rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-2xl active:scale-[0.98] transition-all hover:bg-white flex items-center justify-center gap-3"
                        >
                            <Sparkles size={16} /> EMPEZAR RUTA
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const CategoryGrid = () => (
        <div className="animate-in fade-in duration-300 min-h-screen">
            {!hideHeader && <SelectionHeader title="Explorar Las Escrituras" onBack={() => setView('menu')} />}

            <div className={`px-6 py-6 space-y-10 pb-32 ${hideHeader ? 'pt-10' : ''}`}>

                {['Antiguo', 'Nuevo'].map(testament => (
                    <section key={testament} className="space-y-4">
                        <h3 className="text-[11px] font-bold text-sacred-gold uppercase tracking-[0.4em] px-2">{testament} Testamento</h3>
                        <div className="grid grid-cols-1 gap-3">
                            {BIBLE_CATEGORIES.filter(c => c.testament === testament).map(cat => (
                                <button key={cat.id} onClick={() => updateBibleParams({ bc: cat.id, bv: 'books' })} className="glass-panel p-6 rounded-[2rem] border border-white/5 flex items-center justify-between hover:bg-white/5 transition-all active:scale-0.99">

                                    <div className="flex items-center gap-5">
                                        <div className="size-12 rounded-2xl bg-white/5 flex items-center justify-center text-sacred-gold border border-white/5"><span className="material-symbols-outlined text-2xl">{cat.icon}</span></div>
                                        <div className="text-left">
                                            <h4 className="text-lg font-serif text-white/90">{cat.name}</h4>
                                            <p className="text-[9px] text-white/30 uppercase tracking-widest">{cat.books.length} Libros</p>
                                        </div>
                                    </div>
                                    <ChevronRight className="text-white/20" size={18} />
                                </button>
                            ))}
                        </div>
                    </section>
                ))}
            </div>
        </div>
    );

    const BookList = () => (
        <div className="animate-in slide-in-from-right duration-300 min-h-screen">
            <SelectionHeader title={selectedCategory?.name || "Libros"} onBack={() => setView('categories')} />
            <div className="grid grid-cols-1 gap-3 px-6 py-6 pb-32">
                {selectedCategory?.books.map((book: any) => (
                    <button key={book.id} onClick={() => updateBibleParams({ bb: book.id, bv: 'chapters' })} className="glass-panel p-5 rounded-[2rem] flex justify-between items-center hover:bg-white/5 active:scale-0.99 border border-white/5">

                        <div className="flex items-center gap-4">
                            <div className="size-10 rounded-xl bg-white/5 flex items-center justify-center text-sacred-gold/40 border border-white/5"><Book size={18} /></div>
                            <span className="font-serif text-xl text-white/90">{book.name}</span>
                        </div>
                        <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">{book.chapters} CAPS</span>
                    </button>
                ))}
            </div>
        </div>
    );

    const ChapterGrid = () => (
        <div className="animate-in slide-in-from-right duration-300 min-h-screen">
            <SelectionHeader title={selectedBook?.name || "Capítulos"} onBack={() => setView('books')} />
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 px-6 py-6 pb-32">
                {Array.from({ length: selectedBook?.chapters || 0 }, (_, i) => i + 1).map(cap => (
                    <button key={cap} onClick={() => updateBibleParams({ bcap: cap.toString(), bsrc: 'navigation', bv: 'reading' })} className="aspect-square rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xl font-serif text-white hover:bg-sacred-gold hover:text-midnight transition-all active:scale-90">

                        {cap}
                    </button>
                ))}
            </div>
        </div>
    );

    const Reader = () => {
        const themeBg = theme === 'dark' ? 'bg-[#0A0E29]' : 'bg-[#FDF8F5]';
        const themeText = theme === 'dark' ? 'text-[#F8F5F0]' : 'text-[#3D211A]';
        const themeTertiary = theme === 'dark' ? 'text-white/40' : 'text-[#3D211A]/40';
        const themeBorder = theme === 'dark' ? 'border-white/5' : 'border-midnight/10';

        const isPlanReading = !!activePlan && activePlan.steps.some(s => s.book.toLowerCase() === selectedBook?.name?.toLowerCase() && s.chapter === selectedChapter);

        const handleHeaderBack = () => {
            // Contexto especial para Cápsula de Verdad
            if (sourceOfReading === 'daily') {
                navigate('/');
                return;
            }
            
            // Lógica de retorno dinámico: Prioriza returnTo del estado
            if (location.state?.returnTo) {
                navigate(location.state.returnTo);
                return;
            }
            if (sourceOfReading === 'menu' || isPlanReading) {
                setView('menu');
            } else {
                setView('chapters');
            }
        };

        const goToNext = () => {
            if (isLoading) return;
            if (isPlanReading) {
                const nextIdx = activePlan!.currentStep + 1;
                if (nextIdx < activePlan!.steps.length) {
                    const nextStep = activePlan!.steps[nextIdx];
                    const updatedPlan = { ...activePlan!, currentStep: nextIdx };
                    setActivePlan(updatedPlan);
                    localStorage.setItem('vidda_active_plan', JSON.stringify(updatedPlan));
                    const nextBook = BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.name.toLowerCase() === nextStep.book.toLowerCase());
                    setSelectedBook(nextBook || { name: nextStep.book });
                    setSelectedChapter(nextStep.chapter);
                } else {
                    setActivePlan(null);
                    localStorage.removeItem('vidda_active_plan');
                    setShowGrace(true);
                    // Si venimos de home, volver a home al terminar el plan
                    if (location.state?.returnTo) navigate(location.state.returnTo);
                    else setView('menu');
                }
            } else {
                if (selectedChapter < (selectedBook?.chapters || 0)) {
                    setSelectedChapter(selectedChapter + 1);
                } else if (selectedCategory) {
                    const currentIdx = selectedCategory.books.findIndex((b: any) => b.id === selectedBook.id);
                    if (currentIdx < selectedCategory.books.length - 1) {
                        setSelectedBook(selectedCategory.books[currentIdx + 1]);
                        setSelectedChapter(1);
                    }
                }
            }
            const container = document.getElementById('bible-reader-scroll');
            if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const goToPrev = () => {
            if (isLoading) return;
            if (isPlanReading) {
                const prevIdx = activePlan!.currentStep - 1;
                if (prevIdx >= 0) {
                    const prevStep = activePlan!.steps[prevIdx];
                    const updatedPlan = { ...activePlan!, currentStep: prevIdx };
                    setActivePlan(updatedPlan);
                    localStorage.setItem('vidda_active_plan', JSON.stringify(updatedPlan));
                    const prevBook = BIBLE_CATEGORIES.flatMap(c => c.books).find(b => b.name.toLowerCase() === prevStep.book.toLowerCase());
                    setSelectedBook(prevBook || { name: prevStep.book });
                    setSelectedChapter(prevStep.chapter);
                }
            } else {
                if (selectedChapter > 1) {
                    setSelectedChapter(selectedChapter - 1);
                } else if (selectedCategory) {
                    const currentIdx = selectedCategory.books.findIndex((b: any) => b.id === selectedBook.id);
                    if (currentIdx > 0) {
                        const prevBook = selectedCategory.books[currentIdx - 1];
                        setSelectedBook(prevBook);
                        setSelectedChapter(prevBook.chapters);
                    }
                }
            }
            const container = document.getElementById('bible-reader-scroll');
            if (container) container.scrollTo({ top: 0, behavior: 'smooth' });
        };

        const updateFontSize = (delta: number) => {
            const newSize = Math.min(42, Math.max(16, fontSize + delta));
            setFontSize(newSize);
            localStorage.setItem('vidda_bible_font_size', String(newSize));
        };

        const updateTheme = (t: 'dark' | 'sepia') => {
            setTheme(t);
            localStorage.setItem('vidda_bible_theme', t);
        };

        const handleAddToPath = () => {
            if (!chapterData?.insight || isHuellaAdded) return;
            generarHuella(
                'Verdad',
                `${selectedBook?.name} ${selectedChapter}: Paso de Fe`,
                chapterData.insight,
                location.pathname + location.search
            );
            setIsHuellaAdded(true);
        };

        const lines = useMemo(() => {
            if (!chapterData?.content) return [];
            return chapterData.content.split(/\n+/).filter(l => l.trim().length > 0);
        }, [chapterData]);

        return (
            <div className={`fixed inset-0 z-[100] ${themeBg} flex flex-col animate-in fade-in duration-300 overflow-hidden h-[100dvh]`}>
                {isLoading && !chapterData && (
                    <LoadingOverlay
                        message="Orando..."
                        submessage="Sintonizando Palabra de Vidda"
                    />
                )}

                {!hideHeader && (
                    <header className={`shrink-0 ${themeBg} py-4 border-b ${theme === 'dark' ? 'border-white/5' : 'border-midnight/5'} grid grid-cols-3 items-center px-6 pt-[calc(1rem+env(safe-area-inset-top,2.5rem))] z-50`}>
                        <div className="flex justify-start">
                            <button onClick={handleHeaderBack} className={`size-10 flex items-center justify-center ${themeTertiary} active:scale-90 transition-transform`}>
                                <ChevronLeft size={28} />
                            </button>
                        </div>
                        <div className="text-center flex flex-col items-center justify-center">
                            <h3 className={`text-lg font-serif font-bold ${themeText} leading-tight whitespace-nowrap`}>
                                {selectedBook?.name} {selectedChapter}
                            </h3>
                            <p className={`text-[8px] font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-sacred-gold' : 'text-terracotta'}`}>Reina Valera 1960</p>
                        </div>
                        <div className="flex justify-end gap-1">
                            <button onClick={() => setShowSettings(!showSettings)} className={`size-10 flex items-center justify-center ${themeTertiary} active:scale-90 transition-transform text-lg font-serif font-bold`}>
                                Aa
                            </button>
                            <button onClick={handleShare} className={`size-10 flex items-center justify-center ${themeTertiary} active:scale-90 transition-transform`}>
                                <Share2 size={20} />
                            </button>
                        </div>
                    </header>
                )}

                {hideHeader && (
                    <div className="shrink-0 flex justify-between items-center px-6 pt-[calc(1rem+env(safe-area-inset-top,2rem))] pb-4 z-50">
                        <button onClick={handleHeaderBack} className={`size-10 flex items-center justify-center ${themeTertiary} active:scale-90 transition-transform`}>
                            <ChevronLeft size={28} />
                        </button>
                         <h3 className={`text-sm font-serif font-bold ${themeText} leading-tight whitespace-nowrap`}>
                            {selectedBook?.name} {selectedChapter}
                        </h3>
                         <div className="flex gap-1">
                            <button onClick={() => setShowSettings(!showSettings)} className={`size-10 flex items-center justify-center ${themeTertiary} active:scale-90 transition-transform text-lg font-serif font-bold`}>
                                Aa
                            </button>
                        </div>
                    </div>
                )}


                {showSettings && (
                    <div className="absolute top-[100px] right-6 left-6 z-[110] glass-panel p-6 rounded-3xl border border-white/10 shadow-2xl animate-in slide-in-from-top-2 duration-300">
                        <div className="space-y-6">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Tamaño de Texto</span>
                                <div className="flex items-center gap-6">
                                    <button onClick={() => updateFontSize(-2)} className="size-10 rounded-full bg-white/5 flex items-center justify-center active:bg-sacred-gold/20"><Minus size={16} /></button>
                                    <span className="text-xl font-bold text-white">{fontSize}</span>
                                    <button onClick={() => updateFontSize(2)} className="size-10 rounded-full bg-white/5 flex items-center justify-center active:bg-sacred-gold/20"><Plus size={16} /></button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Fondo de Lectura</span>
                                <div className="flex gap-2">
                                    <button onClick={() => updateTheme('dark')} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${theme === 'dark' ? 'bg-sacred-gold text-midnight' : 'bg-white/5 text-white/40'}`}>Modo Noche</button>
                                    <button onClick={() => updateTheme('sepia')} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${theme === 'sepia' ? 'bg-[#A65E4E] text-white' : 'bg-white/5 text-white/40'}`}>Modo Claro</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <article
                    id="bible-reader-scroll"
                    className="flex-1 overflow-y-auto no-scrollbar px-8 py-10 overscroll-none scroll-smooth relative"
                    onClick={() => setShowSettings(false)}
                >
                    {chapterData && (
                         <div className="max-w-xl mx-auto space-y-8 pb-[calc(10rem+env(safe-area-inset-bottom,2rem))] animate-in fade-in duration-1000">

                            {/* Susurro del Guía - Solo si existe */}
                            {chapterData.summary && (
                                <div className={`p-6 rounded-[2rem] border relative overflow-hidden group transition-all animate-in zoom-in duration-500 ${theme === 'sepia' ? 'bg-[#F4EBE4] border-[#D8C4B6]' : 'glass-panel border-sacred-gold/20'}`}>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[9px] font-bold uppercase tracking-[0.3em] ${theme === 'sepia' ? 'text-[#3D211A]/60' : 'text-sacred-gold'}`}>El Guía te susurra</span>
                                        </div>
                                        <p className={`font-serif italic leading-relaxed text-sm ${theme === 'dark' ? 'text-white/80' : 'text-[#3D211A]/80'}`}>
                                            "{chapterData.summary}"
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Botón para descubrir sabiduría si no hay insights aún (MINIMALIST VERSION) */}
                            {!chapterData?.summary && (
                                <div className="flex justify-center py-4">
                                    <button
                                        onClick={handleFetchInsights}
                                        disabled={isInsightsLoading}
                                        className={`w-full max-w-md glass-panel rounded-2xl p-4 border border-white/5 active:scale-[0.98] transition-all relative overflow-hidden group flex items-center justify-center ${theme === 'sepia' ? 'bg-[#EDE0D4]/40 border-[#D8C4B6]/60' : 'bg-white/[0.03] border-white/10'}`}
                                    >
                                        <div className={`absolute inset-0 bg-gradient-to-r transition-opacity opacity-0 group-hover:opacity-100 via-transparent pointer-events-none ${theme === 'sepia' ? 'from-[#A65E4E]/5 to-[#A65E4E]/5' : 'from-sacred-gold/5 to-sacred-gold/5'}`}></div>
                                        <div className="flex items-center gap-3 relative z-10">
                                            {isInsightsLoading ? (
                                                <Loader2 size={16} className={`animate-spin ${theme === 'sepia' ? 'text-[#A65E4E]' : 'text-sacred-gold'}`} />
                                            ) : (
                                                <Sparkles size={16} className={`group-hover:scale-110 transition-transform ${theme === 'sepia' ? 'text-[#A65E4E]' : 'text-sacred-gold'}`} />
                                            )}
                                            <div className="text-center">
                                                <span className={`block text-[10px] font-bold uppercase tracking-[0.2em] ${theme === 'sepia' ? 'text-[#3D211A]/70' : 'text-sacred-gold'}`}>
                                                    {isInsightsLoading ? 'Orando...' : 'Escuchar al Guía'}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                </div>
                            )}

                            {/* Texto del Capítulo */}
                            <div className="space-y-6">
                                {lines.length > 0 ? lines.map((p, i) => (
                                    <p
                                        key={i}
                                        className={`font-serif text-justify transition-all duration-300 ${themeText}`}
                                        style={{ fontSize: `${fontSize}px`, lineHeight: '1.8' }}
                                    >
                                        {p}
                                    </p>
                                )) : (
                                    <div className="py-20 text-center opacity-20">
                                        <p className="font-serif italic">La sabiduría divina se está sintonizando...</p>
                                    </div>
                                )}
                            </div>

                            {/* Pasos de Fe - Solo si existe (FULL WIDTH VERSION) */}
                            {chapterData.insight && (
                                <div className={`p-8 rounded-[2.5rem] border relative overflow-hidden group animate-in fade-in slide-in-from-bottom-4 transition-all duration-700 ${theme === 'sepia' ? 'bg-[#EDE0D4] border-[#D8C4B6]' : 'glass-panel border-white/10 bg-white/5'}`}>
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <span className={`text-[9px] font-bold uppercase tracking-[0.4em] ${theme === 'sepia' ? 'text-[#3D211A]/60' : 'text-sacred-gold'}`}>Pasos de Fe</span>
                                        </div>
                                        <p className={`text-sm leading-relaxed font-serif italic ${theme === 'dark' ? 'text-white/70' : 'text-[#3D211A]/80'}`}>
                                            {chapterData.insight}
                                        </p>
                                        <div className="pt-4 flex justify-end">
                                            <button 
                                                onClick={handleAddToPath}
                                                disabled={isHuellaAdded}
                                                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all active:scale-95 ${isHuellaAdded 
                                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' 
                                                    : theme === 'sepia' 
                                                      ? 'bg-[#3D211A] text-white hover:bg-[#3D211A]/90' 
                                                      : 'bg-sacred-gold text-midnight hover:shadow-[0_0_20px_rgba(200,168,112,0.4)]'
                                                }`}
                                            >
                                                {isHuellaAdded ? (
                                                    <>
                                                        <Route size={14} />
                                                        <span>En Tu Sendero</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus size={14} />
                                                        <span>Añadir a Tu Sendero</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </article>

                {/* Footer contextual - Oculto si es Cápsula de Verdad diaria */}
                {sourceOfReading !== 'daily' && (
                    <footer className={`shrink-0 ${themeBg} px-8 py-6 border-t ${themeBorder} flex justify-between items-center shadow-[0_-4px_20px_rgba(0,0,0,0.05)] z-50`}>
                        <button
                            onClick={goToPrev}
                            disabled={isLoading || (!isPlanReading && selectedChapter === 1 && selectedCategory?.books.indexOf(selectedBook) === 0) || (isPlanReading && activePlan?.currentStep === 0)}
                            className={`flex items-center gap-3 transition-colors disabled:opacity-0 active:scale-95 ${themeTertiary}`}
                        >
                            <ChevronLeft size={24} />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">Anterior</span>
                        </button>

                        <button
                            onClick={goToNext}
                            disabled={isLoading}
                            className={`flex items-center gap-3 active:scale-95 transition-transform ${theme === 'dark' ? 'text-sacred-gold' : 'text-terracotta'}`}
                        >
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{isPlanReading && activePlan!.currentStep === activePlan!.steps.length - 1 ? 'Finalizar' : 'Siguiente'}</span>
                            <ChevronRight size={24} />
                        </button>
                    </footer>
                )}
            </div>
        );
    };

    const content = (
        <div className="min-h-screen overflow-hidden">
            {view === 'menu' && <MainMenu />}
            {view === 'plan-preview' && <PlanPreview />}
            {view === 'categories' && <CategoryGrid />}
            {view === 'books' && <BookList />}
            {view === 'chapters' && <ChapterGrid />}
            {view === 'reading' && <Reader />}
        </div>
    );

    if (hideLayout) {
        return (
            <>
                {showGrace && <GraceAnimation onComplete={() => setShowGrace(false)} />}
                {content}
            </>
        );
    }

    return (
        <Layout showHeader={false} activeNav={Tab.VERDAD}>
            {showGrace && <GraceAnimation onComplete={() => setShowGrace(false)} />}
            {content}
        </Layout>
    );
};


export const Misiones: React.FC = () => {
    const navigate = useNavigate();
    const { getPendingHuellas } = useHuellas();
    const pending = getPendingHuellas();
    return (
        <Layout activeNav={Tab.CAMINO} title="Sendas">
            <div className="px-6 py-8 space-y-6 pb-32">
                <section className="text-center mb-8"><h2 className="text-3xl font-serif text-white mb-2">Tu Sendero</h2></section>
                <div className="flex flex-col gap-4">
                    {pending.map(huella => (
                        <button key={huella.id} onClick={() => navigate(huella.targetScreen)} className="glass-panel w-full rounded-3xl p-6 border border-white/5 text-left active:scale-0.98 transition-all group">
                            <div className="flex justify-between items-start mb-4"><div className="px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest bg-sacred-gold/20 text-sacred-gold">{huella.category}</div><ChevronRight className="text-white/20 group-hover:text-sacred-gold transition-colors" /></div>
                            <h4 className="text-lg font-serif text-white mb-1">{huella.title}</h4>
                            <p className="text-xs text-white/50 italic">"{huella.description}"</p>
                        </button>
                    ))}
                </div>
            </div>
        </Layout>
    );
};
