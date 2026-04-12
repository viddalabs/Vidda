import React, { useState, useEffect } from 'react';
import { setupAIModel, ProgressState } from '../services/mediaPipeService';

interface InitialSetupProps {
    onComplete: () => void;
}

export const InitialSetup: React.FC<InitialSetupProps> = ({ onComplete }) => {
    const [progress, setProgress] = useState<ProgressState>({
        percentage: 0,
        loaded: '0 MB',
        total: '0 MB',
        isDownloading: false
    });
    const [isReady, setIsReady] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const init = async () => {
            try {
                await setupAIModel((state) => {
                    setProgress(prev => {
                        // Evitar que el porcentaje retroceda o salte bruscamente si los datos de red son inconsistentes
                        const nextPercentage = Math.max(prev.percentage, state.percentage);
                        return { ...state, percentage: nextPercentage };
                    });
                });
                setIsReady(true);
            } catch (err: any) {
                console.error("Error de inicialización:", err);
                setError(err.message || 'Error desconocido al preparar el santuario.');
            }
        };
        init();
    }, []);

    if (error) {
        return (
            <div className="fixed inset-0 z-[200] bg-midnight flex flex-col items-center justify-center p-8 text-center">
                <span className="material-symbols-outlined text-6xl text-red-400 mb-4 font-light">error</span>
                <h2 className="text-2xl font-serif text-white mb-2">Obstáculo en el Camino</h2>
                <p className="text-white/60 mb-6 max-w-xs">{error}</p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-sacred-gold text-midnight rounded-full font-bold uppercase tracking-widest text-xs"
                >
                    Reintentar
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-[200] bg-midnight flex flex-col items-center justify-center p-8 overflow-hidden">
            {/* Fondo místico */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-sacred-gold/10 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-terracotta/10 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            <div className="relative z-10 flex flex-col items-center max-w-sm w-full">
                <div className="size-20 mb-8 relative">
                    <div className="absolute inset-0 border border-sacred-gold/20 rounded-squircle animate-spin-slow"></div>
                    <div className="absolute inset-2 border border-sacred-gold/40 rounded-squircle animate-reverse-spin-slow"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="material-symbols-outlined text-sacred-gold text-4xl font-light">
                            {isReady ? 'auto_awesome' : 'downloading'}
                        </span>
                    </div>
                </div>

                <h2 className="text-2xl font-serif text-white mb-2 tracking-wide text-center">
                    {isReady ? 'El Santuario ha sido Renovado' : 'Actualizando el Santuario de Sabiduría...'}
                </h2>

                <p className="text-sacred-gold/60 text-[10px] font-bold uppercase tracking-[0.2em] mb-12 h-4 text-center">
                    {isReady ? 'Tu guía más elocuente te espera' : (progress.isDownloading ? 'Instalando un guía más elocuente...' : 'Preparando mejora crítica...')}
                </p>

                {/* Barra de progreso */}
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mb-4 relative">
                    <div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-sacred-gold/40 to-sacred-gold transition-all duration-500 ease-out shadow-[0_0_15px_rgba(200,168,112,0.5)]"
                        style={{ width: `${isReady ? 100 : progress.percentage}%` }}
                    ></div>
                </div>

                <div className="w-full flex justify-between items-center text-[9px] uppercase font-bold tracking-widest text-white/40 px-1">
                    <span>{isReady ? '100%' : `${progress.percentage}%`}</span>
                    <span>{isReady ? 'Completado' : `${progress.loaded} / ${progress.total}`}</span>
                </div>

                {isReady ? (
                    <button
                        onClick={onComplete}
                        className="mt-12 px-8 py-4 bg-sacred-gold text-midnight rounded-full font-bold uppercase tracking-widest text-xs animate-in fade-in slide-in-from-bottom-4 duration-1000 fill-mode-both shadow-[0_10px_30px_rgba(200,168,112,0.3)] hover:scale-105 active:scale-95 transition-all"
                    >
                        Entrar al Santuario
                    </button>
                ) : (
                    <p className="mt-8 text-white/20 font-serif italic text-xs animate-pulse">
                        "En tu luz vemos la luz..."
                    </p>
                )}
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                @keyframes spin-slow {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                @keyframes reverse-spin-slow {
                    from { transform: rotate(360deg); }
                    to { transform: rotate(0deg); }
                }
                .animate-spin-slow { animation: spin-slow 12s linear infinite; }
                .animate-reverse-spin-slow { animation: reverse-spin-slow 8s linear infinite; }
            `}} />
        </div>
    );
};
