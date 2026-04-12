
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { useHuellas } from '../context/HuellasContext';
import { generateAffirmation } from '../services/geminiService';
import { 
    Sparkles, Mic, Check, X, Diamond, Heart, Shield, Zap, 
    Sparkle, Wind, Sun, Anchor, Eye, Star, Flame, Cloud, 
    ChevronLeft, Plus
} from 'lucide-react';

// --- Shared Styles & Constants ---
const workshopGradient = "bg-gradient-to-b from-midnight via-sanctuary to-terracotta";

const BELIEF_TYPES = [
    { id: "Abundancia", label: "Abundancia", icon: <Diamond size={14}/> },
    { id: "Paz Interior", label: "Paz Interior", icon: <Wind size={14}/> },
    { id: "Identidad", label: "Identidad", icon: <Eye size={14}/> },
    { id: "Propósito", label: "Propósito", icon: <Zap size={14}/> },
    { id: "Seguridad", label: "Seguridad", icon: <Shield size={14}/> },
    { id: "Salud", label: "Salud", icon: <Heart size={14}/> },
    { id: "Relaciones", label: "Relaciones", icon: <Star size={14}/> },
    { id: "Sabiduría", label: "Sabiduría", icon: <Flame size={14}/> },
    { id: "General", label: "General", icon: <Sun size={14}/> }
];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
    "Abundancia": <Diamond size={16} className="text-sacred-gold opacity-40" />,
    "Paz Interior": <Wind size={16} className="text-sacred-gold opacity-40" />,
    "Identidad": <Eye size={16} className="text-sacred-gold opacity-40" />,
    "Propósito": <Zap size={16} className="text-sacred-gold opacity-40" />,
    "Seguridad": <Shield size={16} className="text-sacred-gold opacity-40" />,
    "Salud": <Heart size={16} className="text-sacred-gold opacity-40" />,
    "Relaciones": <Star size={16} className="text-sacred-gold opacity-40" />,
    "Sabiduría": <Flame size={16} className="text-sacred-gold opacity-40" />,
    "General": <Sun size={16} className="text-sacred-gold opacity-40" />
};

// --- Subcomponent: Voice Wave Animation ---
const VoiceWave = ({ active }: { active: boolean }) => (
    <div className={`flex items-center gap-1 h-8 transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {[...Array(8)].map((_, i) => (
            <div 
                key={i} 
                className="w-1 bg-sacred-gold rounded-full animate-wave"
                style={{ 
                    height: active ? '100%' : '10%',
                    animationDelay: `${i * 0.1}s`,
                    animationDuration: `${0.5 + Math.random()}s`
                }}
            ></div>
        ))}
        <style>{`
            @keyframes wave {
                0%, 100% { transform: scaleY(0.3); }
                50% { transform: scaleY(1); }
            }
            .animate-wave { animation: wave linear infinite; }
        `}</style>
    </div>
);

// --- Belief Workshop Screen (List) ---
export const BeliefWorkshopScreen: React.FC<{ hideHeader?: boolean; hideLayout?: boolean }> = ({ hideHeader = false, hideLayout = false }) => {

    const navigate = useNavigate();
    const [myBeliefs, setMyBeliefs] = useState<any[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('vidda_beliefs');
        if (stored) {
            setMyBeliefs(JSON.parse(stored));
        }
    }, []);

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col relative ${workshopGradient} text-off-white font-display`}>
            {/* Header Rediseñado: Centrado, Místico y con cita integrada */}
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
                            <span className="material-symbols-outlined text-sacred-gold text-4xl mb-1" style={{fontVariationSettings: "'FILL' 1"}}>auto_awesome</span>
                            <h2 className="text-4xl font-serif text-white tracking-tight leading-tight">Taller de Creencias</h2>
                        </div>
                        <div className="max-w-[300px] space-y-2">
                            <p className="text-white/60 font-serif italic text-[15px] leading-relaxed">
                                "Todo lo que pidiereis en oración, creyendo que lo recibiréis, lo tendréis."
                            </p>
                            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-sacred-gold/40 block">Marcos 11:24</span>
                        </div>
                    </div>
                </header>
            )}


            <main className="flex-1 w-full flex flex-col gap-10 pb-32 overflow-y-auto no-scrollbar pt-4">
                <section className="px-6 flex flex-col gap-5">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-white/40 text-[10px] font-bold tracking-[0.25em] uppercase">Mis Verdades Presentes</h3>
                        <span className="material-symbols-outlined text-white/10 text-lg">conversion_path</span>
                    </div>
                    
                    {myBeliefs.length === 0 && (
                        <div className="text-center py-12 opacity-30 border border-dashed border-white/10 rounded-[2.5rem] bg-white/[0.02]">
                            <p className="text-xs italic font-serif">Aún no has forjado tus verdades...</p>
                        </div>
                    )}

                    <div className="flex flex-col gap-4">
                        {myBeliefs.map((belief: any) => (
                            <div key={belief.id} className="bg-sanctuary/60 backdrop-blur-xl border border-white/10 rounded-[2.5rem] p-8 relative flex flex-col shadow-2xl transition-all hover:border-sacred-gold/20 group">
                                <div className="absolute top-6 right-8">
                                    {CATEGORY_ICONS[belief.type] || <Sun size={16} className="opacity-20"/>}
                                </div>
                                <div className="w-full">
                                    <p className="text-xl md:text-2xl font-serif leading-loose text-white/95 tracking-wide">
                                        {belief.text}
                                    </p>
                                    <div className="flex items-center gap-2 mt-4">
                                        <span className="h-px w-4 bg-sacred-gold/30"></span>
                                        <span className="text-[9px] text-sacred-gold/60 uppercase tracking-[0.25em] font-bold">{belief.type}</span>
                                    </div>
                                </div>
                                <div className="flex justify-end mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button className="px-5 py-2.5 rounded-xl transition-all duration-300 font-bold uppercase tracking-widest text-[9px] bg-sacred-gold text-midnight shadow-lg active:scale-95">
                                        SELLAR VERDAD
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="px-6 flex flex-col gap-5 opacity-80 scale-[0.92]">
                    <div className="flex items-center justify-between px-1">
                        <h3 className="text-white/20 text-[9px] font-bold tracking-[0.3em] uppercase">Inspiración Divina</h3>
                    </div>
                    <div className="flex flex-col gap-3">
                        <div className="bg-white/[0.03] backdrop-blur-md border border-white/5 rounded-[2rem] p-6 relative">
                            <p className="text-[14px] font-serif leading-relaxed text-white/30 mb-2 italic tracking-wide">
                                "En medio de la tormenta, mi ancla es la Verdad que permanece para siempre."
                            </p>
                            <span className="text-[8px] text-white/10 uppercase tracking-[0.2em] font-medium">Ejemplo de Paz</span>
                        </div>
                    </div>
                </section>
            </main>

            <button 
                onClick={() => navigate('/crear-creencia')}
                className={`fixed right-8 ${hideLayout ? 'bottom-16' : 'bottom-32'} w-16 h-16 rounded-full flex items-center justify-center transition-all duration-500 z-[60] bg-sacred-gold shadow-[0_0_30px_rgba(200,168,112,0.5)] text-midnight active:scale-90 hover:scale-110`}
            >
                <Plus size={32} />
            </button>

            {!hideLayout && (
                <nav className="fixed bottom-0 left-0 right-0 h-24 bg-midnight/80 backdrop-blur-2xl border-t border-white/5 flex items-center justify-around px-4 pb-6 z-50">
                    <button onClick={() => navigate('/')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                        <div className="h-8 flex items-center justify-center">
                            <div className="cross-icon"><div className="cross-line-v"></div><div className="cross-line-h"></div></div>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em]">INICIO</span>
                    </button>
                    <button onClick={() => navigate('/camino')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                        <div className="h-8 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[28px]">conversion_path</span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em]">CAMINO</span>
                    </button>
                    <button onClick={() => navigate('/verdad')} className="flex flex-col items-center justify-center gap-1 w-16 text-sacred-gold">
                        <div className="h-8 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'FILL' 1"}}>local_fire_department</span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VERDAD</span>
                    </button>
                    <button onClick={() => navigate('/la-red')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                        <div className="h-8 flex items-center justify-center">
                            <span className="material-symbols-outlined text-[28px]">water_drop</span>
                        </div>
                        <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VIDA</span>
                    </button>
                </nav>
            )}

        </div>
    );
};

// --- Create Belief Screen ---
export const CreateBeliefScreen: React.FC = () => {
    const navigate = useNavigate();
    const [text, setText] = useState("");
    const [type, setType] = useState("General");
    const [isRecording, setIsRecording] = useState(false);
    const [isMaterializing, setIsMaterializing] = useState(false);
    const [finalVerdad, setFinalVerdad] = useState("");
    
    const { generarHuella } = useHuellas();

    const handleSave = async () => {
        if (!text.trim()) return;

        setIsMaterializing(true);
        // El Guía eleva la frase a una declaración potente
        const transformed = await generateAffirmation(text, type);
        setFinalVerdad(transformed);

        // Esperar a que la animación de "materialización" se vea bien
        setTimeout(() => {
            const newBelief = {
                id: Date.now(),
                text: transformed,
                type,
                timestamp: new Date().toISOString()
            };

            const stored = localStorage.getItem('vidda_beliefs');
            const beliefs = stored ? JSON.parse(stored) : [];
            beliefs.unshift(newBelief);
            localStorage.setItem('vidda_beliefs', JSON.stringify(beliefs));

            generarHuella(
                'Verdad',
                'Nueva Verdad Forjada',
                `Has anclado tu identidad: "${transformed.substring(0, 25)}..."`,
                '/taller-creencias'
            );

            navigate('/taller-creencias');
        }, 3500);
    };

    const handleTextChange = (val: string) => {
        // Aseguramos el prefijo "Yo Soy" visualmente pero permitimos borrar si es necesario
        // Sin embargo, para este diseño la idea es que "Yo Soy" esté implícito
        setText(val);
    };

    const toggleVoice = () => {
        setIsRecording(!isRecording);
        if (!isRecording) {
            // Mock voice recognition
            setTimeout(() => {
                setText(prev => prev + (prev ? " " : "") + "amado incondicionalmente por mi Padre Celestial");
                setIsRecording(false);
            }, 3000);
        }
    };

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col relative ${workshopGradient} text-off-white font-display`}>
            {/* Materialization Overlay */}
            {isMaterializing && (
                <div className="fixed inset-0 z-[100] bg-midnight flex flex-col items-center justify-center p-10 text-center animate-in fade-in duration-700">
                    <div className="absolute inset-0 bg-sacred-gold/5 blur-[120px] rounded-full animate-pulse"></div>
                    <div className="relative z-10 space-y-12 max-w-sm">
                        <div className="flex flex-col items-center gap-6">
                            <Sparkle size={48} className="text-sacred-gold animate-spin-slow" />
                            <p className="text-[10px] uppercase font-bold tracking-[0.4em] text-white/30">Materializando Verdad...</p>
                        </div>
                        {finalVerdad ? (
                            <h2 className="text-3xl md:text-4xl font-serif text-white leading-loose italic animate-in zoom-in slide-in-from-bottom-8 duration-1000 fill-mode-forwards" style={{ textShadow: '0 0 30px rgba(200, 168, 112, 0.4)' }}>
                                "{finalVerdad}"
                            </h2>
                        ) : (
                            <div className="h-20 flex items-center justify-center">
                                <div className="size-2 bg-sacred-gold rounded-full animate-ping"></div>
                            </div>
                        )}
                        <p className="text-[9px] uppercase font-bold tracking-[0.2em] text-sacred-gold/40">"Sea hecho conforme a tu fe"</p>
                    </div>
                </div>
            )}

            <header className="flex items-center justify-between px-6 pt-14 pb-4 w-full z-10 shrink-0 bg-midnight/40 backdrop-blur-md">
                <button onClick={() => navigate(-1)} className="flex items-center justify-center p-1 hover:opacity-70 transition-opacity">
                    <X size={28} className="text-white/40" />
                </button>
                <h1 className="text-lg font-serif font-semibold tracking-tight text-white/80">Forjar Identidad</h1>
                <button 
                    onClick={handleSave}
                    disabled={!text.trim() || isMaterializing}
                    className="size-10 rounded-full bg-sacred-gold/10 border border-sacred-gold/20 flex items-center justify-center text-sacred-gold disabled:opacity-10 transition-all active:scale-90"
                >
                    <Check size={24} strokeWidth={3} />
                </button>
            </header>

            <main className="flex-1 w-full flex flex-col gap-10 p-8 overflow-y-auto no-scrollbar">
                <section className="space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <label className="text-[10px] text-sacred-gold/60 font-bold uppercase tracking-[0.3em]">Declaración de Poder</label>
                        <VoiceWave active={isRecording} />
                    </div>
                    
                    <div className="glass-panel p-8 rounded-[2.5rem] border border-white/10 min-h-[280px] flex flex-col shadow-2xl bg-sanctuary/40 relative group transition-all focus-within:border-sacred-gold/30">
                        <div className="flex-1 flex gap-2">
                            <span className="text-2xl font-serif text-white/20 italic select-none mt-0.5">Yo Soy</span>
                            <textarea 
                                value={text}
                                onChange={(e) => handleTextChange(e.target.value)}
                                className="w-full flex-1 bg-transparent border-none focus:ring-0 text-2xl font-serif text-white placeholder:text-white/10 resize-none p-0 leading-relaxed italic" 
                                placeholder="¿Qué verdad quieres manifestar hoy?"
                                autoFocus
                            />
                        </div>
                        
                        <div className="flex justify-center mt-8">
                            <button 
                                onClick={toggleVoice}
                                className={`size-16 rounded-full flex items-center justify-center transition-all duration-500 shadow-xl ${isRecording ? 'bg-red-500/20 text-red-400 border-red-500/30 animate-pulse' : 'bg-sacred-gold text-midnight border-sacred-gold hover:bg-white'}`}
                            >
                                <Mic size={28} />
                            </button>
                        </div>
                    </div>
                </section>

                <section className="space-y-5">
                    <label className="text-[10px] text-sacred-gold/60 font-bold uppercase tracking-[0.3em] px-2 text-center block">Sintonizar con Naturaleza</label>
                    <div className="grid grid-cols-3 gap-3">
                        {BELIEF_TYPES.map(bt => (
                            <button 
                                key={bt.id}
                                onClick={() => setType(bt.id)}
                                className={`py-4 rounded-[1.2rem] text-[9px] font-bold uppercase transition-all duration-500 border flex flex-col items-center gap-2 text-center group ${type === bt.id ? 'bg-sacred-gold text-midnight border-sacred-gold shadow-[0_0_25px_rgba(200,168,112,0.4)]' : 'bg-white/5 text-white/30 border-white/5'}`}
                            >
                                <div className={`transition-transform duration-300 ${type === bt.id ? 'scale-110' : 'opacity-40'}`}>{bt.icon}</div>
                                {bt.label}
                            </button>
                        ))}
                    </div>
                </section>
            </main>
            <style>{`
                .animate-spin-slow { animation: spin 8s linear infinite; }
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};
