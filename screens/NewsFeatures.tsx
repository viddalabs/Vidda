
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { Tab } from '../types';
import { fetchNewsRSS, NewsItem } from '../services/rssService';
import { Globe, RefreshCw, Sparkles, ChevronRight, Search, X } from 'lucide-react';

const NEWS_FEEDS: Record<string, string> = {
    'General': 'https://www.goodnewsnetwork.org/category/news/feed/',
    'Mundo': 'https://www.goodnewsnetwork.org/category/news/world/feed/',
    'Cultura': 'https://www.goodnewsnetwork.org/category/news/arts-leisure/feed/',
    'Ciencia': 'https://www.goodnewsnetwork.org/category/news/science/feed/',
    'Salud': 'https://www.goodnewsnetwork.org/category/news/health/feed/',
    'Negocio': 'https://www.goodnewsnetwork.org/category/news/business/feed/',
    'Animales': 'https://www.goodnewsnetwork.org/category/news/animals/feed/',
    'Inspiración': 'https://www.goodnewsnetwork.org/category/news/inspiring/feed/',
    'Deportes': 'https://www.goodnewsnetwork.org/category/news/sports/feed/',
    'Famosos': 'https://www.goodnewsnetwork.org/category/news/celebrities/feed/',
    'Charlas': 'https://www.goodnewsnetwork.org/category/good-talks/feed/'
};

export const NewsScreen: React.FC<{ hideLayout?: boolean; hideHeader?: boolean }> = ({ hideLayout, hideHeader }) => {
    const navigate = useNavigate();
    const [news, setNews] = useState<NewsItem[]>([]);
    const [newsCategory, setNewsCategory] = useState('General');
    const [isLoadingNews, setIsLoadingNews] = useState(false);
    const [newsError, setNewsError] = useState<string | null>(null);
    const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
    const [newsOffset, setNewsOffset] = useState(0);
    const NEWS_LIMIT = 10;
    const [hasMoreNews, setHasMoreNews] = useState(true);

    // Pull to refresh logic
    const [startY, setStartY] = useState(0);
    const [pullDistance, setPullDistance] = useState(0);
    const PULL_THRESHOLD = 80;

    const formatDate = (dateStr: string) => {
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return dateStr;
            const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
            const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
            return `${days[date.getUTCDay()]}, ${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()} ${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`;
        } catch (e) {
            return dateStr;
        }
    };

    useEffect(() => {
        setNewsOffset(0);
        setHasMoreNews(true);
    }, [newsCategory]);

    useEffect(() => {
        const initNews = async (isLoadMore: boolean) => {
            if (!isLoadMore) {
                const cacheKey = `vidda_news_v20_${newsCategory}`;
                const cached = localStorage.getItem(cacheKey);
                if (cached) {
                    try {
                        const parsed = JSON.parse(cached);
                        if (Array.isArray(parsed) && parsed.length > 0) setNews(parsed);
                    } catch (e) {}
                }
                setIsLoadingNews(true);
            }

            try {
                setNewsError(null);
                const currentOffset = isLoadMore ? newsOffset : 0;
                const results = await fetchNewsRSS(newsCategory, NEWS_LIMIT, currentOffset);
                if (results && results.length > 0) {
                    if (isLoadMore) {
                        setNews(prev => {
                            const existingIds = new Set(prev.map(n => n.id));
                            const filtered = results.filter(n => !existingIds.has(n.id));
                            return [...prev, ...filtered];
                        });
                    } else {
                        setNews(results);
                        localStorage.setItem(`vidda_news_v20_${newsCategory}`, JSON.stringify(results));
                    }
                    setHasMoreNews(results.length >= NEWS_LIMIT);
                } else {
                    if (isLoadMore) setHasMoreNews(false);
                    else {
                        setNewsError("El servidor no tiene noticias.");
                        setNews([]);
                        setHasMoreNews(false);
                    }
                }
            } catch (e: any) {
                setNewsError(e.message || "Error de red");
            } finally {
                setIsLoadingNews(false);
                setPullDistance(0);
            }
        };
        initNews(newsOffset > 0);
    }, [newsCategory, newsOffset]);

    const handleLoadMore = () => {
        if (!isLoadingNews && hasMoreNews) setNewsOffset(prev => prev + NEWS_LIMIT);
    };

    const loadNews = async () => {
        setIsLoadingNews(true);
        setNewsOffset(0); 
        try {
            const results = await fetchNewsRSS(newsCategory, NEWS_LIMIT, 0);
            if (results && results.length > 0) {
                setNews(results);
                localStorage.setItem(`vidda_news_v20_${newsCategory}`, JSON.stringify(results));
                setHasMoreNews(results.length >= NEWS_LIMIT);
            } else setHasMoreNews(false);
        } catch (e) {} finally {
            setIsLoadingNews(false);
            setPullDistance(0);
        }
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        if (window.scrollY > 0) return;
        setStartY(e.touches[0].pageY);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (window.scrollY > 0 || startY === 0) return;
        const diff = e.touches[0].pageY - startY;
        if (diff > 0) setPullDistance(Math.min(diff * 0.4, PULL_THRESHOLD + 20));
    };

    const handleTouchEnd = () => {
        if (pullDistance > PULL_THRESHOLD) loadNews();
        else setPullDistance(0);
        setStartY(0);
    };

    const content = (
        <div className="flex flex-col flex-1 relative">
            {/* News Categories - Fixed at the same position as Audio and Prayer sub-selectors */}
            <div className="fixed top-[110px] left-0 right-0 z-[40] px-6 flex gap-2 overflow-x-auto no-scrollbar bg-midnight/80 backdrop-blur-md border-b border-white/5 h-[60px] items-center pt-1 shadow-md transition-all">
                {Object.keys(NEWS_FEEDS).map(cat => (
                    <button
                        key={cat}
                        onClick={() => setNewsCategory(cat)}
                        className={`px-4 py-2 rounded-full text-[9px] font-bold tracking-widest whitespace-nowrap transition-all border ${newsCategory === cat ? 'bg-sacred-gold/20 border-sacred-gold/40 text-sacred-gold shadow-lg shadow-sacred-gold/10' : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'}`}
                    >
                        {cat.toUpperCase()}
                    </button>
                ))}
            </div>

            <main 
                className="flex-1 w-full flex flex-col px-6 gap-6 pt-[66px] pb-32 relative"
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* Pull indicator */}
                {pullDistance > 0 && (
                    <div 
                        className="absolute -top-10 left-0 right-0 flex justify-center transition-all duration-200 z-50"
                        style={{ transform: `translateY(${pullDistance}px)`, opacity: pullDistance / PULL_THRESHOLD }}
                    >
                        <div className="bg-sacred-gold rounded-full p-2 shadow-lg">
                            <RefreshCw size={16} className={`text-midnight ${pullDistance > PULL_THRESHOLD ? 'animate-spin' : ''}`} />
                        </div>
                    </div>
                )}

                {isLoadingNews && pullDistance === 0 ? (
                    <div className="flex flex-col items-center py-20 opacity-40">
                        <RefreshCw className="animate-spin mb-4 text-white" />
                        <p className="text-xs font-bold tracking-widest uppercase text-white">Sincronizando con el servidor...</p>
                    </div>
                ) : news.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center gap-4 bg-white/5 rounded-[2.5rem] border border-white/5 mx-2">
                        <span className="material-symbols-outlined text-4xl text-white/20">newspaper</span>
                        <div className="space-y-1">
                            <p className="text-white/40 text-sm font-serif">No hay noticias disponibles</p>
                            <p className="text-sacred-gold/40 text-[10px] uppercase font-bold tracking-tighter">
                                {newsError || "Prueba deslizando para refrescar"}
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-6">
                        {news.map((item) => (
                            <div 
                                key={item.id} 
                                onClick={() => setSelectedNews(item)}
                                className="group flex flex-col glass-panel rounded-3xl overflow-hidden border border-white/5 active:scale-[0.98] transition-all cursor-pointer"
                            >
                                <div className="relative h-48 w-full overflow-hidden bg-midnight">
                                    <img 
                                        src={item.thumbnail || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=400'} 
                                        alt={item.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-midnight to-transparent"></div>
                                    <div className="absolute bottom-4 left-4 flex gap-2">
                                        <span className="px-3 py-1 bg-sacred-gold/20 backdrop-blur-md rounded-full text-[8px] font-bold text-sacred-gold uppercase tracking-tighter border border-sacred-gold/20">
                                            {item.category}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-6 space-y-3">
                                    <div className="flex justify-between items-start gap-4">
                                        <h3 className="text-lg font-serif text-white/90 leading-tight group-hover:text-sacred-gold transition-colors">
                                            {item.title}
                                        </h3>
                                        <Sparkles size={16} className="text-sacred-gold/40 shrink-0 mt-1" />
                                    </div>
                                    <p className="text-sm text-white/50 leading-relaxed font-sans line-clamp-2">
                                        {item.description}
                                    </p>
                                    <div className="flex justify-between items-center pt-2">
                                        <span className="text-[9px] font-bold text-white/20 uppercase tracking-widest">{formatDate(item.pubDate)}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                        
                        {hasMoreNews && (
                            <button
                                onClick={handleLoadMore}
                                disabled={isLoadingNews}
                                className="mt-4 w-full py-6 bg-white/5 border border-white/5 rounded-[2rem] text-[10px] font-bold uppercase tracking-[0.2em] text-sacred-gold hover:bg-sacred-gold/10 transition-all flex items-center justify-center gap-3"
                            >
                                {isLoadingNews ? <RefreshCw size={14} className="animate-spin" /> : <><span>Cargar más noticias</span><ChevronRight size={14} /></>}
                            </button>
                        )}
                    </div>
                )}
            </main>

            {/* Modal de Lectura de Noticias */}
            {selectedNews && (
                <div className="fixed inset-0 z-[200] bg-midnight/95 backdrop-blur-2xl flex flex-col animate-in fade-in slide-in-from-bottom duration-500 overflow-hidden">
                    <header className="px-6 pt-12 pb-4 flex items-center justify-between sticky top-0 z-50 bg-midnight/50 backdrop-blur-md border-b border-white/5">
                        <button onClick={() => setSelectedNews(null)} className="size-10 rounded-full bg-white/5 flex items-center justify-center">
                            <span className="material-symbols-outlined text-white/60">close</span>
                        </button>
                        <div className="flex flex-col items-center flex-1">
                            <span className="text-[8px] font-bold text-sacred-gold uppercase tracking-[0.4em]">Vidda Noticias</span>
                            <span className="text-[10px] text-white/30 truncate max-w-[200px] uppercase font-bold tracking-widest">{selectedNews.category}</span>
                        </div>
                        <div className="size-10"></div>
                    </header>

                    <div className="flex-1 overflow-y-auto no-scrollbar">
                        <div className="relative h-[350px] w-full">
                            <img src={selectedNews.thumbnail || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?q=80&w=400'} className="w-full h-full object-cover" alt={selectedNews.title} />
                            <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/50 to-transparent"></div>
                        </div>

                        <article className="px-8 -mt-10 relative z-10 space-y-6 pb-32">
                            <div className="space-y-4">
                                <h1 className="text-3xl font-serif text-white leading-tight">{selectedNews.title}</h1>
                                <div className="flex items-center gap-3">
                                    <div className="size-8 rounded-full bg-sacred-gold/10 flex items-center justify-center border border-sacred-gold/20">
                                        <Globe size={14} className="text-sacred-gold" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-bold text-white/50 tracking-widest uppercase">Redacción Vidda</p>
                                        <p className="text-[9px] text-white/30 uppercase tracking-tighter">{formatDate(selectedNews.pubDate)} • Verificado</p>
                                    </div>
                                </div>
                            </div>
                            <div className="w-full h-px bg-white/10"></div>
                            <div className="space-y-8">
                                {selectedNews.content ? (
                                    <div className="text-base text-white/80 leading-relaxed font-sans space-y-6">
                                        {selectedNews.content.split('\n').filter(para => para.trim().length > 0).map((para, i) => (
                                            <p key={i} className="text-justify">{para.trim()}</p>
                                        ))}
                                    </div>
                                ) : (
                                    <>
                                        <p className="text-xl font-serif italic text-white/80 leading-relaxed border-l-4 border-sacred-gold/40 pl-6">{selectedNews.description}</p>
                                        <p className="text-base text-white/60 leading-relaxed font-sans text-justify">Estamos preparando la noticia completa para ti. Por favor, desliza hacia abajo en la pantalla principal para refrescar el contenido.</p>
                                    </>
                                )}
                                <div className="bg-white/5 rounded-3xl p-6 border border-white/5 flex flex-col items-center text-center gap-4 mt-12 mb-10">
                                    <span className="material-symbols-outlined text-sacred-gold/40 text-3xl">auto_awesome</span>
                                    <p className="text-[10px] font-serif italic text-white/60 px-4">"Por lo demás, hermanos, todo lo que es verdadero, todo lo honesto, todo lo justo, todo lo puro, todo lo amable, todo lo que es de buen nombre... en esto pensad."</p>
                                    <p className="text-[9px] font-bold text-sacred-gold tracking-widest uppercase">Filipenses 4:8</p>
                                </div>
                            </div>
                        </article>
                    </div>
                </div>
            )}
        </div>
    );

    if (hideLayout) return content;

    return (
        <Layout activeNav={Tab.VIDA} showProfile={false} showHeader={!hideHeader} title="Noticias">
            {content}
        </Layout>
    );
};
