import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { SplashScreen } from './components/SplashScreen';
import { InitialSetup } from './components/InitialSetup';
import { Tutorial } from './components/Tutorial';
import { HomeMain } from './screens/HomeMain';
import { CaminoScreen, VerdadScreen, VidaScreen } from './screens/Sections';
import { ElMaestro as ElGuia } from './screens/ElMaestro';
import { Misiones, LecturaBiblica } from './screens/SubFeatures';
import { CreationScanner } from './screens/CreationScanner';
import { ProfileScreen } from './screens/ProfileScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { LaRedScreen, CircleChatScreen, MiracleWallScreen, CreateCircleScreen } from './screens/NetworkFeatures';
import { ContactSyncScreen } from './screens/ContactSyncScreen';
import { MyPrayersScreen, CreatePrayerScreen, PrayerRevealedScreen, PrayerPlayerScreen } from './screens/PrayerFeatures';
import { RosaryScreen } from './screens/RosaryFeatures';
import { MyAwakeningsScreen, ConfigureAwakeningScreen } from './screens/AwakeningFeatures';
import { BeliefWorkshopScreen, CreateBeliefScreen } from './screens/BeliefFeatures';
import { IdentifyPatternScreen, ForgivenessScreen, RenewMindResultScreen, VictoryLogScreen, OfrendaGratitudInputScreen, OfrendaGratitudResultadoScreen, OfrendaGratitudGalaxyScreen } from './screens/TruthFeatures';
import { GratitudeInputScreen, GratitudeGalaxyScreen } from './screens/GratitudeFeatures';
import { JournalScreen } from './screens/JournalScreen';
import { ActivityStats } from './screens/ActivityStats';
import { TuSenderoScreen } from './screens/TuSendero';
import { HuellasProvider } from './context/HuellasContext';
import { ShareProvider } from './context/ShareContext';
import { AudioScreen } from './screens/AudioFeatures';
import { AudioProviderComponent } from './context/AudioContext';
import { BottomNav } from './components/BottomNav';
import { GlobalMiniPlayer } from './components/GlobalMiniPlayer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './screens/AuthScreen';
import { SplashScreen as CapSplash } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

// Componente para manejar notificaciones locales
const NotificationHandler = () => {
    const navigate = useNavigate();

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const listener = LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
            const data = action.notification.extra;
            if (data && data.type === 'reposo') {
                // Navigate to a dedicated body scan player when tapping the reposo notification
                const BODY_SCAN_PRAYER = {
                    id: 'reposo-scan',
                    title: "Escaneo Corporal",
                    content: "Señor, en esta noche entrego cada parte de mi ser a tu cuidado. Relajo mis pies, sabiendo que tú guías mi camino. Relajo mis piernas, descansando de mi labor. Relajo mi abdomen y pecho, respirando tu paz que sobrepasa todo entendimiento. Mis brazos descansan, sabiendo que mis batallas son tuyas. Y mi mente se silencia, confiando en que tú no duermes ni te adormeces por cuidarme.",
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

// Componente para manejar el botón de atrás de Android / Gesto de atrás
const BackButtonHandler = () => {
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const handleBackButton = async () => {
            // Si estamos en la pantalla de inicio (Home), salimos de la app
            if (location.pathname === '/' || location.pathname === '/inicio') {
                console.log("[VIDDA] Saliendo de la app desde Inicio...");
                CapApp.exitApp();
            } else if (['/camino', '/verdad', '/vida', '/la-red'].includes(location.pathname)) {
                // Si estamos en una de las pestañas principales, volvemos siempre a Inicio
                navigate('/');
            } else {
                // Para el resto de pantallas profundas, vamos hacia atrás en el historial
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

// Un pequeño componente para manejar la redirección inicial post-login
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
        // Timeout de seguridad para evitar quedarse en el splash si algo falla silenciosamente
        const safetyTimeout = setTimeout(() => {
            if (showSplash) {
                console.warn("[VIDDA] Splash safety timeout triggered");
                handleSplashComplete();
            }
        }, 6000);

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

        return () => clearTimeout(safetyTimeout);
    }, [showSplash]);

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
                                <Route path="/" element={<HomeMain />} />
                                <Route path="/camino" element={<CaminoScreen />} />
                                <Route path="/verdad" element={<VerdadScreen />} />
                                <Route path="/vida" element={<VidaScreen />} />
                                <Route path="/estadisticas" element={<ActivityStats />} />
                                <Route path="/lectura-biblica" element={<LecturaBiblica />} />
                                <Route path="/mis-oraciones" element={<MyPrayersScreen />} />
                                <Route path="/crear-oracion" element={<CreatePrayerScreen />} />
                                <Route path="/oracion-revelada" element={<PrayerRevealedScreen />} />
                                <Route path="/oracion-reproductor" element={<PrayerPlayerScreen />} />
                                <Route path="/rezar-rosario" element={<RosaryScreen />} />
                                <Route path="/mis-despertares" element={<MyAwakeningsScreen />} />
                                <Route path="/configurar-despertar" element={<ConfigureAwakeningScreen />} />
                                <Route path="/taller-creencias" element={<BeliefWorkshopScreen />} />
                                <Route path="/crear-creencia" element={<CreateBeliefScreen />} />
                                <Route path="/identificar-patron" element={<IdentifyPatternScreen />} />
                                <Route path="/renovacion-resultado" element={<RenewMindResultScreen />} />
                                <Route path="/victorias" element={<VictoryLogScreen />} />
                                <Route path="/ofrenda-gratitud-galaxia" element={<OfrendaGratitudGalaxyScreen />} />
                                <Route path="/ofrenda-gratitud-input" element={<OfrendaGratitudInputScreen />} />
                                <Route path="/ofrenda-gratitud-resultado" element={<OfrendaGratitudResultadoScreen />} />
                                <Route path="/el-perdon" element={<ForgivenessScreen />} />
                                <Route path="/mi-gratitud" element={<GratitudeInputScreen />} />
                                <Route path="/gratitud-galaxia" element={<GratitudeGalaxyScreen />} />
                                <Route path="/la-red" element={<LaRedScreen />} />
                                <Route path="/chat-circulo/:id" element={<CircleChatScreen />} />
                                <Route path="/muro-milagros" element={<MiracleWallScreen />} />
                                <Route path="/crear-circulo" element={<CreateCircleScreen />} />
                                <Route path="/sincronizar-contactos" element={<ContactSyncScreen />} />
                                <Route path="/audio" element={<AudioScreen />} />
                                <Route path="/diario" element={<JournalScreen />} />
                                <Route path="/el-guia" element={<ElGuia />} />
                                <Route path="/tu-sendero" element={<TuSenderoScreen />} />
                                <Route path="/misiones" element={<Misiones />} />
                                <Route path="/creation-scanner" element={<CreationScanner />} />
                                <Route path="/perfil" element={<ProfileScreen />} />
                                <Route path="/ajustes" element={<SettingsScreen />} />
                                <Route path="*" element={<HomeMain />} />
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
