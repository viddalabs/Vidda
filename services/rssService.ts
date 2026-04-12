import { PodcastEpisode } from '../types';

/**
 * Motor de Sintonía de Vidda v3.0 (Cloud Proxy Edition)
 * Optimizado para usar Firebase Cloud Functions como proxy y caché de 24h.
 */

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1478737270239-2fccd27ee10f?q=80&w=400";

const slugify = (text: string) => text.toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 30);

export const getPodcastCache = (podcastId: string): PodcastEpisode[] | null => {
    const cacheKey = `vidda_cache_v2_${podcastId}`;
    const stored = localStorage.getItem(cacheKey);
    if (!stored) return null;

    try {
        const { timestamp, data } = JSON.parse(stored);
        if (Date.now() - timestamp < 24 * 60 * 60 * 1000) return data;
    } catch (e) {
        localStorage.removeItem(cacheKey);
    }
    return null;
};

export const clearPodcastCache = (podcastId: string) => {
    localStorage.removeItem(`vidda_cache_v2_${podcastId}`);
};

// URL de la Cloud Function (Asegúrate de que coincida con tu desplegado)
const CLOUD_FUNCTION_URL = "https://getpodcastfeed-fqy6hwcv5q-uc.a.run.app";

/**
 * Solicita el feed del podcast a través de nuestra Firebase Cloud Function
 */
export const fetchPodcastRSS = async (rssUrl: string, podcastId: string, author: string, sourceThumbnail?: string): Promise<PodcastEpisode[]> => {
    try {
        console.log(`[Sintonía] Solicitando podcast vía Cloud Proxy para: ${author}`);

        const response = await fetch(`${CLOUD_FUNCTION_URL}?url=${encodeURIComponent(rssUrl)}`);

        if (!response.ok) {
            throw new Error(`Error en el Proxy: ${response.statusText}`);
        }

        const responseData = await response.json();

        // Retrocompatibilidad con la versión antigua en producción que devuelve un array directamente
        const isOldFormat = Array.isArray(responseData);
        const rawEpisodes = isOldFormat ? responseData : responseData.episodes;
        const metadata = isOldFormat ? null : responseData.metadata;

        if (!rawEpisodes || !Array.isArray(rawEpisodes)) {
            throw new Error('Respuesta inválida del proxy');
        }

        // Mapeamos el JSON del servidor al formato interno PodcastEpisode
        const episodes: PodcastEpisode[] = rawEpisodes.map((item: any) => ({
            id: `${podcastId}-${slugify(item.title)}`,
            podcastId,
            title: item.title,
            description: item.description,
            audioUrl: item.audioUrl.replace(/^http:\/\//i, 'https://'), // Forzar HTTPS por seguridad
            duration: item.duration,
            pubDate: formatDisplayDate(item.pubDate),
            thumbnail: item.thumbnail || metadata?.image || sourceThumbnail || FALLBACK_IMAGE,
            author: metadata?.author || author
        }));

        if (episodes.length > 0) {
            console.log(`[Sintonía] Éxito. ${episodes.length} episodios recibidos.`);

            try {
                // Guardamos en la metabase local la carátula oficial (usamos la del feed si existe, sino la del primer episodio)
                const officialImage = metadata?.image || episodes[0]?.thumbnail;
                if (officialImage && officialImage !== FALLBACK_IMAGE) {
                    const sourceMetaKey = `vidda_source_meta_${podcastId}`;
                    localStorage.setItem(sourceMetaKey, JSON.stringify({
                        officialImage: officialImage,
                        officialName: metadata?.title || author,
                        officialAuthor: metadata?.author || author
                    }));
                }

                // Guardamos solo los primeros 100 episodios en caché para evitar desbordar la memoria (QuotaExceededError)
                localStorage.setItem(`vidda_cache_v2_${podcastId}`, JSON.stringify({
                    timestamp: Date.now(),
                    data: episodes.slice(0, 50)
                }));
            } catch (storageErr) {
                console.warn("[Sintonía] No se pudo guardar en caché (posible falta de espacio), pero los episodios seguirán cargando.", storageErr);
            }

            return episodes;
        }

    } catch (error) {
        console.error(`[Sintonía] Error crítico en el bypass:`, error);
    }

    return [];
};

export interface NewsItem {
    id: string;
    title: string;
    description: string;
    content?: string;
    url: string;
    thumbnail: string;
    pubDate: string;
    category?: string;
}

// URL del nuevo endpoint para noticias (con traducción y caché)
const NEWS_FUNCTION_URL = "https://getnewsfeed-fqy6hwcv5q-uc.a.run.app";

export const fetchNewsRSS = async (category: string, limit: number = 10, offset: number = 0): Promise<NewsItem[]> => {
    try {
        const fetchUrl = `${NEWS_FUNCTION_URL}?category=${encodeURIComponent(category)}&limit=${limit}&offset=${offset}&t=${Date.now()}`;
        console.log(`[Vidda Debug] Llamando a : ${fetchUrl}`);
        
        const response = await fetch(fetchUrl, {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            mode: 'cors'
        });

        console.log(`[Vidda Debug] HTTP Status: ${response.status}`);

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`[Vidda Debug] Error HTTP ${response.status}: ${errorText}`);
            return [];
        }

        const results = await response.json();
        console.log(`[Vidda Debug] Éxito. ${results?.length || 0} noticias recibidas.`);
        
        if (Array.isArray(results)) {
            return results;
        } else {
            console.error("[Vidda Debug] Formato inválido - No es un array:", results);
            return [];
        }
    } catch (error: any) {
        console.error(`[Vidda Debug] ERROR DE RED:`, error.message);
        return [];
    }
};

function formatDisplayDate(dateStr: string): string {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "RECIENTE";
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }).toUpperCase();
}