
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { generateSpiritualGuidance, extractSpiritualNotesFromChat } from '../services/geminiService';
import { ChatMessage, SpiritualProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { syncService, Conversation } from '../services/syncService';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

// Componente para renderizar texto con formato espiritual
const FormattedSpiritualText = ({ text, role, userName }: { text: string; role: 'user' | 'model'; userName?: string }) => {
    const isGuide = role === 'model';
    const cleanText = text.replace(/\*\*/g, '').trim();
    const lines = cleanText.split('\n');
    const elements: React.ReactNode[] = [];
    let currentParagraph: string[] = [];

    const flushParagraph = (key: string) => {
        if (currentParagraph.length === 0) return;
        let processedText = currentParagraph.join(' ');
        if (isGuide) {
            const keywords = ["Dios", "Señor", "Padre", "Cristo", "Jesús", "Espíritu", "Fe", "Amor", "Gracia", "Paz", "Palabra", "Biblia", "Eterno", "Luz", "Sabiduría"];
            if (userName) keywords.push(userName);
            if (userName?.includes(' ')) keywords.push(userName.split(' ')[0]);
            keywords.forEach(word => {
                const r = new RegExp(`\\b${word}\\b`, 'gi');
                processedText = processedText.replace(r, (m) => `[ST]${m}[/ST]`);
            });
        }
        elements.push(
            <p key={key} className={`${isGuide ? 'text-sacred-gold' : 'text-white/80'} text-sm md:text-base font-serif leading-relaxed tracking-wide`}>
                {processedText.split(/(\[ST\].*?\[\/ST\])/g).map((part, idx) => {
                    if (part.startsWith('[ST]') && part.endsWith('[/ST]')) {
                        return <strong key={idx} className="font-bold text-inherit">{part.slice(4, -5)}</strong>;
                    }
                    return part;
                })}
            </p>
        );
        currentParagraph = [];
    };

    lines.forEach((line, index) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('>')) {
            flushParagraph(`p-${index}`);
            const content = trimmed.replace(/^>\s*/, '');
            elements.push(
                <div key={`v-${index}`} className="pl-5 border-l-2 border-sacred-gold/40 my-6 py-1 ml-2">
                    <p className="text-sacred-gold text-sm md:text-base font-serif italic leading-relaxed tracking-wide text-justify">
                        {content}
                    </p>
                </div>
            );
        } else if (trimmed.length === 0) {
            flushParagraph(`p-${index}`);
        } else {
            currentParagraph.push(trimmed);
        }
    });

    flushParagraph('final');
    return <div className="space-y-6">{elements}</div>;
};

export const ElMaestro: React.FC = () => {
    const navigate = useNavigate();
    const { user, userProfile } = useAuth();

    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentChatId, setCurrentChatId] = useState<string | null>(null);
    const [isTemporary, setIsTemporary] = useState(false);
    
    // SPIRITUAL MEMORY RAG
    const [spiritualProfile, setSpiritualProfile] = useState<SpiritualProfile | null>(null);
    const hasExtractedNotes = useRef<boolean>(false);
    
    // Fix body background and prevent unwanted scrolling
    useEffect(() => {
        const originalBg = document.body.style.background;
        const originalOverflow = document.body.style.overflow;
        document.body.style.background = '#0A0E29';
        document.body.style.overflow = 'hidden';
        
        // Ensure we are at the top and stay there
        const resetScroll = () => window.scrollTo(0, 0);
        window.addEventListener('scroll', resetScroll);
        resetScroll();

        return () => { 
            document.body.style.background = originalBg;
            document.body.style.overflow = originalOverflow;
            window.removeEventListener('scroll', resetScroll);
        };
    }, []);

    // Dynamic viewport height handling for mobile keyboard
    const [viewportHeight, setViewportHeight] = useState('100dvh');
    const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
    const [viewportOffset, setViewportOffset] = useState(0);

    useEffect(() => {
        if (!window.visualViewport) return;
        const handleResize = () => {
            if (window.visualViewport) {
                const vv = window.visualViewport;
                setViewportHeight(`${vv.height}px`);
                setViewportOffset(vv.offsetTop);
                setIsKeyboardOpen(vv.height < window.innerHeight * 0.85);
                // Forzamos al body a no moverse
                window.scrollTo(0, 0);
            }
        };
        window.visualViewport.addEventListener('resize', handleResize);
        window.visualViewport.addEventListener('scroll', handleResize);
        handleResize();
        return () => {
            window.visualViewport?.removeEventListener('resize', handleResize);
            window.visualViewport?.removeEventListener('scroll', handleResize);
        };
    }, []);

    const scrollRef = useRef<HTMLDivElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const lastMessageRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const recognitionRef = useRef<any>(null);
    const lastFollowedMessageId = useRef<string | null>(null);
    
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

    useEffect(() => {
        const stored = localStorage.getItem('vidda_chat_history');
        if (stored) {
            const parsed = JSON.parse(stored);
            setConversations(parsed.sort((a: Conversation, b: Conversation) => b.date - a.date));
        }

        // Leer el perfil espiritual silente desde Firebase
        const loadSpiritualProfile = async () => {
            if (user?.uid) {
                try {
                    const profileRef = doc(db, 'users', user.uid, 'spiritualProfile', 'main');
                    const snap = await getDoc(profileRef);
                    if (snap.exists()) {
                        setSpiritualProfile(snap.data() as SpiritualProfile);
                    }
                } catch (e) {
                    console.log("No spiritual profile found yet.", e);
                }
            }
        };
        loadSpiritualProfile();
    }, [user]);

    useEffect(() => {
        if (textareaRef.current) textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }, [input]);

    const scrollToBottom = (instant = true, forceBottom = false) => {
        if (!scrollRef.current) return;
        
        const scrollContainer = scrollRef.current;
        const lastMsg = messages[messages.length - 1];

        // Regla 1: Si es una respuesta nueva de El Guía (model) y no la hemos "seguido" aún, vamos a su inicio
        if (!forceBottom && lastMsg?.role === 'model' && lastMsg.id !== lastFollowedMessageId.current && lastMessageRef.current) {
            lastFollowedMessageId.current = lastMsg.id;
            
            // Usamos un pequeño delay técnico para asegurar que el renderizado del markdown/heridas esté completo
            setTimeout(() => {
                if (!lastMessageRef.current || !scrollRef.current) return;
                const offset = lastMessageRef.current.offsetTop - 120; // Espacio para la cabecera
                scrollRef.current.scrollTo({
                    top: offset,
                    behavior: instant ? 'auto' : 'smooth'
                });
            }, instant ? 0 : 50);
            return;
        }

        // Regla 2: En cualquier otro caso (mensaje de usuario, teclado abierto, navegación), vamos al final absoluto
        const targetScroll = scrollContainer.scrollHeight;
        if (instant) {
            scrollContainer.scrollTop = targetScroll;
        } else {
            scrollContainer.scrollTo({
                top: targetScroll,
                behavior: 'smooth'
            });
        }
        
        // Refuerzo final en el espaciador
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
        }
    };

    useEffect(() => {
        // Al cargar mensajes nuevos, usamos la lógica inteligente (posible inicio de mensaje del modelo)
        scrollToBottom(true);
    }, [messages.length]);

    useEffect(() => {
        // Al abrir el teclado en una conversación ya leída, forzamos ir al final
        if (isKeyboardOpen) {
            scrollToBottom(true, true);
        }
    }, [isKeyboardOpen]);

    // Scroll instantáneo al cargar una conversación desde el sidebar
    useEffect(() => {
        if (currentChatId) {
            scrollToBottom(true);
        }
    }, [currentChatId]);

    const saveConversation = (msgs: ChatMessage[], chatId: string) => {
        if (isTemporary) return;
        setConversations(prev => {
            const existingIndex = prev.findIndex(c => c.id === chatId);
            let updatedList = [...prev];
            let targetConv: Conversation;
            if (existingIndex >= 0) {
                targetConv = { ...updatedList[existingIndex], messages: msgs, date: Date.now() };
                updatedList[existingIndex] = targetConv;
            } else {
                const firstUserMsg = msgs.find(m => m.role === 'user');
                const title = firstUserMsg ? (firstUserMsg.text.substring(0, 30) + (firstUserMsg.text.length > 30 ? '...' : '')) : "Nuevo Diálogo";
                targetConv = { id: chatId, title: title, messages: msgs, date: Date.now() };
                updatedList.unshift(targetConv);
            }
            updatedList.sort((a,b) => b.date - a.date);
            localStorage.setItem('vidda_chat_history', JSON.stringify(updatedList));
            if (user?.uid) syncService.saveConversation(user.uid, targetConv);
            return updatedList;
        });
    };

    const handleSendMessage = async (textOverride?: string) => {
        const textToSend = textOverride || input;
        if (!textToSend.trim()) return;
        if (isDictating) toggleDictation();
        const newMsgId = Date.now().toString();
        const activeChatId = currentChatId || Date.now().toString();
        if (!currentChatId) setCurrentChatId(activeChatId);
        const userMsg: ChatMessage = { id: newMsgId, role: 'user', text: textToSend, timestamp: new Date() };
        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput("");
        setError(null);
        baseTextRef.current = "";
        interimTextRef.current = "";
        setIsLoading(true);
        if (!isTemporary) saveConversation(updatedMessages, activeChatId);
        
        // INTERVENCIÓN DEL "DIARIO DEL MONJE": Solo si llevamos varios mensajes y no lo hemos hecho aún en esta sesión
        if (!hasExtractedNotes.current && updatedMessages.length >= 4 && user?.uid) {
            hasExtractedNotes.current = true; // Solo intentarlo una vez por sesión para ahorrar tokens
            
            extractSpiritualNotesFromChat(updatedMessages).then(async (newProfileData) => {
                if (newProfileData) {
                    const profileToSave: SpiritualProfile = {
                        ...spiritualProfile, // Mantener lo viejo si no hay nuevo
                        ...newProfileData,
                        lastUpdated: Date.now()
                    };
                    setSpiritualProfile(profileToSave);
                    try {
                        const profileRef = doc(db, 'users', user.uid, 'spiritualProfile', 'main');
                        await setDoc(profileRef, profileToSave, { merge: true });
                    } catch (e) {
                        console.error("Error guardando el diario espiritual", e);
                    }
                }
            });
        }

        try {
            const responseText = await generateSpiritualGuidance(textToSend, updatedMessages, userProfile?.name || 'Guillermo', spiritualProfile);
            const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: new Date() };
            const finalMessages = [...updatedMessages, aiMsg];
            setMessages(finalMessages);
            if (!isTemporary) saveConversation(finalMessages, activeChatId);
        } catch (error: any) {
            console.error("Error en la comunicación con El Guía:", error);
            setError(error.message || "Lo siento, hijo. Ha ocurrido un error en la conexión. Inténtalo de nuevo.");
        } finally {
            setIsLoading(false);
        }
    };

    const toggleDictation = () => {
        if (isDictating) { setIsDictating(false); isDictatingRef.current = false; if (recognitionRef.current) recognitionRef.current.stop(); }
        else { baseTextRef.current = input; setIsDictating(true); isDictatingRef.current = true; if (recognitionRef.current) try { recognitionRef.current.start(); } catch (e) {} }
    };

    const handleNewChat = () => { setMessages([]); setCurrentChatId(null); setIsTemporary(false); setIsSidebarOpen(false); };
    const loadConversation = (c: Conversation) => { setMessages(c.messages); setCurrentChatId(c.id); setIsTemporary(false); setIsSidebarOpen(false); };

    return (
        <div 
            className="bg-midnight overflow-hidden flex flex-col relative font-display h-[100dvh] w-full"
        >
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes sacred-pulse {
                    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.3); }
                    50% { transform: scale(1.1); box-shadow: 0 0 20px 8px rgba(255, 255, 255, 0.1); }
                    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
                }
                .animate-sacred-pulse { animation: sacred-pulse 3s infinite ease-in-out; }
            ` }} />

            <div className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)}></div>
            <div className={`fixed top-0 left-0 bottom-0 w-[80%] max-w-xs bg-[#0A0E29] border-r border-white/10 z-[110] shadow-2xl transition-transform duration-300 transform flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 pt-14 flex flex-col gap-4 shadow-xl">
                    <button onClick={handleNewChat} className="w-full py-4 bg-sacred-gold text-midnight font-bold rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest text-xs"><span className="material-symbols-outlined text-sm">add</span> Nuevo Diálogo</button>
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-6 space-y-1">
                    {conversations.map(c => (
                        <div key={c.id} onClick={() => loadConversation(c)} className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all ${currentChatId === c.id ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5'}`}>
                            <div className="flex items-center gap-1.5 overflow-hidden"><span className="material-symbols-outlined text-sm">chat_bubble</span><span className="text-sm font-medium truncate">{c.title}</span></div>
                        </div>
                    ))}
                </div>
            </div>

            <header 
                className="fixed left-0 right-0 z-[100] px-4 pt-10 pb-4 border-b border-white/5 bg-midnight/95 backdrop-blur-md shrink-0"
                style={{ top: `${viewportOffset}px` }}
            >
                <div className="flex items-center justify-between">
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-white/80"><span className="material-symbols-outlined text-2xl">menu</span></button>
                    <div className="flex flex-col items-center">
                        <h2 className="text-xl font-bold font-serif text-white tracking-[0.02em] leading-none">El Guía</h2>
                        <p className="text-[9px] italic text-sacred-gold/50 mt-1.5 font-light">En sintonía con tu espíritu</p>
                    </div>
                    <button onClick={() => navigate(-1)} className="p-2 text-white/40"><span className="material-symbols-outlined text-2xl">close</span></button>
                </div>
            </header>

            <main 
                ref={scrollRef} 
                className="relative z-0 flex-1 px-8 py-10 overflow-y-auto no-scrollbar bg-gradient-to-b from-[#050814] to-[#0A0E29] flex flex-col mt-24"
                style={{ 
                    height: viewportHeight,
                    paddingTop: 'env(safe-area-inset-top, 20px)'
                }}
            >
                <div className="fixed inset-0 bg-cover bg-center pointer-events-none opacity-20 z-0 mix-blend-overlay" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1507643179173-46114117c104?q=80&w=2000&auto=format&fit=crop')` }}></div>
                
                <div className="relative z-10 flex flex-col flex-1">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 px-4 text-center min-h-[50vh]">
                            {/* Espaciador para centrado visual cuando no hay mensajes */}
                            {!isKeyboardOpen && <div className="h-12" />}
                            
                            <h1 className="text-2xl md:text-5xl font-serif tracking-tight leading-snug max-w-full">
                                <span className="text-off-white">La paz sea contigo,</span><br className="md:hidden" />
                                <span className="text-sacred-gold italic ml-1.5">{userProfile?.name?.split(' ')[0] || 'Caminante'}.</span>
                            </h1>
                            <h2 className="text-lg md:text-2xl font-serif italic text-white/60 mt-4 whitespace-nowrap overflow-hidden text-ellipsis w-full">
                                ¿Qué hay en tu corazón hoy?
                            </h2>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-10">
                            {/* Los mensajes ahora se apilan desde arriba de forma natural */}
                            {messages.map((msg, idx) => (
                                <div 
                                    key={msg.id} 
                                    ref={idx === messages.length - 1 ? lastMessageRef : null}
                                    className={`flex flex-col w-full ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}
                                >
                                    <div className={`max-w-[92%] backdrop-blur-md rounded-[24px] px-6 py-5 border shadow-xl ${msg.role === 'user' ? 'bg-white/[0.04] border-white/5' : 'bg-sacred-gold/[0.03] border-sacred-gold/10'}`}>
                                        <FormattedSpiritualText text={msg.text} role={msg.role} userName={userProfile?.name} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {isLoading && <div className="flex items-center gap-2 animate-pulse pl-4 mt-8">{[1, 2, 3].map(i => <div key={i} className="size-1 bg-sacred-gold rounded-full"></div>)}</div>}
                    
                    {error && (
                        <div className="mx-4 mt-6 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs italic text-center animate-in fade-in slide-in-from-bottom-2">
                            {error}
                        </div>
                    )}

                    {/* El espaciador final ahora es de un tamaño equilibrado para asegurar visibilidad por encima del teclado */}
                    <div ref={messagesEndRef} className={isKeyboardOpen ? "h-16" : "h-40"} />
                </div>
            </main>

            <footer 
                className={`fixed left-0 right-0 z-[100] px-6 bg-midnight border-t border-white/5 backdrop-blur-3xl shrink-0 ${isKeyboardOpen ? 'pt-2 pb-1.5' : 'pt-2 pb-14 safe-area-bottom'}`}
                style={{ 
                    bottom: `${window.innerHeight - (viewportOffset + parseFloat(viewportHeight))}px` 
                }}
            >
                <div className="max-w-4xl mx-auto flex items-center h-12 gap-4">
                    <div className="flex-1 flex items-center h-full">
                        <textarea
                            ref={textareaRef}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                            placeholder={isDictating ? "Habla ahora..." : "Abre tu corazón..."}
                            className="w-full bg-transparent border-none focus:ring-0 text-white text-sm md:text-base font-serif italic placeholder:text-white/20 resize-none py-1 overflow-y-auto no-scrollbar"
                            rows={1}
                        />
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0 h-full">
                        <button
                            onClick={toggleDictation}
                            className={`size-10 rounded-full flex items-center justify-center transition-all duration-500 border-2 ${isDictating ? 'bg-white/10 border-white/30 animate-sacred-pulse shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-transparent border-white/5 text-white/20'}`}
                        >
                            <span className={`material-symbols-outlined text-[20px] font-light transition-all ${isDictating ? 'text-white scale-110 drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]' : ''}`}>
                                mic
                            </span>
                        </button>

                        {input.trim() && (
                            <button onClick={() => handleSendMessage()} className="size-10 flex items-center justify-center rounded-full text-white/20 hover:text-sacred-gold transition-all animate-in fade-in zoom-in duration-300">
                                <span className="material-symbols-outlined text-2xl font-light">send</span>
                            </button>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
};
