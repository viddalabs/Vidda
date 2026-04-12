const { onRequest } = require("firebase-functions/v2/https");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const admin = require('firebase-admin');
const Parser = require('rss-parser');
const cors = require('cors')({ origin: true });
const cheerio = require('cheerio');
const crypto = require('crypto');

admin.initializeApp();
const db = admin.firestore();

const parser = new Parser({
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
    },
    timeout: 30000,
});

const NEWS_FEEDS = {
    'General': 'https://www.goodnewsnetwork.org/category/news/feed/',
    'Mundo': 'https://www.goodnewsnetwork.org/category/news/world/feed/',
    'Cultura': 'https://www.goodnewsnetwork.org/category/news/arts-leisure/feed/',
    'Ciencia': 'https://www.goodnewsnetwork.org/category/news/science/feed/',
    'Salud': 'https://www.goodnewsnetwork.org/category/news/health/feed/',
    'Negocios': 'https://www.goodnewsnetwork.org/category/news/business/feed/',
    'Animales': 'https://www.goodnewsnetwork.org/category/news/animals/feed/',
    'Inspiración': 'https://www.goodnewsnetwork.org/category/news/inspiring/feed/',
    'Deportes': 'https://www.goodnewsnetwork.org/category/news/sports/feed/',
    'Famosos': 'https://www.goodnewsnetwork.org/category/news/celebrities/feed/',
    'Charlas': 'https://www.goodnewsnetwork.org/category/good-talks/feed/'
};

// --- UTILIDADES ---

async function translateText(text, target = 'es') {
    if (!text || text.trim() === "") return text;
    try {
        // La API gtx tiene un límite de caracteres por petición (aprox 2000-3000).
        // Dividimos el texto en párrafos para traducir con seguridad.
        const paragraphs = text.split('\n\n').filter(p => p.trim() !== "");
        const translatedParagraphs = [];

        for (const p of paragraphs) {
            // Si el párrafo es extremadamente largo, lo dividimos más (raro en noticias)
            if (p.length > 2000) {
                const chunks = p.match(/.{1,2000}(\s|$)/g) || [p];
                for (const chunk of chunks) {
                    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(chunk.trim())}`;
                    const res = await fetch(url);
                    if (res.ok) {
                        const data = await res.json();
                        translatedParagraphs.push(data[0].map(item => item[0]).join(''));
                    } else {
                        translatedParagraphs.push(chunk);
                    }
                }
            } else {
                const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(p.trim())}`;
                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    translatedParagraphs.push(data[0].map(item => item[0]).join(''));
                } else {
                    translatedParagraphs.push(p);
                }
            }
        }
        return translatedParagraphs.join('\n\n');
    } catch (e) {
        console.error("[Translate Error]", e.message);
        return text;
    }
}

async function scrapeArticle(url) {
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
        const html = await response.text();
        const $ = cheerio.load(html);
        let thumbnail = $('meta[property="og:image"]').attr('content') || "";
        
        // Selectores específicos para GNN (Newspaper theme)
        const articleRoot = $('.td-post-content').length ? $('.td-post-content') : ($('.entry-content').length ? $('.entry-content') : ($('article').length ? $('article') : $('.post-content')));
        
        // Limpiamos elementos basura conocidos antes de procesar texto
        articleRoot.find('.sharedaddy, .sd-block, .social-share, .tags, .categories, .related-posts, script, style, .ad-unit, .newsletter-signup, .td-post-sharing, .td-post-tags, .td-post-source, #respond, .must-log-in, .td-post-video, iframe').remove();
        
        let contentChunks = [];
        articleRoot.find('p').each((i, el) => {
            let text = $(el).text().trim();
            if (!text) return;

            const lowerText = text.toLowerCase();
            
            // REGLA DE ORO: Si la primera palabra está en MAYÚSCULAS COMPLETAS, es basura/promo/otro.
            // Ejemplo: "MIRA:", "WATCH:", "TAMBIÉN:", "SHARE"
            const firstWordRaw = text.split(/\s/)[0].trim();
            // Quitamos puntuación al final para comparar (ej: "MIRA:" -> "MIRA")
            const firstWordClean = firstWordRaw.replace(/[:!?.,-]$/, "");
            const isAllUppercase = firstWordClean.length > 2 && firstWordClean === firstWordClean.toUpperCase() && !/^[0-9]+$/.test(firstWordClean);

            // LISTA NEGRA: Frases que indican que el contenido real ha terminado o es basura
            const blacklist = [
                'share this', 
                'share the',
                'you must log in',
                'debes iniciar sesión',
                'watch the story',
                'watch the video',
                'check out this',
                'sign up for',
                'look at this',
                'click here to',
                'support the good news network',
                'good news network is a',
                'reach even higher heights',
                'editors note',
                'editor’s note',
                'photo credit',
                'read more:',
                'also see:',
                'this brilliant use',
                'this inspiring',
                'this incredible'
            ];

            const isBlacklisted = blacklist.some(phrase => lowerText.includes(phrase));
            
            // Patrones de corte: Si el párrafo empieza por esto (en cualquier caso), suprimimos
            const isCutoff = /^(WATCH|SHARE|LOOK|HELP|MIRA|COMPARTE|LEA|TAMBIÉN|TAMBIEN|MÁS|MAS|REDES|RELACIONADO|RELACIONADA):/i.test(text);

            if (!isBlacklisted && !isCutoff && !isAllUppercase && text.length > 30) {
                // Limpieza de coletillas dentro de párrafos
                text = text.replace(/SHARE (this|the) story.*/gi, '');
                text = text.replace(/WATCH (the|this) (story|video).*/gi, '');
                
                const finalProcessed = text.trim();
                if (finalProcessed.length > 30) {
                    contentChunks.push(finalProcessed);
                }
            }
        });
        
        // REGLA DE ORO FINAL: Limpieza recursiva desde el final
        while (contentChunks.length > 0) {
            const last = contentChunks[contentChunks.length - 1];
            const firstWordLast = last.split(/\s|:/)[0].trim();
            const lastIsAllCap = firstWordLast.length > 1 && firstWordLast === firstWordLast.toUpperCase() && !/^[0-9]+$/.test(firstWordLast);

            if (last.length < 85 || 
                lastIsAllCap ||
                last.toLowerCase().includes('brilliant use') || 
                last.toLowerCase().includes('this inspiring') ||
                last.toLowerCase().includes('photo:')) {
                contentChunks.pop();
            } else {
                break;
            }
        }

        let content = contentChunks.join('\n\n');
        return { thumbnail, content: content.substring(0, 5000) };
    } catch (e) {
        return { thumbnail: "", content: "" };
    }
}

async function syncNewsByCategory(category, url) {
    console.log(`[Sync v100] ${category}`);
    try {
        // Obtenemos página 1 y página 2 para llegar a ~100 noticias
        const feed1 = await parser.parseURL(url);
        let items = [...feed1.items];
        
        try {
            const page2Url = url.includes('?') ? `${url}&paged=2` : `${url}?paged=2`;
            const feed2 = await parser.parseURL(page2Url);
            items = [...items, ...feed2.items];
        } catch (e) {
            console.log(`[Sync] No se pudo cargar página 2 para ${category}`);
        }

        // Limitamos a 100 items
        items = items.slice(0, 100);
        const results = [];

        for (const item of items) {
            try {
                const itemId = crypto.createHash('md5').update(item.link || item.title).digest('hex');
                const docRef = db.collection('news_master').doc(itemId);
                const doc = await docRef.get();
                if (doc.exists) {
                    const data = doc.data();
                    if (data.category !== category) {
                        await docRef.update({ category: category });
                    }
                    results.push({ ...data, category: category });
                    continue;
                }

                const { thumbnail: sImg, content: sContent } = await scrapeArticle(item.link);
                
                // Fallback y limpieza post-scrape
                let rawFull = sContent || item.contentSnippet || "";
                
                // Limpieza agresiva de "You must log in" si se coló
                const lowerRaw = rawFull.toLowerCase();
                if (lowerRaw.includes('you must log in') || lowerRaw.includes('debes iniciar sesión')) {
                    rawFull = rawFull.split(/you must log in|debes iniciar sesión/i)[0].trim();
                }

                const originalDesc = (item.contentSnippet || "").substring(0, 300);

                const [tTitle, tDesc, tFull] = await Promise.all([
                    translateText(item.title),
                    translateText(originalDesc),
                    translateText(rawFull)
                ]);

                let thumbnail = sImg || item.enclosure?.url || "";
                if (!thumbnail && item['media:content']) thumbnail = item['media:content'].$.url || item['media:content'][0]?.$.url;

                const newsData = {
                    id: itemId,
                    title: tTitle,
                    description: tDesc,
                    content: tFull,
                    url: item.link,
                    thumbnail: thumbnail || "",
                    pubDate: item.pubDate || new Date().toISOString(),
                    category: category,
                    createdAt: admin.firestore.FieldValue.serverTimestamp()
                };

                await docRef.set(newsData);
                results.push(newsData);
            } catch (innerE) {
                console.error(`Error procesando noticia: ${item.link}`, innerE.message);
            }
        }
        return results;
    } catch (e) {
        console.error(`Error syncNewsByCategory para ${category}:`, e.message);
        return [];
    }
}

exports.scheduledNewsSync = onSchedule({
    schedule: "every 2 hours",
    timeoutSeconds: 540,
    memory: "512Mi"
}, async (event) => {
    for (const [category, url] of Object.entries(NEWS_FEEDS)) {
        await syncNewsByCategory(category, url);
    }
});

exports.forceNewsSync = onRequest({ timeoutSeconds: 800 }, (req, res) => {
    cors(req, res, async () => {
        (async () => {
            for (const [category, url] of Object.entries(NEWS_FEEDS)) {
                await syncNewsByCategory(category, url);
            }
        })();
        res.status(200).send("Sync background iniciado.");
    });
});

exports.getNewsFeed = onRequest({ timeoutSeconds: 60, cors: true }, async (req, res) => {
    res.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(204).send('');
    }

    let categoryInput = req.query.category || "General";
    const forceSync = req.query.force === 'true';
    const limit = parseInt(req.query.limit) || 10;
    const offset = parseInt(req.query.offset) || 0;
    
    // Mapeo flexible
    const matchedCategory = Object.keys(NEWS_FEEDS).find(k => k.toLowerCase() === categoryInput.toLowerCase()) || "General";
    
    try {
        console.log(`[API v14] Request: ${categoryInput} -> ${matchedCategory} (limit=${limit}, offset=${offset})`);

        if (forceSync) {
            const news = await syncNewsByCategory(matchedCategory, NEWS_FEEDS[matchedCategory]);
            return res.status(200).json(news.slice(0, limit));
        }

        let snap;
        try {
            // Obtenemos un pool de hasta 200 noticias sin forzar orden en Firestore.
            // Esto evita que noticias antiguas sin el campo 'createdAt' queden fuera.
            // El orden real se aplica en memoria por 'pubDate'.
            snap = await db.collection('news_master')
                .where('category', '==', matchedCategory)
                .limit(200)
                .get();
        } catch (e) {
            console.error("[API] Error recuperando pool:", e.message);
            return res.status(500).json({ error: e.message });
        }

        if (snap.empty) {
            const news = await syncNewsByCategory(matchedCategory, NEWS_FEEDS[matchedCategory]);
            return res.status(200).json(news.slice(offset, offset + limit));
        }

        let allNews = [];
        snap.forEach(doc => {
            const data = doc.data();
            data.sortDate = data.pubDate ? new Date(data.pubDate) : (data.createdAt?.toDate ? data.createdAt.toDate() : new Date(0));
            allNews.push(data);
        });

        // Si tenemos pocas noticias para lo que pide el usuario (y no hay offset), intentamos sincronizar más
        if (allNews.length < limit && offset === 0) {
            console.log(`[API] Pocas noticias (${allNews.length}). Sincronizando más...`);
            const fresh = await syncNewsByCategory(matchedCategory, NEWS_FEEDS[matchedCategory]);
            // Combinar y quitar duplicados por ID
            const existingIds = new Set(allNews.map(n => n.id));
            fresh.forEach(n => {
                if (!existingIds.has(n.id)) {
                    n.sortDate = n.pubDate ? new Date(n.pubDate) : new Date();
                    allNews.push(n);
                }
            });
        }
        
        // Ordenar por pubDate descendente
        allNews.sort((a, b) => b.sortDate - a.sortDate);

        // Forzar consistencia de categoría en la respuesta final y paginar
        const paginatedNews = allNews
            .map(n => ({ ...n, category: matchedCategory }))
            .slice(offset, offset + limit);

        return res.status(200).json(paginatedNews);
    } catch (error) {
        console.error('[API Critical]', error.message);
        return res.status(500).json({ error: error.message });
    }
});

exports.getPodcastFeed = onRequest({ cors: true }, (req, res) => {
    res.set('Access-Control-Allow-Origin', '*');
    const url = req.query.url;
    if (!url) return res.status(400).send('Falta URL');
    cors(req, res, async () => {
        try {
            const feed = await parser.parseURL(url);
            const episodes = feed.items.map(item => ({
                title: item.title,
                description: item.contentSnippet,
                audioUrl: item.enclosure?.url || item.link,
                pubDate: item.pubDate,
                duration: item.itunes?.duration,
                thumbnail: item.itunes?.image?.href || feed.image?.url
            }));
            return res.status(200).json({ metadata: { title: feed.title }, episodes });
        } catch (e) {
            return res.status(500).json({ error: e.message });
        }
    });
});
