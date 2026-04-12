
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ChevronRight, Eye, EyeOff } from 'lucide-react';

export const AuthScreen: React.FC = () => {
    const { login, register, loginWithGoogle } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isLogin) {
                await login(email, password);
            } else {
                await register(email, password, name);
            }
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
                setError('Credenciales incorrectas');
            } else if (err.code === 'auth/email-already-in-use') {
                setError('Este correo ya está registrado');
            } else {
                setError('Ocurrió un error al intentar entrar');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError(null);
        try {
            await loginWithGoogle();
        } catch (err: any) {
            console.error(err);
            if (err.code === 'auth/popup-blocked') {
                setError('El navegador bloqueó la ventana de Google. Por favor, actívala.');
            } else if (err.code === 'auth/operation-not-allowed') {
                setError('El acceso con Google no está habilitado en la consola de Firebase.');
            } else {
                setError('Error al conectar con Google. Revisa tu conexión.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`fixed inset-0 z-[300] bg-sacred-dawn flex flex-col items-center justify-start ${isLogin ? 'pt-28' : 'pt-24'} p-6 ${isLogin ? 'overflow-hidden' : 'overflow-y-auto'} no-scrollbar font-display`} style={{ backgroundColor: '#0A0E29' }}>
            {/* BUILD VERSION TAG */}


            {/* Logo Vidda upper left */}
            <div className="absolute top-10 left-8 flex items-center">
                <span className="text-2xl font-serif font-bold tracking-tight text-white opacity-90">Vidda</span>
            </div>

            {/* Background effects */}
            <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
                <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-sacred-gold/5 rounded-full blur-[120px] animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-terracotta/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            <main className="relative z-10 w-full max-w-sm flex flex-col gap-4 transition-all duration-700">
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', marginTop: '10px', marginBottom: '10px' }}>
                    {/* The 'V' Icon - Zoomed in 30% to completely hide black margins */}
                    <div style={{ width: '80px', height: '80px', borderRadius: '20px', overflow: 'hidden', background: 'transparent' }}>
                        <img
                            src="/icon_v.png"
                            alt="Vidda Icon"
                            style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.3)' }}
                        />
                    </div>

                    <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <h1 className="font-serif tracking-tight" style={{ color: 'white', fontSize: '32px', fontWeight: '400', lineHeight: '1.1', margin: 0 }}>
                            Santuario para tu
                        </h1>
                        <span className="font-serif italic tracking-tight" style={{ color: '#C8A870', fontSize: '32px', fontWeight: '400', display: 'block', marginTop: '0px' }}>
                            vida interior.
                        </span>
                    </div>
                </div>

                {/* Main Auth Container - Dynamic height with smooth transition */}
                <div className="glass-panel-heavy p-8 rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden active:shadow-sacred-gold/5 transition-all duration-500">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
                        {/* Dynamic Transition Wrapper */}
                        <div className={`grid transition-all duration-500 ease-in-out ${!isLogin ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                            <div className="overflow-hidden">
                                <div className="relative group/input pb-4">
                                    <div className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within/input:text-sacred-gold transition-colors">
                                        <User size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Nombre"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sacred-gold/40 focus:bg-white/10 transition-all outline-none text-sm font-light"
                                        required={!isLogin}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="relative group/input">
                            <div className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within/input:text-sacred-gold transition-colors">
                                <Mail size={18} />
                            </div>
                            <input
                                type="email"
                                placeholder="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:border-sacred-gold/40 focus:bg-white/10 transition-all outline-none text-sm font-light"
                                required
                            />
                        </div>

                        <div className="relative group/input">
                            <div className="absolute inset-y-0 left-4 flex items-center text-white/30 group-focus-within/input:text-sacred-gold transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Contraseña"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-12 text-white placeholder:text-white/20 focus:border-sacred-gold/40 focus:bg-white/10 transition-all outline-none text-sm font-light"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute inset-y-0 right-4 flex items-center text-white/20 hover:text-white/40"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        {error && (
                            <p className="text-red-400 text-[10px] font-bold uppercase tracking-widest text-center animate-in fade-in duration-300 px-2 leading-relaxed">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-sacred-gold text-midnight font-bold py-4 rounded-full flex items-center justify-center gap-2 group hover:bg-white active:scale-95 transition-all shadow-[0_10px_30px_rgba(200,168,112,0.2)] disabled:opacity-50 mt-4 h-14"
                        >
                            {loading ? (
                                <div className="size-5 border-2 border-midnight/30 border-t-midnight rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <span className="text-[10px] uppercase tracking-[0.2em]">{isLogin ? 'Entrar' : 'Registrarme'}</span>
                                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="relative flex items-center gap-4 my-8">
                        <div className="h-[1px] flex-1 bg-white/5"></div>
                        <span className="text-[8px] font-bold text-white/20 uppercase tracking-[0.3em] shrink-0">O bien con</span>
                        <div className="h-[1px] flex-1 bg-white/5"></div>
                    </div>

                    {/* Google Login */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-full py-4 flex items-center justify-center gap-3 transition-all active:scale-95 h-14"
                    >
                        {loading ? (
                            <div className="size-5 border-2 border-sacred-gold/30 border-t-sacred-gold rounded-full animate-spin"></div>
                        ) : (
                            <>
                                <svg className="size-5" viewBox="0 0 48 48">
                                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                                </svg>
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">Entrar con Google</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Footer Toggle */}
                <div className="text-center pb-12">
                    <button
                        onClick={() => { setIsLogin(!isLogin); setError(null); }}
                        className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/20 hover:text-sacred-gold transition-colors"
                    >
                        {isLogin ? "Nuevo en Vidda, unete" : "¿Ya eres discípulo? Entra"}
                    </button>
                </div>
            </main>

            <style dangerouslySetInnerHTML={{
                __html: `
                .glass-panel-heavy {
                    background: rgba(10, 14, 41, 0.4);
                    backdrop-filter: blur(40px);
                    -webkit-backdrop-filter: blur(40px);
                }
            `}} />
        </div>
    );
};
