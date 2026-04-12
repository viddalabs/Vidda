import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { SubscriptionTier, UserProfile, AudioProvider } from '../types';
import { useAuth } from '../context/AuthContext';
import { storage } from '../services/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Camera, X, Settings, Check, Move, RotateCcw } from 'lucide-react';

export const ProfileScreen: React.FC = () => {
    const navigate = useNavigate();
    const { userProfile, updateProfileData, logout, loading: authLoading } = useAuth();
    const [view, setView] = useState<'profile' | 'subscription'>('profile');
    
    // Edit state
    const [isEditing, setIsEditing] = useState(false);
    const [tempName, setTempName] = useState('');
    const [tempPhoto, setTempPhoto] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    // Zoom & Position state
    const [photoZoom, setPhotoZoom] = useState(1);
    const [photoOffset, setPhotoOffset] = useState({ x: 0, y: 0 });
    const [isAdjusting, setIsAdjusting] = useState(false);
    
    // Interaction state
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });
    const [lastPinchDist, setLastPinchDist] = useState(0);

    useEffect(() => {
        if (userProfile) {
            setTempName(userProfile.name);
            setTempPhoto(userProfile.photoUrl || '');
        }
    }, [userProfile]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !userProfile) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target?.result) {
                setTempPhoto(event.target.result as string);
                setPhotoZoom(1);
                setPhotoOffset({ x: 0, y: 0 });
                setIsAdjusting(true);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const base64ToBlob = (base64: string) => {
        const parts = base64.split(';base64,');
        const contentType = parts[0].split(':')[1];
        const raw = window.atob(parts[1]);
        const uInt8Array = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; ++i) uInt8Array[i] = raw.charCodeAt(i);
        return new Blob([uInt8Array], { type: contentType });
    };

    const saveAdjustedPhoto = async () => {
        if (!tempPhoto || !userProfile) return;
        setIsUploading(true);
        
        try {
            const uid = userProfile.uid;
            if (!uid) throw new Error("ID de usuario no encontrado.");
            
            const fileName = `profiles/${uid}/avatar.jpg`;
            const storageRef = ref(storage, fileName);
            
            if (tempPhoto.startsWith('data:')) {
                const fileToUpload = base64ToBlob(tempPhoto);
                const uploadResult = await uploadBytes(storageRef, fileToUpload);
                const downloadURL = await getDownloadURL(uploadResult.ref);
                await updateProfileData({ photoURL: downloadURL });
            }
            
            setIsAdjusting(false);
            alert("¡Foto guardada!");
        } catch (error: any) {
            alert(`Error: ${error.message}`);
        } finally {
            setIsUploading(false);
        }
    };

    const getDist = (t1: React.Touch, t2: React.Touch) => {
        return Math.sqrt(Math.pow(t2.clientX - t1.clientX, 2) + Math.pow(t2.clientY - t1.clientY, 2));
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            setIsDragging(false);
            setLastPinchDist(getDist(e.touches[0], e.touches[1]));
        } else if (e.touches.length === 1) {
            setIsDragging(true);
            setStartPos({ x: e.touches[0].clientX - photoOffset.x, y: e.touches[0].clientY - photoOffset.y });
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            const dist = getDist(e.touches[0], e.touches[1]);
            const delta = (dist - lastPinchDist) / 100;
            setPhotoZoom(prev => Math.max(0.5, Math.min(4, prev + delta)));
            setLastPinchDist(dist);
        } else if (isDragging && e.touches.length === 1) {
            setPhotoOffset({
                x: e.touches[0].clientX - startPos.x,
                y: e.touches[0].clientY - startPos.y
            });
        }
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
        setLastPinchDist(0);
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            await updateProfileData({ name: tempName });
            setIsEditing(false);
        } catch (error) {
            alert('Error al actualizar');
        } finally {
            setIsSaving(false);
        }
    };

    if (authLoading || !userProfile) {
        return (
            <div className="fixed inset-0 bg-midnight flex items-center justify-center p-6">
                <div className="size-16 border-2 border-sacred-gold/10 border-t-sacred-gold rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <Layout showHeader={false} showNav={false}>
            {isAdjusting ? (
                <div className="fixed inset-0 z-[100] bg-black flex flex-col animate-in fade-in duration-300 select-none overflow-hidden">
                    <header className="pt-12 px-6 flex justify-between items-center z-50">
                        <button onClick={() => setIsAdjusting(false)} className="text-white/60 hover:text-white flex items-center gap-2">
                            <X size={24} />
                            <span className="text-xs uppercase tracking-widest font-bold">Cancelar</span>
                        </button>
                        <button onClick={saveAdjustedPhoto} disabled={isUploading} className="bg-sacred-gold text-midnight px-6 py-2.5 rounded-full font-bold text-xs uppercase tracking-widest flex items-center gap-2 shadow-lg active:scale-95 transition-transform">
                            {isUploading ? <div className="size-4 border-2 border-midnight/30 border-t-midnight rounded-full animate-spin"></div> : <Check size={18} />}
                            Guardar
                        </button>
                    </header>

                    <div 
                        className="flex-1 relative overflow-hidden touch-none flex items-center justify-center"
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
                            <div className="size-80 rounded-full border border-sacred-gold/20 shadow-[0_0_0_9999px_rgba(0,0,0,0.85)]"></div>
                        </div>

                        <img 
                            src={tempPhoto} 
                            alt="Ajuste" 
                            className="absolute pointer-events-none select-none max-w-none origin-center"
                            style={{
                                width: '100%',
                                transform: `translate(${photoOffset.x}px, ${photoOffset.y}px) scale(${photoZoom})`,
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                            }}
                        />
                    </div>

                    <footer className="p-8 pb-12 flex justify-center z-50">
                        <button onClick={() => { setPhotoOffset({ x: 0, y: 0 }); setPhotoZoom(1); }} className="text-white/30 hover:text-white flex flex-col items-center gap-2 transition-colors">
                            <RotateCcw size={18} />
                            <span className="text-[8px] uppercase tracking-widest font-bold">Reiniciar Vista</span>
                        </button>
                    </footer>
                </div>
            ) : view === 'profile' ? (
                <div className="p-6 pt-8 pb-24 max-w-lg mx-auto h-full overflow-y-auto no-scrollbar">
                    <header className="flex items-center justify-between mb-10 h-10">
                        <div className="flex items-center gap-3 h-full">
                            <button onClick={() => navigate('/')} className="hover:bg-white/5 p-1 -ml-1 rounded-full transition-colors flex items-center justify-center mt-1">
                                <X size={28} className="text-white/40" />
                            </button>
                            <h1 className="text-xl font-serif font-bold text-white/50 tracking-wide leading-none">Mi Perfil</h1>
                        </div>
                        <button onClick={() => navigate('/ajustes')} className="hover:bg-white/5 p-1 -mr-1 rounded-full transition-colors flex items-center justify-center">
                            <Settings size={28} className="text-white/40" />
                        </button>
                    </header>

                    <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                        <div className="flex flex-col items-center">
                            <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                                <div className="size-24 rounded-full bg-midnight flex items-center justify-center text-4xl font-serif text-sacred-gold border-2 border-sacred-gold/20 mb-4 shadow-2xl relative overflow-hidden transition-all group-hover:border-sacred-gold/50">
                                    {userProfile.photoUrl ? (
                                        <img src={userProfile.photoUrl} alt={userProfile.name} className="size-full object-cover" />
                                    ) : (
                                        <span className="opacity-40">{userProfile.initials}</span>
                                    )}
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Camera className="text-white text-xl" />
                                    </div>
                                </div>
                                <div className="absolute bottom-3 -right-1 size-8 bg-midnight border border-sacred-gold/30 rounded-full flex items-center justify-center shadow-lg group-hover:bg-sacred-gold transition-all duration-300">
                                    <span className="material-symbols-outlined text-sm text-sacred-gold group-hover:text-midnight">edit</span>
                                </div>
                            </div>

                            <div className="flex flex-col items-center mt-4 w-full">
                                <div className="relative inline-flex items-center justify-center">
                                    <h2 className="text-3xl font-serif italic text-sacred-gold text-center">
                                        {userProfile.name}
                                    </h2>
                                    <button onClick={() => setIsEditing(true)} className="absolute -right-8 p-1 hover:bg-white/5 rounded-full transition-colors opacity-30">
                                        <span className="material-symbols-outlined text-sm">edit</span>
                                    </button>
                                </div>
                                <button 
                                    onClick={() => setView('subscription')}
                                    className="mt-2 flex justify-center w-full group active:scale-95 transition-all"
                                >
                                    <p className="text-sacred-gold text-[10px] uppercase tracking-[0.2em] font-bold bg-sacred-gold/5 px-4 py-1.5 rounded-full border border-sacred-gold/20 group-hover:border-sacred-gold/50 shadow-lg shadow-sacred-gold/5 flex items-center gap-2">
                                        Caminante
                                        <span className="material-symbols-outlined text-[10px]">chevron_right</span>
                                    </p>
                                </button>
                            </div>
                        </div>

                        {isEditing && (
                            <div className="w-full glass-panel p-6 rounded-3xl border border-sacred-gold/20 animate-in zoom-in-95 duration-200">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] text-sacred-gold uppercase tracking-widest font-bold ml-1">Nuevo Nombre</label>
                                        <input
                                            type="text"
                                            value={tempName}
                                            onChange={(e) => setTempName(e.target.value)}
                                            autoFocus
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-4 text-white focus:border-sacred-gold/50 outline-none transition-all font-serif italic text-3xl text-sacred-gold"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button onClick={() => { setIsEditing(false); setTempName(userProfile.name); }} className="flex-1 py-4 rounded-xl bg-white/5 text-white/40 text-[10px] font-bold uppercase tracking-widest">Cancelar</button>
                                        <button onClick={handleSaveProfile} disabled={isSaving} className="flex-1 py-4 rounded-xl bg-sacred-gold text-midnight text-[10px] font-bold uppercase tracking-widest shadow-lg flex items-center justify-center gap-2">
                                            {isSaving ? <div className="size-4 border-2 border-midnight/30 border-t-midnight rounded-full animate-spin"></div> : 'Confirmar'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4 shadow-xl">
                            <div className="flex justify-between items-center pb-4 border-b border-white/5">
                                <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Email</span>
                                <span className="text-sm text-white/80">{userProfile.email}</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/5">
                                <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Sintonía</span>
                                <button onClick={() => navigate('/audio')} className="flex items-center gap-2 group">
                                    <span className="text-sm text-sacred-gold group-hover:underline">{(userProfile as any).audioProvider || 'Ninguno'}</span>
                                    <span className="material-symbols-outlined text-xs text-white/20 group-hover:text-white transition-colors">edit</span>
                                </button>
                            </div>
                            <div className="flex justify-between items-center pb-4">
                                <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">Fecha de Unión</span>
                                <span className="text-sm text-white/80">21 de Marzo, 2026</span>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <button
                                onClick={() => setView('subscription')}
                                className="w-full py-5 bg-white/5 border border-sacred-gold/30 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 text-sacred-gold hover:bg-sacred-gold/10 transition-all active:scale-[0.98]"
                            >
                                <span className="material-symbols-outlined">star</span>
                                Gestionar suscripción
                            </button>
                            <button
                                onClick={() => logout()}
                                className="w-full py-5 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 text-red-500/60 hover:text-red-500 hover:bg-red-500/5 transition-all active:scale-[0.98]"
                            >
                                <X size={20} />
                                Cerrar Sesión
                            </button>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="p-6 pt-12 pb-24 max-w-lg mx-auto min-h-full">
                    <header className="flex items-center gap-4 mb-10">
                        <button onClick={() => setView('profile')} className="hover:bg-white/5 p-1 -ml-1 rounded-full transition-colors flex items-center justify-center">
                            <span className="material-symbols-outlined text-white/40 text-3xl">arrow_back</span>
                        </button>
                        <h1 className="text-2xl font-serif font-bold text-white/90">Gestionar Plan</h1>
                    </header>

                    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-500">
                        {[
                            { id: SubscriptionTier.FREE, name: 'Caminante', price: 'Gratis', benefits: ['Oraciones Clásicas', 'Diario Espiritual', 'Música (Limitada)'] },
                            { id: SubscriptionTier.PRO, name: 'Discípulo', price: '4.99€/mes', benefits: ['Todo lo de Caminante', 'Voz Vidda (El Guía)', 'Música Ilimitada', 'Red de Oración'] },
                            { id: SubscriptionTier.ELITE, name: 'Apóstol', price: '9.99€/mes', benefits: ['Todo lo de Discípulo', 'Círculos Íntimos', 'Estadísticas Avanzadas', 'Acceso Prioritario'] },
                        ].map(plan => (
                            <div key={plan.id} className={`glass-panel p-8 rounded-[2.5rem] border transition-all ${userProfile.tier === plan.id ? 'border-sacred-gold bg-sacred-gold/5 shadow-[0_0_30px_rgba(200,168,112,0.1)]' : 'border-white/5 opacity-60'}`}>
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="text-2xl font-serif text-white mb-1">{plan.name}</h3>
                                        <p className="text-sacred-gold text-[10px] uppercase font-bold tracking-widest">{plan.price}</p>
                                    </div>
                                    {userProfile.tier === plan.id && (
                                        <span className="bg-sacred-gold text-midnight text-[8px] font-bold px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">ACTUAL</span>
                                    )}
                                </div>
                                <ul className="space-y-3">
                                    {plan.benefits.map((b, i) => (
                                        <li key={i} className="flex items-center gap-3 text-sm text-white/70 font-display">
                                            <div className="size-5 rounded-full bg-sacred-gold/10 flex items-center justify-center shrink-0">
                                                <Check size={12} className="text-sacred-gold" />
                                            </div>
                                            {b}
                                        </li>
                                    ))}
                                </ul>
                                {userProfile.tier !== plan.id && (
                                    <button className="w-full mt-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-widest text-white/40 hover:text-white hover:bg-white/10 transition-all">
                                        Seleccionar Plan
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </Layout>
    );
};
