
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Tab } from '../types';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

// --- Shared Styles for Awakening Feature ---
const awakeningTheme = "bg-gradient-to-b from-midnight via-sanctuary to-terracotta";
const goldColor = "text-sacred-gold";
const goldBorder = "border-sacred-gold";
const goldBg = "bg-sacred-gold";

const DAYS_MAP = ['D','L','M','Mi','J','V','S'];

// --- Default Beliefs ---
const DEFAULT_BELIEFS = [
    { id: -1, text: "Todo obra para bien", type: "Fe" },
    { id: -2, text: "Soy amado eternamente", type: "Identidad" },
    { id: -3, text: "Gracia sobre gracia", type: "Promesa" },
    { id: -4, text: "Nueva misericordia cada mañana", type: "Esperanza" },
    { id: -5, text: "En paz me acuesto y duermo", type: "Reposo" }
];

const ATMOSPHERES = [
    { label: 'Mar', icon: 'waves' },
    { label: 'Lluvia', icon: 'water_drop' },
    { label: 'Templo', icon: 'account_balance' },
    { label: 'Bosque', icon: 'forest' }
];

export interface Rhythm {
    id: number;
    type: 'despertar' | 'reposo';
    hour: number;
    minute: number;
    days: number[]; // 0=Sunday, 1=Monday...
    atmosphere: string;
    beliefId?: number;
    beliefText?: string;
    active: boolean;
}

const INITIAL_AWAKENING: Rhythm = {
    id: 1,
    type: 'despertar',
    hour: 6,
    minute: 30,
    days: [1, 2, 3, 4, 5],
    atmosphere: 'Mar',
    beliefText: 'Todo obra para bien',
    beliefId: -1,
    active: true
};

const INITIAL_REPOSO: Rhythm = {
    id: 2,
    type: 'reposo',
    hour: 22,
    minute: 30,
    days: [1, 2, 3, 4, 5, 6, 0],
    atmosphere: 'Lluvia',
    beliefText: 'En paz me acuesto y duermo',
    beliefId: -5,
    active: true
};

// --- Notification Sync ---
const syncNotifications = async (rhythms: Rhythm[]) => {
    if (!Capacitor.isNativePlatform()) return;
    try {
        if ((await LocalNotifications.checkPermissions()).display !== 'granted') {
            await LocalNotifications.requestPermissions();
        }
        
        const pending = await LocalNotifications.getPending();
        if (pending.notifications.length > 0) {
            await LocalNotifications.cancel({ notifications: pending.notifications });
        }

        const newNotifications = [];
        let idCounter = 1;

        for (const rhythm of rhythms) {
            if (!rhythm.active) continue;

            const isReposo = rhythm.type === 'reposo';
            const title = isReposo ? 'Hora de Reposo' : 'Despierta Caminante';
            const body = isReposo ? 'Inicia tu noche en paz.' : (rhythm.beliefText || 'Todo obra para bien');

            for (const day of rhythm.days) {
                newNotifications.push({
                    id: idCounter++,
                    title,
                    body,
                    schedule: {
                        on: {
                            weekday: day + 1, // Capacitor uses 1 for Sunday
                            hour: rhythm.hour,
                            minute: rhythm.minute,
                        },
                        allowWhileIdle: true,
                    },
                    extra: {
                        type: rhythm.type,
                        beliefText: rhythm.beliefText
                    }
                });
            }
        }

        if (newNotifications.length > 0) {
            await LocalNotifications.schedule({ notifications: newNotifications });
        }
    } catch (e) {
        console.error("Error scheduling local notifications", e);
    }
};

// --- My Awakenings Screen (List) ---
export const MyAwakeningsScreen: React.FC = () => {
    const navigate = useNavigate();
    const [awakenings, setAwakenings] = useState<Rhythm[]>([]);

    useEffect(() => {
        const stored = localStorage.getItem('vidda_awakenings');
        if (stored) {
            setAwakenings(JSON.parse(stored));
        } else {
            // Seed initial if empty
            const initial = [INITIAL_AWAKENING, INITIAL_REPOSO];
            setAwakenings(initial);
            localStorage.setItem('vidda_awakenings', JSON.stringify(initial));
            syncNotifications(initial);
        }
    }, []);

    const handleDelete = (e: React.MouseEvent, id: number) => {
        e.preventDefault();
        e.stopPropagation();
        const updated = awakenings.filter(a => a.id !== id);
        setAwakenings(updated);
        localStorage.setItem('vidda_awakenings', JSON.stringify(updated));
        syncNotifications(updated);
    };

    const handleEdit = (e: React.MouseEvent, awakening: Rhythm) => {
        e.stopPropagation();
        navigate('/configurar-despertar', { state: { awakening } });
    };

    const formatTime = (h: number, m: number) => {
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        const mStr = m.toString().padStart(2, '0');
        return { time: `${h12}:${mStr}`, period: ampm };
    };

    const getAtmosphereIcon = (label: string) => {
        return ATMOSPHERES.find(a => a.label === label)?.icon || 'auto_awesome';
    };

    // Función para cerrar el módulo y volver al origen
    const handleClose = () => {
        // Navegamos hacia atrás. Si venimos de Home o Camino, volveremos allí.
        navigate(-1);
    };

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${awakeningTheme} text-off-white font-display`}>
            {/* Header Rediseñado: Sin Logo, Tamaño Consistente, Botón X */}
            <header className="px-6 pt-10 pb-2 flex items-center justify-between shrink-0 bg-midnight/40 backdrop-blur-md border-b border-white/5 min-h-[72px] z-50">
                <button 
                    onClick={handleClose} 
                    className="size-10 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors active:scale-90"
                    aria-label="Cerrar"
                >
                    <span className="material-symbols-outlined text-white/80 text-2xl">close</span>
                </button>
                <h1 className="text-xl font-serif font-bold tracking-tight text-white/90">Mis Ritmos</h1>
                <div className="size-10"></div>
            </header>

            <main className="flex-1 px-6 pb-32 overflow-y-auto no-scrollbar space-y-4 pt-6">
                {awakenings.length === 0 && (
                    <div className="text-center py-20 opacity-30">
                        <span className="material-symbols-outlined text-5xl mb-4">alarm_off</span>
                        <p className="font-serif italic">Tu descanso aún no tiene sintonía.</p>
                    </div>
                )}

                {awakenings.map(item => {
                    const { time, period } = formatTime(item.hour, item.minute);
                    const isReposo = item.type === 'reposo';
                    const itemTheme = isReposo ? 'bg-[#0A1224]/80 border-blue-900/30' : 'bg-sanctuary/60 border-white/10';
                    const iconColor = isReposo ? 'text-white' : goldColor;
                    const ringColor = isReposo ? 'bg-white' : goldBg;
                    const ringBorder = isReposo ? 'border-white' : goldBorder;

                    return (
                        <div key={item.id} className={`${itemTheme} backdrop-blur-xl border rounded-[32px] p-6 flex items-center justify-between relative overflow-hidden group ${!item.active ? 'opacity-50' : ''}`}>
                            <span className={`material-symbols-outlined absolute -bottom-4 -right-4 text-7xl opacity-5 ${isReposo ? 'text-blue-400' : 'text-sacred-gold'}`}>{isReposo ? 'dark_mode' : 'light_mode'}</span>
                            <div className="space-y-2 relative z-10 pointer-events-none">
                                <div className={`text-[10px] font-bold uppercase tracking-widest ${iconColor}`}>
                                    {isReposo ? 'Reposo' : 'Despertar'}
                                </div>
                                <div className="text-4xl font-light tracking-tight">{time} <span className="text-xl opacity-60">{period}</span></div>
                                <div className="flex gap-1 pt-1">
                                    {[1,2,3,4,5,6,0].map(d => { 
                                        const isSelected = item.days.includes(d);
                                        const label = DAYS_MAP[d];
                                        return (
                                            <div key={d} className={`size-6 rounded-full flex items-center justify-center text-[10px] border ${isSelected ? `${ringColor}/20 ${ringBorder}/40 ${iconColor} font-bold` : 'border-white/10 text-white/30'}`}>
                                                {label}
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex items-center gap-2 opacity-80 pt-1">
                                    <span className={`material-symbols-outlined text-sm ${iconColor}`}>{getAtmosphereIcon(item.atmosphere)}</span>
                                    <span className="text-xs font-light tracking-wide uppercase truncate max-w-[150px]">{item.beliefText || 'Sin creencia'}</span>
                                </div>
                            </div>
                            
                            <div className="flex flex-col gap-4 relative z-20">
                                <button 
                                    onClick={(e) => handleEdit(e, item)} 
                                    className={`size-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 ${iconColor} hover:bg-white/10 active:scale-90 transition-transform`}
                                >
                                    <span className="material-symbols-outlined text-xl">edit</span>
                                </button>
                                <button 
                                    onClick={(e) => handleDelete(e, item.id)} 
                                    className={`size-10 rounded-full bg-white/5 flex items-center justify-center border border-white/10 text-terracotta hover:bg-terracotta/20 hover:border-terracotta active:scale-90 transition-transform`}
                                >
                                    <span className="material-symbols-outlined text-xl">delete</span>
                                </button>
                            </div>
                        </div>
                    );
                })}
            </main>

            <button 
                onClick={() => navigate('/configurar-despertar')}
                className="fixed bottom-28 right-6 size-16 rounded-full bg-sacred-gold shadow-[0_0_25px_rgba(200,168,112,0.4)] flex items-center justify-center text-midnight z-50 active:scale-90 transition-transform hover:scale-105"
            >
                <span className="material-symbols-outlined text-4xl font-bold">add</span>
            </button>

            <nav className="fixed bottom-0 left-0 right-0 h-24 bg-midnight/80 backdrop-blur-2xl border-t border-white/5 flex items-center justify-around px-4 pb-4 z-40">
                <button onClick={() => navigate('/')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                    <div className="h-8 flex items-center justify-center">
                        <div className="cross-icon"><div className="cross-line-v"></div><div className="cross-line-h"></div></div>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">INICIO</span>
                </button>
                <button onClick={() => navigate('/camino')} className="flex flex-col items-center justify-center gap-1 w-16 text-sacred-gold">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'FILL' 1, 'wght' 200"}}>conversion_path</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">CAMINO</span>
                </button>
                <button onClick={() => navigate('/verdad')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'wght' 200"}}>local_fire_department</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VERDAD</span>
                </button>
                <button onClick={() => navigate('/la-red')} className="flex flex-col items-center justify-center gap-1 w-16 text-white/30 hover:text-white/60">
                    <div className="h-8 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[28px]" style={{fontVariationSettings: "'wght' 200"}}>water_drop</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-[0.15em]">VIDA</span>
                </button>
            </nav>
        </div>
    );
};

// --- Configure Awakening Screen ---
export const ConfigureAwakeningScreen: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const editingItem = location.state?.awakening as Rhythm | undefined;

    // State
    const [type, setType] = useState<'despertar' | 'reposo'>(editingItem?.type || 'despertar');
    const [hour, setHour] = useState(editingItem?.hour ?? (type === 'despertar' ? 6 : 22));
    const [minute, setMinute] = useState(editingItem?.minute ?? 30);
    const [selectedDays, setSelectedDays] = useState<number[]>(editingItem?.days || (type === 'despertar' ? [1,2,3,4,5] : [1,2,3,4,5,6,0]));
    const [atmosphere, setAtmosphere] = useState(editingItem?.atmosphere || 'Mar');
    const [selectedBeliefId, setSelectedBeliefId] = useState<number>(editingItem?.beliefId || DEFAULT_BELIEFS[0].id);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // Loaded Beliefs
    const [customBeliefs, setCustomBeliefs] = useState<any[]>([]);

    useEffect(() => {
        const storedBeliefs = localStorage.getItem('vidda_beliefs');
        if (storedBeliefs) {
            setCustomBeliefs(JSON.parse(storedBeliefs));
        }
    }, []);

    const toggleDay = (dayIndex: number) => {
        if (selectedDays.includes(dayIndex)) {
            setSelectedDays(selectedDays.filter(d => d !== dayIndex));
        } else {
            setSelectedDays([...selectedDays, dayIndex]);
        }
    };

    const handleSave = () => {
        let belief = DEFAULT_BELIEFS.find(b => b.id === selectedBeliefId);
        if (!belief) {
            belief = customBeliefs.find(b => b.id === selectedBeliefId);
        }
        
        const newItem: Rhythm = {
            id: editingItem?.id || Date.now(),
            type,
            hour,
            minute,
            days: selectedDays,
            atmosphere,
            beliefId: belief?.id,
            beliefText: belief?.text || 'Sin creencia asignada',
            active: true
        };

        const stored = localStorage.getItem('vidda_awakenings');
        let list: Rhythm[] = stored ? JSON.parse(stored) : [];

        if (editingItem) {
            list = list.map(a => a.id === editingItem.id ? newItem : a);
        } else {
            list.push(newItem);
        }

        localStorage.setItem('vidda_awakenings', JSON.stringify(list));
        syncNotifications(list);
        
        // IMPORTANTE: Al guardar, reemplazamos la entrada en el historial para que el botón 'atrás' del listado funcione bien.
        navigate('/mis-despertares', { replace: true });
    };

    const adjustTime = (type: 'hour' | 'minute', delta: number) => {
        if (type === 'hour') {
            setHour(prev => {
                const next = prev + delta;
                if (next > 23) return 0;
                if (next < 0) return 23;
                return next;
            });
        } else {
            setMinute(prev => {
                const next = prev + delta;
                if (next > 59) return 0;
                if (next < 0) return 59;
                return next;
            });
        }
    };

    const getSelectedBeliefText = () => {
        const def = DEFAULT_BELIEFS.find(b => b.id === selectedBeliefId);
        if (def) return def.text;
        const cust = customBeliefs.find(b => b.id === selectedBeliefId);
        if (cust) return cust.text;
        return "Seleccionar Creencia...";
    };

    const isReposo = type === 'reposo';
    const currentTheme = isReposo 
        ? "bg-[#050A15] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#0A1224] via-[#050A15] to-[#03060C]" 
        : awakeningTheme;
    const accentColor = isReposo ? "text-white" : "text-sacred-gold";
    const accentBg = isReposo ? "bg-white" : "bg-sacred-gold";
    const accentBorder = isReposo ? "border-white" : "border-sacred-gold";
    const accentHover = isReposo ? "hover:bg-white/20" : "hover:bg-sacred-gold/20";
    const panelBg = isReposo ? "bg-[#0B1528]/80 border-blue-900/30" : "bg-sanctuary/60 border-white/15";

    return (
        <div className={`h-[100dvh] overflow-hidden flex flex-col ${currentTheme} transition-colors duration-700 text-off-white font-display`}>
            {/* Header consistente: Botón X para cancelar y volver al listado */}
            <header className="px-6 pt-10 pb-2 flex items-center justify-between shrink-0 bg-midnight/40 backdrop-blur-md border-b border-white/5 min-h-[72px] z-50">
                <button 
                    onClick={() => navigate(-1)} 
                    className="size-10 rounded-full flex items-center justify-center hover:bg-white/5 transition-colors active:scale-90"
                    aria-label="Cancelar"
                >
                    <span className="material-symbols-outlined text-white/80 text-2xl">close</span>
                </button>
                <div className="flex bg-white/5 p-1 rounded-full border border-white/10">
                    <button 
                        onClick={() => { setType('despertar'); if(!editingItem) { setHour(6); setSelectedDays([1,2,3,4,5]); } }}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${!isReposo ? `bg-white/10 ${accentColor} shadow-md` : 'text-white/40'}`}
                    >
                        Despertar
                    </button>
                    <button 
                        onClick={() => { setType('reposo'); if(!editingItem) { setHour(22); setSelectedDays([1,2,3,4,5,6,0]); } }}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase transition-all ${isReposo ? `bg-white/10 ${accentColor} shadow-md` : 'text-white/40'}`}
                    >
                        Reposo
                    </button>
                </div>
                <button onClick={handleSave} className={`${accentColor} size-10 flex items-center justify-center hover:bg-white/5 rounded-full`}>
                    <span className="material-symbols-outlined text-3xl font-bold">check</span>
                </button>
            </header>

            <main className="flex-1 px-6 pb-32 overflow-y-auto no-scrollbar pt-6">
                {/* Time Picker Visualization */}
                <section className="mb-8">
                    <div className={`${panelBg} backdrop-blur-xl border rounded-[40px] p-8 flex justify-center items-center gap-8 shadow-lg transition-colors duration-500`}>
                        <div className="flex flex-col items-center gap-4">
                            <button onClick={() => adjustTime('hour', 1)} className="text-white/40 hover:text-white"><span className="material-symbols-outlined">expand_less</span></button>
                            <span className="text-6xl font-light tabular-nums text-white">{hour.toString().padStart(2,'0')}</span>
                            <button onClick={() => adjustTime('hour', -1)} className="text-white/40 hover:text-white"><span className="material-symbols-outlined">expand_more</span></button>
                        </div>
                        <span className={`${accentColor} text-4xl mb-1 transition-colors duration-500`}>:</span>
                        <div className="flex flex-col items-center gap-4">
                            <button onClick={() => adjustTime('minute', 5)} className="text-white/40 hover:text-white"><span className="material-symbols-outlined">expand_less</span></button>
                            <span className="text-6xl font-light tabular-nums text-white">{minute.toString().padStart(2,'0')}</span>
                            <button onClick={() => adjustTime('minute', -5)} className="text-white/40 hover:text-white"><span className="material-symbols-outlined">expand_more</span></button>
                        </div>
                    </div>
                </section>

                {/* Days of Week */}
                <section className="mb-8">
                    <h3 className="text-[10px] tracking-[0.2em] uppercase text-white/50 mb-4 font-bold">DÍAS DE LA SEMANA</h3>
                    <div className="flex justify-between gap-1">
                        {[1,2,3,4,5,6,0].map((d) => (
                            <button 
                                key={d}
                                onClick={() => toggleDay(d)}
                                className={`size-10 rounded-full flex items-center justify-center text-xs transition-all ${selectedDays.includes(d) ? `${accentBg} text-midnight font-bold shadow-[0_0_15px_rgba(200,168,112,0.4)]` : 'border border-white/20 text-white/50'}`}
                            >
                                {DAYS_MAP[d]}
                            </button>
                        ))}
                    </div>
                </section>

                {/* Atmosphere */}
                <section className="mb-8">
                    <h3 className="text-[10px] tracking-[0.2em] uppercase text-white/50 mb-4 font-bold">ATMÓSFERA SONORA</h3>
                    <div className={`${panelBg} backdrop-blur-xl border rounded-3xl p-4 flex justify-between items-center overflow-x-auto no-scrollbar gap-2 transition-colors duration-500`}>
                        {ATMOSPHERES.map(atm => (
                            <button 
                                key={atm.label}
                                onClick={() => setAtmosphere(atm.label)}
                                className="flex flex-col items-center gap-2 min-w-[60px]"
                            >
                                <div className={`size-12 rounded-full border flex items-center justify-center transition-all ${atmosphere === atm.label ? `${accentBorder} ${accentColor} bg-white/5 shadow-lg` : 'border-white/20 text-white/60'}`}>
                                    <span className="material-symbols-outlined">
                                        {atm.icon}
                                    </span>
                                </div>
                                <span className={`text-[10px] ${atmosphere === atm.label ? accentColor : 'text-white/40'}`}>{atm.label}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Belief Selection - Custom Dropdown */}
                <section className="mb-8 relative z-50">
                    <h3 className="text-[10px] tracking-[0.2em] uppercase text-white/50 mb-4 font-bold">SELECCIÓN DE {isReposo ? 'REFLEXIÓN' : 'CREENCIA'}</h3>
                    
                    <div className="relative">
                        <button 
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className={`w-full ${panelBg} backdrop-blur-xl border rounded-2xl px-5 py-4 flex justify-between items-center active:bg-white/5 transition-colors text-left shadow-lg duration-500`}
                        >
                            <div className="flex items-center gap-3 overflow-hidden">
                                <span className={`material-symbols-outlined ${accentColor} text-xl transition-colors duration-500`}>auto_awesome</span>
                                <span className="text-sm text-white/90 truncate pr-2">{getSelectedBeliefText()}</span>
                            </div>
                            <span className={`material-symbols-outlined text-white/40 transition-transform duration-300 ${isDropdownOpen ? 'rotate-180' : ''}`}>expand_more</span>
                        </button>

                        {isDropdownOpen && (
                            <div className="absolute top-full mt-2 left-0 w-full bg-[#0A1128] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 z-50 max-h-[300px] overflow-y-auto custom-scrollbar">
                                {/* Default Beliefs */}
                                <div className="bg-white/5 px-4 py-2 text-[10px] font-bold text-white/30 uppercase tracking-widest border-b border-white/5">Fundamentales</div>
                                {DEFAULT_BELIEFS.filter(b => isReposo ? b.type === 'Reposo' || b.type === 'Paz' : b.type !== 'Reposo').map(b => (
                                    <button 
                                        key={b.id}
                                        onClick={() => { setSelectedBeliefId(b.id); setIsDropdownOpen(false); }}
                                        className={`w-full text-left px-5 py-3 border-b border-white/5 transition-colors flex justify-between items-center ${selectedBeliefId === b.id ? (isReposo ? 'bg-blue-900/40' : 'bg-sacred-gold/10') : 'hover:bg-white/5'}`}
                                    >
                                        <span className={`text-sm ${selectedBeliefId === b.id ? accentColor : 'text-white/80'}`}>{b.text}</span>
                                        {selectedBeliefId === b.id && <span className={`material-symbols-outlined ${accentColor} text-sm`}>check</span>}
                                    </button>
                                ))}

                                {/* Custom Beliefs */}
                                <div className="bg-white/5 px-4 py-2 text-[10px] font-bold text-white/30 uppercase tracking-widest border-b border-white/5 border-t">Personalizadas</div>
                                {customBeliefs.length > 0 ? (
                                    customBeliefs.map(b => (
                                        <button 
                                            key={b.id}
                                            onClick={() => { setSelectedBeliefId(b.id); setIsDropdownOpen(false); }}
                                            className={`w-full text-left px-5 py-3 border-b border-white/5 transition-colors flex justify-between items-center ${selectedBeliefId === b.id ? (isReposo ? 'bg-blue-900/40' : 'bg-sacred-gold/10') : 'hover:bg-white/5'}`}
                                        >
                                            <span className={`text-sm truncate pr-2 ${selectedBeliefId === b.id ? accentColor : 'text-white/80'}`}>{b.text}</span>
                                            {selectedBeliefId === b.id && <span className={`material-symbols-outlined ${accentColor} text-sm`}>check</span>}
                                        </button>
                                    ))
                                ) : (
                                    <div 
                                        onClick={() => navigate('/crear-creencia')}
                                        className="px-5 py-4 text-center cursor-pointer hover:bg-white/5"
                                    >
                                        <p className="text-xs text-white/40 mb-1">No tienes {isReposo ? 'reflexiones' : 'creencias'} personalizadas.</p>
                                        <span className={`text-[10px] ${accentColor} font-bold uppercase underline`}>Crear en Taller</span>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </section>

                {/* Faith Seal or Body Scan */}
                <section className={`flex items-center justify-between ${panelBg} backdrop-blur-xl border rounded-2xl px-5 py-4 transition-colors duration-500`}>
                    <div>
                        <h3 className="text-sm font-medium">{isReposo ? 'Escaneo Corporal' : 'Sello de Fe'}</h3>
                        <p className="text-[10px] text-white/40">{isReposo ? 'Audio guiado al dormir' : "Vibración rítmica de 'latido'"}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className={`w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:${accentBg}`}></div>
                    </label>
                </section>
            </main>
        </div>
    );
};
