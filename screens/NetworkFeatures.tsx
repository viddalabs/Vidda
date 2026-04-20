import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
    Send, 
    Mic, 
    MoreVertical, 
    ArrowLeft, 
    Users, 
    UserPlus, 
    Heart, 
    MessageCircle, 
    Shield, 
    Volume2, 
    VolumeX,
    BookOpen,
    Search,
    ChevronDown,
    X,
    Image as ImageIcon,
    Smile,
    Plus,
    Check,
    Clock,
    Zap,
    Sparkles,
    ChevronRight,
    Book,
    Loader2,
    Paperclip,
    Camera,
    Video
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { chatService, Circle, Message } from '../services/chatService';
import { useChat } from '../hooks/useChat';
import { Layout } from '../components/Layout';
import { Tab } from '../types';

// --- Mocks ---
const PRAYER_REQUESTS = [
    {
        id: "1",
        author: "Marta R.",
        initial: "M",
        time: "Hace 10 min",
        content: "Pido oración por mi madre que está en el hospital. Que el Señor tome control de su salud y dé sabiduría a los médicos.",
        prayingCount: 12,
        color: "bg-blue-500/20"
    }
];

const CIRCLES_FALLBACK: Circle[] = [
    {
        id: "1",
        name: "Cadena de Oración",
        time: "10:30",
        lastMessage: "Señor, escucha nuestra oración...",
        status: "activo",
        icon: "diversity_1",
        iconColor: "text-sacred-gold",
        bgIcon: "bg-sacred-gold/10"
    }
];

// --- LaRedScreen ---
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

    const displayCircles = realCircles.length > 0 ? realCircles : CIRCLES_FALLBACK;

    return (
        <Layout 
            activeNav={Tab.VIDA} 
            showProfile={false} 
            showHeader={true}
            headerContent={
                <header className="px-6 bg-midnight border-b border-white/5 h-[110px] flex items-end pt-14 pb-2 shadow-2xl z-50">
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar w-full px-2">
                        <button onClick={() => setView('comunidad')} className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'comunidad' ? 'text-white' : 'text-white/40'}`}>
                            Comunidad
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 ${view === 'comunidad' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
                        <button onClick={() => setView('circulos')} className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'circulos' ? 'text-white' : 'text-white/40'}`}>
                            Círculos
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 ${view === 'circulos' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
                        <div className="flex-1"></div>
                        <button onClick={() => navigate('/sincronizar-contactos')} className="bg-white/5 border border-white/10 p-2.5 rounded-2xl text-sacred-gold active:scale-95 transition-all mb-1"><UserPlus size={18} /></button>
                    </div>
                </header>
            }
        >
            <main className="flex-1 w-full flex flex-col px-6 gap-6 pt-4 pb-24 overflow-y-auto no-scrollbar">
                {view === 'comunidad' ? (
                    <>
                        <section className="glass-panel rounded-3xl p-8 flex flex-col items-center text-center gap-5">
                            <h3 className="text-[10px] font-bold tracking-[0.3em] text-sacred-gold uppercase">Evangelio del Día</h3>
                            <p className="text-xl font-serif italic text-white/95 px-2">"Dad gracias en todo, porque esta es la voluntad de Dios"</p>
                            <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-sacred-gold/80">Tesalonicenses 5:18</p>
                        </section>
                        <section className="flex flex-col gap-4">
                            {PRAYER_REQUESTS.map(req => (
                                <div key={req.id} className="glass-panel rounded-2xl p-5 flex items-center gap-3 border border-white/5">
                                    <div className={`size-10 rounded-full ${req.color} flex items-center justify-center shrink-0`}><span className="text-white/30 text-sm font-bold">{req.initial}</span></div>
                                    <div className="text-left min-w-0">
                                        <span className="text-sm font-semibold text-white/90">{req.author}</span>
                                        <p className="text-xs text-white/60 truncate">{req.content}</p>
                                    </div>
                                </div>
                            ))}
                        </section>
                    </>
                ) : (
                    <div className="flex flex-col gap-3">
                        {displayCircles.map(circle => (
                            <button key={circle.id} onClick={() => navigate(`/chat-circulo/${circle.id}`)} className="glass-panel w-full rounded-2xl p-4 flex items-center gap-4 active:scale-95 transition-all">
                                <div className={`size-14 rounded-full ${circle.bgIcon || 'bg-sacred-gold/10'} border border-white/10 flex items-center justify-center shrink-0`}>
                                    <span className={`material-symbols-outlined ${circle.iconColor || 'text-sacred-gold'} text-2xl`}>{circle.icon || 'groups'}</span>
                                </div>
                                <div className="flex-1 text-left min-w-0">
                                    <h3 className="text-sm font-semibold text-white/90 truncate">{circle.name}</h3>
                                    <p className="text-xs text-white/40 truncate">{circle.lastMessage || "Sin mensajes"}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </main>
        </Layout>
    );
};

// --- BibleSearchModal ---
const BibleSearchModal: React.FC<{ isOpen: boolean; onClose: () => void; onSelect: (verse: string) => void }> = ({ isOpen, onClose, onSelect }) => {
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<{ book: string; chapter: number; verse: string; text: string }[]>([]);

    const handleSearch = () => {
        if (!query.trim()) return;
        setLoading(true);
        setTimeout(() => {
            setResults([{ book: "Juan", chapter: 3, verse: "16", text: "Porque de tal manera amó Dios al mundo..." }]);
            setLoading(false);
        }, 600);
    };

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-[500] bg-midnight/98 backdrop-blur-2xl flex flex-col pt-12 px-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-serif text-white font-bold">Biblia</h2>
                <button onClick={onClose} className="p-2 text-white/40"><X size={24} /></button>
            </div>
            <div className="bg-white/5 p-1 flex items-center border border-white/10 rounded-xl mb-6">
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSearch()} placeholder="Busca palabra o versículo..." className="flex-1 bg-transparent border-none outline-none text-white text-base py-3 px-4 focus:ring-0" />
                <button onClick={handleSearch} className="p-3 text-sacred-gold"><Search size={22} /></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-3 pb-10">
                {results.map((r, i) => (
                    <button key={i} onClick={() => onSelect(`${r.book} ${r.chapter}:${r.verse}: ${r.text}`)} className="w-full p-4 bg-white/5 text-left rounded-xl border border-white/5">
                        <h4 className="text-sacred-gold font-bold text-xs mb-1">{r.book} {r.chapter}:{r.verse}</h4>
                        <p className="text-white/80 text-sm italic">"{r.text}"</p>
                    </button>
                ))}
            </div>
        </div>
    );
};

// --- CircleChatScreen (Ajustes Estéticos Milimétricos) ---
export const CircleChatScreen: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [localMessages, setLocalMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [showBibleSearch, setShowBibleSearch] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { messages, circle, loading, sendMessage } = useChat(id || "", user?.uid, user?.displayName || "Usuario");

    const displayMessages = useMemo(() => {
        const merged = [...messages];
        localMessages.forEach(lm => { if (!merged.find(m => m.id === lm.id)) merged.push(lm); });
        return merged.sort((a, b) => (a.timestamp?.toMillis ? a.timestamp.toMillis() : Date.now()) - (b.timestamp?.toMillis ? b.timestamp.toMillis() : Date.now()));
    }, [messages, localMessages]);

    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'auto' }); }, [displayMessages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const msgContent = input.trim();
        const tempId = `temp-${Date.now()}`;
        const optimisticMsg: Message = { id: tempId, senderId: user?.uid || "", senderName: user?.displayName || "Yo", content: msgContent, timestamp: { toDate: () => new Date(), toMillis: () => Date.now() } as any, type: 'text' };
        setLocalMessages(prev => [...prev, optimisticMsg]);
        setInput("");
        try { await sendMessage(msgContent); setTimeout(() => setLocalMessages(prev => prev.filter(m => m.id !== tempId)), 1000); } catch (e) { setLocalMessages(prev => prev.filter(m => m.id !== tempId)); setInput(msgContent); }
    };

    return (
        <div className="fixed inset-0 w-full h-[100dvh] flex flex-col bg-[#0B0E1B] overflow-hidden">
            <BibleSearchModal isOpen={showBibleSearch} onClose={() => setShowBibleSearch(false)} onSelect={(v) => { setInput(v); setShowBibleSearch(false); }} />

            {/* Header */}
            <header className="w-full px-3 pt-12 pb-3 flex items-center bg-[#1A1F3D] text-white shadow-md shrink-0">
                <button onClick={() => navigate(-1)} className="p-2 mr-1 active:scale-95 transition-all"><ArrowLeft size={24} /></button>
                <div className="flex-1 flex items-center gap-2 min-w-0">
                    <div className="size-10 rounded-full bg-sacred-gold/20 flex items-center justify-center shrink-0 border border-white/5">
                        <span className="material-symbols-outlined text-sacred-gold text-2xl">{circle?.icon || 'groups'}</span>
                    </div>
                    <div className="min-w-0">
                        <h2 className="text-[16px] font-bold truncate leading-tight">{circle?.name || 'Cargando...'}</h2>
                        <p className="text-[11px] text-white/50 truncate leading-tight mt-0.5">Participando en el Círculo de Vida</p>
                    </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                    <button className="p-2 opacity-80"><Video size={20} /></button>
                    <button className="p-2 opacity-80"><MoreVertical size={20} /></button>
                </div>
            </header>

            {/* Chat Body */}
            <div className="flex-1 overflow-x-hidden overflow-y-auto no-scrollbar p-3 space-y-1 bg-[url('https://www.transparenttextures.com/patterns/dark-matter.png')] bg-fixed">
                {displayMessages.map((msg, idx) => {
                    const isMe = msg.senderId === user?.uid;
                    const isFirst = !displayMessages[idx-1] || displayMessages[idx-1].senderId !== msg.senderId;
                    return (
                        <div key={msg.id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} w-full mb-1`}>
                            <div className={`relative max-w-[85%] px-3 py-1.5 rounded-xl text-sm shadow-sm ${isMe ? 'bg-[#D9A74A] text-midnight rounded-tr-none' : 'bg-[#1F243E] text-white/95 rounded-tl-none'}`}>
                                {isFirst && <div className={`absolute top-0 size-3 ${isMe ? '-right-1 bg-[#D9A74A]' : '-left-1 bg-[#1F243E]'}`} style={{ clipPath: isMe ? 'polygon(0 0, 100% 0, 0 100%)' : 'polygon(0 0, 100% 0, 100% 100%)' }}></div>}
                                {!isMe && isFirst && <span className="block text-[11px] font-bold text-sacred-gold mb-0.5">{msg.senderName}</span>}
                                <div className="flex items-end gap-2">
                                    <span className="whitespace-pre-wrap break-words">{msg.content}</span>
                                    <div className="flex items-center gap-1 shrink-0 mt-1">
                                        <span className={`text-[9px] ${isMe ? 'text-midnight/50' : 'text-white/30'}`}>{msg.timestamp?.toDate ? msg.timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : ''}</span>
                                        {isMe && <Check size={11} className="text-midnight/50" />}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} className="h-2" />
            </div>

            {/* Input Footer (Ajustes de Alineación) */}
            <div className="w-full p-2 pb-5 flex items-center gap-2 bg-transparent shrink-0">
                {/* Cápsula de Texto */}
                <div className="flex-1 bg-[#1A1F3D] rounded-[28px] border border-white/5 flex items-center px-3 py-1 shadow-lg min-w-0 h-full min-h-[48px]">
                    {/* Alineado verticalmente al centro de la cápsula */}
                    <button className="p-2 text-white/40 shrink-0 self-center"><Smile size={24} /></button>
                    
                    <textarea 
                        rows={1} 
                        value={input} 
                        onChange={(e) => setInput(e.target.value)} 
                        placeholder="Mensaje" 
                        className="flex-1 bg-transparent border-none outline-none text-white text-[16px] py-2.5 px-1 focus:ring-0 resize-none max-h-32 overflow-hidden self-center placeholder:text-white/30"
                        onKeyPress={(e) => { if(e.key==='Enter'&&!e.shiftKey) { e.preventDefault(); handleSend(); } }} 
                    />
                    
                    <div className="flex items-center shrink-0 self-center">
                        <button onClick={() => setShowBibleSearch(true)} className="p-2 text-white/40 transform rotate-[-45deg] active:text-sacred-gold"><Paperclip size={22} /></button>
                        {!input.trim() && <button className="p-2 text-white/40"><Camera size={22} /></button>}
                    </div>
                </div>

                {/* Botón Flotante Alineado con la cápsula */}
                <button 
                    onClick={input.trim() ? handleSend : () => {}} 
                    className="size-[50px] rounded-full flex items-center justify-center shadow-xl bg-sacred-gold text-midnight shrink-0 active:scale-90 transition-all border border-white/5"
                >
                    {input.trim() ? (
                        /* Centrado perfecto del avión con compensación óptica */
                        <Send size={22} fill="currentColor" className="ml-[3px] mt-[1px]" />
                    ) : (
                        <Mic size={24} />
                    )}
                </button>
            </div>
        </div>
    );
};

export const MiracleWallScreen: React.FC = () => <Layout activeNav={Tab.VIDA}><div>Muro de Milagros</div></Layout>;
export const CreateCircleScreen: React.FC = () => <Layout activeNav={Tab.VIDA}><div>Crear Círculo</div></Layout>;
