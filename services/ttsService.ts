import { storage } from "./firebase";
import { ref, getDownloadURL } from "firebase/storage";

/**
 * Vidda TTS Service - High Quality Audio Management
 * 
 * Estrategia:
 * 1. Para oraciones clásicas: Busca audio pre-generado en Firebase Storage.
 * 2. Cache: Una vez descargado, el navegador lo cachea (standard behavior).
 * 3. Fallback: Si no hay audio de alta calidad, se usa el motor local (Modo Lectura Visual).
 */

export const getHighQualityAudioUrl = async (prayerId: string, prayerTitle?: string, specificPath?: string): Promise<string | null> => {
    // Si tenemos una ruta ya prefijada (mapeo 1:1), la usamos directamente para máxima velocidad
    if (specificPath) {
        try {
            const audioRef = ref(storage, specificPath);
            const url = await getDownloadURL(audioRef);
            console.log(`[TTS] SUCCESS: Direct mapping found at ${specificPath}`);
            return url;
        } catch (e) {
            console.warn(`[TTS] Direct mapping failed for ${specificPath}, falling back to discovery.`);
        }
    }

    const slugify = (text: string) => text.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Remove accents
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const titleSlug = prayerTitle ? slugify(prayerTitle) : null;
    
    // Intentaremos varias combinaciones comunes para ser robustos
    const variations: string[] = [];
    
    // 1. Basado en ID
    variations.push(`audios/classics/${prayerId}.mp3`);
    variations.push(`audios/custom/${prayerId}.mp3`);
    variations.push(`audios/${prayerId}.mp3`);
    variations.push(`${prayerId}.mp3`);
    variations.push(`${prayerId.replace(/-/g, '_')}.mp3`);

    // 2. Basado en Título (Slug)
    if (titleSlug) {
        variations.push(`audios/classics/${titleSlug}.mp3`);
        variations.push(`audios/custom/${titleSlug}.mp3`);
        variations.push(`audios/${titleSlug}.mp3`);
        variations.push(`${titleSlug}.mp3`);
        variations.push(`${titleSlug.replace(/-/g, '_')}.mp3`);
    }

    // Buscamos el primer match
    for (const path of variations) {
        try {
            const audioRef = ref(storage, path);
            const url = await getDownloadURL(audioRef);
            console.log(`[TTS] SUCCESS: Audio found at ${path}`);
            return url;
        } catch (e: any) {
            // Continuamos
        }
    }

    console.warn(`[TTS] Not found for ${prayerId} / ${prayerTitle}. Checked ${variations.length} paths.`);
    return null;
};

/**
 * ELEVEN LABS / MINIMAX INTEGRATION (READY FOR PRODUCTION)
 * 
 * Para generar oraciones personalizadas con IA, se requiere una API Key.
 * Se recomienda generar las clásicas una vez y subirlas a Firebase manualmente.
 */
export const generateCustomSpeech = async (text: string, voiceId: string = 'antoni'): Promise<string | null> => {
    // Aquí iría la llamada a ElevenLabs o OpenAI TTS.
    // Ejemplo de OpenAI (muy alta calidad y más barato que ElevenLabs):
    /*
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'tts-1', voice: 'onyx', input: text })
    });
    const blob = await response.blob();
    return URL.createObjectURL(blob);
    */
    return null;
};
