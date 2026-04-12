import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { Moon, Music, Bell, Shield, ChevronRight, LogOut } from 'lucide-react';

export const SettingsScreen: React.FC = () => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const [isSanctuaryMode, setIsSanctuaryMode] = useState(false);

    useEffect(() => {
        const stored = localStorage.getItem('vidda_sanctuary_mode') === 'true';
        setIsSanctuaryMode(stored);
    }, []);

    const toggleSanctuaryMode = () => {
        const newValue = !isSanctuaryMode;
        setIsSanctuaryMode(newValue);
        localStorage.setItem('vidda_sanctuary_mode', String(newValue));
    };

    const handleLogout = async () => {
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            await logout();
            navigate('/');
        }
    };

    const SettingItem = ({ icon: Icon, title, subtitle, onClick, rightElement, color = "sacred-gold" }: any) => (
        <button 
            onClick={onClick}
            className="w-full flex items-center justify-between p-5 bg-white/5 border border-white/5 rounded-[2rem] hover:bg-white/10 transition-all active:scale-[0.98] group"
        >
            <div className="flex items-center gap-5">
                <div className={`size-12 rounded-2xl bg-${color}/10 flex items-center justify-center text-${color} border border-${color}/20 group-hover:scale-110 transition-transform`}>
                    <Icon size={22} />
                </div>
                <div className="text-left">
                    <h3 className="text-sm font-bold text-white/90">{title}</h3>
                    {subtitle && <p className="text-[10px] text-white/30 uppercase tracking-widest mt-0.5">{subtitle}</p>}
                </div>
            </div>
            {rightElement || <ChevronRight size={18} className="text-white/20 group-hover:text-white/40 transition-colors" />}
        </button>
    );

    return (
        <Layout showHeader={false} showNav={false}>
            <div className="p-6 pt-8 pb-24 max-w-lg mx-auto h-full overflow-y-auto no-scrollbar">
                <header className="flex items-center gap-4 mb-10">
                    <button onClick={() => navigate(-1)} className="size-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
                        <span className="material-symbols-outlined text-white/60">arrow_back</span>
                    </button>
                    <div>
                        <h1 className="text-xl font-serif font-bold text-white/90">Ajustes</h1>
                        <p className="text-[9px] text-white/30 uppercase tracking-[0.2em] font-bold">Personaliza tu experiencia</p>
                    </div>
                </header>

                <div className="space-y-4">
                    <div className="py-2">
                        <h2 className="text-[10px] text-sacred-gold/50 uppercase tracking-[0.3em] font-bold ml-4 mb-4">Experiencia</h2>
                        <div className="space-y-3">
                            <SettingItem 
                                icon={Moon} 
                                title="Modo Santuario" 
                                subtitle={isSanctuaryMode ? "Activado" : "Desactivado"}
                                onClick={toggleSanctuaryMode}
                                rightElement={
                                    <div className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 ${isSanctuaryMode ? 'bg-sacred-gold' : 'bg-white/10'}`}>
                                        <div className={`size-4 bg-white rounded-full transition-transform duration-300 ${isSanctuaryMode ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                    </div>
                                }
                            />
                            <SettingItem 
                                icon={Music} 
                                title="Proveedor de Audio" 
                                subtitle="Configura tu música"
                                onClick={() => navigate('/audio')}
                            />
                        </div>
                    </div>

                    <div className="py-2">
                        <h2 className="text-[10px] text-sacred-gold/50 uppercase tracking-[0.3em] font-bold ml-4 mb-4">Preferencias</h2>
                        <div className="space-y-3">
                            <SettingItem 
                                icon={Bell} 
                                title="Notificaciones" 
                                subtitle="Alertas de fe"
                                onClick={() => alert("Próximamente contenido personalizado")}
                                color="white"
                            />
                            <SettingItem 
                                icon={Shield} 
                                title="Privacidad y Seguridad" 
                                subtitle="Tus datos sagrados"
                                onClick={() => alert("Tus datos están protegidos con encriptación celestial")}
                                color="white"
                            />
                        </div>
                    </div>

                    <div className="pt-8">
                        <button 
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-3 p-5 rounded-[2rem] bg-red-400/5 border border-red-400/10 text-red-400/60 hover:bg-red-400/10 hover:text-red-400 transition-all font-bold text-[10px] uppercase tracking-widest"
                        >
                            <LogOut size={18} />
                            Cerrar Sesión
                        </button>
                    </div>
                </div>

                <div className="mt-12 text-center">
                    <div className="text-[9px] text-white/20 uppercase tracking-[0.4em] font-bold mb-1">Vidda App</div>
                    <div className="text-[8px] text-white/10 uppercase tracking-widest">Versión 1.2.0 • 2026</div>
                </div>
            </div>
        </Layout>
    );
};
