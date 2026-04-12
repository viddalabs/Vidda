import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Footprints } from 'lucide-react';
import { Tab } from '../types';
import { useHuellas } from '../context/HuellasContext';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
    children: React.ReactNode;
    showHeader?: boolean;
    headerContent?: React.ReactNode;
    showNav?: boolean;
    title?: string;
    activeNav?: Tab;
    userPhoto?: string;
    showProfile?: boolean;
    lockNav?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeNav, showHeader = true, headerContent, showNav = true, title = "", showProfile = false, lockNav = false }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // El estado del sidebar ya no se utiliza pero lo dejamos comentado por si se necesitara rehabilitar alguna lógica
    // const [showSettingsSidebar, setShowSettingsSidebar] = useState(false);
    const [isSanctuaryMode, setIsSanctuaryMode] = useState(false);

    const { userProfile } = useAuth();
    const { getPendingHuellas } = useHuellas();

    useEffect(() => {
        const stored = localStorage.getItem('vidda_sanctuary_mode') === 'true';
        setIsSanctuaryMode(stored);
    }, [location]);

    return (
        <div className="flex flex-col h-[100dvh] overflow-hidden bg-sacred-dawn relative text-off-white">

            {showHeader && (
                <div className="fixed top-0 left-0 right-0 z-50">
                    {headerContent ? headerContent : (
                        <header className="flex items-center justify-between px-6 bg-midnight border-b border-white/5 h-[110px] shadow-sm pt-14">
                            {/* LOGO STYLE YOUTUBE: ICON + TEXT */}
                            <div className="flex items-center gap-2">
                                <Link to="/" className="flex items-center gap-2.5 active:scale-95 transition-transform">
                                    <div className="size-9 rounded-xl overflow-hidden shadow-inner flex items-center justify-center bg-midnight/50">
                                        <img src="/logo_header.png" alt="Vidda Logo" className="w-[115%] h-[115%] object-cover" />
                                    </div>
                                    <h1 className="text-xl font-serif font-bold text-off-white tracking-tight">
                                        Vidda
                                    </h1>
                                </Link>
                            </div>

                            {showProfile ? (
                                <div className="flex items-center gap-5">
                                    {/* Icono de Huellas (Notificación sutil para Tu Sendero) */}
                                    <button
                                        onClick={() => navigate('/tu-sendero')}
                                        className="relative size-12 flex items-center justify-center text-white/30 hover:text-white active:scale-95 transition-all z-50 group px-1"
                                    >
                                        <Footprints size={30} className="group-hover:scale-110 transition-transform duration-300" />
                                        {getPendingHuellas().length > 0 && (
                                            <div className="absolute top-1 right-1 size-2.5 bg-terracotta rounded-full border-2 border-midnight animate-pulse shadow-[0_0_8px_rgba(166,94,78,0.6)]"></div>
                                        )}
                                    </button>

                                    <div className="relative size-10 flex items-center justify-center">
                                        <button
                                            onClick={() => navigate('/perfil')}
                                            className="relative flex items-center justify-center size-10 rounded-full border border-white/10 hover:border-sacred-gold/30 active:scale-90 transition-all z-50 overflow-hidden bg-white/5 shadow-lg group"
                                        >
                                            {userProfile?.photoUrl ? (
                                                <img src={userProfile.photoUrl} alt="Perfil" className="size-full object-cover" />
                                            ) : (
                                                <span className="material-symbols-outlined text-white/40 text-2xl">account_circle</span>
                                            )}
                                            <div className="absolute inset-0 bg-sacred-gold/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="size-10"></div>
                            )}
                        </header>
                    )}
                </div>
            )}

            <main className={`flex-1 w-full overflow-y-auto no-scrollbar overscroll-behavior-none ${showNav ? 'pb-32' : 'pb-6'} ${showHeader ? 'pt-[110px]' : ''}`}>
                {children}
            </main>
        </div >
    );
};
