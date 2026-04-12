import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeCreation } from '../services/geminiService';

export const CreationScanner: React.FC = () => {
    const navigate = useNavigate();
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        startCamera();
        return () => {
            stopCamera();
        };
    }, []);

    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } 
            });
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            setError("No se pudo acceder a la cámara.");
            console.error(err);
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            if (context) {
                canvasRef.current.width = videoRef.current.videoWidth;
                canvasRef.current.height = videoRef.current.videoHeight;
                context.drawImage(videoRef.current, 0, 0);
                const dataUrl = canvasRef.current.toDataURL('image/jpeg');
                setCapturedImage(dataUrl);
                stopCamera();
            }
        }
    };

    const handleAnalyze = async () => {
        if (!capturedImage) return;
        setIsAnalyzing(true);
        const base64 = capturedImage.split(',')[1];
        const result = await analyzeCreation(base64);
        setAnalysis(result);
        setIsAnalyzing(false);
    };

    const handleRetake = () => {
        setCapturedImage(null);
        setAnalysis(null);
        startCamera();
    };

    return (
        <div className="bg-black min-h-screen flex flex-col relative overflow-hidden">
             {/* Header */}
             <div className="absolute top-0 inset-x-0 p-6 pt-14 flex justify-between items-center z-20 bg-gradient-to-b from-black/80 to-transparent">
                <button onClick={() => navigate(-1)} className="size-10 flex items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
                    <span className="material-symbols-outlined text-white">close</span>
                </button>
                <span className="text-[10px] font-bold tracking-[0.3em] uppercase text-white/80">Escanear Creación</span>
                <div className="size-10"></div>
            </div>

            <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
                {error ? (
                    <div className="text-white text-center p-8">
                        <span className="material-symbols-outlined text-4xl mb-4 text-white/40">videocam_off</span>
                        <p>{error}</p>
                        <button onClick={startCamera} className="mt-4 text-primary font-bold">Reintentar</button>
                    </div>
                ) : !capturedImage ? (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <img src={capturedImage} alt="Captured" className="w-full h-full object-cover opacity-60" />
                )}
                
                {/* Hidden Canvas */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Overlay Elements for Camera */}
                {!capturedImage && !error && (
                    <div className="absolute inset-0 pointer-events-none border-[30px] border-black/30">
                        <div className="absolute inset-4 border border-white/20 rounded-3xl"></div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                            <p className="text-white/60 text-sm font-serif italic drop-shadow-md">"Los cielos cuentan la gloria de Dios..."</p>
                        </div>
                    </div>
                )}

                {/* Analysis Result */}
                {analysis && (
                     <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-500">
                         <div className="glass-panel-primary rounded-[2rem] p-8 max-h-[80vh] overflow-y-auto">
                            <span className="material-symbols-outlined text-primary text-4xl mb-4">auto_awesome</span>
                            <h3 className="text-2xl font-serif text-white mb-4">Revelación Natural</h3>
                            <p className="text-white/80 font-serif leading-relaxed italic">{analysis}</p>
                            <button onClick={handleRetake} className="mt-8 w-full py-4 bg-primary text-white font-bold rounded-xl text-xs uppercase tracking-widest">
                                NUEVA OBSERVACIÓN
                            </button>
                         </div>
                     </div>
                )}
            </div>

            {/* Controls */}
            {!analysis && (
                <div className="bg-black/90 p-8 pb-12 flex justify-center items-center gap-12 z-20">
                    {!capturedImage ? (
                        <button 
                            onClick={capturePhoto}
                            className="size-20 rounded-full border-4 border-white flex items-center justify-center relative group"
                        >
                             <div className="size-16 bg-white rounded-full group-active:scale-90 transition-transform"></div>
                        </button>
                    ) : (
                        <div className="flex gap-4 w-full">
                            <button onClick={handleRetake} className="flex-1 py-4 bg-white/10 rounded-2xl text-white font-bold text-xs uppercase tracking-widest">
                                Repetir
                            </button>
                            <button 
                                onClick={handleAnalyze} 
                                disabled={isAnalyzing}
                                className="flex-[2] py-4 bg-primary rounded-2xl text-white font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                            >
                                {isAnalyzing ? 'Analizando...' : 'Revelar Mensaje'}
                                {isAnalyzing && <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
