
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { generatePrayer } from '../services/geminiService';
import { useHuellas } from '../context/HuellasContext';

import { getHighQualityAudioUrl } from '../services/ttsService';
import { audioCache } from '../services/audioCache';
import { useAudio } from '../context/AudioContext';

// --- Shared Theme ---
const prayerTheme = "bg-gradient-to-b from-midnight via-sanctuary to-terracotta";

// --- Ambient Sounds Data ---
const AMBIENT_SOUNDS = [
    { id: 'none', label: 'Silencio', icon: 'block', volume: 0 },
    { id: 'mar', label: 'Mar', icon: 'waves', volume: 0.7 },
    { id: 'monte', label: 'Monte', icon: 'forest', volume: 0.5 },
    { id: 'lluvia', label: 'Lluvia', icon: 'rainy', volume: 0.4 },
    { id: 'binaural', label: 'Binaural', icon: 'graphic_eq', volume: 0.4 },
];

// --- Data: Classic Prayers ---
export const CLASSIC_PRAYERS = [
    {
        id: 'padre-nuestro',
        name: "Padre Nuestro",
        icon: "star",
        storagePath: 'audios/classics/padre-nuestro.mp3',
        content: "Padre nuestro que estás en el cielo, santificado sea tu nombre. Venga a nosotros tu reino. Hágase tu voluntad, así en la tierra como en el cielo. Danos hoy nuestro pan de cada día. Perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden. No nos dejes caer en la tentación, y líbranos del mal. Amén."
    },
    {
        id: 'ave-maria',
        name: "Ave María",
        icon: "self_improvement",
        storagePath: 'audios/classics/ave-maria.mp3',
        content: "Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita Tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén."
    },
    {
        id: 'credo',
        name: "Credo de los Apóstoles",
        icon: "groups",
        storagePath: 'audios/classics/credo.mp3',
        content: "Creo en Dios, Padre Todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios Padre Todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén."
    },
    {
        id: 'salve',
        name: "La Salve",
        icon: "rebase_edit",
        storagePath: 'audios/classics/salve.mp3',
        content: "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A Ti llamamos los desterrados hijos de Eva; a Ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce siempre Virgen María! Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de Nuestro Señor Jesucristo. Amén."
    },
    {
        id: 'gloria',
        name: "Gloria",
        icon: "wb_sunny",
        storagePath: 'audios/classics/gloria.mp3',
        content: "Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén."
    },
    {
        id: 'angelus',
        name: "El Ángelus",
        icon: "notifications_active",
        storagePath: 'audios/classics/angelus.mp3',
        content: "Infunde, Señor, tu gracia en nuestras almas. Para que, los que hemos conocido por el anuncio del ángel, la encarnación de tu hijo Jesucristo. Lleguemos por los méritos de su pasión y su cruz, a la gloria de la resurrección. Por Jesucristo nuestro Señor. Amén."
    },
    {
        id: 'santa-cruz',
        name: "Por la señal de la Santa Cruz",
        icon: "interests",
        storagePath: 'audios/classics/santa-cruz.mp3',
        content: "Por la señal de la Santa Cruz, de nuestros enemigos líbranos Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén."
    },
    {
        id: 'angel-guarda',
        name: "Ángel de la Guarda",
        icon: "flare",
        storagePath: 'audios/classics/angel-guarda.mp3',
        content: "Ángel de la Guarda, dulce compañía, no me desampares ni de noche ni de día. No me dejes solo que me perdería. Hasta que amanezca en los brazos de Jesús, José y María. Amén."
    },
    {
        id: 'fatima',
        name: "Jaculatoria de Fátima",
        icon: "auto_awesome",
        storagePath: 'audios/classics/fatima.mp3',
        content: "Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de Tu divina misericordia. Amén."
    }
];

const MOCK_CUSTOM_PRAYERS = [
    {
        id: 'sanacion-interior',
        title: "Sanación Interior",
        content: "Padre Amado, vengo ante ti buscando sanación para mis heridas emocionales. Toca mi corazón con tu gracia, borra el dolor del pasado y lléname de tu paz que sobrepasa todo entendimiento. Confío en tu amor restaurador. Amén.",
        type: "Petición",
        storagePath: 'audios/custom/sanacion-interior.mp3'
    },
    {
        id: 'fortaleza-trabajo',
        title: "Fortaleza en el Trabajo",
        content: "Señor, te entrego mi jornada laboral. Dame la sabiduría para tomar decisiones justas, la fortaleza para enfrentar los desafíos y la humildad para servir a mis compañeros. Que mi trabajo sea una ofrenda para ti. Amén.",
        type: "Fortaleza",
        storagePath: 'audios/custom/fortaleza-trabajo.mp3'
    },
    {
        id: 'gratitud-familia',
        title: "Gratitud por la Familia",
        content: "Dios bondadoso, hoy elevo mi voz para agradecerte por mi familia. Gracias por su amor, su paciencia y su presencia en mi vida. Bendícelos y guárdalos siempre bajo tu manto protector. Amén.",
        type: "Gratitud",
        storagePath: 'audios/custom/gratitud-familia.mp3'
    },
    {
        id: 'paz-tormenta',
        title: "Paz en la Tormenta",
        content: "Señor, aunque el viento sople fuerte, mi ancla está en Ti. No permitiré que el temor robe mi descanso porque sé que Tú tienes el control de todo.",
        type: "Paz",
        storagePath: 'audios/custom/paz-tormenta.mp3'
    },
    {
        id: 'sabiduria-decidir',
        title: "Sabiduría para Decidir",
        content: "Padre, pon luz en mi camino. Que mis pasos sean dirigidos por Tu voz y no por mi propia prudencia. Guíame a lo que es justo y bueno.",
        type: "Propósito",
        storagePath: 'audios/custom/sabiduria-decidir.mp3'
    },
    {
        id: 'proteccion-hogar',
        title: "Protección del Hogar",
        content: "Bendice estas paredes, Señor. Que solo reine el amor y la paz. Guarda nuestra entrada y salida desde ahora y para siempre.",
        type: "Seguridad",
        storagePath: 'audios/custom/proteccion-hogar.mp3'
    }
];

// --- MyPrayers Screen (Catalog) ---
export const MyPrayersScreen: React.FC<{ 
    hideLayout?: boolean; 
    hideHeader?: boolean;
    onEditChange?: (editing: boolean) => void;
}> = ({ hideLayout = false, hideHeader = false, onEditChange }) => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const activeCategory = (searchParams.get('sub') || 'clasicas') as 'clasicas' | 'vidda' | 'personalizadas';
    const setActiveCategory = (sub: string) => setSearchParams({ tab: 'oraciones', sub });

    // States for Reordering
    const [isEditing, setIsEditing] = useState(false);
    const [draggingId, setDraggingId] = useState<string | number | null>(null);

    useEffect(() => {
        onEditChange?.(isEditing);
        if (!isEditing) setDraggingId(null);
    }, [isEditing, onEditChange]);

    // List States
    const [classics, setClassics] = useState<any[]>([]);
    const [viddaPrayers, setViddaPrayers] = useState<any[]>([]);
    const [personalPrayers, setPersonalPrayers] = useState<any[]>([]);
    const [rosarySession, setRosarySession] = useState<any>(null);

    // Load Rosary Session
    const loadRosarySession = () => {
        const saved = localStorage.getItem('vidda_rosary_session');
        if (saved) {
            const parsed = JSON.parse(saved);
            const savedDate = new Date(parsed.date).toDateString();
            const today = new Date().toDateString();
            if (savedDate === today) {
                setRosarySession(parsed);
            } else {
                localStorage.removeItem('vidda_rosary_session');
            }
        } else {
            setRosarySession(null);
        }
    };

    // Drag and Drop Helpers
    const dragItem = useRef<number | null>(null);
    const dragOverItem = useRef<number | null>(null);

    useEffect(() => {
        // Load Classics
        const storedClassicsOrder = localStorage.getItem('vidda_classics_order');
        if (storedClassicsOrder) {
            const orderIds = JSON.parse(storedClassicsOrder);
            // Forzamos el nuevo orden si el primero no es el Padre Nuestro (indicativo de orden antiguo)
            // o si faltan oraciones nuevas como el credo, la fatima o el angelus
            const isOldOrder = orderIds[0] !== 'padre-nuestro' || !orderIds.includes('fatima') || !orderIds.includes('credo') || !orderIds.includes('angelus');
            
            if (!isOldOrder) {
                const ordered = [...CLASSIC_PRAYERS].sort((a, b) => orderIds.indexOf(a.id) - orderIds.indexOf(b.id));
                setClassics(ordered);
            } else {
                setClassics(CLASSIC_PRAYERS);
                localStorage.removeItem('vidda_classics_order');
            }
        } else {
            setClassics(CLASSIC_PRAYERS);
        }

        // Load Vidda (Mocked)
        const storedViddaOrder = localStorage.getItem('vidda_vidda_order');
        if (storedViddaOrder) {
            const orderIds = JSON.parse(storedViddaOrder);
            const ordered = [...MOCK_CUSTOM_PRAYERS].sort((a, b) => orderIds.indexOf(a.id) - orderIds.indexOf(b.id));
            setViddaPrayers(ordered);
        } else {
            setViddaPrayers(MOCK_CUSTOM_PRAYERS);
        }

        // Load Personal (User created)
        const storedCustoms = localStorage.getItem('vidda_saved_prayers');
        const saved = storedCustoms ? JSON.parse(storedCustoms) : [];
        const storedPersonalOrder = localStorage.getItem('vidda_personal_order');
        if (storedPersonalOrder) {
            const orderIds = JSON.parse(storedPersonalOrder);
            const ordered = [...saved].sort((a, b) => orderIds.indexOf(a.id) - orderIds.indexOf(b.id));
            setPersonalPrayers(ordered);
        } else {
            setPersonalPrayers(saved);
        }

        loadRosarySession();
    }, []);

    const handleSortLive = (idx: number, list: any[], setList: (l: any[]) => void) => {
        if (dragItem.current === null || dragItem.current === idx) return;

        const newList = [...list];
        const draggedItemContent = newList.splice(dragItem.current, 1)[0];
        newList.splice(idx, 0, draggedItemContent);

        dragItem.current = idx;
        setList(newList);
    };

    const saveSort = (storageKey: string, list: any[]) => {
        localStorage.setItem(storageKey, JSON.stringify(list.map(p => p.id)));
        dragItem.current = null;
        dragOverItem.current = null;
        setDraggingId(null);
    };

    const handlePlayPrayer = (prayer: any, type: string) => {
        if (isEditing) return;
        navigate('/oracion-reproductor', {
            state: {
                id: prayer.id,
                category: activeCategory,
                prayer: {
                    id: prayer.id,
                    title: type === 'clasica' ? (prayer.name || prayer.title) : prayer.title,
                    content: prayer.content,
                    type: type === 'clasica' ? 'Clásica' : (prayer.type || 'Personalizada'),
                    audioUrl: prayer.audioUrl,
                    lyrics: prayer.lyrics,
                    storagePath: prayer.storagePath
                }
            }
        });
    };



    const content = (
        <>
            {!hideHeader && (
                <header className="fixed top-0 left-0 right-0 z-50 px-6 bg-midnight border-b border-white/5 h-[110px] flex items-end pt-14 pb-2">
                    <div className="flex items-center gap-8 overflow-x-auto no-scrollbar w-full">
                        <button 
                            onClick={() => navigate(-1)} 
                            className="size-10 rounded-full bg-white/5 flex items-center justify-center active:scale-90 transition-transform shrink-0 mb-1"
                        >
                            <span className="material-symbols-outlined text-white/60 text-xl">arrow_back</span>
                        </button>
                        <h2 className="text-lg font-bold tracking-tight whitespace-nowrap text-white pb-2">Mis Oraciones</h2>
                    </div>
                </header>
            )}

            {/* Sub-Selector: Bubble Menu - Always visible positioned below header */}
            <div className={`fixed left-0 right-0 z-[40] px-6 flex gap-2 overflow-x-auto no-scrollbar bg-midnight border-b border-white/5 h-[60px] items-center pt-1 shadow-md transition-all duration-300 ${hideHeader ? 'top-[110px]' : 'top-[110px]'} ${isEditing ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                <button
                    onClick={() => setActiveCategory('clasicas')}
                    className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeCategory === 'clasicas' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                >
                    CLÁSICAS
                </button>
                <button
                    onClick={() => setActiveCategory('vidda')}
                    className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeCategory === 'vidda' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                >
                    VIDDA
                </button>
                <button
                    onClick={() => setActiveCategory('personalizadas')}
                    className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${activeCategory === 'personalizadas' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                >
                    PERSONALIZADAS
                </button>
            </div>

            <main className={`flex-1 w-full flex flex-col gap-6 pb-44 px-6 no-scrollbar ${hideHeader ? 'pt-[60px]' : 'pt-[180px]'}`}>
                
                <div className="flex items-center justify-end px-1">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className={`flex items-center gap-1.5 transition-colors text-white active:scale-95`}
                    >
                        <span className="text-[10px] font-bold uppercase tracking-widest">{isEditing ? 'HECHO' : 'EDITAR'}</span>
                        <span className="material-symbols-outlined text-sm">{isEditing ? 'check' : 'edit'}</span>
                    </button>
                </div>

                <div className="flex flex-col gap-3">
                    {activeCategory === 'clasicas' && rosarySession && (
                        <div 
                            onClick={() => navigate('/rezar-rosario')}
                            className="flex items-center justify-between p-4 bg-sacred-gold/10 rounded-2xl border border-sacred-gold/30 cursor-pointer hover:bg-sacred-gold/20 transition-all group active:scale-[0.98] animate-in slide-in-from-top-4 duration-500"
                        >
                            <div className="flex items-center gap-4">
                                <div className="size-10 rounded-xl bg-sacred-gold flex items-center justify-center p-2">
                                    <img 
                                        src="/rosary_v3.png" 
                                        alt="📿" 
                                        className="size-full object-contain"
                                        style={{ filter: 'brightness(0)' }}
                                    />
                                </div>
                                <div className="flex flex-col">
                                    <h4 className="text-sm font-bold text-sacred-gold uppercase tracking-widest">Continuar Rosario</h4>
                                    <p className="text-[10px] text-sacred-gold/60 font-medium">
                                        Te quedaste al {rosarySession.progress}% • Toca para retomar
                                    </p>
                                </div>
                            </div>
                            <div className="size-8 rounded-full bg-sacred-gold/10 flex items-center justify-center">
                                <span className="material-symbols-outlined text-sacred-gold text-lg">play_arrow</span>
                            </div>
                        </div>
                    )}

                    {activeCategory === 'clasicas' && classics.map((item, idx) => (
                        <div
                            key={item.id}
                            draggable={isEditing}
                            onDragStart={() => {
                                dragItem.current = idx;
                                setDraggingId(item.id);
                            }}
                            onDragEnter={() => handleSortLive(idx, classics, setClassics)}
                            onDragEnd={() => saveSort('vidda_classics_order', classics)}
                            onDragOver={(e) => e.preventDefault()}
                            className={`flex items-center justify-between p-3 glass-panel rounded-2xl group border border-white/5 prayer-card-transition animate-in fade-in duration-300 ${isEditing ? 'cursor-grab active:scale-[0.98] active:bg-white/10 animate-jiggle' : 'cursor-pointer hover:bg-white/5 active:scale-[0.98]'} ${draggingId === item.id ? 'opacity-30 scale-95 border-sacred-gold/40' : 'opacity-100'}`}
                            onClick={() => !isEditing && handlePlayPrayer(item, 'clasica')}
                        >
                            <div className="flex items-center gap-3 overflow-hidden mr-2">
                                {isEditing && (
                                    <span className="material-symbols-outlined text-white/20 shrink-0">drag_indicator</span>
                                )}
                                <div className="flex flex-col overflow-hidden">
                                    <h4 className="text-sm font-medium text-white/90 truncate">{item.name}</h4>
                                    <p className="text-[10px] text-white/50 italic truncate">
                                        {item.content.substring(0, 45)}...
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {activeCategory === 'vidda' && viddaPrayers.map((item, idx) => (
                        <div
                            key={item.id}
                            draggable={isEditing}
                            onDragStart={() => {
                                dragItem.current = idx;
                                setDraggingId(item.id);
                            }}
                            onDragEnter={() => handleSortLive(idx, viddaPrayers, setViddaPrayers)}
                            onDragEnd={() => saveSort('vidda_vidda_order', viddaPrayers)}
                            onDragOver={(e) => e.preventDefault()}
                            className={`flex items-center justify-between p-3 glass-panel rounded-2xl border border-white/5 prayer-card-transition animate-in fade-in duration-300 ${isEditing ? 'cursor-grab active:scale-[0.98] active:bg-white/10 animate-jiggle' : 'cursor-pointer hover:bg-white/5 active:scale-[0.98]'} ${draggingId === item.id ? 'opacity-30 scale-95 border-sacred-gold/40' : 'opacity-100'}`}
                            onClick={() => !isEditing && handlePlayPrayer(item, 'vidda')}
                        >
                            <div className="flex items-center gap-3 overflow-hidden mr-2">
                                {isEditing && (
                                    <span className="material-symbols-outlined text-white/20 shrink-0">drag_indicator</span>
                                )}
                                <div className="flex flex-col overflow-hidden">
                                    <h4 className="text-sm font-medium text-white/90 truncate">{item.title}</h4>
                                    <p className="text-[10px] text-white/50 italic truncate">
                                        {item.content.substring(0, 45)}...
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}

                    {activeCategory === 'personalizadas' && (
                        personalPrayers.length > 0 ? personalPrayers.map((item, idx) => (
                            <div
                                key={item.id}
                                draggable={isEditing}
                                onDragStart={() => {
                                    dragItem.current = idx;
                                    setDraggingId(item.id);
                                }}
                                onDragEnter={() => handleSortLive(idx, personalPrayers, setPersonalPrayers)}
                                onDragEnd={() => saveSort('vidda_personal_order', personalPrayers)}
                                onDragOver={(e) => e.preventDefault()}
                                className={`flex items-center justify-between p-3 glass-panel rounded-2xl border border-white/5 prayer-card-transition animate-in fade-in duration-300 ${isEditing ? 'cursor-grab active:scale-[0.98] active:bg-white/10 animate-jiggle' : 'cursor-pointer hover:bg-white/5 active:scale-[0.98]'} ${draggingId === item.id ? 'opacity-30 scale-95 border-sacred-gold/40' : 'opacity-100'}`}
                                onClick={() => !isEditing && handlePlayPrayer(item, 'personalizada')}
                            >
                                <div className="flex items-center gap-3 overflow-hidden mr-2">
                                    {isEditing && (
                                        <span className="material-symbols-outlined text-white/20 shrink-0">drag_indicator</span>
                                    )}
                                    <div className="flex flex-col overflow-hidden">
                                        <h4 className="text-sm font-medium text-white/90 truncate">{item.title}</h4>
                                        <p className="text-[10px] text-white/50 italic truncate">
                                            {item.content.substring(0, 45)}...
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="py-20 flex flex-col items-center opacity-20 gap-4 text-center">
                                <span className="material-symbols-outlined text-5xl">edit_off</span>
                                <p className="text-xs font-bold tracking-widest uppercase">No tienes oraciones personales aún</p>
                            </div>
                        )
                    )}
                </div>
            </main>

            {activeCategory === 'personalizadas' && (
                <button
                    onClick={() => navigate('/crear-oracion')}
                    className="fixed bottom-28 right-6 size-14 rounded-full bg-sacred-gold flex items-center justify-center shadow-[0_0_25px_rgba(200,168,112,0.4)] text-midnight z-[60] active:scale-90 transition-all hover:scale-105"
                >
                    <span className="material-symbols-outlined text-3xl font-light">add</span>
                </button>
            )}

            {activeCategory === 'clasicas' && (
                <button
                    onClick={() => navigate('/rezar-rosario')}
                    className="fixed bottom-28 right-6 size-14 rounded-full bg-sacred-gold flex items-center justify-center shadow-[0_0_25px_rgba(200,168,112,0.4)] text-midnight z-[60] active:scale-90 transition-all hover:scale-105 overflow-hidden"
                >
                    <img 
                        src="/rosary_v3.png" 
                        alt="📿" 
                        className="size-7 object-contain"
                        style={{ filter: 'brightness(0)' }}
                    />
                </button>
            )}
        </>
    );

    return hideLayout ? content : (
        <Layout activeNav={Tab.CAMINO} showHeader={false}>
            {content}
        </Layout>
    );
};

// --- CreatePrayer Screen ---
export const CreatePrayerScreen: React.FC = () => {
    const navigate = useNavigate();
    const [intention, setIntention] = useState('General');
    const [userText, setUserText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    const handleGenerate = async (force = false) => {
        // Si el texto está vacío y no se ha forzado, mostrar modal de El Guía
        if (!userText.trim() && !force) {
            setShowConfirmModal(true);
            return;
        }

        setIsGenerating(true);
        setShowConfirmModal(false);
        const result = await generatePrayer(intention, userText || `Una oración profunda y poderosa de ${intention}`);
        setIsGenerating(false);
        navigate('/oracion-revelada', { state: { prayer: result.prayer, title: result.title, intention } });
    };

    const intentions = [
        'General', 'Confianza', 'Trabajo', 'Salud',
        'Petición', 'Gratitud', 'Familia', 'Propósito',
        'Finanzas', 'Arrepentimiento', 'Intercesión', 'Sabiduría'
    ];

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${prayerTheme} text-off-white font-display`}>
            {/* Modal de Confirmación Espiritual */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center px-6 animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-midnight/60 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)}></div>
                    <div className="glass-panel w-full max-w-sm rounded-[3rem] p-10 border border-white/10 shadow-[0_30px_70px_-15px_rgba(0,0,0,0.5)] relative z-10 flex flex-col items-center text-center gap-8 animate-in zoom-in duration-500">
                        <div className="size-20 rounded-full bg-sacred-gold/10 flex items-center justify-center text-sacred-gold border border-sacred-gold/20 shadow-inner">
                            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-2xl font-serif text-white leading-tight px-4">Susurro del Corazón</h3>
                            <p className="text-sm text-white/60 leading-relaxed font-serif italic px-2">
                                "¿Deseas que El Guía elabore para ti una oración de {intention === 'General' ? 'Luz' : intention} que eleve tu espíritu al Padre?"
                            </p>
                        </div>
                        <div className="flex flex-col w-full gap-3">
                            <button
                                onClick={() => handleGenerate(true)}
                                className="w-full py-5 bg-sacred-gold text-midnight font-bold rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-xl active:scale-95 transition-all"
                            >
                                CREAR ORACIÓN
                            </button>
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="w-full py-4 text-white/40 font-bold text-[10px] uppercase tracking-[0.2em] active:opacity-60 transition-opacity"
                            >
                                Volver
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="flex items-center px-6 pt-14 pb-4 w-full z-10 shrink-0 border-b border-white/5">
                <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform">
                    <span className="material-symbols-outlined text-white/80 text-3xl">arrow_back</span>
                </button>
                <h1 className="flex-1 text-center text-xl font-serif font-bold text-white/90 pr-8">Crear Oración</h1>
            </header>
            <main className="flex-1 w-full flex flex-col gap-6 pb-28 overflow-y-auto no-scrollbar">
                <section className="px-6 flex flex-col gap-6 mt-6">
                    <div className="relative w-full">
                        <div className="glass-panel rounded-[2.5rem] p-8 shadow-2xl min-h-[250px] flex flex-col border border-white/5 bg-sanctuary/40 backdrop-blur-xl">
                            <textarea
                                value={userText}
                                onChange={(e) => setUserText(e.target.value)}
                                className="w-full flex-1 bg-transparent border-none focus:ring-0 text-xl font-serif text-white/90 placeholder:text-white/20 resize-none p-0 leading-relaxed"
                                placeholder="Escribe tu carga o deja que El Guía te ayude..."
                            ></textarea>
                            <div className="flex justify-center mt-4">
                                <button className="size-14 rounded-full bg-sacred-gold/10 border border-sacred-gold/30 flex items-center justify-center group active:scale-95 transition-all hover:bg-sacred-gold/20">
                                    <span className="material-symbols-outlined text-sacred-gold text-2xl group-hover:scale-110 transition-transform">mic</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <span className="text-[10px] font-bold tracking-[0.3em] text-sacred-gold uppercase px-1">Intención de tu Corazón</span>
                        <div className="grid grid-cols-3 gap-2">
                            {intentions.map(type => (
                                <button
                                    key={type}
                                    onClick={() => setIntention(type)}
                                    className={`py-3.5 px-0.5 rounded-2xl border text-[8px] font-bold transition-all uppercase tracking-wider ${intention === type ? 'bg-sacred-gold text-midnight border-sacred-gold shadow-lg shadow-sacred-gold/20' : 'bg-white/5 text-white/40 border-white/10 hover:border-white/30'}`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                </section>

                <section className="px-6 mt-4">
                    <button
                        onClick={() => handleGenerate(false)}
                        disabled={isGenerating}
                        className="w-full h-16 bg-sacred-gold rounded-2xl flex items-center justify-center gap-3 shadow-[0_10px_40px_rgba(200,168,112,0.3)] active:scale-[0.98] transition-all disabled:opacity-50 hover:bg-white"
                    >
                        {isGenerating ? (
                            <span className="material-symbols-outlined animate-spin text-black">progress_activity</span>
                        ) : (
                            <>
                                <span className="material-symbols-outlined text-black font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                                <span className="text-black font-bold tracking-[0.2em] text-xs uppercase">Generar Oración</span>
                            </>
                        )}
                    </button>
                </section>
            </main>
        </div>
    );
};

// --- PrayerRevealed Screen ---
export const PrayerRevealedScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const prayerText = location.state?.prayer || "Padre, en este silencio encuentro mi paz...";
    const prayerTitle = location.state?.title || "Oración Revelada";
    const intention = location.state?.intention || "General";

    const { generarHuella } = useHuellas();

    const handleSavePrayer = () => {
        // Preservamos el ID original si viene de una oración predefinida (Vidda o Clásica)
        // para que la caché de audio siga funcionando con el mismo archivo.
        const stableId = location.state?.id || `cust-${Date.now()}`;
        
        const newPrayer = {
            id: stableId,
            title: prayerTitle,
            content: prayerText,
            type: intention,
            date: new Date().toISOString()
        };

        const stored = localStorage.getItem('vidda_saved_prayers');
        const prayers = stored ? JSON.parse(stored) : [];

        // Evitar duplicados si ya tiene el mismo ID
        const exists = prayers.find((p: any) => p.id === stableId);
        if (!exists) {
            prayers.unshift(newPrayer);
            localStorage.setItem('vidda_saved_prayers', JSON.stringify(prayers));
        }

        // Fix: Added missing targetScreen argument to fix 'Expected 4 arguments, but got 3' error.
        generarHuella(
            'Camino',
            `Orar por: ${intention}`,
            `Has guardado la oración: ${prayerTitle}. Dedica un momento hoy para recitarla.`,
            '/mis-oraciones'
        );

        navigate('/mis-oraciones');
    };

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${prayerTheme} text-off-white font-display`}>
            <header className="flex items-center px-6 pt-14 pb-4 w-full z-20 shrink-0 border-b border-white/5">
                <button onClick={() => navigate(-1)} className="p-1 -ml-1 active:scale-90 transition-transform">
                    <span className="material-symbols-outlined text-white/80 text-3xl">arrow_back</span>
                </button>
                <h1 className="flex-1 text-center text-xl font-serif font-bold text-white/90 pr-8">Revelación</h1>
            </header>
            <main className="flex-1 w-full flex flex-col px-6 pb-28 relative z-10 overflow-y-auto no-scrollbar">
                <section className="flex-1 flex flex-col justify-center items-center py-4 mt-4">
                    <div className="glass-panel w-full rounded-[2.5rem] p-8 relative overflow-hidden flex flex-col items-center text-center shadow-2xl border border-white/10 bg-sanctuary/60 backdrop-blur-xl">
                        <div className="relative z-10 w-full font-serif italic">
                            <span className="material-symbols-outlined text-sacred-gold/60 text-4xl mb-6">auto_awesome</span>
                            <div className="space-y-6 text-center">
                                <p className="text-xl md:text-2xl font-serif leading-relaxed text-white/95 whitespace-pre-line">
                                    {prayerText}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="mt-8 flex flex-col gap-4">
                    <button
                        onClick={handleSavePrayer}
                        className="w-full h-16 bg-sacred-gold rounded-2xl flex items-center justify-center shadow-lg shadow-sacred-gold/20 active:scale-[0.98] transition-all hover:bg-white"
                    >
                        <span className="text-midnight font-bold tracking-widest text-xs uppercase">Guardar en Mis Oraciones</span>
                    </button>
                    <button onClick={() => navigate(-1)} className="w-full h-12 flex items-center justify-center text-white/40 active:opacity-60 transition-opacity">
                        <span className="text-[10px] font-bold tracking-[0.2em] uppercase">Descartar</span>
                    </button>
                </section>
            </main>
        </div>
    );
};

// --- Audio Engine Helpers ---
const createPinkNoise = (ctx: AudioContext) => {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.11;
        b6 = white * 0.115926;
    }
    return buffer;
};

// --- PrayerPlayer Screen ---
export const PrayerPlayerScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const { stopPlayback: stopGlobalAudio } = useAudio();
    
    // Normalización ultra-segura para evitar la pantalla "fondo degradado" (crash de render)
    const prayer = useMemo(() => {
        const p = location.state?.prayer;
        if (!p) return { title: "Oración", content: "..." };
        return {
            ...p,
            title: p.title || p.name || "Oración",
            content: String(p.content || "...")
        };
    }, [location.state]);

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [audioError, setAudioError] = useState(false);
    const [activeGlobalCharIndex, setActiveGlobalCharIndex] = useState(0);
    const [selectedAmbience, setSelectedAmbience] = useState<string>('none');

    const isPlayingRef = useRef(false);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const lyricsContainerRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<any>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const nodesRef = useRef<any[]>([]);
    const intervalsRef = useRef<any[]>([]);
    const [dynamicAudioUrl, setDynamicAudioUrl] = useState<string | null>(null);
    const [isLoadingAudio, setIsLoadingAudio] = useState(false);
    // Cambiamos el estado inicial a 'true' solo si ya tenemos la URL, de lo contrario lo manejamos en el useEffect
    const [isVoiceReady, setIsVoiceReady] = useState(false);

    // Ref para evitar ciclos de re-creación de URLs de objeto
    const cachedUrlRef = useRef<string | null>(null);
    const safeContent = prayer.content;
    const shouldUseLocalAudio = !!(prayer.audioUrl || dynamicAudioUrl) && !audioError;

    // Efecto para buscar audio de alta calidad (Voz Vidda) con Cache Local
    useEffect(() => {
        let isMounted = true;
        const prayerId = location.state?.id || prayer.id;

        const discoverAudio = async () => {
             if (!prayerId) return;

             // 1. INTENTO SÚPER RÁPIDO: Revisar caché ANTES de disparar cualquier estado de 'Cargando'
             // Esto evita que el usuario vea "CONECTANDO" si el archivo ya está en el móvil.
             try {
                const cachedBlob = await audioCache.get(String(prayerId));
                if (cachedBlob && isMounted) {
                    // LOG DE ALTA VISIBILIDAD PARA EL USUARIO
                    console.warn(`%c [AUDIO CACHE] HIT! Recuperado de BD Local: ${prayerId}`, "color: #10b981; font-weight: bold; font-size: 15px;");
                    
                    const localUrl = URL.createObjectURL(cachedBlob);
                    cachedUrlRef.current = localUrl;
                    setDynamicAudioUrl(localUrl);
                    setIsVoiceReady(true);
                    setIsLoadingAudio(false);
                    return;
                }
                console.warn(`%c [AUDIO CACHE] MISS. No está en BD Local: ${prayerId}`, "color: #f59e0b; font-weight: bold;");
             } catch (e) {
                 console.error("[AUDIO CACHE] ERROR CRÍTICO AL LEER BD:", e);
             }

             // 2. Solo si NO está en caché, activamos el estado de carga y buscamos en el servidor
             if (isMounted) setIsLoadingAudio(true);

             const url = await getHighQualityAudioUrl(String(prayerId), prayer.title, (prayer as any).storagePath);
             
             if (!isMounted) return;

             if (url) {
                 try {
                     const response = await fetch(url);
                     if (!response.ok) throw new Error("Fetch failed");
                     const blob = await response.blob();
                     
                     // Guardar en la roca (IndexedDB)
                     await audioCache.set(String(prayerId), blob);
                     
                     if (isMounted) {
                        const localUrl = URL.createObjectURL(blob);
                        cachedUrlRef.current = localUrl;
                        setDynamicAudioUrl(localUrl);
                        setIsVoiceReady(true);
                     }
                 } catch (e) {
                     console.error("Download fallback to Online URL:", e);
                     if (isMounted) {
                        setDynamicAudioUrl(url);
                        setIsVoiceReady(true);
                     }
                 }
             } else {
                 if (isMounted) setIsVoiceReady(false);
             }
             if (isMounted) setIsLoadingAudio(false);
        };

        discoverAudio();

        return () => { 
            isMounted = false;
        };
    }, [prayer.id, prayer.title, (prayer as any).storagePath, location.state?.id]);

    const stopAmbient = () => {
        nodesRef.current.forEach(node => { try { node.stop(); node.disconnect(); } catch (e) { } });
        intervalsRef.current.forEach(interval => clearInterval(interval));
        nodesRef.current = [];
        intervalsRef.current = [];
    };

    useEffect(() => {
        setIsPlaying(false);
        isPlayingRef.current = false;
        setCurrentTime(0);
        setActiveGlobalCharIndex(0);
        stopAmbient();
    }, [prayer.title]);

    useEffect(() => {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        audioContextRef.current = ctx;
        return () => { stopAmbient(); ctx.close(); };
    }, []);

    const playOceanHD = (ctx: AudioContext, vol: number) => {
        const buffer = createPinkNoise(ctx);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 0.5;
        const gain = ctx.createGain();
        gain.gain.value = 0.1;
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        nodesRef.current.push(noise);
        const cycleWave = () => {
            const now = ctx.currentTime;
            const attack = 3 + Math.random() * 2;
            const release = 4 + Math.random() * 2;
            const silence = 2 + Math.random();
            gain.gain.cancelScheduledValues(now);
            gain.gain.setValueAtTime(gain.gain.value, now);
            gain.gain.linearRampToValueAtTime(vol, now + attack);
            gain.gain.exponentialRampToValueAtTime(0.05, now + attack + release);
            filter.frequency.cancelScheduledValues(now);
            filter.frequency.setValueAtTime(filter.frequency.value, now);
            filter.frequency.linearRampToValueAtTime(800, now + attack);
            filter.frequency.exponentialRampToValueAtTime(150, now + attack + release);
            const nextTime = (attack + release + silence) * 1000;
            const timeout = setTimeout(cycleWave, nextTime);
            intervalsRef.current.push(timeout);
        };
        cycleWave();
    };

    const playForestHD = (ctx: AudioContext, vol: number) => {
        const buffer = createPinkNoise(ctx);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 400;
        filter.Q.value = 0.8;
        const gain = ctx.createGain();
        gain.gain.value = vol * 0.4;
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        nodesRef.current.push(noise);
        const lfo = ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.15;
        const lfoGain = ctx.createGain();
        lfoGain.gain.value = 200;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        nodesRef.current.push(lfo);
    };

    const playRainHD = (ctx: AudioContext, vol: number) => {
        const buffer = createPinkNoise(ctx);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 800;
        const gain = ctx.createGain();
        gain.gain.value = vol * 0.3;
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
        nodesRef.current.push(noise);
    };

    const playBinauralSoft = (ctx: AudioContext, vol: number) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.value = 100;
        osc2.frequency.value = 104;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc1.start();
        osc2.start();
        gain.gain.setTargetAtTime(vol * 0.2, ctx.currentTime, 2);
        nodesRef.current.push(osc1, osc2);
    };

    useEffect(() => {
        if (selectedAmbience === 'none') { stopAmbient(); return; }
        
        // Si activamos un ambiente de oración, detenemos el reproductor global de podcasts/música
        stopGlobalAudio();

        const ctx = audioContextRef.current;
        if (!ctx) return;
        stopAmbient();
        const soundConfig = AMBIENT_SOUNDS.find(s => s.id === selectedAmbience);
        const vol = soundConfig?.volume || 0.3;
        try {
            switch (selectedAmbience) {
                case 'mar': playOceanHD(ctx, vol); break;
                case 'lluvia': playRainHD(ctx, vol); break;
                case 'monte': playForestHD(ctx, vol); break;
                case 'binaural': playBinauralSoft(ctx, vol); break;
            }
        } catch (e) { console.error(e); }
        return () => stopAmbient();
    }, [selectedAmbience]);

    useEffect(() => {
        if (!shouldUseLocalAudio) {
            const words = safeContent.split(/\s+/).length || 10;
            const estimatedSeconds = Math.max(words / 2.5, 10);
            setDuration(estimatedSeconds);
        }
    }, [safeContent, shouldUseLocalAudio]);

    // Timer de progreso (Unificado para Audio y IA)
    useEffect(() => {
        if (isPlaying) {
            timerRef.current = setInterval(() => {
                if (!isPlayingRef.current) return;

                if (shouldUseLocalAudio && audioRef.current) {
                    setCurrentTime(audioRef.current.currentTime);
                } else {
                    setCurrentTime(prev => {
                        const next = prev + 0.1;
                        if (next >= duration) {
                            setIsPlaying(false);
                            isPlayingRef.current = false;
                            return duration;
                        }
                        return next;
                    });
                }
            }, 100);
        } else {
            if (timerRef.current) clearInterval(timerRef.current);
        }
        return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }, [isPlaying, shouldUseLocalAudio, duration]);

    // Sincronizar indice de caracteres segun el tiempo
    useEffect(() => {
        if (!shouldUseLocalAudio) {
            const progress = currentTime / (duration || 1);
            setActiveGlobalCharIndex(Math.floor(progress * safeContent.length));
        }
    }, [currentTime, duration, safeContent, shouldUseLocalAudio]);

    const ttsLines = useMemo(() => {
        const contentStr = String(safeContent);
        const rawSegments = contentStr.match(/[^.!?]+[.!?]+]?/g) || [contentStr];
        let charCounter = 0;
        return rawSegments.map((text: string) => {
            const trimmed = text.trim();
            const start = contentStr.indexOf(trimmed, charCounter);
            const actualStart = start !== -1 ? start : charCounter;
            const actualEnd = actualStart + trimmed.length;
            charCounter = actualEnd;
            return { text: trimmed, start: actualStart, end: actualEnd };
        });
    }, [safeContent]);

    const hasLyrics = useMemo(() => Array.isArray(prayer.lyrics) && prayer.lyrics.length > 0, [prayer.lyrics]);

    const displayLines = useMemo(() => {
        return (shouldUseLocalAudio && hasLyrics) ? prayer.lyrics : ttsLines;
    }, [shouldUseLocalAudio, hasLyrics, prayer.lyrics, ttsLines]);

    const activeLineIndex = useMemo(() => {
        if (shouldUseLocalAudio && hasLyrics) {
            const index = prayer.lyrics.findIndex((line: any, i: number) => {
                const nextLine = prayer.lyrics[i + 1];
                return currentTime >= line.time && (!nextLine || currentTime < nextLine.time);
            });
            return index !== -1 ? index : (currentTime > 0 ? prayer.lyrics.length - 1 : 0);
        } else {
            // Fallback: Si hay audio pero no líricas, usamos la proporción del tiempo sobre el texto
            const progress = currentTime / (duration || 1);
            const targetChar = Math.floor(progress * safeContent.length);
            const currentPos = shouldUseLocalAudio ? targetChar : activeGlobalCharIndex;

            return ttsLines.findIndex((line: any) =>
                currentPos >= line.start && currentPos < line.end
            );
        }
    }, [currentTime, duration, shouldUseLocalAudio, hasLyrics, prayer.lyrics, ttsLines, activeGlobalCharIndex, safeContent.length]);

    useEffect(() => {
        if (activeLineIndex !== -1 && lyricsContainerRef.current) {
            const activeElement = lyricsContainerRef.current.children[activeLineIndex + 1] as HTMLElement;
            if (activeElement) {
                activeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    }, [activeLineIndex]);

    useEffect(() => {
        if (shouldUseLocalAudio) {
            const url = prayer.audioUrl || dynamicAudioUrl;
            if (!url) return;
            const audio = new Audio(url);
            audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
            audio.onloadedmetadata = () => {
                setDuration(audio.duration);
                setIsVoiceReady(true);
            };
            audio.onerror = (e) => {
                console.error("Audio Load Error:", e);
                setAudioError(true);
            };
            audio.onended = () => { setIsPlaying(false); isPlayingRef.current = false; };
            audioRef.current = audio;
            return () => { audio.pause(); audioRef.current = null; };
        }
    }, [prayer.audioUrl, dynamicAudioUrl, shouldUseLocalAudio]);

    const togglePlay = () => {
        console.log("TogglePlay click. Current State:", isPlaying);
        
        // Detener podcasts/hits globales al empezar la oración
        if (!isPlaying) stopGlobalAudio();

        if (audioContextRef.current?.state === 'suspended') audioContextRef.current.resume();
        
        const url = prayer.audioUrl || dynamicAudioUrl;

        // Si es una oración que debería tener audio pero aún no lo hemos conseguido, mostramos cargando
        if (!url && isLoadingAudio) {
            return;
        }

        if (shouldUseLocalAudio) {
            if (!audioRef.current) {
                if (url) {
                    const audio = new Audio(url);
                    audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
                    audio.onloadedmetadata = () => {
                        setDuration(audio.duration);
                    };
                    audio.onended = () => { setIsPlaying(false); isPlayingRef.current = false; };
                    audioRef.current = audio;
                    audio.play().catch(e => {
                        console.error("Immediate Play Failed:", e);
                    });
                    setIsPlaying(true);
                    isPlayingRef.current = true;
                }
                return;
            }
            
            if (isPlaying) { 
                audioRef.current.pause(); 
                setIsPlaying(false); 
                isPlayingRef.current = false; 
            } else { 
                audioRef.current.play().catch(e => {
                    console.error("Play Failed:", e);
                });
                setIsPlaying(true); 
                isPlayingRef.current = true; 
            }
        } else {
            // Si no hay audio en absoluto, permitimos el modo visual
            setIsPlaying(!isPlaying);
            isPlayingRef.current = !isPlaying;
        }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const time = parseFloat(e.target.value);
        setCurrentTime(time);
        if (audioRef.current) {
            audioRef.current.currentTime = time;
        } else {
            const progress = time / (duration || 1);
            setActiveGlobalCharIndex(Math.floor(progress * safeContent.length));
        }
    };

    return (
        <div className={`fixed inset-0 w-full h-[100dvh] bg-midnight flex flex-col ${prayerTheme} text-off-white font-display overflow-hidden`}>
            {/* Header Fijo */}
            <header className="absolute top-0 left-0 w-full z-50 pt-12 pb-2 shrink-0 bg-transparent">
                <div className="flex items-center justify-between w-full px-6">
                    <button 
                        onClick={() => {
                            const originCategory = location.state?.category || 'clasicas';
                            navigate(`/camino?tab=oraciones&sub=${originCategory}`);
                        }} 
                        className="flex items-center justify-center size-10 rounded-full transition-opacity active:opacity-50"
                    >
                        <span className="material-symbols-outlined text-white/80" style={{ fontSize: '24px', fontVariationSettings: "'wght' 300" }}>chevron_left</span>
                    </button>
                    <div className="bg-white/5 rounded-full p-[3px] flex items-center">
                        <button className="px-5 py-1.5 rounded-full text-[10px] tracking-[0.2em] font-medium text-white shadow-sm transition-all bg-white/10 flex items-center gap-2">
                            {isLoadingAudio ? (
                                <><span className="material-symbols-outlined text-xs animate-spin">progress_activity</span> CONECTANDO...</>
                            ) : shouldUseLocalAudio ? (
                                <><span className="material-symbols-outlined text-xs text-sacred-gold">offline_pin</span> VOZ VIDDA</>
                            ) : (
                                <><span className="material-symbols-outlined text-xs">visibility</span> MODO VISUAL</>
                            )}
                        </button>
                    </div>
                    <div className="size-10"></div>
                </div>
            </header>

            <main className="flex-1 w-full h-full relative overflow-hidden pt-24 pb-[300px]">
                <div
                    ref={lyricsContainerRef}
                    className="px-8 h-full w-full flex flex-col items-center overflow-y-auto no-scrollbar pt-[15vh] pb-[30vh] space-y-8"
                    style={{ maskImage: 'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)' }}
                >
                    <h3 className="text-sm font-bold uppercase tracking-widest text-sacred-gold mb-4 shrink-0 text-center">{prayer.title}</h3>
                    {displayLines.map((line: any, i: number) => {
                        const isActive = i === activeLineIndex;
                        const isFuture = i > activeLineIndex;
                        return (
                            <p
                                key={i}
                                className={`font-sans leading-tight transition-all duration-500 ease-out cursor-pointer text-center max-w-md mx-auto text-2xl md:text-4xl tracking-tighter ${isActive ? 'text-white font-black opacity-100' : 'text-white/20 font-bold opacity-30'}`}
                                style={{ 
                                    willChange: 'opacity, color' 
                                }}
                            >
                                {line.text}
                            </p>
                        );
                    })}
                </div>
            </main>

            {/* Mando Reproductor Fijo en el fondo */}
            <section className="absolute bottom-0 left-0 w-full bg-midnight/90 backdrop-blur-xl py-6 px-8 flex flex-col items-center gap-6 border-t border-white/5 z-[60] shrink-0 rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
                <div className="w-full flex flex-col gap-3">
                    <div className="relative w-full h-1.5 bg-white/10 rounded-full overflow-hidden group">
                        {/* Capa de Progreso Fluida */}
                        <div 
                            className="absolute top-0 left-0 h-full bg-sacred-gold rounded-full transition-all duration-100 ease-linear pointer-events-none"
                            style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                        />
                        {/* Input invisible para interacción */}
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
                    <div className="flex justify-between text-[10px] font-mono text-white/40 font-medium tracking-wide">
                        <span>{new Date(currentTime * 1000).toISOString().substr(14, 5)}</span>
                        <span>{duration ? new Date(duration * 1000).toISOString().substr(14, 5) : "--:--"}</span>
                    </div>
                </div>

                <div className="flex items-center justify-center gap-10">
                    <button onClick={() => { const newTime = Math.max(0, currentTime - 5); setCurrentTime(newTime); if (shouldUseLocalAudio && audioRef.current) audioRef.current.currentTime = newTime; }} className="text-white/40 hover:text-white transition-colors p-2 active:scale-90"><span className="material-symbols-outlined text-3xl">replay_5</span></button>
                    <button 
                        onClick={togglePlay} 
                        disabled={shouldUseLocalAudio && !isVoiceReady}
                        className={`size-16 bg-sacred-gold rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(200,168,112,0.3)] transition-all ${shouldUseLocalAudio && !isVoiceReady ? 'opacity-20 grayscale cursor-not-allowed' : 'active:scale-95'}`}
                    >
                        <span className={`material-symbols-outlined text-midnight ${isLoadingAudio ? 'animate-spin' : ''}`} style={{ fontSize: '32px', fontVariationSettings: "'FILL' 1, 'wght' 600" }}>
                            {isLoadingAudio ? 'progress_activity' : (isPlaying ? 'pause' : 'play_arrow')}
                        </span>
                    </button>
                    <button onClick={() => { const newTime = Math.min(duration, currentTime + 5); setCurrentTime(newTime); if (shouldUseLocalAudio && audioRef.current) audioRef.current.currentTime = newTime; }} className="text-white/40 hover:text-white transition-colors p-2 active:scale-90"><span className="material-symbols-outlined text-3xl">forward_5</span></button>
                </div>

                <div className="w-full pt-2 border-t border-white/5 overflow-hidden">
                    <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-4 p-2 justify-center">
                        {AMBIENT_SOUNDS.map(amb => {
                            const isActive = selectedAmbience === amb.id;
                            return (
                                <button key={amb.id} onClick={() => setSelectedAmbience(amb.id)} className={`flex flex-col items-center gap-1 transition-all active:scale-95 shrink-0 ${isActive ? 'opacity-100 scale-105' : 'opacity-50 hover:opacity-80'}`}>
                                    <div className={`size-10 rounded-full flex items-center justify-center border transition-all relative ${isActive ? 'bg-sacred-gold text-midnight border-sacred-gold shadow-[0_0_15px_rgba(200,168,112,0.3)]' : 'bg-white/5 text-white border-white/10 hover:bg-white/10'}`}>
                                        <span className="material-symbols-outlined text-lg">{amb.icon}</span>
                                    </div>
                                    <span className={`text-[8px] font-bold uppercase tracking-widest ${isActive ? 'text-sacred-gold' : 'text-white/40'}`}>{amb.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>
        </div>
    );
};
