import React, { useState, useEffect } from 'react';
import { Routes, Route, HashRouter, useNavigate, useLocation } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen as CapSplash } from '@capacitor/splash-screen';

// Contextos
import { AuthProvider, useAuth } from './context/AuthContext';
import { HuellasProvider } from './context/HuellasContext';
import { AudioProviderComponent } from './context/AudioContext';
import { ShareProvider } from './context/ShareContext';

// Componentes Base
import BottomNav from './components/BottomNav';
import SplashScreen from './components/SplashScreen';
import InitialSetup from './components/InitialSetup';
import Tutorial from './components/Tutorial';
import GlobalMiniPlayer from './components/GlobalMiniPlayer';

// Pantallas
import HomeMain from './screens/HomeMain';
import CaminoScreen from './screens/sections/CaminoScreen';
import VerdadScreen from './screens/sections/VerdadScreen';
import VidaScreen from './screens/sections/VidaScreen';
import ActivityStats from './screens/ActivityStats';
import { LecturaBiblica } from './screens/TruthFeatures'; 
import { MyPrayersScreen, CreatePrayerScreen, PrayerRevealedScreen, PrayerPlayerScreen } from './screens/PrayerFeatures';
import { RosaryScreen } from './screens/RosaryFeatures';
import { MyAwakeningsScreen, ConfigureAwakeningScreen } from './screens/AwakeningFeatures';
import { 
  BeliefWorkshopScreen, 
  CreateBeliefScreen, 
  IdentifyPatternScreen, 
  RenewMindResultScreen, 
  VictoryLogScreen 
} from './screens/BeliefFeatures';
import { 
    OfrendaGratitudGalaxyScreen, 
    OfrendaGratitudInputScreen, 
    OfrendaGratitudResultadoScreen,
    ForgivenessScreen,
    GratitudeInputScreen,
    GratitudeGalaxyScreen
} from './screens/GratitudeFeatures';
import LaRedScreen from './screens/NetworkFeatures';
import CircleChatScreen from './screens/CircleChatScreen';
import MiracleWallScreen from './screens/MiracleWallScreen';
import CreateCircleScreen from './screens/CreateCircleScreen';
import AudioScreen from './screens/AudioFeatures';
import JournalScreen from './screens/JournalScreen';
import ElGuia from './screens/ElGuia';
import TuSenderoScreen from './screens/TuSendero';
import Misiones from './screens/Misiones';
import CreationScanner from './screens/CreationScanner';
import ProfileScreen from './screens/ProfileScreen';
import SettingsScreen from './screens/SettingsScreen';
import AuthScreen from './screens/AuthScreen';

// Mock de la oracin de escaneo corporal (se podra mover a data/)
const BODY_SCAN_PRAYER = {
    id: 'body-scan-001',
    title: 'Escaneo Corporal del Espritu',
    category: 'Reposo',
    duration: '12:45',
    audioUrl: 'https://firebasestorage.googleapis.com/v0/b/vidda-app.appspot.com/o/audios%2Fprayers%2Freposo_body_scan.mp3?alt=media',
    description: 'Una meditacin guiada para entregar cada parte de tu cuerpo al Seor antes de dormir.',
};

// Componente para manejar notificaciones entrantes y deep links
const NotificationHandler = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const listener = CapApp.addListener('appRestoredResult', (data) => {
            console.log('[VIDDA] App restored with data:', data);
        });

        CapApp.addListener('appUrlOpen', (data) => {
            console.log('[VIDDA] App opened with URL:', data.url);
            // Lgica para navegar segn el deep link
            if (data.url.includes('notificacion-oracion')) {
                navigate('/oracion-reproductor', { state: { prayer: BODY_SCAN_PRAYER } });
            }
        });

        // Simular respuesta a eventos especficos (esto se integrara con Firebase Cloud Messaging)
        window.addEventListener('vidda-intent', (e: any) => {
            const data = e.detail;
            if (data && data.type === 'oracion_noche') {
                const prayer = {
                    ...BODY_SCAN_PRAYER,
                    type: "Reposo"
                };
                navigate('/oracion-reproductor', { state: { prayer: BODY_SCAN_PRAYER } });
            } else if (data && data.type === 'despertar') {
                navigate('/');
            }
        });

        return () => {
            listener.then(l => l.remove());
        };
    }, [navigate]);

    return null;
};

// Componente para manejar el botn de atrǭs de Android / Gesto de atrǭs
const BackButtonHandler = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const handleBackButton = async () => {
            // Si estamos en la pantalla de inicio (Home), salimos de la app
            if (location.pathname === '/' || location.pathname === '/inicio') {
                console.log(\"[VIDDA] Saliendo de la app desde Inicio...\");
                CapApp.exitApp();
            } else if (['/camino', '/verdad', '/vida', '/la-red'].includes(location.pathname)) {
                // Si estamos en una de las pestaas principales, volvemos siempre a Inicio
                navigate('/');
            } else {
                // Para el resto de pantallas profundas, vamos hacia atrǭs en el historial
                navigate(-1);
            }
        };

        const listener = CapApp.addListener('backButton', handleBackButton);

        return () => {
            listener.then(l => l.remove());
        };
    }, [location, navigate]);

    return null;
};

// Un pequeo componente para manejar la redireccin inicial post-login
const LoginRedirectHandler = ({ children }: { children: React.ReactNode }) => {
    const navigate = useNavigate();
    useEffect(() => {
        const hasRedirected = sessionStorage.getItem('vidda_initial_redirect');
        if (!hasRedirected) {
            navigate('/');
            sessionStorage.setItem('vidda_initial_redirect', 'true');
        }
    }, [navigate]);
    return <>{children}</>;
};

const AppContent: React.FC = () => {
    const { user, loading } = useAuth();
    const [showSplash, setShowSplash] = useState(true);
    const [showInitialSetup, setShowInitialSetup] = useState(false);
    const [showTutorial, setShowTutorial] = useState(false);

    useEffect(() => {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(registrations => {
                for (let registration of registrations) {
                    registration.unregister();
                }
            });
        }

        if (Capacitor.isNativePlatform()) {
            StatusBar.setStyle({ style: Style.Dark });
        }
    }, []);

    const handleSplashComplete = () => {
        if (Capacitor.isNativePlatform()) {
            CapSplash.hide();
        }
        setShowSplash(false);
    };

    const handleInitialSetupComplete = () => {
        setShowInitialSetup(false);
        const hasSeen = localStorage.getItem('vidda_tutorial_seen');
        if (!hasSeen) {
            setShowTutorial(true);
        }
    };

    const handleTutorialComplete = () => {
        localStorage.setItem('vidda_tutorial_seen', 'true');
        setShowTutorial(false);
    };

    if (showSplash) {
        return <SplashScreen onComplete={handleSplashComplete} isReady={!loading} />;
    }

    if (!user) {
        return <AuthScreen />;
    }

    if (showInitialSetup) {
        return <InitialSetup onComplete={handleInitialSetupComplete} />;
    }

    return (
        <HuellasProvider>
            <AudioProviderComponent>
                <ShareProvider>
                    <HashRouter>
                        <BackButtonHandler />
                        <NotificationHandler />
                        <LoginRedirectHandler>
                            {showTutorial && <Tutorial onComplete={handleTutorialComplete} />}
                            <GlobalMiniPlayer />
                            <Routes>
                                <Route path=\"/\" element={<HomeMain />} />
                                <Route path=\"/camino\" element={<CaminoScreen />} />
                                <Route path=\"/verdad\" element={<VerdadScreen />} />
                                <Route path=\"/vida\" element={<VidaScreen />} />
                                <Route path=\"/estadisticas\" element={<ActivityStats />} />
                                <Route path=\"/lectura-biblica\" element={<LecturaBiblica />} />
                                <Route path=\"/mis-oraciones\" element={<MyPrayersScreen />} />
                                <Route path=\"/crear-oracion\" element={<CreatePrayerScreen />} />
                                <Route path=\"/oracion-revelada\" element={<PrayerRevealedScreen />} />
                                <Route path=\"/oracion-reproductor\" element={<PrayerPlayerScreen />} />
                                <Route path=\"/rezar-rosario\" element={<RosaryScreen />} />
                                <Route path=\"/mis-despertares\" element={<MyAwakeningsScreen />} />
                                <Route path=\"/configurar-despertar\" element={<ConfigureAwakeningScreen />} />
                                <Route path=\"/taller-creencias\" element={<BeliefWorkshopScreen />} />
                                <Route path=\"/crear-creencia\" element={<CreateBeliefScreen />} />
                                <Route path=\"/identificar-patron\" element={<IdentifyPatternScreen />} />
                                <Route path=\"/renovacion-resultado\" element={<RenewMindResultScreen />} />
                                <Route path=\"/victorias\" element={<VictoryLogScreen />} />
                                <Route path=\"/ofrenda-gratitud-galaxia\" element={<OfrendaGratitudGalaxyScreen />} />
                                <Route path=\"/ofrenda-gratitud-input\" element={<OfrendaGratitudInputScreen />} />
                                <Route path=\"/ofrenda-gratitud-resultado\" element={<OfrendaGratitudResultadoScreen />} />
                                <Route path=\"/el-perdon\" element={<ForgivenessScreen />} />
                                <Route path=\"/mi-gratitud\" element={<GratitudeInputScreen />} />
                                <Route path=\"/gratitud-galaxia\" element={<GratitudeGalaxyScreen />} />
                                <Route path=\"/la-red\" element={<LaRedScreen />} />
                                <Route path=\"/chat-circulo/:id\" element={<CircleChatScreen />} />
                                <Route path=\"/muro-milagros\" element={<MiracleWallScreen />} />
                                <Route path=\"/crear-circulo\" element={<CreateCircleScreen />} />
                                <Route path=\"/audio\" element={<AudioScreen />} />
                                <Route path=\"/diario\" element={<JournalScreen />} />
                                <Route path=\"/el-guia\" element={<ElGuia />} />
                                <Route path=\"/tu-sendero\" element={<TuSenderoScreen />} />
                                <Route path=\"/misiones\" element={<Misiones />} />
                                <Route path=\"/creation-scanner\" element={<CreationScanner />} />
                                <Route path=\"/perfil\" element={<ProfileScreen />} />
                                <Route path=\"/ajustes\" element={<SettingsScreen />} />
                                <Route path=\"*\" element={<HomeMain />} />
                            </Routes>
                            <BottomNav />
                        </LoginRedirectHandler>
                    </HashRouter>
                </ShareProvider>
            </AudioProviderComponent>
        </HuellasProvider>
    );
};

export const App: React.FC = () => {
    return (
        <AuthProvider>
            <AppContent />
        </AuthProvider>
    );
};

export default App;
