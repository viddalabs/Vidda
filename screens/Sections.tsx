
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Layout } from '../components/Layout';
import { Tab, JournalEntry } from '../types';
import { AudioScreen } from './AudioFeatures';
import { MyPrayersScreen } from './PrayerFeatures';
import { LecturaBiblica } from './SubFeatures';
import { BeliefWorkshopScreen } from './BeliefFeatures';
import { IdentifyPatternScreen, OfrendaGratitudGalaxyScreen, ForgivenessScreen } from './TruthFeatures';
import { TuSenderoScreen } from './TuSendero';
import { NewsScreen } from './NewsFeatures';



export const CaminoScreen: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [isEditing, setIsEditing] = useState(false);
    const view = (searchParams.get('tab') as 'oraciones' | 'musica' | 'noticias') || 'oraciones';

    const setView = (v: string) => setSearchParams({ tab: v });

    return (
        <Layout 
            activeNav={Tab.CAMINO} 
            showHeader={true} 
            lockNav={isEditing}
            headerContent={
                <header className={`px-6 bg-midnight border-b border-white/5 h-[110px] flex items-end pt-14 pb-2 transition-opacity ${isEditing ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar w-full px-2">

                        <button
                            onClick={() => !isEditing && setView('oraciones')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'oraciones' ? 'text-white' : 'text-white/40'}`}
                        >
                            Oraciones
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${view === 'oraciones' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>

                        <button
                            onClick={() => !isEditing && setView('musica')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'musica' ? 'text-white' : 'text-white/40'}`}
                        >
                            Música
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${view === 'musica' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
 
                        <button
                            onClick={() => !isEditing && setView('noticias')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${view === 'noticias' ? 'text-white' : 'text-white/40'}`}
                        >
                            Noticias
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${view === 'noticias' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
                    </div>
                </header>
            }
            showProfile={false}
        >
            <main className="flex-1 w-full flex flex-col pt-0">
                {view === 'oraciones' && <MyPrayersScreen hideLayout={true} hideHeader={true} onEditChange={setIsEditing} />}
                {view === 'musica' && <AudioScreen hideLayout={true} hideHeader={true} />}
                {view === 'noticias' && <NewsScreen hideLayout={true} hideHeader={true} />}
            </main>
        </Layout>
    );
};



// Hub for Truth-related features
export const VerdadScreen: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const mainView = (searchParams.get('tab') as 'palabra' | 'renovar' | 'sanacion') || 'palabra';
    const subView = searchParams.get('sub') || (mainView === 'renovar' ? 'taller' : 'gratitud');

    const setView = (tab: string, sub?: string) => {
        const params: any = { tab };
        if (sub) params.sub = sub;
        setSearchParams(params);
    };

    return (
        <Layout 
            activeNav={Tab.VERDAD} 
            showHeader={true} 
            headerContent={
                <header className="px-6 border-b border-white/5 bg-midnight h-[110px] flex items-end pt-14 pb-2">
                    <div className="flex items-center gap-6 overflow-x-auto no-scrollbar w-full px-2">
                        <button
                            onClick={() => setView('palabra')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${mainView === 'palabra' ? 'text-white' : 'text-white/40'}`}
                        >
                            La Palabra
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${mainView === 'palabra' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
 
                        <button
                            onClick={() => setView('renovar')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${mainView === 'renovar' ? 'text-white' : 'text-white/40'}`}
                        >
                            Mente
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${mainView === 'renovar' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>

                        <button
                            onClick={() => setView('sanacion')}
                            className={`text-base font-bold tracking-tight whitespace-nowrap transition-colors relative pb-2 ${mainView === 'sanacion' ? 'text-white' : 'text-white/40'}`}
                        >
                            Alma
                            <div className={`absolute -bottom-[1px] left-0 right-0 h-0.5 bg-sacred-gold rounded-full transition-all duration-300 origin-center ${mainView === 'sanacion' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'}`}></div>
                        </button>
                    </div>
                </header>
            }
            showProfile={false}
        >
            {/* Sub-Selectors logic - Moved out of header for consistent Y position */}
            {mainView === 'renovar' && (
                <div className="fixed top-[110px] left-0 right-0 z-[40] px-6 flex gap-2 overflow-x-auto no-scrollbar bg-midnight border-b border-white/5 h-[60px] items-center pt-1 shadow-md">
                        <button
                        onClick={() => setView('renovar', 'taller')}
                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${subView === 'taller' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                    >
                        TALLER DE CREENCIAS
                    </button>
                    <button
                        onClick={() => setView('renovar', 'renovacion')}
                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${subView === 'renovacion' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                    >
                        RENOVACIÓN MENTAL
                    </button>
                </div>
            )}

            {mainView === 'sanacion' && (
                <div className="fixed top-[110px] left-0 right-0 z-[40] px-6 flex gap-2 overflow-x-auto no-scrollbar bg-midnight border-b border-white/5 h-[60px] items-center pt-1 shadow-md">
                        <button
                        onClick={() => setView('sanacion', 'gratitud')}
                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${subView === 'gratitud' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                    >
                        OFRENDA DE GRATITUD
                    </button>
                    <button
                        onClick={() => setView('sanacion', 'perdon')}
                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${subView === 'perdon' ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                    >
                        PERDÓN
                    </button>
                </div>
            )}

            <main className={`flex-1 w-full flex flex-col ${(mainView === 'renovar' || mainView === 'sanacion') ? 'pt-[60px]' : 'pt-0'}`}>
                {mainView === 'palabra' && <LecturaBiblica hideLayout={true} hideHeader={true} />}
                
                {mainView === 'renovar' && subView === 'taller' && (
                    <BeliefWorkshopScreen hideLayout={true} hideHeader={true} />
                )}
                {mainView === 'renovar' && subView === 'renovacion' && (
                    <IdentifyPatternScreen hideLayout={true} hideHeader={true} />
                )}

                {mainView === 'sanacion' && subView === 'gratitud' && (
                    <OfrendaGratitudGalaxyScreen hideLayout={true} hideHeader={true} />
                )}
                {mainView === 'sanacion' && subView === 'perdon' && (
                    <ForgivenessScreen hideLayout={true} hideHeader={true} />
                )}
            </main>
        </Layout>
    );
};



// Hub for Life-related features
export const VidaScreen: React.FC = () => {
    return (
        <Layout activeNav={Tab.VIDA} showProfile={true} title="La Vida">
            <div className="px-6 space-y-6 mt-4 pb-20">
                {/* 1. La Red (Comunidad) */}
                <Link to="/la-red" className="block glass-panel rounded-[2.5rem] p-10 relative group active:scale-[0.98] transition-all border border-white/5 hover:bg-white/5">
                    <div className="flex flex-col items-center text-center gap-4">
                        <div className="size-16 rounded-3xl bg-sacred-gold/10 flex items-center justify-center text-sacred-gold border border-sacred-gold/10">
                            <span className="material-symbols-outlined text-3xl">groups</span>
                        </div>
                        <h3 className="text-2xl font-serif text-white/90">La Red</h3>
                        <p className="text-[10px] font-bold tracking-widest uppercase text-white/40">Comunión y Círculos</p>
                    </div>
                </Link>

            </div>
        </Layout>
    );
};
