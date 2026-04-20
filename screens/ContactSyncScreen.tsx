
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { useContacts } from '../hooks/useContacts';
import { chatService } from '../services/chatService';
import { useAuth } from '../context/AuthContext';
import { Search, UserPlus, MessageCircle, Share2, ArrowLeft, RefreshCw, Phone, Check } from 'lucide-react';
import { Share } from '@capacitor/share';

export const ContactSyncScreen: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { contacts, isLoading, syncContacts, permissionStatus } = useContacts();

    useEffect(() => {
        syncContacts();
    }, [syncContacts]);

    const handleInvite = async (phone: string, name: string) => {
        try {
            await Share.share({
                title: 'Únete a Vidda',
                text: `Hola ${name}, me encantaría que te unieras a Vidda conmigo. Es un espacio increíble para crecer juntos en la fe y compartir oraciones. ¡Te espero!`,
                url: 'https://vidda.app/invite',
                dialogTitle: 'Invitar a Vidda'
            });
        } catch (e) {
            console.error("Error sharing:", e);
        }
    };

    const handleStartChat = async (targetUid: string, targetName: string) => {
        if (!user) return;
        try {
            const chatId = await chatService.getOrCreateDM(user.uid, targetUid, targetName);
            navigate(`/chat-circulo/${chatId}`);
        } catch (e) {
            console.error("Error starting chat:", e);
        }
    };

    return (
        <Layout 
            activeNav={Tab.VIDA} 
            showHeader={true}
            headerContent={
                <header className="px-6 bg-midnight/80 backdrop-blur-xl border-b border-white/5 h-[100px] flex items-end pb-4 gap-4">
                    <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-white/60 hover:text-white active:scale-90 transition-transform">
                        <ArrowLeft size={24} />
                    </button>
                    <div className="flex-1 pb-1">
                        <h1 className="text-xl font-bold text-white font-serif">Sincronizar Contactos</h1>
                        <p className="text-[10px] text-sacred-gold/60 font-bold uppercase tracking-widest mt-0.5">Encuentra a tus hermanos</p>
                    </div>
                    <button 
                        onClick={() => syncContacts()} 
                        disabled={isLoading}
                        className={`p-3 rounded-full bg-white/5 border border-white/10 text-sacred-gold active:scale-90 transition-all ${isLoading ? 'animate-spin opacity-50' : ''}`}
                    >
                        <RefreshCw size={18} />
                    </button>
                </header>
            }
        >
            <main className="flex-1 px-6 pt-6 pb-24 overflow-y-auto no-scrollbar flex flex-col gap-8">
                {permissionStatus === 'denied' && (
                    <div className="glass-panel p-8 rounded-3xl text-center flex flex-col gap-4 animate-in fade-in zoom-in">
                        <div className="size-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-2">
                             <Phone size={30} className="text-red-400" />
                        </div>
                        <h3 className="text-lg font-bold text-white">Acceso Denegado</h3>
                        <p className="text-sm text-white/60 leading-relaxed">Necesitamos acceder a tus contactos para mostrarte quién de tus amigos ya está en Vidda.</p>
                        <button 
                            onClick={() => syncContacts()}
                            className="mt-4 py-4 rounded-2xl bg-white/10 text-white font-bold tracking-widest uppercase text-[10px] border border-white/10"
                        >
                            DAR PERMISO EN AJUSTES
                        </button>
                    </div>
                )}

                {isLoading && contacts.length === 0 && (
                    <div className="flex-1 flex flex-col items-center justify-center gap-6 opacity-30">
                        <div className="relative">
                            <RefreshCw size={40} className="animate-spin text-sacred-gold" />
                            <div className="absolute inset-0 blur-xl bg-sacred-gold/20 animate-pulse"></div>
                        </div>
                        <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-white">Buscando en la Vid...</span>
                    </div>
                )}

                {!isLoading && contacts.length === 0 && permissionStatus === 'granted' && (
                    <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 py-20 opacity-40">
                         <span className="material-symbols-outlined text-6xl text-sacred-gold/40">person_search</span>
                         <p className="text-sm font-serif italic text-white/60 px-10">No hemos podido encontrar contactos en este dispositivo.</p>
                    </div>
                )}

                {/* matched Contacts Section */}
                {contacts.some(c => c.isViddaUser) && (
                    <section className="flex flex-col gap-4">
                        <h3 className="text-[10px] font-bold tracking-[0.2em] uppercase text-sacred-gold/80 mb-2 px-1">En Vidda Ahora</h3>
                        <div className="flex flex-col gap-3">
                            {contacts.filter(c => c.isViddaUser).map((contact, idx) => (
                                <div key={idx} className="glass-panel rounded-2xl p-4 flex items-center gap-4 border border-sacred-gold/20 shadow-lg shadow-sacred-gold/5 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: `${idx * 50}ms` }}>
                                    <div className="size-12 rounded-full bg-sacred-gold/20 border border-sacred-gold/30 flex items-center justify-center text-sacred-gold font-bold relative">
                                        {contact.name?.display?.[0] || '?'}
                                        <div className="absolute -bottom-1 -right-1 size-5 bg-sacred-gold rounded-full border-2 border-midnight flex items-center justify-center">
                                            <Check size={10} className="text-midnight" />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-sm font-bold text-white">{contact.name?.display}</h4>
                                        <p className="text-[10px] text-white/40 mt-0.5">{contact.phones?.[0]?.number}</p>
                                    </div>
                                    <button 
                                        onClick={() => contact.viddaUid && handleStartChat(contact.viddaUid, contact.name?.display || "Hermano")}
                                        className="size-10 rounded-xl bg-sacred-gold text-midnight flex items-center justify-center active:scale-90 transition-transform shadow-lg shadow-sacred-gold/20"
                                    >
                                        <MessageCircle size={20} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Other Contacts Section */}
                {contacts.some(c => !c.isViddaUser) && (
                    <section className="flex flex-col gap-4">
                        <h3 className="text-[10px] font-bold tracking-[0.2em] uppercase text-white/30 mb-2 px-1">Invitar a la Comunidad</h3>
                        <div className="flex flex-col gap-2">
                            {contacts.filter(c => !c.isViddaUser).slice(0, 50).map((contact, idx) => (
                                <div key={idx} className="glass-panel rounded-2xl p-4 flex items-center gap-4 animate-in fade-in duration-700" style={{ animationDelay: `${idx * 20}ms` }}>
                                    <div className="size-10 rounded-full bg-white/5 border border-white/5 flex items-center justify-center text-white/40 text-xs">
                                        {contact.name?.display?.[0] || '?'}
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-[13px] font-medium text-white/80">{contact.name?.display}</h4>
                                        <p className="text-[9px] text-white/30 mt-0.5">{contact.phones?.[0]?.number}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleInvite(contact.phones?.[0]?.number || "", contact.name?.display || "")}
                                        className="px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-[9px] font-bold text-sacred-gold uppercase tracking-widest active:scale-95 transition-all hover:bg-white/10"
                                    >
                                        Invitar
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </Layout>
    );
};
