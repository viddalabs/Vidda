
import React, { useState, useEffect } from 'react';

interface SplashProps {
    onComplete: () => void;
    isReady: boolean; // Ahora esperamos señal externa de carga completada
}

export const SplashScreen: React.FC<SplashProps> = ({ onComplete, isReady }) => {
    const [fade, setFade] = useState(false);
    const [minTimePassed, setMinTimePassed] = useState(false);

    useEffect(() => {
        // Garantizamos al menos 3 segundos de marca (estética)
        const timer = setTimeout(() => {
            setMinTimePassed(true);
        }, 3000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        // Solo desvanecemos cuando ambas condiciones se cumplen
        if (minTimePassed && isReady) {
            setFade(true);
            const timer = setTimeout(onComplete, 1000); // 1s de transición de opacidad
            return () => clearTimeout(timer);
        }
    }, [minTimePassed, isReady, onComplete]);

    return (
        <div
            className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-1000 ${fade ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            style={{ backgroundImage: 'linear-gradient(180deg, #0A0E29 0%, #0F1229 45%, #B3543D 100%)' }}
        >

            {/* Subtle Atmosphere Light */}
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-64 h-64 bg-sacred-gold/10 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="relative z-10 flex flex-col items-center animate-in fade-in zoom-in-95 duration-1000">
                {/* Minimalist Logo Text - Bold & White */}
                <h1 className="text-7xl font-serif font-bold text-white tracking-tight drop-shadow-sm mb-2">
                    Vidda
                </h1>

                {/* Slogan - Letras en blanco */}
                <p className="text-white font-sans text-[8.5px] tracking-[0.45em] font-bold uppercase text-center ml-1">
                    Donde el Cielo Toca la Tierra
                </p>
            </div>

            {/* Bottom copyright/version hint */}

        </div>
    );
};
