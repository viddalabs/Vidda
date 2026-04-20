
import React from 'react';
import { BookOpen, Heart, Activity, Check, Stars, CheckCheck } from 'lucide-react';

interface BibleVerseCardProps {
    reference: string;
    content: string;
    isMe: boolean;
}

export const BibleVerseCard: React.FC<BibleVerseCardProps> = ({ reference, content, isMe }) => (
    <div className={`p-4 rounded-2xl ${isMe ? 'bg-sacred-gold/10 border border-sacred-gold/30' : 'bg-white/5 border border-white/10'} flex flex-col gap-2 max-w-full overflow-hidden shadow-inner group transition-all hover:scale-[1.01]`}>
        <div className="flex items-center gap-2 text-sacred-gold">
            <BookOpen size={12} className="shrink-0" />
            <span className="text-[9px] font-bold uppercase tracking-[0.2em]">{reference}</span>
        </div>
        <p className="text-sm italic font-serif leading-relaxed text-white/90">
            "{content}"
        </p>
    </div>
);

interface PrayerRequestCardProps {
    author: string;
    content: string;
    prayingCount: number;
    onJoin: () => void;
    isMe: boolean;
    hasJoined?: boolean;
}

export const PrayerRequestCard: React.FC<PrayerRequestCardProps> = ({ author, content, prayingCount, onJoin, isMe, hasJoined }) => (
    <div className={`p-5 rounded-3xl ${isMe ? 'bg-black/20 border border-sacred-gold/20' : 'bg-black/40 border border-white/10'} flex flex-col gap-4 max-w-full shadow-2xl relative overflow-hidden group transition-all`}>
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
            className={`w-full py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-95 ${hasJoined ? 'bg-white/10 text-white/60' : 'bg-sacred-gold text-midnight shadow-lg shadow-sacred-gold/20 hocus:shadow-sacred-gold/40'}`}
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

interface BlessingBubbleProps {
    text: string;
    isMe: boolean;
}

export const BlessingBubble: React.FC<BlessingBubbleProps> = ({ text, isMe }) => (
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

interface MessageStatusProps {
    status?: 'sent' | 'delivered' | 'read';
    isMe: boolean;
    timestamp?: any;
}

export const MessageStatus: React.FC<MessageStatusProps> = ({ status, isMe, timestamp }) => {
    const time = timestamp?.toDate ? timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : '..:..';
    
    return (
        <div className="flex items-center gap-1.5 pb-0.5">
            <span className="text-[10px] text-white/30 font-medium whitespace-nowrap">{time}</span>
            {isMe && (
                status === 'read' ? <CheckCheck size={14} className="text-sacred-gold" /> :
                status === 'delivered' ? <CheckCheck size={14} className="text-white/40" /> :
                <Check size={14} className="text-white/40" />
            )}
        </div>
    );
};
