
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { fetchNewsRSS, NewsItem } from '../services/rssService';
import { Globe, Users, ExternalLink, RefreshCw, ChevronRight, Filter, BookOpen, Heart, Stars, Search, X, Check, Activity, Phone, Video, MoreVertical, Paperclip, Camera, Mic, CheckCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatService, Message, Circle } from '../services/chatService';
import { getBiblicalContext, BiblicalVerse } from '../services/bibleSearchService';

// --- Icons ---
const PrayingHandsIcon = () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M7 20V5.72C7 5.03 7.42 4.4 8.07 4.16C9.17 3.76 10.42 4.54 10.5 5.71L10.99 12.86L11.03 7.64C11.06 6.88 11.59 6.22 12.33 6.07C13.43 5.85 14.47 6.69 14.49 7.81L14.73 20H7Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12.33 6.07001L13.88 3.55001C14.19 3.04001 14.9 2.94001 15.33 3.34001L16.27 4.21001C16.63 4.54001 16.68 5.09001 16.39 5.48001L14.49 7.81001" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M14.73 20H15.08C16.14 20 17 19.14 17 18.08V12.78C17 12.19 16.67 11.66 16.14 11.4L14.49 10.58" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

// --- Mocks ---
const PRAYER_REQUESTS = [
    {
        id: 1,
        author: "Elena M.",
        time: "hace 5m",
        content: "Pido oración por la sanidad de mi abuelo y fortaleza para mi familia en este tiempo...",
        prayingCount: 12,
        initial: "person",
        color: "bg-clay/40"
    },
    {
        id: 2,
        author: "Marcos G.",
        time: "hace 12m",
        content: "Doy gracias por el nuevo proyecto laboral. Que sea para Su gloria y servicio...",
        prayingCount: 0,
        initial: "church",
        color: "bg-indigo-900/30"
    },
    {
        id: 3,
        author: "Lucía R.",
        time: "hace 1h",
        content: "¡Dios es fiel! La gratitud desborda mi corazón por todas las bendiciones recibidas.",
        prayingCount: 34,
        initial: "person",
        color: "bg-emerald-900/30"
    }
];

// Define specific members for each circle
const MEMBERS_CIRCLE_1 = [
    { id: 101, name: "Tú", role: "Admin", image: null },
    { id: 102, name: "Elena M.", role: "Miembro", image: null },
    { id: 103, name: "Marcos G.", role: "Miembro", image: null },
    { id: 104, name: "Lucía R.", role: "Miembro", image: null },
    { id: 105, name: "Pastor Juan", role: "Guía", image: null },
    { id: 106, name: "Ana S.", role: "Miembro", image: null },
    { id: 107, name: "Pedro L.", role: "Miembro", image: null },
    { id: 108, name: "Marta D.", role: "Miembro", image: null },
];

const MEMBERS_CIRCLE_2 = [
    { id: 201, name: "Tú", role: "Miembro", image: null },
    { id: 202, name: "Elena M.", role: "Admin", image: null },
];

const MEMBERS_CIRCLE_3 = [
    { id: 301, name: "Admin General", role: "Admin", image: null },
    { id: 302, name: "Tú", role: "Miembro", image: null },
    { id: 303, name: "Sofía", role: "Miembro", image: null },
];

const CIRCLES = [
    {
        id: 1,
        name: "Círculo de Sanación",
        time: "12:45",
        lastMessage: "Padre, pedimos por la salud de Elena...",
        status: "Nueva petición...",
        icon: "diversity_1",
        iconColor: "text-sacred-gold",
        bgIcon: "bg-sacred-gold/10",
        members: MEMBERS_CIRCLE_1,
        description: "Espacio sagrado para interceder por la salud física y espiritual de nuestros hermanos.",
        type: "group",
        isAdmin: true 
    },
    {
        id: 2,
        name: "Elena M.",
        time: "MAR",
        lastMessage: "Amén. Muchas gracias por tus palabras.",
        status: "",
        icon: "person",
        iconColor: "text-white/30",
        bgIcon: "bg-white/5",
        members: MEMBERS_CIRCLE_2,
        description: "Chat privado.",
        type: "individual",
        isAdmin: false
    },
    {
        id: 3,
        name: "Comunidad Vidda Norte",
        time: "LUN",
        lastMessage: "Marcos ha compartido un testimonio.",
        status: "3 intenciones nuevas",
        icon: "group",
        iconColor: "text-terracotta",
        bgIcon: "bg-terracotta/20",
        members: MEMBERS_CIRCLE_3,
        description: "Grupo oficial de la comunidad norte. Noticias, eventos y comunión.",
        type: "community",
        isAdmin: false
    }
];


// --- Helper Components for Special Messages ---

const BibleVerseCard: React.FC<{ reference: string; content: string; isMe: boolean }> = ({ reference, content, isMe }) => (
    <div className={`p-4 rounded-2xl ${isMe ? 'bg-sacred-gold/10 border border-sacred-gold/30' : 'bg-white/5 border border-white/10'} flex flex-col gap-2 max-w-full overflow-hidden shadow-inner`}>
        <div className="flex items-center gap-2 text-sacred-gold">
            <BookOpen size={12} className="shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{reference}</span>
        </div>
        <p className="text-sm italic font-serif leading-relaxed text-white/90">
            "{content}"
        </p>
    </div>
);

const PrayerRequestCard: React.FC<{ 
    author: string; 
    content: string; 
    prayingCount: number; 
    onJoin: () => void; 
    isMe: boolean;
    hasJoined?: boolean;
}> = ({ author, content, prayingCount, onJoin, isMe, hasJoined }) => (
    <div className={`p-5 rounded-3xl ${isMe ? 'bg-black/20 border border-sacred-gold/20' : 'bg-black/40 border border-white/10'} flex flex-col gap-4 max-w-full shadow-2xl relative overflow-hidden group`}>
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <span className="material-symbols-outlined text-4xl text-sacred-gold">volunteer_activism</span>
        </div>
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Heart size={14} className="text-sacred-gold fill-sacred-gold/20" />
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-sacred-gold/80">Llamado a la Oración</span>
            </div>
            {prayingCount > 0 && (
                <div className="flex items-center gap-1.5 bg-sacred-gold/20 px-2 py-0.5 rounded-full border border-sacred-gold/20">
                    <Activity size={10} className="text-sacred-gold" />
                    <span className="text-[10px] font-bold text-sacred-gold">{prayingCount}</span>
                </div>
            )}
        </div>
        <p className="text-[15px] leading-relaxed text-white/90 font-serif italic">
            "{content}"
        </p>
        <button 
            onClick={(e) => { e.stopPropagation(); onJoin(); }}
            disabled={hasJoined || isMe}
            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 ${hasJoined ? 'bg-white/10 text-white/60' : 'bg-sacred-gold text-midnight shadow-lg shadow-sacred-gold/20'}`}
        >
            {hasJoined ? (
                <>
                    <Check size={16} />
                    <span className="text-[10px] font-bold tracking-widest uppercase">ME HE UNIDO</span>
                </>
            ) : (
                <>
                    <span className="material-symbols-outlined text-xl">prayer_times</span>
                    <span className="text-[10px] font-bold tracking-widest uppercase text-midnight">UNIRME EN ORACIÓN</span>
                </>
            )}
        </button>
    </div>
);

const BlessingBubble: React.FC<{ text: string; isMe: boolean }> = ({ text, isMe }) => (
    <div className={`p-5 rounded-3xl ${isMe ? 'bg-sacred-gold/10' : 'bg-white/5'} border-l-4 ${isMe ? 'border-sacred-gold' : 'border-white/20'} flex flex-col gap-2 relative overflow-hidden group`}>
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity scale-150">
            <Stars size={40} className="text-sacred-gold" />
        </div>
        <span className="text-[8px] font-bold tracking-[0.4em] uppercase text-sacred-gold/60">Bendición del Círculo</span>
        <p className="text-lg font-serif italic text-white/95 leading-relaxed pr-8">
            "{text}"
        </p>
    </div>
);



export const LaRedScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [view, setView] = useState<'comunidad' | 'circulos'>('comunidad');
    const [realCircles, setRealCircles] = useState<Circle[]>([]);

    useEffect(() => {
        if (!user) return;
        const unsub = chatService.subscribeCircles(user.uid, (circles) => {
            setRealCircles(circles);
        });
        return () => unsub();
    }, [user]);

    const displayCircles = realCircles.length > 0 ? realCircles : CIRCLES; // Fallback to mock if empty


    return (
        <Layout 
            activeNav={Tab.VIDA} 
            showProfile={false} 
            showHeader={true}
            headerContent={
                <header className="px-6 bg-midnight border-b border-white/5 h-[110px] flex items-end pt-14 pb-2">
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar w-full px-2">
                        <button
                            onClick={() => setView('comunidad')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'comunidad' ? 'text-white' : 'text-white/40'}`}
                        >
                            Comunidad
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${view === 'comunidad' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>

                        <button
                            onClick={() => setView('circulos')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'circulos' ? 'text-white' : 'text-white/40'}`}
                        >
                            Círculos
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${view === 'circulos' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>

                    </div>
                </header>
            }
        >

            <main className={`flex-1 w-full flex flex-col px-6 gap-6 pt-4`}>
                {view === 'comunidad' ? (
                    <>
                        <section>
                            <div className="glass-panel rounded-3xl p-8 flex flex-col items-center text-center gap-5 relative overflow-hidden" data-maestro-target="evangelio del día">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-sacred-gold/30 rounded-full blur-sm"></div>
                                <h3 className="text-[10px] font-bold tracking-[0.3em] text-sacred-gold uppercase">Evangelio del Día</h3>
                                <span className="material-symbols-outlined text-sacred-gold text-4xl opacity-40">format_quote</span>
                                <div className="flex flex-col gap-4">
                                    <p className="text-xl font-serif italic text-white/95 leading-relaxed px-2">
                                        "Dad gracias en todo, porque esta es la voluntad de Dios"
                                    </p>
                                    <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-sacred-gold/80">
                                        Tesalonicenses 5:18
                                    </p>
                                </div>
                            </div>
                        </section>
                        
                        <div className="flex items-center justify-between mt-2">
                            <h3 className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/40">Actividad de la Comunidad</h3>
                            <button className="text-[10px] font-bold tracking-[0.1em] uppercase text-sacred-gold/60">Filtrar</button>
                        </div>

                        <section className="flex flex-col gap-4">
                            {PRAYER_REQUESTS.map(req => (
                                <div key={req.id} className="glass-panel rounded-2xl p-5 flex flex-col gap-5 border border-white/5" data-maestro-target="petición de oración de la comunidad">
                                    <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-3">
                                            <button 
                                                onClick={async () => {
                                                    if (!user) return;
                                                    // In a real app, req.userId would be available. 
                                                    // Using a deterministic ID based on name for this mock-to-real transition
                                                    const otherId = `user_${req.author.replace(/\s/g, '_').toLowerCase()}`;
                                                    const dmId = await chatService.getOrCreateDM(user.uid, otherId, req.author);
                                                    navigate(`/chat-circulo/${dmId}`);
                                                }}
                                                className={`size-10 rounded-full ${req.color} border border-white/10 overflow-hidden flex items-center justify-center active:scale-90 transition-transform`}
                                            >
                                                <span className="material-symbols-outlined text-white/30 text-sm">{req.initial}</span>
                                            </button>
                                            <div className="text-left">
                                                <div className="flex items-center gap-2">
                                                    <button 
                                                        onClick={async () => {
                                                            if (!user) return;
                                                            const otherId = `user_${req.author.replace(/\s/g, '_').toLowerCase()}`;
                                                            const dmId = await chatService.getOrCreateDM(user.uid, otherId, req.author);
                                                            navigate(`/chat-circulo/${dmId}`);
                                                        }}
                                                        className="text-sm font-semibold text-white/90 hover:text-sacred-gold transition-colors"
                                                    >
                                                        {req.author}
                                                    </button>
                                                    <span className="text-[10px] text-white/30">• {req.time}</span>
                                                </div>
                                                <p className="text-xs text-white/60 mt-1 leading-relaxed">{req.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <span className={`material-symbols-outlined text-[16px] ${req.prayingCount > 0 ? 'text-sacred-gold' : 'text-white/20'}`}>prayer_times</span>
                                            <span className="text-[10px] text-white/40 italic">
                                                {req.prayingCount > 0 ? `${req.prayingCount} hermanos orando` : 'Sé el primero en orar'}
                                            </span>
                                        </div>
                                        <button className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/15 rounded-xl hover:bg-white/10 transition-all active:scale-95 group">
                                            <span className={`material-symbols-outlined text-[20px] group-active:scale-125 transition-transform ${req.prayingCount > 0 ? 'text-sacred-gold' : 'text-white/40'}`}>prayer_times</span>
                                            <span className="text-[10px] font-bold text-white/90 tracking-widest">ORAR</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </section>
                        
                        <section className="mt-4 flex justify-center w-full pb-10">
                            <button 
                                onClick={() => navigate('/muro-milagros')}
                                className="w-full max-w-xs py-5 rounded-2xl bg-sacred-gold text-midnight font-bold tracking-[0.25em] flex items-center justify-center gap-3 gold-glow active:scale-[0.98] transition-all"
                            >
                                <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                                <span className="text-xs">MURO DE MILAGROS</span>
                            </button>
                        </section>
                    </>
                ) : view === 'circulos' ? (
                    <div className="flex flex-col gap-3 pb-20">
                        {displayCircles.map(circle => (
                            <button 
                                key={circle.id}
                                onClick={() => navigate(`/chat-circulo/${circle.id}`)}
                                className="glass-panel w-full rounded-2xl p-4 flex items-center gap-4 transition-all active:scale-[0.98]"
                            >
                                <div className="relative">
                                    <div className={`size-14 rounded-full ${circle.bgIcon || 'bg-sacred-gold/20'} border border-white/10 flex items-center justify-center overflow-hidden`}>
                                        <span className={`material-symbols-outlined ${circle.iconColor || 'text-sacred-gold'} text-2xl`}>{circle.icon || 'groups'}</span>
                                    </div>
                                </div>
                                <div className="flex-1 text-left">
                                    <div className="flex justify-between items-baseline">
                                        <h3 className="text-sm font-semibold text-white/90">{circle.name}</h3>
                                        <div className="flex items-center gap-2">
                                            {user && circle.lastMessageTime && (!circle.lastReadTime?.[user.uid] || circle.lastMessageTime.toMillis?.() > circle.lastReadTime[user.uid].toMillis?.()) && (
                                                <div className="w-2 h-2 rounded-full bg-sacred-gold shadow-[0_0_8px_rgba(200,168,112,0.8)]"></div>
                                            )}
                                            <span className="text-[10px] text-white/30 font-medium tracking-wider">
                                                {circle.lastMessageTime ? (circle.lastMessageTime.toDate ? circle.lastMessageTime.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : circle.lastMessageTime.toLocaleTimeString ? circle.lastMessageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Ahora') : ''}
                                            </span>
                                        </div>
                                    </div>
                                    <p className="text-xs text-white/40 mt-1 line-clamp-1 italic">
                                        {circle.lastMessage ? `"${circle.lastMessage}"` : "Escribe el primer mensaje..."}
                                    </p>
                                </div>
                            </button>
                        ))}
                    </div>
                ) : null}
            </main>

            {view === 'circulos' && (
                <button 
                    onClick={() => navigate('/crear-circulo')}
                    className="fixed bottom-28 right-6 size-14 bg-sacred-gold rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(200,168,112,0.4)] active:scale-95 transition-transform z-40"
                >
                    <span className="material-symbols-outlined text-midnight text-3xl font-bold">add</span>
                </button>
            )}
        </Layout>
    );
};

// --- CircleChatScreen ---
export const CircleChatScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { id } = useParams<{ id: string }>();
    
    const [circle, setCircle] = useState<Circle | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [typingUser, setTypingUser] = useState<string | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Modals & Panels State
    const [showBibleSearch, setShowBibleSearch] = useState(false);
    const [bibleQuery, setBibleQuery] = useState("");
    const [bibleResults, setBibleResults] = useState<BiblicalVerse[]>([]);
    const [isSearchingBible, setIsSearchingBible] = useState(false);
    const [showBlessingsMenu, setShowBlessingsMenu] = useState(false);
    
    // Voice Dictation States
    const recognitionRef = useRef<any>(null);
    const [isDictating, setIsDictating] = useState(false);
    const isDictatingRef = useRef(false);
    const baseTextRef = useRef(""); 
    const interimTextRef = useRef("");

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.lang = 'es-ES';
            recognition.continuous = false; 
            recognition.interimResults = true;

            recognition.onresult = (event: any) => {
                let currentInterim = "";
                let currentFinal = "";
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const transcript = event.results[i][0].transcript;
                    if (event.results[i].isFinal) currentFinal += transcript;
                    else currentInterim += transcript;
                }
                if (currentFinal) {
                    const base = baseTextRef.current.trim();
                    const final = currentFinal.trim();
                    baseTextRef.current = base ? `${base} ${final}` : final;
                }
                interimTextRef.current = currentInterim.trim();
                const display = (baseTextRef.current.trim() || interimTextRef.current.trim()) 
                    ? `${baseTextRef.current.trim()} ${interimTextRef.current.trim()}`.trim() 
                    : "";
                setInput(display);
            };

            recognition.onend = () => {
                interimTextRef.current = "";
                if (isDictatingRef.current) {
                    try { recognition.start(); } catch (e) {}
                }
            };

            recognition.onerror = (e: any) => {
                if (e.error !== 'no-speech' && e.error !== 'aborted') {
                    setIsDictating(false);
                    isDictatingRef.current = false;
                }
            };
            recognitionRef.current = recognition;
        }
        return () => { if (recognitionRef.current) recognitionRef.current.stop(); };
    }, []);

    const toggleDictation = () => {
        if (isDictating) { 
            setIsDictating(false); 
            isDictatingRef.current = false; 
            if (recognitionRef.current) recognitionRef.current.stop(); 
        } else { 
            baseTextRef.current = input; 
            setIsDictating(true); 
            isDictatingRef.current = true; 
            if (recognitionRef.current) try { recognitionRef.current.start(); } catch (e) {} 
        }
    };

    useEffect(() => {
        if (!id || !user) return;

        // 1. Get Circle Info (from real data or mock fallback for initial dev)
        const mockCircle = CIRCLES.find(c => c.id.toString() === id);
        if (mockCircle) {
            setCircle({
                id: mockCircle.id.toString(),
                name: mockCircle.name,
                description: mockCircle.description,
                type: mockCircle.type as 'group' | 'individual',
                members: mockCircle.members.map(m => m.id.toString()),
                icon: mockCircle.icon,
                bgIcon: mockCircle.bgIcon,
                iconColor: mockCircle.iconColor
            });
        }

        // 2. Subscribe to Messages
        const unsub = chatService.subscribeMessages(id, user.uid, (msgs) => {
            setMessages(msgs);
            setIsLoading(false);
        });

        // 3. Subscribe to Typing
        const unsubTyping = chatService.subscribeTyping(id, user.uid, (userName) => {
            setTypingUser(userName);
        });

        return () => {
            unsub();
            unsubTyping();
        };
    }, [id, user]);

    useEffect(() => {
        if (id && user && !isLoading) {
            chatService.markDMOsRead(id, user.uid);
        }
    }, [id, user, messages.length, isLoading]);

    useEffect(() => {
        if (!id || !user) return;
        const timeout = setTimeout(() => {
            if (input.trim()) {
                chatService.setTypingStatus(id, user.uid, user.displayName || "Usuario");
            }
        }, 500);
        return () => clearTimeout(timeout);
    }, [input, id, user]);

    useEffect(() => {
        if (scrollRef.current && !isLoadingMore) {
            scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages, isLoadingMore]);

    const handleScroll = async (e: React.UIEvent<HTMLDivElement>) => {
        if (e.currentTarget.scrollTop === 0 && !isLoadingMore && messages.length > 0) {
            setIsLoadingMore(true);
            const prevHeight = e.currentTarget.scrollHeight;
            const pastMessages = await chatService.loadMoreMessages(id!, user!.uid, messages[0].id);
            if (pastMessages.length > 0) {
                setMessages(prev => {
                    const existingIds = new Set(prev.map(m => m.id));
                    const uniquePast = pastMessages.filter(m => !existingIds.has(m.id));
                    return [...uniquePast, ...prev];
                });
                setTimeout(() => {
                    if (scrollRef.current) {
                        scrollRef.current.scrollTop = scrollRef.current.scrollHeight - prevHeight;
                    }
                }, 0);
            }
            setIsLoadingMore(false);
        }
    };

    const handleSend = async (textOverride?: string, type: Message['type'] = 'text', extras?: any) => {
        const msgText = textOverride || input;
        if (!msgText.trim() || !id || !user) return;
        
        if (isDictating) {
            setIsDictating(false);
            isDictatingRef.current = false;
            if (recognitionRef.current) recognitionRef.current.stop();
        }

        try {
            await chatService.sendMessage(id, {
                senderId: user.uid,
                senderName: user.displayName || "Usuario Vidda",
                text: msgText,
                type,
                extras
            });
            if (!textOverride) setInput("");
            setShowBibleSearch(false);
            setShowBlessingsMenu(false);
        } catch (e) {
            console.error("Error sending message:", e);
        }
    };

    const handleBibleSearch = async () => {
        if (!bibleQuery.trim()) return;
        setIsSearchingBible(true);
        const results = await getBiblicalContext(bibleQuery);
        setBibleResults(results);
        setIsSearchingBible(false);
    };

    const groupMessagesByDate = (msgs: Message[]) => {
        const groups: { date: string, messages: Message[] }[] = [];
        msgs.forEach(msg => {
            const date = msg.timestamp?.toDate ? msg.timestamp.toDate() : new Date();
            const dateStr = date.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
            
            const today = new Date().toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
            const yesterday = new Date(Date.now() - 86400000).toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
            
            let label = dateStr;
            if (dateStr === today) label = "Hoy";
            else if (dateStr === yesterday) label = "Ayer";

            const lastGroup = groups[groups.length - 1];
            if (lastGroup && lastGroup.date === label) {
                lastGroup.messages.push(msg);
            } else {
                groups.push({ date: label, messages: [msg] });
            }
        });
        return groups;
    };

    const PREDEFINED_BLESSINGS = [
        "Que la gracia de nuestro Señor Jesucristo esté contigo siempre.",
        "Dios te bendiga y te guarde; haga resplandecer su rostro sobre ti.",
        "Que la paz de Dios, que sobrepasa todo entendimiento, guarde tu corazón.",
        "Jehová es tu pastor; nada te faltará.",
        "El Señor pelee por ti, y tú estés tranquilo."
    ];

    const messageGroups = groupMessagesByDate(messages);

    return (
        <div className="h-[100dvh] flex flex-col bg-sacred-dawn overflow-hidden relative">
            {/* Soft Ambient Blurs */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-1/4 -left-20 size-[300px] bg-sacred-gold/5 blur-[100px] rounded-full"></div>
                <div className="absolute bottom-1/4 -right-20 size-[400px] bg-terracotta/5 blur-[120px] rounded-full"></div>
            </div>

            {/* Header Upgrade: Floating Glass */}
            <header className="mx-4 mt-12 mb-2 p-3 flex items-center justify-between glass-panel rounded-[24px] z-[60] shadow-2xl relative">
                <div className="flex items-center gap-3">
                    <button onClick={() => navigate(-1)} className="p-2 text-white/60 hover:text-white active:scale-90 transition-transform">
                        <span className="material-symbols-outlined text-2xl">arrow_back</span>
                    </button>
                    {circle && (
                        <div className="flex items-center gap-3">
                            <div className={`size-11 rounded-full ${circle.bgIcon || 'bg-sacred-gold/10'} flex items-center justify-center border border-sacred-gold/20 overflow-hidden shadow-inner`}>
                                <span className={`material-symbols-outlined ${circle.iconColor || 'text-sacred-gold'} text-2xl`}>{circle.icon || 'groups'}</span>
                            </div>
                            <div className="flex flex-col">
                                <h2 className="text-[15px] font-bold text-white tracking-wide leading-tight font-serif">{circle.name}</h2>
                                <p className="text-[10px] text-sacred-gold/60 font-bold uppercase tracking-widest mt-0.5">
                                    {typingUser ? (
                                        <span className="text-sacred-gold animate-pulse">{typingUser.split(' ')[0]} escribiendo...</span>
                                    ) : circle.type === 'group' ? `${circle.members.length} en comunión` : 'presencia divina'}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
                <div className="flex items-center gap-2 pr-1 text-white/40">
                    <button className="hover:text-sacred-gold p-2 active:scale-90 transition-all"><Video size={20} /></button>
                    <button className="hover:text-sacred-gold p-2 active:scale-90 transition-all"><Phone size={18} /></button>
                    <button className="hover:text-white p-2 active:scale-90 transition-all"><MoreVertical size={20} /></button>
                </div>
            </header>

            {/* Main Chat Area: Deep & Spacious */}
            <main ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-6 py-6 space-y-8 no-scrollbar pb-32 relative z-10">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-full opacity-20">
                        <RefreshCw className="animate-spin mb-4" size={32} />
                        <span className="text-[10px] uppercase font-bold tracking-[0.4em] text-white">Sincronizando Espíritus...</span>
                    </div>
                ) : (
                    <>
                        {isLoadingMore && (
                            <div className="flex justify-center py-4">
                                <RefreshCw className="animate-spin text-sacred-gold/50" size={24} />
                            </div>
                        )}
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center gap-10 animate-in fade-in zoom-in duration-1000">
                                {/* Pure Empty State */}
                            </div>
                        ) : messageGroups.map((group, gIdx) => (
                    <div key={gIdx} className="space-y-6">
                        {/* Date Separator: Floating Glass Pill */}
                        <div className="flex justify-center my-8">
                            <div className="bg-white/[0.03] backdrop-blur-xl px-5 py-1.5 rounded-full border border-white/5 shadow-lg">
                                <span className="text-[9px] font-bold text-white/40 uppercase tracking-[0.3em]">{group.date}</span>
                            </div>
                        </div>

                        {group.messages.map(msg => (
                            <div key={msg.id} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} mb-2 scale-in relative`}>
                                <div className={`
                                    max-w-[88%] relative shadow-2xl transition-all duration-500
                                    ${msg.isMe 
                                        ? `glass-panel-gold !bg-sacred-gold/10 text-white rounded-[20px] rounded-tr-[4px] bubble-tail-r` 
                                        : `glass-panel-glow text-white/90 rounded-[20px] rounded-tl-[4px] bubble-tail-l`
                                    }
                                    ${msg.type === 'text' ? 'p-3 px-4' : 'p-2'}
                                `}>
                                    {/* Sender Name in groups */}
                                    {!msg.isMe && circle?.type === 'group' && (
                                        <p className="text-[9px] font-bold text-sacred-gold/60 uppercase tracking-widest mb-1.5 ml-1">{msg.senderName}</p>
                                    )}
                                    
                                    {msg.type === 'text' && (
                                        <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
                                            <p className="text-[16px] leading-relaxed py-0.5 min-w-[50px] font-serif italic">
                                                {msg.text}
                                            </p>
                                            <div className="ml-auto flex items-center gap-1.5 pb-0.5">
                                                <span className="text-[10px] text-white/30 font-medium whitespace-nowrap">
                                                    {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '..:..'}
                                                </span>
                                                {msg.isMe && (
                                                    msg.status === 'read' ? <CheckCheck size={14} className="text-sacred-gold" /> :
                                                    msg.status === 'delivered' ? <CheckCheck size={14} className="text-white/40" /> :
                                                    <Check size={14} className="text-white/40" />
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {msg.type !== 'text' && (
                                        <div className="space-y-2">
                                            {msg.type === 'verse' && (
                                                <BibleVerseCard 
                                                    reference={msg.extras?.verseReference || ""} 
                                                    content={msg.extras?.verseContent || ""} 
                                                    isMe={msg.isMe} 
                                                />
                                            )}
                                            {msg.type === 'prayer' && (
                                                <PrayerRequestCard 
                                                    author={msg.senderName} 
                                                    content={msg.text} 
                                                    prayingCount={msg.extras?.prayerCount || 0}
                                                    isMe={msg.isMe}
                                                    hasJoined={msg.extras?.joinedUsers?.includes(user?.uid || "")}
                                                    onJoin={() => id && user && chatService.joinPrayer(id, msg.id, user.uid)}
                                                />
                                            )}
                                            {msg.type === 'blessing' && (
                                                <BlessingBubble text={msg.text} isMe={msg.isMe} />
                                            )}
                                            <div className="flex justify-end items-center gap-2 px-2 pb-1 pt-0.5">
                                                <span className="text-[9px] text-white/20 font-bold tracking-widest uppercase">
                                                    {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}
                                                </span>
                                                {msg.isMe && (
                                                    msg.status === 'read' ? <CheckCheck size={12} className="text-sacred-gold" /> :
                                                    msg.status === 'delivered' ? <CheckCheck size={12} className="text-white/40" /> :
                                                    <Check size={12} className="text-white/40" />
                                                )}
                            <div key={gIdx} className="space-y-6">
                                {/* Date Separator: Floating Glass Pill */}
                                <div className="flex justify-center my-8">
                                    <div className="bg-white/[0.03] backdrop-blur-xl px-5 py-1.5 rounded-full border border-white/5 shadow-lg">
                                        <span className="text-[9px] font-bold text-white/40 uppercase tracking-[0.3em]">{group.date}</span>
                                    </div>
                                </div>

                                {group.messages.map(msg => (
                                    <div key={msg.id} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} mb-2 scale-in relative`}>
                                        <div className={`
                                            max-w-[88%] relative shadow-2xl transition-all duration-500
                                            ${msg.isMe 
                                                ? `glass-panel-gold !bg-sacred-gold/10 text-white rounded-[20px] rounded-tr-[4px] bubble-tail-r` 
                                                : `glass-panel-glow text-white/90 rounded-[20px] rounded-tl-[4px] bubble-tail-l`
                                            }
                                            ${msg.type === 'text' ? 'p-3 px-4' : 'p-2'}
                                        `}>
                                            {/* Sender Name in groups */}
                                            {!msg.isMe && circle?.type === 'group' && (
                                                <p className="text-[9px] font-bold text-sacred-gold/60 uppercase tracking-widest mb-1.5 ml-1">{msg.senderName}</p>
                                            )}
                                            
                                            {msg.type === 'text' && (
                                                <div className="flex flex-wrap items-end gap-x-6 gap-y-1">
                                                    <p className="text-[16px] leading-relaxed py-0.5 min-w-[50px] font-serif italic">
                                                        {msg.text}
                                                    </p>
                                                    <div className="ml-auto flex items-center gap-1.5 pb-0.5">
                                                        <span className="text-[10px] text-white/30 font-medium whitespace-nowrap">
                                                            {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '..:..'}
                                                        </span>
                                                        {msg.isMe && (
                                                            msg.status === 'read' ? <CheckCheck size={14} className="text-sacred-gold" /> :
                                                            msg.status === 'delivered' ? <CheckCheck size={14} className="text-white/40" /> :
                                                            <Check size={14} className="text-white/40" />
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {msg.type !== 'text' && (
                                                <div className="space-y-2">
                                                    {msg.type === 'verse' && (
                                                        <BibleVerseCard 
                                                            reference={msg.extras?.verseReference || ""} 
                                                            content={msg.extras?.verseContent || ""} 
                                                            isMe={msg.isMe} 
                                                        />
                                                    )}
                                                    {msg.type === 'prayer' && (
                                                        <PrayerRequestCard 
                                                            author={msg.senderName} 
                                                            content={msg.text} 
                                                            prayingCount={msg.extras?.prayerCount || 0}
                                                            isMe={msg.isMe}
                                                            hasJoined={msg.extras?.joinedUsers?.includes(user?.uid || "")}
                                                            onJoin={() => id && user && chatService.joinPrayer(id, msg.id, user.uid)}
                                                        />
                                                    )}
                                                    {msg.type === 'blessing' && (
                                                        <BlessingBubble text={msg.text} isMe={msg.isMe} />
                                                    )}
                                                    <div className="flex justify-end items-center gap-2 px-2 pb-1 pt-0.5">
                                                        <span className="text-[9px] text-white/20 font-bold tracking-widest uppercase">
                                                            {msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}
                                                        </span>
                                                        {msg.isMe && (
                                                            msg.status === 'read' ? <CheckCheck size={12} className="text-sacred-gold" /> :
                                                            msg.status === 'delivered' ? <CheckCheck size={12} className="text-white/40" /> :
                                                            <Check size={12} className="text-white/40" />
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ))}
                    </>
                )}
            </main>

            {/* Input Bar: Inspired by 'El Guía' Minimalist Footer */}
            <footer className="px-6 pt-3 pb-24 bg-[#050814]/95 border-t border-white/5 backdrop-blur-[40px] z-[70] shrink-0">
                <div className="max-w-4xl mx-auto flex items-center h-12 gap-3">
                    {/* Bible Search Trigger (Left) */}
                    <button 
                        onClick={() => setShowBibleSearch(!showBibleSearch)}
                        className={`p-2 transition-all active:scale-90 ${showBibleSearch ? 'text-sacred-gold' : 'text-white/20 hover:text-white/40'}`}
                    >
                        <BookOpen size={22} className={showBibleSearch ? 'text-sacred-gold drop-shadow-[0_0_8px_rgba(200,168,112,0.4)]' : ''} />
                    </button>

                    {/* Main Input Area */}
                    <div className="flex-1 flex items-center h-full">
                        <textarea 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                            className="w-full bg-transparent border-none focus:ring-0 text-white text-[15px] font-serif italic placeholder:text-white/10 resize-none py-1 overflow-y-auto no-scrollbar" 
                            placeholder={isDictating ? "Escuchando espíritu..." : "Qué hay en tu corazón hoy?"}
                            rows={1}
                        />
                    </div>
                    
                    {/* Right Actions: Mic & Send */}
                    <div className="flex items-center gap-3 shrink-0 h-full">
                        <button 
                            onClick={toggleDictation}
                            className={`size-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${isDictating ? 'bg-white/10 border-white/30 animate-sacred-pulse shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-transparent border-white/5 text-white/20 hover:text-white/40'}`}
                        >
                            <Mic size={20} className={isDictating ? 'text-white drop-shadow-[0_0_8px_white]' : ''} />
                        </button>
                        
                        {input.trim() && (
                            <button 
                                onClick={() => handleSend()}
                                className="size-10 flex items-center justify-center rounded-full text-white/20 hover:text-sacred-gold transition-all animate-in fade-in zoom-in duration-300 active:scale-90"
                            >
                                <span className="material-symbols-outlined text-2xl font-light">send</span>
                            </button>
                        )}
                    </div>
                </div>
            </footer>

            {/* Bible Search Panel Overlay */}
            {showBibleSearch && (
                <div className="absolute inset-x-0 bottom-[120px] mx-5 glass-panel-glow border-sacred-gold/30 rounded-[32px] p-8 z-[80] shadow-[0_-20px_80px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom duration-500">
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-3">
                             <div className="size-10 rounded-full bg-sacred-gold/10 flex items-center justify-center border border-sacred-gold/20">
                                <Search size={18} className="text-sacred-gold" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold tracking-[0.3em] uppercase text-sacred-gold">Escrituras</h3>
                                <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1">Busca la Palabra eterna</p>
                            </div>
                        </div>
                        <button onClick={() => setShowBibleSearch(false)} className="text-white/20 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="relative mb-8">
                        <input 
                            value={bibleQuery}
                            onChange={(e) => setBibleQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleBibleSearch()}
                            autoFocus
                            className="w-full bg-black/40 border border-white/5 rounded-2xl py-5 pl-14 pr-4 text-sm text-white focus:border-sacred-gold/40 transition-colors placeholder:text-white/10 italic font-serif"
                            placeholder="Encuentra un versículo que sane..."
                        />
                        <Search size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-sacred-gold/30" />
                    </div>

                    <div className="grid gap-4 max-h-[350px] overflow-y-auto no-scrollbar pr-2">
                        {isSearchingBible ? (
                            <div className="flex flex-col items-center py-12 opacity-30">
                                <RefreshCw className="animate-spin mb-4" size={28} />
                                <span className="text-[10px] uppercase font-bold tracking-[0.4em]">Escudriñando...</span>
                            </div>
                        ) : bibleResults.length > 0 ? (
                            bibleResults.map((v, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => handleSend("", 'verse', { verseReference: v.reference, verseContent: v.content })}
                                    className="w-full text-left p-5 rounded-3xl bg-white/[0.03] border border-white/5 hover:border-sacred-gold/40 hover:bg-sacred-gold/5 transition-all group active:scale-[0.98] shadow-lg"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <p className="text-[10px] font-bold text-sacred-gold uppercase tracking-[0.2em]">{v.reference}</p>
                                        <span className="material-symbols-outlined text-sacred-gold/0 group-hover:text-sacred-gold/40 transition-all text-sm">send</span>
                                    </div>
                                    <p className="text-sm text-white/70 italic font-serif leading-relaxed line-clamp-3">"{v.content}"</p>
                                </button>
                            ))
                        ) : bibleQuery && (
                            <div className="text-center py-12 space-y-2 opacity-20">
                                <p className="text-[10px] uppercase font-bold tracking-[0.3em]">Sin revelación</p>
                                <p className="text-[9px] italic font-serif">Intenta con otras palabras de fe</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Blessings Menu Overlay */}
            {showBlessingsMenu && (
                <div className="absolute inset-x-0 bottom-[120px] mx-5 glass-panel-glow border-emerald-500/20 rounded-[32px] p-8 z-[80] shadow-[0_-20px_80px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom duration-500">
                    <div className="flex justify-between items-center mb-8">
                        <div className="flex items-center gap-3">
                             <div className="size-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                <Stars size={18} className="text-emerald-400" />
                            </div>
                            <div>
                                <h3 className="text-xs font-bold tracking-[0.3em] uppercase text-emerald-400">Bendiciones</h3>
                                <p className="text-[9px] text-white/30 uppercase tracking-widest mt-1">Palabras de luz para el círculo</p>
                            </div>
                        </div>
                        <button onClick={() => setShowBlessingsMenu(false)} className="text-white/20 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>

                    <div className="grid gap-3">
                        {PREDEFINED_BLESSINGS.map((blessing, i) => (
                            <button 
                                key={i} 
                                onClick={() => handleSend(blessing, 'blessing')}
                                className="w-full text-left p-5 rounded-3xl bg-black/40 border border-white/5 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all group flex items-center gap-5 active:scale-[0.98] shadow-xl"
                            >
                                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500/30 group-hover:bg-emerald-400 group-hover:scale-150 transition-all"></div>
                                <p className="text-[15px] text-white/80 italic font-serif leading-relaxed line-clamp-2">"{blessing}"</p>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// --- MiracleWallScreen ---
export const MiracleWallScreen: React.FC = () => {
    const navigate = useNavigate();
    return (
        <Layout activeNav={Tab.VIDA} title="Muro de Milagros">
            <div className="px-6 py-8 space-y-8 pb-32">
                <header className="text-center">
                    <span className="material-symbols-outlined text-sacred-gold text-4xl mb-2 animate-pulse">auto_awesome</span>
                    <h2 className="text-2xl font-serif text-white">Muro de Milagros</h2>
                    <p className="text-white/40 text-xs italic font-serif">"Y ellos le han vencido por medio de la sangre del Cordero y de la palabra del testimonio de ellos." Apocalipsis 12:11</p>
                </header>

                <div className="grid gap-6">
                    {[
                        { author: "Sara L.", text: "Después de 2 años de oración, mi hijo ha vuelto a casa. Dios es fiel.", date: "Hoy" },
                        { author: "Daniel R.", text: "Sanidad completa en mis pulmones. Los médicos no lo explican, pero yo sí: Gloria a Dios.", date: "Ayer" },
                        { author: "Comunidad", text: "Hemos recaudado lo necesario para el nuevo comedor infantil. Gracias a todos.", date: "Hace 3 días" }
                    ].map((m, i) => (
                        <div key={i} className="glass-panel p-6 rounded-[2rem] border border-sacred-gold/10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                                <span className="material-symbols-outlined text-4xl">celebration</span>
                            </div>
                            <h4 className="text-sacred-gold font-bold uppercase tracking-widest text-[10px] mb-2">{m.author}</h4>
                            <p className="text-white/90 font-serif italic text-lg leading-relaxed">"{m.text}"</p>
                            <p className="text-white/20 text-[9px] mt-4 uppercase tracking-widest font-bold">{m.date}</p>
                        </div>
                    ))}
                </div>

                <button className="w-full py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-white/60 hover:text-white transition-all">
                    COMPARTIR MI TESTIMONIO
                </button>
            </div>
        </Layout>
    );
};

// --- CreateCircleScreen ---
export const CreateCircleScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [name, setName] = useState("");
    const [desc, setDesc] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    const handleCreate = async () => {
        if (!name.trim() || !user) return;
        setIsCreating(true);
        try {
            const circleId = await chatService.createCircle({
                name,
                description: desc,
                type: 'group',
                members: [user.uid], // Creator is the first member
                icon: 'auto_awesome',
                bgIcon: 'bg-sacred-gold/10',
                iconColor: 'text-sacred-gold'
            });
            navigate(`/chat-circulo/${circleId}`);
        } catch (e) {
            console.error("Error creating circle:", e);
            alert("No se pudo crear el círculo. Intenta de nuevo.");
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <Layout activeNav={Tab.VIDA} showHeader={true} title="Nuevo Círculo">
            <div className="px-6 py-12 space-y-10">
                <header className="text-center space-y-2">
                    <div className="size-20 rounded-3xl bg-sacred-gold/10 border border-sacred-gold/20 flex items-center justify-center mx-auto mb-4">
                        <Users size={32} className="text-sacred-gold" />
                    </div>
                    <h2 className="text-2xl font-serif text-white">Nuevo Círculo de Fe</h2>
                    <p className="text-white/40 text-xs italic font-serif">"Porque donde están dos o tres congregados en mi nombre, allí estoy yo en medio de ellos."</p>
                </header>

                <section className="space-y-8">
                    <div className="glass-panel p-8 rounded-[2.5rem] border border-white/5 space-y-6 shadow-2xl">
                        <div className="space-y-2">
                            <label className="text-[10px] text-sacred-gold/60 uppercase font-bold tracking-[0.2em] ml-2 block">Nombre del Círculo</label>
                            <input 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none transition-all placeholder:text-white/10" 
                                placeholder="Ej: Sanación, Intercesión Joven..."
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] text-sacred-gold/60 uppercase font-bold tracking-[0.2em] ml-2 block">Propósito Sagrado</label>
                            <textarea 
                                value={desc}
                                onChange={(e) => setDesc(e.target.value)}
                                className="w-full bg-white/5 border border-white/10 rounded-2xl p-5 text-white focus:ring-1 focus:ring-sacred-gold focus:outline-none min-h-[150px] resize-none transition-all placeholder:text-white/10" 
                                placeholder="Describe el propósito de este grupo de oración..."
                            />
                        </div>
                    </div>
                    
                    <button 
                        onClick={handleCreate}
                        disabled={!name.trim() || isCreating}
                        className="w-full py-6 bg-sacred-gold text-midnight font-bold rounded-2xl text-[10px] uppercase tracking-[0.3em] shadow-[0_10px_30px_rgba(200,168,112,0.3)] active:scale-95 disabled:opacity-30 transition-all flex items-center justify-center gap-3"
                    >
                        {isCreating ? <RefreshCw className="animate-spin" size={16} /> : <span>CREAR CÍRCULO</span>}
                    </button>
                </section>
            </div>
        </Layout>
    );
};
