
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { audioCache } from '../services/audioCache';
import { getHighQualityAudioUrl } from '../services/ttsService';
import { useAudio } from '../context/AudioContext';

const prayerTheme = "bg-gradient-to-b from-midnight via-sanctuary to-terracotta";

const PRAYERS = {
    credo: "Creo en Dios, Padre Todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios Padre Todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.",
    padreNuestro: "Padre nuestro que estás en el cielo, santificado sea tu nombre. Venga a nosotros tu reino. Hágase tu voluntad, así en la tierra como en el cielo. Danos hoy nuestro pan de cada día. Perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden. No nos dejes caer en la tentación, y líbranos del mal. Amén.",
    aveMaria: "Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita Tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.",
    gloria: "Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
    fatima: "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu divina misericordia. Amén.",
    salve: "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A Ti llamamos los desterrados hijos de Eva; a Ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este desterro muéstranos a Jesús, fruto benedito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce siempre Virgen María! Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de Nuestro Señor Jesucristo. Amén."
};

const MYSTERIES = {
    Gozosos: [
        { title: "1º Misterio Gozoso: La Anunciación", content: "El primer misterio gozoso es la Anunciación: El ángel Gabriel se aparece a la Virgen María para anunciarle que será la Madre del Hijo de Dios.", prayerId: 'gozosos1' },
        { title: "2º Misterio Gozoso: La Visitación", content: "El segundo misterio gozoso es la Visitación: María visita a su prima Santa Isabel, quien estaba embarazada de Juan el Bautista.", prayerId: 'gozosos2' },
        { title: "3º Misterio Gozoso: El Nacimiento de Jesús", content: "El tercer misterio gozoso es el Nacimiento de Jesús: El Hijo de Dios nace en la pobreza de un pesebre en Belén.", prayerId: 'gozosos3' },
        { title: "4º Misterio Gozoso: La Presentación", content: "El cuarto misterio gozoso es la Presentación: María y José presentan al Niño Jesús en el Templo para cumplir con la ley.", prayerId: 'gozosos4' },
        { title: "5º Misterio Gozoso: El Niño Perdido", content: "El quinto misterio gozoso es el Niño perdido y hallado en el Templo: Tras tres días de búsqueda, Jesús es encontrado entre los doctores de la ley.", prayerId: 'gozosos5' }
    ],
    Dolorosos: [
        { title: "1º Misterio Doloroso: La Agonía", content: "El primer misterio doloroso es la Agonía en el Huerto: Jesús ora en Getsemaní antes de ser entregado.", prayerId: 'dolorosos1' },
        { title: "2º Misterio Doloroso: La Flagelación", content: "El segundo misterio doloroso es la Flagelación: Jesús es atado a una columna y azotado cruelmente.", prayerId: 'dolorosos2' },
        { title: "3º Misterio Doloroso: La Coronación", content: "El tercer misterio doloroso es la Coronación de Espinas: Los soldados se burlan de Jesús colocándole una corona de espinas.", prayerId: 'dolorosos3' },
        { title: "4º Misterio Doloroso: La Cruz a Cuestas", content: "El cuarto misterio doloroso es Jesús con la Cruz a cuestas: Cristo carga el madero camino al Calvario.", prayerId: 'dolorosos4' },
        { title: "5º Misterio Doloroso: La Crucifixión", content: "El quinto misterio doloroso es la Crucifixión y Muerte: Jesús muere en la cruz por la redención de la humanidad.", prayerId: 'dolorosos5' }
    ],
    Gloriosos: [
        { title: "1º Misterio Glorioso: La Resurrección", content: "El primer misterio glorioso es la Resurrección: Jesús vence a la muerte y sale glorioso del sepulcro.", prayerId: 'gloriosos1' },
        { title: "2º Misterio Glorioso: La Ascensión", content: "El segundo misterio glorioso es la Ascensión: Jesús sube a los cielos en presencia de sus apóstoles.", prayerId: 'gloriosos2' },
        { title: "3º Misterio Glorioso: Pentecostés", content: "El tercero misterio glorioso es la Venida del Espíritu Santo: El Espíritu Santo desciende sobre María y los Apóstoles en Pentecostés.", prayerId: 'gloriosos3' },
        { title: "4º Misterio Glorioso: La Asunción", content: "El cuarto misterio glorioso es la Asunción de María: La Virgen María es elevada en cuerpo y alma al cielo.", prayerId: 'gloriosos4' },
        { title: "5º Misterio Glorioso: La Coronación", content: "El quinto misterio glorioso es la Coronación de María: María es coronada como Reina de todo lo creado.", prayerId: 'gloriosos5' }
    ],
    Luminosos: [
        { title: "1º Misterio Luminoso: Bautismo", content: "El primer misterio luminoso es el Bautismo en el Jordán: Jesús es bautizado por Juan y se escucha la voz del Padre.", prayerId: 'luminosos1' },
        { title: "2º Misterio Luminoso: Las Bodas de Caná", content: "El segundo misterio luminoso es las Bodas de Caná: Jesús realiza su primer milagro convirtiendo el agua en vino por intercesión de María.", prayerId: 'luminosos2' },
        { title: "3º Misterio Luminoso: El Anuncio del Reino", content: "El tercer misterio luminoso es el Anuncio del Reino de Dios: Jesús invita a la conversión y proclama la llegada del Reino.", prayerId: 'luminosos3' },
        { title: "4º Misterio Luminoso: Transfiguración", content: "El cuarto misterio luminoso es la Transfiguración: Jesús muestra su gloria divina ante Pedro, Santiago y Juan en el monte Tabor.", prayerId: 'luminosos4' },
        { title: "5º Misterio Luminoso: La Eucaristía", content: "El quinto misterio luminoso es la Institución de la Eucaristía: Jesús se entrega como alimento bajo las especies de pan y vino en la Última Cena.", prayerId: 'luminosos5' }
    ]
};

const mysteryNames = ["PRIMER MISTERIO", "SEGUNDO MISTERIO", "TERCER MISTERIO", "CUARTO MISTERIO", "QUINTO MISTERIO"];

const getMysteriesByDay = () => {
    const day = new Date().getDay(); // 0: Sunday, 1: Monday, ...
    if (day === 1 || day === 6) return { type: 'Gozosos', list: MYSTERIES.Gozosos };
    if (day === 2 || day === 5) return { type: 'Dolorosos', list: MYSTERIES.Dolorosos };
    if (day === 4) return { type: 'Luminosos', list: MYSTERIES.Luminosos };
    return { type: 'Gloriosos', list: MYSTERIES.Gloriosos };
};

export const RosaryScreen: React.FC = () => {
    const navigate = useNavigate();
    const { stopPlayback: stopGlobalAudio } = useAudio();
    const [stepIndex, setStepIndex] = useState(() => {
        const saved = localStorage.getItem('vidda_rosary_session');
        if (saved) {
            const { step, date } = JSON.parse(saved);
            // Solo retomar si es del mismo día (opcional, pero recomendado para misterios)
            const savedDate = new Date(date).toDateString();
            const today = new Date().toDateString();
            if (savedDate === today) return step;
        }
        return 0;
    });
    const [isPlaying, setIsPlaying] = useState(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const lyricsContainerRef = useRef<HTMLDivElement>(null);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const activeMysteries = useMemo(() => getMysteriesByDay(), []);

    const steps = useMemo(() => {
        const s: any[] = [];
        const F_INICIO = "INICIO";
        const F_CIERRE = "CIERRE";

        const addPhaseSteps = (phaseName: string, items: any[]) => {
            items.forEach((item, idx) => {
                s.push({ ...item, fase: phaseName, phaseIndex: idx + 1, phaseTotal: items.length });
            });
        };

        // 1. EL INICIO
        const inicioItems = [
            { title: "La Señal", content: "Por la señal de la Santa Cruz, de nuestros enemigos líbranos Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.", prayerId: 'santa-cruz' },
            { title: "Credo", content: PRAYERS.credo, prayerId: 'credo' },
            { title: "Padre Nuestro", content: PRAYERS.padreNuestro, prayerId: 'padre-nuestro', isLargeBead: true, beadType: 'intro' },
            { title: "Ave María (Fe)", content: PRAYERS.aveMaria, prayerId: 'ave-maria', isBead: true, beadIndex: 1, beadType: 'intro' },
            { title: "Ave María (Esperanza)", content: PRAYERS.aveMaria, prayerId: 'ave-maria', isBead: true, beadIndex: 2, beadType: 'intro' },
            { title: "Ave María (Caridad)", content: PRAYERS.aveMaria, prayerId: 'ave-maria', isBead: true, beadIndex: 3, beadType: 'intro' },
            { title: "Gloria", content: PRAYERS.gloria, prayerId: 'gloria' }
        ];
        addPhaseSteps(F_INICIO, inicioItems);

        // 2. EL CUERPO (5 MISTERIOS)
        activeMysteries.list.forEach((m, idx) => {
            const mysteryItems: any[] = [];
            mysteryItems.push({ title: "Anuncio de Misterio", content: m.content, prayerId: m.prayerId, isLargeBead: true, mysteryIdx: idx + 1 });
            mysteryItems.push({ title: "Padre Nuestro", content: PRAYERS.padreNuestro, prayerId: 'padre-nuestro', isLargeBead: true, mysteryIdx: idx + 1 });
            for (let i = 1; i <= 10; i++) {
                mysteryItems.push({ title: `Ave María (${i}/10)`, content: PRAYERS.aveMaria, prayerId: 'ave-maria', isBead: true, beadIndex: i, mysteryIdx: idx + 1, beadType: 'mystery' });
            }
            mysteryItems.push({ title: "Gloria", content: PRAYERS.gloria, prayerId: 'gloria' });
            mysteryItems.push({ title: "Jaculatoria", content: PRAYERS.fatima, prayerId: 'fatima' });

            mysteryItems.forEach((item, mIdx) => {
                s.push({ 
                    ...item, 
                    fase: mysteryNames[idx], 
                    phaseIndex: mIdx + 1, 
                    phaseTotal: 14,
                    mysteryIdx: idx + 1 
                });
            });
        });

        // 3. EL CIERRE
        const cierreItems = [
            { title: "La Salve", content: PRAYERS.salve, prayerId: 'salve' },
            { title: "Oración Final (Ángelus)", content: "Infunde, Señor, tu gracia en nuestras almas. Para que, los que hemos conocido por el anuncio del ángel, la encarnación de tu hijo Jesucristo. Lleguemos por los méritos de su pasión y su cruz, a la gloria de la resurrección. Por Jesucristo nuestro Señor. Amén.", prayerId: 'angelus' },
            { title: "Señal de la Cruz Final", content: "Por la señal de la Santa Cruz, de nuestros enemigos líbranos Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.", prayerId: 'santa-cruz' }
        ];
        addPhaseSteps(F_CIERRE, cierreItems);

        return s;
    }, [activeMysteries]);

    const currentStep = steps[stepIndex];

    const lyricsLines = useMemo(() => {
        const content = currentStep.content;
        const isCredo = currentStep.prayerId === 'credo';
        
        // Conservative split for all prayers except the Credo
        if (!isCredo) {
             return content.split(/([.!?:]\s+)/g).filter(s => s && s.trim().length > 0).map(s => s.trim());
        }

        // For Credo, refine splitting to keep meaningful phrases together
        const words = content.split(' ');
        const lines: string[] = [];
        let currentLine = "";

        const splitPunctuation = /[.!?:]/;
        const softSplitPunctuation = /[,;]/;

        words.forEach(word => {
            currentLine += (currentLine ? " " : "") + word;
            if (splitPunctuation.test(word)) {
                lines.push(currentLine.trim());
                currentLine = "";
            } else if (softSplitPunctuation.test(word) && currentLine.length > 120) {
                // Extreme threshold to avoid breaking Passion phrases
                lines.push(currentLine.trim());
                currentLine = "";
            } else if (currentLine.length > 180) {
                // Large fallback to avoid breaking the final Credo section
                lines.push(currentLine.trim());
                currentLine = "";
            }
        });

        if (currentLine) lines.push(currentLine.trim());
        return lines.filter(l => l.length > 0);
    }, [currentStep.content, currentStep.prayerId]);

    const activeLineIndex = useMemo(() => {
        if (!duration || duration <= 0) return 0;
        
        // Advanced Weighted progression with Pause Detection
        const weights = lyricsLines.map(line => {
            // Periods, colons and semicolons add a virtual pause (equivalent to ~20 chars)
            const pauseCount = (line.match(/[.!?:]/g) || []).length;
            const softPauseCount = (line.match(/[,;]/g) || []).length;
            return line.length + (pauseCount * 22) + (softPauseCount * 8);
        });

        const totalWeight = weights.reduce((a, b) => a + b, 0);
        if (totalWeight === 0) return 0;

        const progressWeight = (currentTime / duration) * totalWeight;

        let currentWeightAccumulator = 0;
        for (let i = 0; i < lyricsLines.length; i++) {
            currentWeightAccumulator += weights[i];
            if (currentWeightAccumulator >= progressWeight) return i;
        }

        return lyricsLines.length - 1;
    }, [currentTime, duration, lyricsLines]);

    useEffect(() => {
        if (activeLineIndex !== -1 && lyricsContainerRef.current) {
            const activeElement = lyricsContainerRef.current.children[activeLineIndex + 1] as HTMLElement;
            if (activeElement) {
                activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, [activeLineIndex]);

    const [isCompleted, setIsCompleted] = useState(false);

    const handleNext = () => {
        if (stepIndex < steps.length - 1) {
            const nextIdx = stepIndex + 1;
            setStepIndex(nextIdx);
            localStorage.setItem('vidda_rosary_session', JSON.stringify({
                step: nextIdx,
                date: new Date().toISOString(),
                progress: Math.round((nextIdx / (steps.length - 1)) * 100)
            }));
        } else {
            localStorage.removeItem('vidda_rosary_session');
            setIsPlaying(false);
            setIsCompleted(true);
        }
    };

    const handleBack = () => {
        if (stepIndex > 0) {
            const prevIdx = stepIndex - 1;
            setStepIndex(prevIdx);
            localStorage.setItem('vidda_rosary_session', JSON.stringify({
                step: prevIdx,
                date: new Date().toISOString(),
                progress: Math.round((prevIdx / (steps.length - 1)) * 100)
            }));
        } else {
            navigate(-1);
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = parseFloat(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = val;
        }
        setCurrentTime(val);
    };

    useEffect(() => {
        let isEffectActive = true;
        
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
            audioRef.current = null;
        }

        const loadAudio = async () => {
            const id = currentStep.prayerId;
            setIsLoadingAudio(true);
            setCurrentTime(0);
            setDuration(0);

            try {
                const cachedBlob = await audioCache.get(id);
                if (!isEffectActive) return;

                let url = '';
                if (cachedBlob) {
                    url = URL.createObjectURL(cachedBlob);
                } else {
                    url = await getHighQualityAudioUrl(id, currentStep.content, `audios/classics/${id}.mp3`);
                }

                if (!isEffectActive || !url) {
                    setIsLoadingAudio(false);
                    return;
                }

                const audio = new Audio(url);
                audio.onloadedmetadata = () => {
                    if (isEffectActive) setDuration(audio.duration);
                };
                audio.ontimeupdate = () => {
                    if (isEffectActive) setCurrentTime(audio.currentTime);
                };
                audio.onended = () => {
                    if (isEffectActive) handleNext();
                };

                if (isEffectActive) {
                    audioRef.current = audio;
                    if (isPlaying) {
                        stopGlobalAudio();
                        audio.play().catch(err => console.log("Audio play blocked", err));
                    }
                    setIsLoadingAudio(false);
                }
            } catch (error) {
                console.error("Error loading audio:", error);
                if (isEffectActive) setIsLoadingAudio(false);
            }
        };

        loadAudio();

        return () => {
            isEffectActive = false;
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = "";
                audioRef.current = null;
            }
        };
    }, [stepIndex]);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            stopGlobalAudio();
            audioRef.current.play().catch(console.error);
        }
        setIsPlaying(!isPlaying);
    };

    const rosaryProgress = (stepIndex / (steps.length - 1)) * 100;

    if (isCompleted) {
        return (
            <div className={`h-[100dvh] flex flex-col items-center justify-center ${prayerTheme} text-off-white px-10 text-center animate-in fade-in duration-1000 overflow-hidden`}>
                <div className="relative mb-12">
                    <div className="absolute -inset-10 bg-sacred-gold/20 blur-[60px] rounded-full animate-pulse" />
                    <div className="size-28 rounded-full bg-sacred-gold flex items-center justify-center shadow-[0_0_60px_rgba(200,168,112,0.4)] relative z-10 animate-in zoom-in spin-in-12 duration-1000">
                        <img 
                            src="/rosary_v3.png" 
                            alt="📿"
                            className="size-16 object-contain"
                            style={{ filter: 'brightness(0)' }}
                        />
                    </div>
                </div>
                
                <h3 className="text-sacred-gold/60 text-[10px] font-black uppercase tracking-[0.4em] mb-3 animate-in fade-in delay-500 duration-1000">Felicidades</h3>
                <h2 className="text-3xl font-black text-sacred-gold uppercase tracking-[0.2em] mb-8 animate-in slide-in-from-bottom-4 duration-1000 delay-300">Rosario Completado</h2>
                
                <div className="w-8 h-[1px] bg-sacred-gold/20 mb-8 mx-auto" />
                
                <p className="text-sm italic text-white/60 max-w-xs leading-relaxed mb-16 animate-in fade-in duration-1000 delay-1000 px-4">
                    "Bendita sea tu pureza y eternamente lo sea, pues todo un Dios se recrea en tan graciosa belleza."
                </p>

                <button 
                    onClick={() => navigate(-1)}
                    className="px-12 py-4 bg-sacred-gold/10 border border-sacred-gold/30 rounded-full text-sacred-gold text-[10px] font-black uppercase tracking-[0.3em] hover:bg-sacred-gold/20 active:scale-95 transition-all animate-in slide-in-from-bottom-8 duration-1000 delay-1500 shadow-xl shadow-black/20"
                >
                    Finalizar y Volver
                </button>
            </div>
        );
    }

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${prayerTheme} text-off-white font-sans relative`}>
            {/* Header */}
            <header className="relative flex flex-col w-full z-10 shrink-0 bg-midnight/20 backdrop-blur-md border-b border-white/5 pb-4">
                <div className="flex items-center px-6 pt-10 pb-1">
                    <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform relative z-20">
                        <span className="material-symbols-outlined text-white/80 text-3xl font-light">chevron_left</span>
                    </button>
                    
                    <div className="absolute inset-x-0 top-10 flex flex-col items-center pointer-events-none">
                        <h1 className="text-[13px] font-black uppercase tracking-[0.2em] text-sacred-gold leading-none">Santo Rosario</h1>
                        <h2 className="text-[13px] font-black uppercase tracking-[0.2em] text-sacred-gold mt-1.5">{activeMysteries.type}</h2>
                        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-2 px-10 text-center">
                            {currentStep.fase} — <span className="font-medium">Oración {currentStep.phaseIndex} de {currentStep.phaseTotal}</span>
                        </p>
                    </div>
                </div>

                <div className="px-12 flex items-center gap-4 mt-8">
                    <div className="flex-1 h-[3px] bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-sacred-gold transition-all duration-1000 shadow-[0_0_10px_rgba(200,168,112,0.5)]" style={{ width: `${rosaryProgress}%` }} />
                    </div>
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">{Math.round(rosaryProgress)}%</span>
                </div>
            </header>

            <main className="flex-1 w-full flex flex-col overflow-hidden relative">
                <div 
                    ref={lyricsContainerRef}
                    className="flex-1 px-8 flex flex-col items-center overflow-y-auto no-scrollbar pt-[8vh] pb-[35vh]"
                    style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 15%, black 85%, transparent 100%)' }}
                >
                    <h3 className="text-sacred-gold/60 text-xs font-bold uppercase tracking-[0.3em] mb-6 text-center px-4 shrink-0">{currentStep.title}</h3>
                    {lyricsLines.map((line, i) => {
                        const isActive = i === activeLineIndex;
                        return (
                            <p 
                                key={i}
                                className={`font-sans leading-tight transition-all duration-700 ease-out text-center max-w-md mx-auto text-2xl tracking-tighter mb-8 ${isActive ? 'text-white font-black opacity-100 scale-105' : 'text-white/10 font-bold opacity-30'}`}
                            >
                                {line.trim()}
                            </p>
                        );
                    })}
                </div>
            </main>

            {/* Footer con Sistema de Cuentas Realista */}
            <footer className="w-full bg-midnight/90 backdrop-blur-xl pt-6 pb-24 px-8 flex flex-col items-center gap-8 border-t border-white/5 z-[60] shrink-0 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                
                {/* Sistema de Cuentas Unificado y Minimalista */}
                <div className="flex items-center justify-center gap-5 h-4 mb-2">
                    {/* Cuentas de Misterios (Cuentas Grandes) */}
                    <div className="flex items-center gap-2.5">
                        {[1, 2, 3, 4, 5].map(mIdx => {
                            const isCurrent = currentStep.mysteryIdx === mIdx;
                            const isCompleted = (currentStep.mysteryIdx || 0) > mIdx;
                            return (
                                <div 
                                    key={mIdx}
                                    className={`size-3 rounded-full border transition-all duration-700 relative 
                                        ${isCompleted ? 'bg-sacred-gold border-sacred-gold' : 
                                          isCurrent ? 'bg-sacred-gold/40 border-sacred-gold scale-125 shadow-[0_0_10px_rgba(200,168,112,0.4)]' : 
                                          'bg-white/5 border-white/10'}`}
                                >
                                    {isCurrent && <div className="absolute inset-0 rounded-full animate-ping bg-sacred-gold/20" />}
                                </div>
                            );
                        })}
                    </div>

                    {/* Separador sutil si hay cuentas pequeñas */}
                    {(currentStep.beadType === 'mystery' || currentStep.beadType === 'intro') && (
                        <div className="w-[1px] h-3 bg-white/10 mx-1" />
                    )}

                    {/* Cuentas de Decenaria o Intro (Cuentas Pequeñas) */}
                    <div className="flex items-center">
                        {(currentStep.beadType === 'mystery' || currentStep.beadType === 'intro') && (
                            <div className="flex gap-2 items-center">
                                {[...Array(currentStep.beadType === 'mystery' ? 10 : 3)].map((_, i) => (
                                    <div 
                                        key={i}
                                        className={`size-2 rounded-full transition-all duration-500 
                                            ${ (i + 1) <= (currentStep.beadIndex || 0) ? 
                                               'bg-sacred-gold shadow-[0_0_8px_rgba(200,168,112,0.6)] scale-110' : 
                                               'bg-white/10 border border-white/5'}`}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Barra de Progreso de Oración */}
                <div className="w-full">
                    <div className="relative w-full h-1.5 bg-white/10 rounded-full overflow-hidden group">
                        <div 
                            className="absolute top-0 left-0 h-full bg-sacred-gold rounded-full transition-all duration-100 ease-linear pointer-events-none"
                            style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                        />
                        <input 
                            type="range" 
                            min="0" 
                            max={duration || 100} 
                            step="0.01"
                            value={currentTime} 
                            onChange={handleSeek} 
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 appearance-none" 
                        />
                    </div>
                </div>

                {/* Controles */}
                <div className="flex items-center justify-center gap-10">
                    <button onClick={handleBack} className="text-white/40 hover:text-white transition-colors p-2 active:scale-90">
                        <span className="material-symbols-outlined text-3xl">skip_previous</span>
                    </button>
                    
                    <button 
                        onClick={togglePlay}
                        disabled={isLoadingAudio}
                        className={`size-16 bg-sacred-gold rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(200,168,112,0.3)] transition-all active:scale-95 ${isLoadingAudio ? 'opacity-50 grayscale' : ''}`}
                    >
                        {isLoadingAudio ? (
                            <span className="material-symbols-outlined text-3xl text-midnight animate-spin">progress_activity</span>
                        ) : (
                            <span className="material-symbols-outlined text-midnight font-black" style={{ fontSize: '32px', fontVariationSettings: "'FILL' 1, 'wght' 600" }}>
                                {isPlaying ? 'pause' : 'play_arrow'}
                            </span>
                        )}
                    </button>

                    <button onClick={handleNext} className="text-white/40 hover:text-white transition-colors p-2 active:scale-90">
                        <span className="material-symbols-outlined text-3xl">skip_next</span>
                    </button>
                </div>
            </footer>
        </div>
    );
};
