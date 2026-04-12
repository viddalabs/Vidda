import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Tab } from '../types';

export const BottomNav: React.FC = () => {
    const location = useLocation();
    
    // Rutas que NO deberían mostrar la TabBar inferior
    const hiddenRoutes = [
        '/oracion-reproductor',
        '/lectura-biblica',
        '/misiones',
        '/creation-scanner',
        '/chat-circulo',
        '/el-guia'
    ];
    
    const shouldHide = hiddenRoutes.some(route => location.pathname.startsWith(route));
    if (shouldHide) return null;

    const getActiveTab = () => {
        const path = location.pathname;
        if (path === '/' || path === '/inicio') return Tab.INICIO;
        if (path.startsWith('/camino')) return Tab.CAMINO;
        if (path.startsWith('/verdad')) return Tab.VERDAD;
        if (path.startsWith('/la-red') || path.startsWith('/vida')) return Tab.VIDA;
        return null;
    };

    const activeNav = getActiveTab();

    return (
        <nav className="fixed bottom-0 left-0 right-0 h-24 bg-midnight border-t border-white/5 flex items-center justify-around px-4 pb-4 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.1)] transition-opacity duration-300">
            <Link to="/" className={`flex flex-col items-center gap-1 w-16 group ${activeNav === Tab.INICIO ? 'text-sacred-gold' : 'text-white/30'}`}>
                <div className="h-8 flex items-center justify-center">
                    <div className={`cross-icon transition-colors duration-300 ${activeNav === Tab.INICIO ? 'text-sacred-gold' : 'text-white/30 group-hover:text-white/60'}`}>
                        <div className="cross-line-v"></div><div className="cross-line-h"></div>
                    </div>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest">INICIO</span>
            </Link>
            <Link to="/camino" className={`flex flex-col items-center gap-1 w-16 group ${activeNav === Tab.CAMINO ? 'text-sacred-gold' : 'text-white/30'}`}>
                <div className="h-8 flex items-center justify-center">
                    <span className={`material-symbols-outlined text-[28px] transition-colors duration-300 ${activeNav === Tab.CAMINO ? 'font-medium' : 'font-light group-hover:text-white/60'}`}>conversion_path</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest">CAMINO</span>
            </Link>
            <Link to="/verdad" className={`flex flex-col items-center gap-1 w-16 group ${activeNav === Tab.VERDAD ? 'text-sacred-gold' : 'text-white/30'}`}>
                <div className="h-8 flex items-center justify-center">
                    <span className={`material-symbols-outlined text-[28px] transition-colors duration-300 ${activeNav === Tab.VERDAD ? 'font-medium' : 'font-light group-hover:text-white/60'}`}>local_fire_department</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest">VERDAD</span>
            </Link>
            <Link to="/la-red" className={`flex flex-col items-center gap-1 w-16 group ${activeNav === Tab.VIDA ? 'text-sacred-gold' : 'text-white/30'}`}>
                <div className="h-8 flex items-center justify-center">
                    <span className={`material-symbols-outlined text-[28px] transition-colors duration-300 ${activeNav === Tab.VIDA ? 'font-medium' : 'font-light group-hover:text-white/60'}`}>water_drop</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-widest">VIDA</span>
            </Link>
        </nav>
    );
};
