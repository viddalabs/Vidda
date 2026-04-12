import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WELCOME_IMAGE, CAMINO_IMAGE, VERDAD_IMAGE, VIDA_IMAGE } from '../data/localImages';

interface TutorialProps {
    onComplete: () => void;
}

export const Tutorial: React.FC<TutorialProps> = ({ onComplete }) => {
    const [step, setStep] = useState(0);
    const navigate = useNavigate();

    const steps = [
        {
            // Pantalla 1: Intro (Alineada a la izquierda, degradado)
            title: "Santuario para tu",
            subtitle: "",
            description: "Vidda no es solo una aplicación; es un refugio. Un espacio diseñado para que lo divino vuelva a ser el centro de tu día, rescatando tu paz del ruido digital.",
            bgImage: "",
            isGradient: true,
            layout: 'left'
        },
        {
            // Pantalla 2: El Camino (Centrada, Imagen Montaña)
            title: "El Camino",
            subtitle: "",
            description: "Reflexiones que anclan el espíritu y disipan la duda diaria. Aquí no solo caminas; construyes tu vida sobre la roca, transformando la incertidumbre en una certeza que permanece inalterable.",
            bgImage: CAMINO_IMAGE,
            isGradient: false,
            layout: 'centered'
        },
        {
            // Pantalla 3: La Verdad (Centrada, Imagen Oración)
            title: "La Verdad",
            subtitle: "",
            description: "Una mirada reveladora que despierta el entendimiento y renueva tu mente. Conéctate con la Verdad que libera, dejando atrás las sombras para habitar en la abundancia infinita del Padre.",
            bgImage: VERDAD_IMAGE,
            isGradient: false,
            layout: 'centered'
        },
        {
            // Pantalla 4: La Vida (Centrada, Imagen Comunidad)
            title: "La Vida",
            subtitle: "",
            description: "Porque nadie llega solo. Comparte la realidad de tu alma, siembra semillas de amor y avanza acompañado por una comunidad unida en un mismo propósito y una misma fe.",
            bgImage: "", // Se elimina la imagen de VIDA_IMAGE
            isGradient: true, // Se cambia a degradado
            layout: 'centered'
        }
    ];

    const finishTutorial = () => {
        navigate('/');
        onComplete();
    };

    const handleNext = () => {
        if (step < steps.length - 1) {
            setStep(step + 1);
        } else {
            finishTutorial();
        }
    };

    const currentStep = steps[step];

    return (
        <div className="fixed inset-0 z-[200] bg-[#050814] flex flex-col font-display text-white overflow-hidden h-[100dvh] w-full">
            {/* Fondo con Degradado Fijo */}
            <div className={`absolute inset-0 bg-gradient-to-b from-[#050814] via-[#0A0E29] to-[#A65E4E] transition-opacity duration-1000 ${currentStep.isGradient ? 'opacity-100' : 'opacity-40'}`}></div>

            {/* Imagen de Fondo (si aplica) */}
            {currentStep.bgImage && (
                <div
                    className="absolute inset-0 bg-cover bg-center opacity-30 transition-all duration-1000 scale-110"
                    style={{ backgroundImage: `url('${currentStep.bgImage}')` }}
                ></div>
            )}

            {/* Capa de Sombra Inferior */}
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent pointer-events-none"></div>

            {/* 1. CABECERA (Logo Vidda) */}
            <header className="relative z-50 pt-12 px-8 shrink-0 flex items-center h-20">
                <span className="text-white font-serif text-xl font-bold tracking-tight opacity-80">Vidda</span>
            </header>

            {/* 2. CUERPO CENTRAL (Título y Descripción centrado horizontal y verticalmente) */}
            <main className="relative z-40 flex-1 flex flex-col justify-center px-8 text-center">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-1000 w-full" key={step}>
                    {/* Contenedor de Título con altura fija para evitar saltos */}
                    <div className="mb-6 h-[120px] flex flex-col justify-center items-center">
                        {step === 0 ? (
                            <>
                                <h2 className="text-3xl font-serif text-white leading-tight tracking-tight mb-1">
                                    Santuario para tu
                                </h2>
                                <h2 className="text-4xl font-serif italic text-sacred-gold leading-tight tracking-tight">
                                    vida interior.
                                </h2>
                            </>
                        ) : (
                            <h2 className="text-4xl font-serif italic font-bold text-white leading-tight drop-shadow-lg">
                                {currentStep.title}
                            </h2>
                        )}
                    </div>

                    {/* Contenedor de Descripción con altura fija para evitar saltos */}
                    <div className="flex items-start justify-center min-h-[140px]">
                        <p className="text-white/90 font-sans text-lg leading-relaxed max-w-[300px] mx-auto drop-shadow-md">
                            {currentStep.description}
                        </p>
                    </div>
                </div>
            </main>

            {/* 3. PIE DE PÁGINA (Paginación y Botones) */}
            <footer className="relative z-50 px-8 pb-10 pt-4 shrink-0 flex flex-col items-center">
                {/* Puntos de Paginación */}
                <div className="flex gap-2 mb-8 items-center h-4">
                    {steps.map((_, i) => (
                        <div
                            key={i}
                            className={`rounded-full transition-all duration-300 ${i === step
                                ? 'bg-sacred-gold w-4 h-1'
                                : 'bg-white/20 w-1.5 h-1.5'
                                }`}
                        />
                    ))}
                </div>

                {/* Botones de Acción */}
                <div className="w-full max-w-xs space-y-4">
                    <button
                        onClick={handleNext}
                        className="w-full py-4 bg-white text-black font-bold rounded-2xl text-[10px] uppercase tracking-[0.2em] shadow-2xl active:scale-[0.96] transition-all"
                    >
                        {step === steps.length - 1 ? "Comenzar el Viaje" : "Siguiente"}
                    </button>

                    <div className="h-6 flex justify-center items-center">
                        {step < steps.length - 1 && (
                            <button onClick={finishTutorial} className="text-[10px] text-white/30 uppercase tracking-[0.2em] font-bold hover:text-white transition-colors">
                                Omitir Introducción
                            </button>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );
};