/**
 * Servicio de Búsqueda Bíblica Semántica (RAG Local)
 */

export interface BiblicalVerse {
    reference: string;
    content: string;
    similarity: string;
}

let cachedBible: any = null;
let bibleLoadingPromise: Promise<any> | null = null;

async function loadBibleJSON() {
    if (cachedBible) return cachedBible;
    if (bibleLoadingPromise) return bibleLoadingPromise;

    bibleLoadingPromise = (async () => {
        try {
            console.log("[RAG] Cargando Biblia local desde JSON...");
            // Usamos ruta absoluta dentro del contenedor web para APK
            const response = await fetch('/data/bible_rv1960.json');
            if (!response.ok) {
                // Intento fallback relativo si la absoluta falla
                const fallbackResponse = await fetch('data/bible_rv1960.json');
                if (!fallbackResponse.ok) throw new Error("No se pudo cargar el JSON de la Biblia");
                cachedBible = await fallbackResponse.json();
            } else {
                cachedBible = await response.json();
            }
            return cachedBible;
        } catch (error) {
            console.error("[RAG] Error cargando Biblia local:", error);
            return null;
        } finally {
            bibleLoadingPromise = null;
        }
    })();

    return bibleLoadingPromise;
}

/**
 * Parses a string to identify if it's a biblical reference (e.g. "Juan 3:16")
 */
export const parseBiblicalReference = (query: string) => {
    // Regex for: Book Chapter:Verse or Book Chapter:Verse-EndVerse
    const refRegex = /^(.+?)\s+(\d+)(?::(\d+)(?:-(\d+))?)?$/i;
    const match = query.match(refRegex);
    
    if (match) {
        return {
            book: match[1].trim(),
            chapter: parseInt(match[2]),
            verse: match[3] ? parseInt(match[3]) : undefined,
            endVerse: match[4] ? parseInt(match[4]) : undefined
        };
    }
    return null;
};

/**
 * Perform a hybrid search: Exact reference or Semantic keyword search
 */
export const searchBible = async (query: string): Promise<BiblicalVerse[]> => {
    const ref = parseBiblicalReference(query);
    
    if (ref) {
        // Handle exact reference lookup
        const bible = await loadBibleJSON();
        if (bible) {
            const normalizedBook = normalizeBookName(ref.book, bible);
            const chapter = bible[normalizedBook]?.[ref.chapter.toString()];
            
            if (chapter) {
                if (ref.verse) {
                    const content = chapter[ref.verse.toString()];
                    if (content) {
                        return [{
                            reference: `${normalizedBook} ${ref.chapter}:${ref.verse}`,
                            content,
                            similarity: '1.00'
                        }];
                    }
                } else {
                    // Return first 3 verses of chapter as summary if only book/chapter provided
                    return Object.entries(chapter).slice(0, 3).map(([v, c]) => ({
                        reference: `${normalizedBook} ${ref.chapter}:${v}`,
                        content: c as string,
                        similarity: '0.90'
                    }));
                }
            }
        }
    }

    // Fallback to keyword search
    return getBiblicalContext(query);
};

const normalizeBookName = (book: string, bible: any): string => {
    const bookMap: Record<string, string> = {
        'Mateo': 'S. Mateo', 'Marcos': 'S. Marcos', 'Lucas': 'S. Lucas', 'Juan': 'S.Juan',
        'San Mateo': 'S. Mateo', 'San Marcos': 'S. Marcos', 'San Lucas': 'S. Lucas', 'San Juan': 'S.Juan',
        'Génesis': 'Génesis', 'Apocalipsis': 'Apocalipsis'
    };
    
    const normalized = bookMap[book] || book;
    if (bible[normalized]) return normalized;
    
    const keys = Object.keys(bible);
    return keys.find(k => k.toLowerCase() === book.toLowerCase()) || normalized;
};

/**
 * Obtiene los 3 versículos más relevantes para una consulta usando el motor RAG local.
 */
export const getBiblicalContext = async (query: string): Promise<BiblicalVerse[]> => {
    try {
        // 1. Intentar API (Desarrollo)
        const response = await fetch(`/api/bible/search?q=${encodeURIComponent(query)}`);
        if (response.ok) {
            const data = await response.json();
            if (data.results && data.results.length > 0) return data.results;
        }
    } catch (error) {
        console.warn("[RAG] API no disponible, usando búsqueda local...");
    }

    // 2. Búsqueda Local (Producción/APK)
    try {
        const bible = await loadBibleJSON();
        if (!bible) return [];

        const results: BiblicalVerse[] = [];
        const queryTerms = query.toLowerCase()
            .replace(/[^\w\s]/g, '')
            .split(/\s+/)
            .filter(t => t.length > 4 && !['hola', 'dios', 'jesus', 'cristo', 'señor', 'amen'].includes(t));

        if (queryTerms.length === 0 || query.length < 5) return [];

        // Buscamos en todo el JSON (esto es algo pesado pero funciona localmente)
        // Limitamos para no bloquear el hilo
        const books = Object.keys(bible);
        for (const bookName of books) {
            const chapters = bible[bookName];
            for (const chapNum in chapters) {
                const verses = chapters[chapNum];
                for (const verseNum in verses) {
                    const content = verses[verseNum];
                    const contentLower = content.toLowerCase();

                    let matchCount = 0;
                    for (const term of queryTerms) {
                        if (contentLower.includes(term)) matchCount++;
                    }

                    if (matchCount > 0) {
                        results.push({
                            reference: `${bookName} ${chapNum}:${verseNum}`,
                            content: content,
                            similarity: (matchCount / queryTerms.length).toFixed(2)
                        });
                    }
                    if (results.length > 20) break;
                }
                if (results.length > 20) break;
            }
            if (results.length > 20) break;
        }

        return results
            .sort((a, b) => parseFloat(b.similarity) - parseFloat(a.similarity))
            .slice(0, 3);

    } catch (e) {
        console.error("[RAG] Error en búsqueda local:", e);
    }

    return [];
};

/**
 * Obtiene el contenido completo de un capítulo desde la base de datos RAG (o JSON fallback).
 */
export const getBibleChapterFromDB = async (book: string, chapter: number): Promise<string | null> => {
    const trimmedBook = book.trim();

    try {
        // 1. Intentar API (Entorno desarrollo)
        const response = await fetch(`/api/bible/chapter?book=${encodeURIComponent(trimmedBook)}&chapter=${chapter}`);
        if (response.ok) {
            const data = await response.json();
            if (data.content) return data.content;
        }
    } catch (e) {
        // API no disponible
    }

    // 2. Fallback: Cargar desde el JSON embebido en la APK
    const bible = await loadBibleJSON();
    if (!bible) return null;

    // Normalización de nombres de libros
    const bookMap: Record<string, string> = {
        'Mateo': 'S. Mateo',
        'Marcos': 'S. Marcos',
        'Lucas': 'S. Lucas',
        'Juan': 'S.Juan',
        'San Mateo': 'S. Mateo',
        'San Marcos': 'S. Marcos',
        'San Lucas': 'S. Lucas',
        'San Juan': 'S.Juan',
        'S. Mateo': 'S. Mateo',
        'S. Marcos': 'S. Marcos',
        'S. Lucas': 'S. Lucas',
        'S. Juan': 'S.Juan',
        'Daniel': 'Daniel',
        '1 Corintios': '1 Corintios',
        '2 Corintios': '2 Corintios'
    };

    const normalizedBook = bookMap[trimmedBook] || trimmedBook;

    // Búsqueda robusta por clave exacta
    let chapters = bible[normalizedBook];

    // Búsqueda de respaldo insensible a mayúsculas/minúsculas
    if (!chapters) {
        const bibleKeys = Object.keys(bible);
        const caseInsensitiveKey = bibleKeys.find(k => k.toLowerCase() === normalizedBook.toLowerCase());
        if (caseInsensitiveKey) chapters = bible[caseInsensitiveKey];
    }

    if (chapters) {
        // En el JSON los capítulos pueden ser claves numéricas o strings
        const verseMap = chapters[chapter.toString()] || chapters[chapter];
        if (verseMap) {
            return Object.keys(verseMap)
                .sort((a, b) => parseInt(a) - parseInt(b))
                .map(v => `${v} ${verseMap[v]}`)
                .join(' ');
        }
    }

    console.warn(`[RAG] No se encontró contenido local para: ${normalizedBook} ${chapter}`);
    return null;
};
