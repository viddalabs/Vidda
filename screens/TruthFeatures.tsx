
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateTruthFromLie, generateSacrificeOfPraise, generateSpiritualGuidance } from '../services/geminiService';
import { useHuellas } from '../context/HuellasContext';
import { GraceAnimation } from '../components/GraceAnimation';
import { ChevronLeft, Mic, Plus, Star } from 'lucide-react';

// --- Shared Theme ---
const truthTheme = "bg-gradient-to-b from-midnight via-sanctuary to-terracotta";
const glassStyle = "bg-sanctuary/60 backdrop-blur-xl border border-white/10";
const goldColor = "text-sacred-gold";

interface GratitudeGalaxyEntry {
    id: number;
    trial: string;
    truth: string;
    verse: string;
    prayer: string;
    guideReflection?: string;
    date: string;
    top?: string;
    left?: string;
    size?: string;
}

// --- Data Mocks for Victory Log ---
// ... (rest of the file)

// --- Screen: Ofrenda de Gratitud (Input) ---
export const OfrendaGratitudInputScreen: React.FC = () => {
    const navigate = useNavigate();
    const [trial, setTrial] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isRecording, setIsRecording] = useState(false);

    const { completarHuellaPorDestino } = useHuellas();

    const handleSubmit = async () => {
        if (!trial.trim()) return;
        setIsSubmitting(true);

        // Progress animation logic (3 seconds)
        setTimeout(async () => {
            try {
                const result = await generateSacrificeOfPraise(trial);
                navigate('/ofrenda-gratitud-resultado', { state: { trial, ...result } });
            } catch (e) {
                console.error(e);
                setIsSubmitting(false);
            }
        }, 3000);
    };

    const toggleVoice = () => {
        setIsRecording(!isRecording);
        if (!isRecording) {
            setTimeout(() => {
                setTrial(prev => prev + (prev ? " " : "") + "mi corazón rebosa de alegría por las bendiciones inesperadas de hoy");
                setIsRecording(false);
            }, 3000);
        }
    };

    return (
        <div className="h-screen overflow-hidden flex flex-col bg-midnight text-off-white font-display relative">
            {/* Background elements to match Maestro feel */}
            <div className="fixed inset-0 bg-sacred-gold/5 blur-[140px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-terracotta/10 via-transparent to-transparent pointer-events-none -z-10"></div>

            <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center shrink-0">
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                >
                    <ChevronLeft size={26} />
                </button>

                <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                        <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Ofrenda de Gratitud</h2>
                    </div>
                    <div className="max-w-[300px] space-y-2">
                        <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                            "Entrad por sus puertas con acción de gracias, por sus atrios con alabanza..."
                        </p>
                        <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">Salmos 100:4</span>
                    </div>
                </div>
            </header>

            <main className="flex-1 w-full flex flex-col px-6 pb-32 gap-4 overflow-y-auto no-scrollbar">

                <section className="flex-1 flex flex-col gap-6">
                    <div className="relative flex-1 min-h-[300px] group glass-panel rounded-[2.5rem] border border-white/10 p-8 bg-sanctuary/40">
                        <textarea
                            value={trial}
                            onChange={(e) => setTrial(e.target.value)}
                            className="w-full h-full bg-transparent border-none focus:ring-0 text-2xl font-serif text-white placeholder:text-white/20 focus:outline-none resize-none leading-relaxed italic"
                            placeholder="¿Qué bendición o qué prueba quieres hoy transformar en una ofrenda de luz ante el Padre?"
                            autoFocus
                        ></textarea>

                        <div className="absolute bottom-6 right-6 flex items-center gap-4">
                            <div className={`flex items-center gap-1 h-6 transition-opacity duration-500 ${isRecording ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                                {[...Array(4)].map((_, i) => (
                                    <div key={i} className="w-1 bg-sacred-gold rounded-full animate-wave h-full" style={{ animationDelay: `${i * 0.1}s` }}></div>
                                ))}
                            </div>
                            <button
                                onClick={toggleVoice}
                                className={`size-14 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl ${isRecording ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-sacred-gold/10 text-sacred-gold border border-sacred-gold/20 hover:bg-sacred-gold/20'}`}
                            >
                                <Mic size={24} className={isRecording ? 'animate-pulse' : ''} />
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !trial.trim()}
                        className="group relative w-full h-16 bg-white/5 border border-sacred-gold/20 rounded-2xl overflow-hidden active:scale-[0.98] transition-all"
                    >
                        {/* Progress Bar & Particles during submission */}
                        {isSubmitting && (
                            <div className="absolute inset-y-0 left-0 bg-sacred-gold/40 animate-incense-fill w-0"></div>
                        )}

                        <div className="absolute inset-0 flex items-center justify-center">
                            {isSubmitting && (
                                <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="absolute bottom-0 bg-white/30 rounded-full blur-[3px] animate-smoke" style={{
                                            left: `${10 + i * 12}%`,
                                            width: '6px',
                                            height: '6px',
                                            animationDelay: `${i * 0.3}s`
                                        }}></div>
                                    ))}
                                </div>
                            )}
                            <span className={`relative z-10 font-bold tracking-[0.2em] text-xs uppercase flex items-center justify-center gap-3 transition-colors duration-500 ${isSubmitting ? 'text-midnight' : 'text-sacred-gold'}`}>
                                {isSubmitting ? (
                                    <>
                                        <span className="material-symbols-outlined text-sm animate-spin">cyclone</span>
                                        Escalando Incienso...
                                    </>
                                ) : 'Entregar Ofrenda'}
                            </span>
                        </div>
                    </button>
                </section>
            </main>
            <div className="fixed bottom-0 left-0 right-0 h-24 bg-midnight/80 backdrop-blur-2xl border-t border-white/5 z-40"></div>
        </div>
    );
};

// --- Screen: Ofrenda Resultado ---
export const OfrendaGratitudResultadoScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { trial, truth, verse, prayer } = location.state || { trial: "...", truth: "...", verse: "...", prayer: "..." };
    const [showGrace, setShowGrace] = useState(false);
    const [guideReflection, setGuideReflection] = useState<string | null>(null);
    const [isConsulting, setIsConsulting] = useState(false);

    const { completarHuellaPorDestino } = useHuellas();

    const handleConsultGuide = async () => {
        setIsConsulting(true);
        try {
            const prompt = `Guillermo ha entregado esta ofrenda de gratitud: "${trial}". Susúrrele unas palabras de sabiduría espiritual que le acompañen en su camino. Sé breve, profundo y cálido.`;
            const reflection = await generateSpiritualGuidance(prompt);
            setGuideReflection(reflection);
        } catch (e) {
            console.error(e);
        } finally {
            setIsConsulting(false);
        }
    };

    const handleConfirm = () => {
        const entry: GratitudeGalaxyEntry = {
            id: Date.now(),
            trial,
            truth,
            verse,
            prayer,
            guideReflection: guideReflection || undefined,
            date: new Date().toISOString(),
            top: `${Math.floor(Math.random() * 50) + 25}%`,
            left: `${Math.floor(Math.random() * 80) + 10}%`,
            size: Math.random() > 0.6 ? 'size-3' : 'size-2'
        };
        const existing = JSON.parse(localStorage.getItem('vidda_sacrifices') || '[]');
        localStorage.setItem('vidda_sacrifices', JSON.stringify([entry, ...existing]));

        completarHuellaPorDestino('/ofrenda-gratitud-galaxia');
        setShowGrace(true);
    };

    return (
        <div className="h-screen overflow-hidden flex flex-col relative bg-midnight text-off-white font-display">
            {showGrace && <GraceAnimation onComplete={() => navigate('/ofrenda-gratitud-galaxia')} />}
            <header className="flex items-center px-6 pt-14 pb-4 w-full z-20 shrink-0 border-b border-white/5">
                <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform">
                    <span className="material-symbols-outlined text-white/80 text-3xl">arrow_back</span>
                </button>

                <h1 className="flex-1 text-center text-xl font-serif font-bold text-white/90 pr-8">Ofrenda Aceptada</h1>
            </header>

            <main className="flex-1 w-full flex flex-col px-6 pt-4 pb-32 z-10 overflow-y-auto no-scrollbar">
                <section className="flex flex-col items-center justify-center mb-8">
                    <p className="text-white/30 font-serif text-xl italic tracking-wide text-center">En medio de: "{trial}"</p>
                    <div className="w-px h-8 bg-gradient-to-b from-white/10 to-sacred-gold/30 my-4"></div>
                </section>

                <section className="flex-1 flex flex-col gap-6 animate-in zoom-in duration-700 delay-150">
                    <div className="w-full bg-sanctuary/60 backdrop-blur-2xl border border-sacred-gold/20 shadow-2xl rounded-[32px] p-8 flex flex-col gap-6">
                        <div>
                            <span className="text-[10px] font-bold tracking-[0.4em] text-sacred-gold uppercase mb-2 block opacity-80">La Verdad Superior</span>
                            <p className="text-xl font-serif leading-relaxed text-white/95 italic">"{truth}"</p>
                            <p className="text-sacred-gold/70 font-display text-[10px] font-medium tracking-widest uppercase mt-2">{verse}</p>
                        </div>

                        <div className="h-px bg-white/10 w-full"></div>

                        <div>
                            <span className="text-[10px] font-bold tracking-[0.4em] text-sacred-gold uppercase mb-2 block opacity-80">Tu Alabanza de Gratitud</span>
                            <p className="text-lg font-serif italic leading-relaxed text-white/80">"{prayer}"</p>
                        </div>
                    </div>

                    {/* Consulting the Guide feature */}
                    {!guideReflection ? (
                        <button
                            onClick={handleConsultGuide}
                            disabled={isConsulting}
                            className="w-full py-6 rounded-[2.5rem] bg-midnight border border-sacred-gold/30 flex flex-col items-center gap-2 group active:scale-[0.98] transition-all"
                        >
                            <span className="material-symbols-outlined text-sacred-gold text-2xl group-hover:scale-110 transition-transform">auto_awesome</span>
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/60">
                                {isConsulting ? 'Consultando al Guía...' : 'Consultar Sabiduría del Guía'}
                            </span>
                        </button>
                    ) : (
                        <div className="bg-sacred-gold/5 border border-sacred-gold/20 rounded-[2.5rem] p-8 animate-in slide-in-from-bottom-5 duration-700">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="size-8 rounded-full bg-sacred-gold/10 flex items-center justify-center">
                                    <span className="material-symbols-outlined text-sacred-gold text-sm">church</span>
                                </div>
                                <span className="text-[10px] font-bold tracking-widest uppercase text-sacred-gold">El Guía te susurra</span>
                            </div>
                            <p className="text-sm font-serif italic leading-relaxed text-white/80">
                                {guideReflection}
                            </p>
                        </div>
                    )}

                    <div className="mt-auto w-full pb-8">
                        <button onClick={handleConfirm} className="w-full bg-sacred-gold text-midnight font-display font-bold text-sm tracking-[0.15em] py-5 rounded-2xl shadow-xl uppercase active:scale-[0.98] transition-transform hover:bg-white">
                            SELLAR MI OFRENDA
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
};

// --- New Galaxy Screen: Galaxia de Ofrendas ---
// --- New Galaxy Screen: Universo de Gratitud ---
export const OfrendaGratitudGalaxyScreen: React.FC<{ hideHeader?: boolean; hideLayout?: boolean }> = ({ hideHeader = false, hideLayout = false }) => {

    const navigate = useNavigate();
    const [entries, setEntries] = useState<GratitudeGalaxyEntry[]>([]);
    const [selectedEntry, setSelectedEntry] = useState<GratitudeGalaxyEntry | null>(null);
    const [filter, setFilter] = useState<'DÍA' | 'SEMANA' | 'MES' | 'TODO'>('TODO');

    useEffect(() => {
        const stored = localStorage.getItem('vidda_sacrifices');
        if (stored) {
            const parsed = JSON.parse(stored);
            setEntries(parsed);
        } else {
            // Generar 3 ofrendas precargadas con diferentes fechas
            const now = new Date();
            const mockEntries: GratitudeGalaxyEntry[] = [
                {
                    id: 1,
                    trial: "Un desafío en el trabajo que me obligó a depender más de Dios.",
                    truth: "Su gracia es suficiente en mi debilidad.",
                    verse: "2 Corintios 12:9",
                    prayer: "Gracias Padre por sostenerme cuando mis fuerzas flaquean.",
                    guideReflection: "La dependencia es el canal por donde fluye Su poder.",
                    date: new Date(now.getTime() - 1000 * 3600 * 24 * 3).toISOString(), // 3 días (Semana)
                    top: '35%', left: '20%', size: 'size-3'
                },
                {
                    id: 2,
                    trial: "La provisión inesperada para el hogar.",
                    truth: "Mi Dios suplirá todo lo que os falte.",
                    verse: "Filipenses 4:19",
                    prayer: "Alabo Tu fidelidad constante en cada detalle de mi vida.",
                    guideReflection: "Tu confianza ha abierto las ventanas de los cielos.",
                    date: new Date(now.getTime() - 1000 * 3600 * 24 * 15).toISOString(), // 15 días (Mes)
                    top: '60%', left: '75%', size: 'size-2'
                },
                {
                    id: 3,
                    trial: "Un nuevo comienzo ministerial lleno de esperanza.",
                    truth: "He aquí, yo hago cosa nueva.",
                    verse: "Isaías 43:19",
                    prayer: "Te entrego mis talentos para que seas Tú quien brille.",
                    guideReflection: "Un corazón rendido es tierra fértil para el Reino.",
                    date: new Date(now.getTime() - 1000 * 3600 * 24 * 90).toISOString(), // 90 días (Año/Todo)
                    top: '25%', left: '55%', size: 'size-3'
                }
            ];
            setEntries(mockEntries);
            localStorage.setItem('vidda_sacrifices', JSON.stringify(mockEntries));
        }
    }, []);

    const filteredEntries = entries.filter(entry => {
        const entryDate = new Date(entry.date);
        const now = new Date();
        const diffMs = now.getTime() - entryDate.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 3600 * 24));

        if (filter === 'DÍA') return diffDays < 1;
        if (filter === 'SEMANA') return diffDays < 7;
        if (filter === 'MES') return diffDays < 30;
        return true; // TODO
    });

    const getStarStyle = (entry: GratitudeGalaxyEntry, index: number) => {
        const isLatest = index === 0;
        const isSelected = selectedEntry?.id === entry.id;

        return {
            top: entry.top || '50%',
            left: entry.left || '50%',
            boxShadow: isSelected
                ? '0 0 35px 6px rgba(200, 168, 112, 0.9)'
                : isLatest
                    ? '0 0 25px 3px rgba(200, 168, 112, 0.7)'
                    : '0 0 15px 1px rgba(255, 255, 255, 0.4)',
            backgroundColor: (isSelected || isLatest) ? '#C8A870' : '#FFFFFF'
        };
    };

    return (
        <div className="h-[100dvh] overflow-hidden flex flex-col relative bg-midnight text-off-white font-display">
            {/* Dark Galaxy Background Animation Component style */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-1/4 left-1/4 size-[400px] bg-sacred-gold/10 blur-[130px] rounded-full"></div>
                <div className="absolute bottom-0 right-0 size-[400px] bg-sacred-gold/5 blur-[150px] rounded-full"></div>
            </div>

            {!hideHeader && (
                <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center shrink-0 z-20">
                    <button
                        onClick={() => navigate(-1)}
                        className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                    >
                        <ChevronLeft size={26} />
                    </button>


                    <div className="flex flex-col items-center gap-4">
                        <div className="flex flex-col items-center gap-2">
                            <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                            <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Universo de Gratitud</h2>
                        </div>
                        <div className="max-w-[300px] space-y-2">
                            <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                                "Dad gracias en todo, porque esta es la voluntad de Dios..."
                            </p>
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">1 Tesalonicenses 5:18</span>
                        </div>
                    </div>
                </header>
            )}


            <main className="flex-1 w-full flex flex-col relative z-10 overflow-hidden" onClick={() => setSelectedEntry(null)}>
                {/* Filter Tabs */}
                <div className="px-6 flex justify-center mb-8 relative z-30">
                    <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 p-1 rounded-full flex gap-1 w-full max-w-sm">
                        {['DÍA', 'SEMANA', 'MES', 'TODO'].map((f) => (
                            <button
                                key={f}
                                onClick={(e) => { e.stopPropagation(); setFilter(f as any); }}
                                className={`flex-1 py-2 text-[10px] font-bold tracking-widest rounded-full transition-all duration-500 ${filter === f ? 'bg-sacred-gold text-midnight shadow-lg' : 'text-white/30'}`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 relative w-full">
                    {filteredEntries.map((entry, index) => (
                        <div
                            key={entry.id}
                            onClick={(e) => { e.stopPropagation(); setSelectedEntry(entry); }}
                            className={`absolute rounded-full cursor-pointer transition-all duration-700 ${entry.size || 'size-2'} ${selectedEntry?.id === entry.id ? 'scale-150' : 'hover:scale-125'}`}
                            style={getStarStyle(entry, index)}
                        >
                            {/* Fulgor especial para la última o seleccionada */}
                            {(index === 0 || selectedEntry?.id === entry.id) && (
                                <div className="absolute inset-0 rounded-full bg-sacred-gold animate-ping opacity-30"></div>
                            )}
                        </div>
                    ))}

                    {filteredEntries.length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-12">
                            <p className="text-white/10 text-xs tracking-[0.4em] uppercase font-serif italic text-center leading-loose">
                                "El cielo aún aguarda tu próxima ofrenda de luz..."
                            </p>
                        </div>
                    )}

                    {/* Popover for selected Entry */}
                    {selectedEntry && (
                        <div className="absolute bottom-24 left-6 right-6 z-40 animate-in slide-in-from-bottom-10 fade-in duration-500">
                            <div className="bg-midnight/90 backdrop-blur-2xl border border-sacred-gold/30 rounded-[2.5rem] p-8 shadow-[0_0_60px_rgba(0,0,0,1)]">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-2">
                                        <Star size={14} className="text-sacred-gold fill-sacred-gold" />
                                        <span className="text-[10px] font-bold text-sacred-gold uppercase tracking-widest">Ofrenda en el Tiempo</span>
                                    </div>
                                    <span className="text-[9px] text-white/30 font-bold uppercase tracking-tighter">{new Date(selectedEntry.date).toLocaleDateString()}</span>
                                </div>
                                <p className="text-xl font-serif text-white/90 leading-relaxed italic mb-4">
                                    "{selectedEntry.prayer}"
                                </p>

                                {selectedEntry.guideReflection && (
                                    <div className="mt-4 pt-4 border-t border-white/5">
                                        <span className="text-[9px] font-bold text-sacred-gold/60 uppercase tracking-widest block mb-2">Sabiduría del Guía</span>
                                        <p className="text-[11px] font-serif italic text-white/50 leading-relaxed">
                                            "{selectedEntry.guideReflection}"
                                        </p>
                                    </div>
                                )}

                                <div className="h-px bg-white/5 w-full my-4"></div>
                                <p className="text-[10px] text-white/30 tracking-wide leading-relaxed line-clamp-2">
                                    Nacida de: "{selectedEntry.trial}"
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Floating button */}
                <button
                    onClick={() => navigate('/ofrenda-gratitud-input')}
                    className={`fixed right-8 ${hideLayout ? 'bottom-20' : 'bottom-12'} size-16 rounded-full bg-sacred-gold shadow-[0_0_30px_rgba(200,168,112,0.5)] flex items-center justify-center text-midnight z-[60] active:scale-90 hover:scale-110 transition-transform`}
                >
                    <Plus size={32} />
                </button>

            </main>

            {/* Bottom Nav Mock removed for fixed viewport stability */}

            <style>{`
                @keyframes wave {
                    0%, 100% { transform: scaleY(0.3); }
                    50% { transform: scaleY(1); }
                }
                .animate-wave { animation: wave 0.6s linear infinite; }

                @keyframes progress-fast {
                    0% { width: 0%; }
                    100% { width: 100%; }
                }
                .animate-progress-fast { animation: progress-fast 2s ease-out forwards; }

                @keyframes incense-fill {
                    from { width: 0%; }
                    to { width: 100%; }
                }
                .animate-incense-fill {
                    animation: incense-fill 3s ease-in-out forwards;
                }

                @keyframes smoke {
                    0% { transform: translateY(0) scale(1); opacity: 0; }
                    20% { opacity: 0.5; }
                    100% { transform: translateY(-40px) scale(2); opacity: 0; }
                }
                .animate-smoke {
                    animation: smoke 2s ease-out infinite;
                }

                @keyframes incense-particles {
                    0% { transform: translateX(0) translateY(0); opacity: 0; }
                    20% { opacity: 0.8; }
                    100% { transform: translateX(100px) translateY(-50px); opacity: 0; }
                }
                .animate-incense-particles {
                    width: 20px;
                    height: 20px;
                    background: radial-gradient(circle, #fff 0%, transparent 70%);
                    animation: incense-particles 1.5s infinite;
                }
            `}</style>

        </div>
    );
};
const INITIAL_VICTORIES = [
    {
        id: 1,
        lie: "No valgo nada",
        truth: "Porque eres precioso a mis ojos, digno de honra, y yo te amo.",
        verse: "ISAÍAS 43:4",
        date: "12 OCT"
    },
    {
        id: 2,
        lie: "Soy un error",
        truth: "Te alabo porque soy una creación admirable. Tus obras son maravillosas.",
        verse: "SALMOS 139:14",
        date: "08 OCT"
    },
    {
        id: 3,
        lie: "El miedo me controla",
        truth: "No me ha dado Dios espíritu de cobardía, sino de poder, amor y dominio propio.",
        verse: "2 TIMOTEO 1:7",
        date: "30 SEP"
    }
];

// --- Screen 1: Identificar el Patrón (Input) ---
export const IdentifyPatternScreen: React.FC<{ hideHeader?: boolean; hideLayout?: boolean }> = ({ hideHeader = false, hideLayout = false }) => {

    const navigate = useNavigate();
    const [lie, setLie] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (!lie.trim()) return;
        setIsSubmitting(true);
        try {
            const result = await generateTruthFromLie(lie);
            navigate('/renovacion-resultado', { state: { lie, ...result } });
        } catch (e) {
            console.error(e);
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${truthTheme} text-off-white font-display relative`}>
            <div className="fixed top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-midnight/50 blur-[140px] pointer-events-none -z-10"></div>
            <div className="fixed bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-terracotta/20 via-transparent to-transparent pointer-events-none -z-10"></div>

            {!hideHeader && (
                <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center shrink-0">
                    <button
                        onClick={() => navigate(-1)}
                        className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                    >
                        <ChevronLeft size={26} />
                    </button>

                    <div className="flex flex-col items-center gap-4">
                        <div className="flex flex-col items-center gap-2">
                            <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>refresh</span>
                            <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Renovación Mental</h2>
                        </div>
                        <div className="max-w-[300px] space-y-2">
                            <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                                "No os conforméis a este siglo, sino transformaos por medio de la renovación de vuestro entendimiento..."
                            </p>
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">Romanos 12:2</span>
                        </div>
                    </div>
                </header>
            )}


            <main className="flex-1 w-full flex flex-col px-6 pb-32 gap-8 overflow-y-auto no-scrollbar">

                <section className="flex-1 flex flex-col gap-6">
                    <div className="relative flex-1 min-h-[250px] group">
                        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent blur-xl rounded-3xl -z-10 opacity-50"></div>
                        <textarea
                            value={lie}
                            onChange={(e) => setLie(e.target.value)}
                            className="w-full h-full bg-sanctuary/60 backdrop-blur-xl border border-white/10 rounded-3xl p-6 text-lg text-white placeholder:text-white/20 focus:ring-1 focus:ring-sacred-gold/30 focus:outline-none resize-none shadow-[0_0_40px_5px_rgba(0,0,0,0.15)] transition-all"
                            placeholder="¿Qué mentira del mundo está ocupando tu mente hoy?"
                        ></textarea>
                    </div>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !lie.trim()}
                        className="w-full bg-sacred-gold py-5 rounded-2xl text-midnight font-bold tracking-[0.2em] text-xs shadow-[0_10px_30px_-10px_rgba(200,168,112,0.5)] active:scale-[0.98] transition-all uppercase flex justify-center items-center gap-2 disabled:opacity-50 hover:bg-white"
                    >
                        {isSubmitting ? 'Renovando...' : 'Someter a Cristo'}
                    </button>
                </section>
            </main>
            {!hideLayout && (
                <div className="fixed bottom-0 left-0 right-0 h-24 bg-midnight/80 backdrop-blur-2xl border-t border-white/5 z-40"></div>
            )}

        </div>
    );
};

// --- Screen 2: La Transformación (Result) ---
export const RenewMindResultScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { lie, truth, verse } = location.state || { lie: "...", truth: "...", verse: "..." };
    const [showGrace, setShowGrace] = useState(false);
    const { completarHuellaPorDestino } = useHuellas();

    const handleConfirm = () => {
        const newVictory = { id: Date.now(), lie, truth, verse, date: "HOY" };
        const existing = JSON.parse(localStorage.getItem('vidda_victories') || '[]');
        localStorage.setItem('vidda_victories', JSON.stringify([newVictory, ...existing]));

        // Completar huella de Camino
        completarHuellaPorDestino('/identificar-patron');

        setShowGrace(true);
    };

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col relative ${truthTheme} text-off-white font-display`}>
            {showGrace && <GraceAnimation onComplete={() => navigate('/verdad?tab=mente&sub=renovacion')} />}
            <header className="flex items-center px-6 pt-14 pb-4 w-full z-20 shrink-0 border-b border-white/5">
                <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform">
                    <span className="material-symbols-outlined text-white/80 text-3xl">arrow_back</span>
                </button>

                <h1 className="flex-1 text-center text-xl font-serif font-bold text-white/90 pr-8">Transformación</h1>
            </header>

            <main className="flex-1 w-full flex flex-col px-6 pt-4 pb-32 z-10 overflow-y-auto no-scrollbar">
                <section className="flex flex-col items-center justify-center mb-8">
                    <p className="text-white/30 font-serif text-2xl italic line-through decoration-white/40 decoration-1 tracking-wide text-center">"{lie}"</p>
                    <div className="w-px h-12 bg-gradient-to-b from-white/10 to-sacred-gold/30 my-4"></div>
                </section>

                <section className="flex-1 flex flex-col items-center animate-in zoom-in duration-700 delay-150">
                    <div className="w-full bg-sanctuary/60 backdrop-blur-2xl border border-sacred-gold/20 shadow-[0_0_40px_rgba(0,0,0,0.2)] rounded-[32px] p-8 relative overflow-hidden flex flex-col items-center text-center">
                        <span className="text-[10px] font-bold tracking-[0.4em] text-sacred-gold uppercase mb-8 opacity-80">La Palabra Renovadora</span>
                        <p className="text-2xl md:text-3xl font-serif leading-relaxed text-white/95" style={{ textShadow: '0 0 15px rgba(200, 168, 112, 0.3)' }}>"{truth}"</p>
                        <p className="text-sacred-gold/70 font-display text-[11px] font-medium tracking-widest uppercase mt-4">{verse}</p>
                    </div>
                    <div className="mt-auto w-full pb-8">
                        <button onClick={handleConfirm} className="w-full bg-sacred-gold text-midnight font-display font-bold text-sm tracking-[0.15em] py-5 rounded-2xl shadow-xl uppercase active:scale-[0.98] transition-transform hover:bg-white">
                            RENOVAR MI MENTE
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
};

// --- Forgiveness Screen ---
export const ForgivenessScreen: React.FC<{ hideHeader?: boolean; hideLayout?: boolean }> = ({ hideHeader = false, hideLayout = false }) => {

    const navigate = useNavigate();
    const [step, setStep] = useState<'write' | 'releasing' | 'peace'>('write');
    const [grievance, setGrievance] = useState('');
    const [showGrace, setShowGrace] = useState(false);
    const { completarHuellaPorDestino } = useHuellas();

    const handleRelease = () => {
        if (!grievance.trim()) return;
        setStep('releasing');
        setTimeout(() => setStep('peace'), 2500);
    };

    const handleFinish = () => {
        completarHuellaPorDestino('/el-perdon');
        setShowGrace(true);
    };

    return (
        <div className="h-[100dvh] overflow-hidden flex flex-col bg-midnight text-off-white font-display relative">
            <div className="absolute inset-0 bg-gradient-to-b from-midnight via-sanctuary to-terracotta z-0"></div>
            {showGrace && <GraceAnimation onComplete={() => navigate('/verdad?tab=alma&sub=perdon')} />}


            {!hideHeader && (
                <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center shrink-0 z-20">
                    <button
                        onClick={() => navigate(-1)}
                        className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                    >
                        <ChevronLeft size={26} />
                    </button>

                    <div className="flex flex-col items-center gap-4">
                        <div className="flex flex-col items-center gap-2">
                            <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                            <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">El Perdón</h2>
                        </div>
                        <div className="max-w-[300px] space-y-2">
                            <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                                "Perdonándoos unos a otros... como Cristo os perdonó."
                            </p>
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">Colosenses 3:13</span>
                        </div>
                    </div>
                </header>
            )}


            <main className="flex-1 flex flex-col px-6 relative z-10 pb-10 overflow-y-auto no-scrollbar">
                {step === 'write' && (
                    <div className="flex-1 flex flex-col animate-in fade-in duration-500">
                        <div className="flex-1 relative mb-8">
                            <div className={`${glassStyle} w-full h-full rounded-[2rem] p-6 flex flex-col shadow-2xl`}>
                                <textarea
                                    value={grievance}
                                    onChange={(e) => setGrievance(e.target.value)}
                                    className="flex-1 w-full bg-transparent border-none outline-none resize-none text-lg font-serif text-white/90 placeholder:text-white/20 leading-relaxed"
                                    placeholder="Escribe el dolor que deseas soltar..."
                                ></textarea>
                            </div>
                        </div>
                        <button onClick={handleRelease} disabled={!grievance.trim()} className={`w-full py-5 rounded-2xl font-bold tracking-[0.15em] text-xs uppercase transition-all shadow-xl ${grievance.trim() ? 'bg-sacred-gold text-midnight active:scale-[0.98]' : 'bg-white/10 text-white/30'}`}>Soltar Carga</button>
                    </div>
                )}
                {step === 'releasing' && (
                    <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-700">
                        <span className="material-symbols-outlined text-6xl text-white/80 animate-bounce">water_drop</span>
                        <p className="mt-8 text-white/60 font-serif italic text-xl">Lavando el corazón...</p>
                    </div>
                )}
                {step === 'peace' && (
                    <div className="flex-1 flex flex-col items-center justify-center animate-in zoom-in duration-700">
                        <div className="size-32 rounded-full border border-sacred-gold/30 flex items-center justify-center mb-8 relative">
                            <span className="material-symbols-outlined text-5xl text-sacred-gold">check</span>
                        </div>
                        <h2 className="text-3xl font-serif text-white mb-4">Memoria Cero</h2>
                        <p className="text-white/60 text-center max-w-xs leading-relaxed mb-12">Has entregado esta carga. Camina en la ligereza de Su gracia.</p>
                        <button onClick={handleFinish} className="px-12 py-4 bg-sacred-gold text-midnight rounded-full font-bold uppercase tracking-widest text-xs shadow-lg">Hecho</button>
                    </div>
                )}
            </main>
        </div>
    );
};

export const VictoryLogScreen: React.FC = () => {
    const navigate = useNavigate();
    const [victories, setVictories] = useState(INITIAL_VICTORIES);
    useEffect(() => {
        const stored = localStorage.getItem('vidda_victories');
        if (stored) setVictories([...JSON.parse(stored), ...INITIAL_VICTORIES]);
    }, []);
    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col relative ${truthTheme} text-off-white font-display pb-24`}>
            <header className="relative flex flex-col items-center pt-20 pb-8 px-6 text-center shrink-0 z-20">
                <button
                    onClick={() => navigate(-1)}
                    className="absolute top-12 left-6 size-11 rounded-full bg-white/5 flex items-center justify-center text-white/60 active:scale-90 transition-transform shrink-0"
                >
                    <ChevronLeft size={26} />
                </button>


                <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-col items-center gap-2">
                        <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>diamond</span>
                        <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Mi Mente en Cristo</h2>
                    </div>
                    <div className="max-w-[300px]">
                        <p className="text-white/40 font-serif italic text-xs tracking-wide">Registro de victorias y renovaciones</p>
                    </div>
                </div>
            </header>
            <main className="flex-1 px-6 space-y-4 overflow-y-auto no-scrollbar pb-32 pt-4">
                {victories.map((v, index) => (
                    <div key={v.id} className={`bg-sanctuary/60 backdrop-blur-xl border border-sacred-gold/15 shadow-lg rounded-3xl p-6`}>
                        <div className="flex flex-col items-center text-center">
                            <span className="text-[10px] font-bold text-white/20 uppercase mb-3">Patrón Antiguo</span>
                            <p className="text-white/30 font-serif italic line-through">"{v.lie}"</p>
                            <span className="material-symbols-outlined text-sacred-gold text-lg my-4">keyboard_arrow_down</span>
                            <span className="text-[10px] font-bold text-sacred-gold uppercase mb-3 opacity-80">Palabra Renovadora</span>
                            <p className="text-sacred-gold font-serif text-xl italic mb-2">"{v.truth}"</p>
                            <p className="text-white/40 font-display text-[10px] uppercase">{v.verse}</p>
                        </div>
                    </div>
                ))}
            </main>
        </div>
    );
};
