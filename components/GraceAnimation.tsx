
import React, { useEffect, useState } from 'react';

interface GraceAnimationProps {
    onComplete: () => void;
}

export const GraceAnimation: React.FC<GraceAnimationProps> = ({ onComplete }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            onComplete();
        }, 1800);
        return () => clearTimeout(timer);
    }, [onComplete]);

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-midnight/20 backdrop-blur-[2px] pointer-events-none overflow-hidden">
            {/* Destello Central */}
            <div className="absolute size-32 bg-sacred-gold rounded-full blur-[80px] animate-pulse opacity-80 scale-[3]"></div>
            
            {/* Partículas de Luz */}
            {[...Array(20)].map((_, i) => (
                <div 
                    key={i}
                    className="absolute size-1 bg-sacred-gold rounded-full shadow-[0_0_8px_white]"
                    style={{
                        top: '50%',
                        left: '50%',
                        animation: `float-away-${i} 1.5s ease-out forwards`,
                        opacity: Math.random(),
                        '--tx': `${(Math.random() - 0.5) * 400}px`,
                        '--ty': `${(Math.random() - 0.5) * 400}px`,
                    } as any}
                ></div>
            ))}

            <style>{`
                ${[...Array(20)].map((_, i) => `
                    @keyframes float-away-${i} {
                        0% { transform: translate(0, 0) scale(1); opacity: 1; }
                        100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; }
                    }
                `).join('\n')}
            `}</style>
            
            <div className="relative z-10 flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-white text-6xl animate-ping-slow drop-shadow-[0_0_20px_rgba(200,168,112,0.8)]">
                    auto_awesome
                </span>
                <p className="text-sacred-gold font-serif italic text-2xl tracking-widest uppercase opacity-0 animate-in fade-in duration-500 delay-300 fill-mode-forwards">
                    Gracia Recibida
                </p>
            </div>
        </div>
    );
};
