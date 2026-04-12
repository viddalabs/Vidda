import express from 'express';
import cors from 'cors';
import Database from 'better-sqlite3';
import path from 'path';
import { pipeline } from '@huggingface/transformers';

const app = express();
const port = 3002;

// Rutas configuradas para Windows
const extensionPath = path.resolve('./node_modules/sqlite-vec-windows-x64/vec0.dll');
const dbPath = path.resolve('./assets/data/bible_rag_v2.db');

app.use(cors());
app.use(express.json());

let db;
let embedder;

async function init() {
    if (!db) {
        db = new Database(dbPath);
        db.loadExtension(extensionPath);
        console.log("📦 Base de datos conectada.");
    }
    if (!embedder) {
        console.log("🧠 Cargando modelo de embeddings...");
        embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        console.log("✨ Modelo listo.");
    }
}

app.get('/api/bible/search', async (req, res) => {
    const { q } = req.query;
    if (!q) return res.status(400).json({ error: "Falta el parámetro 'q'" });

    try {
        await init();

        // 1. Generar embedding
        const output = await embedder(q, { pooling: 'mean', normalize: true });
        const queryVector = new Float32Array(output.tolist()[0]);

        // 2. Búsqueda vectorial
        const results = db.prepare(`
            SELECT 
                v.book, 
                v.chapter, 
                v.verse, 
                v.content,
                vec_distance_cosine(vec.embedding, ?) as distance
            FROM vec_verses vec
            JOIN verses v ON v.id = vec.rowid
            ORDER BY distance ASC
            LIMIT 3
        `).all(Buffer.from(queryVector.buffer));

        const formatted = results.map(r => ({
            reference: `${r.book} ${r.chapter}:${r.verse}`,
            content: r.content,
            similarity: (1 - r.distance).toFixed(4)
        }));

        res.json({ results: formatted });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/bible/chapter', async (req, res) => {
    let { book, chapter } = req.query;
    if (!book || !chapter) return res.status(400).json({ error: "Faltan parámetros book o chapter" });

    // Normalización de nombres de libros para coincidir con la DB
    const bookMap = {
        'Mateo': 'S. Mateo',
        'Marcos': 'S. Marcos',
        'Lucas': 'S. Lucas',
        'Juan': 'S.Juan',
        'Mateo ': 'S. Mateo',
        'Marcos ': 'S. Marcos',
        'Lucas ': 'S. Lucas',
        'Juan ': 'S.Juan'
    };

    const normalizedBook = bookMap[book.trim()] || book.trim();

    try {
        await init();
        const results = db.prepare(`
            SELECT verse, content 
            FROM verses 
            WHERE book = ? AND chapter = ?
            ORDER BY verse ASC
        `).all(normalizedBook, chapter);

        if (results.length === 0) {
            console.warn(`[RAG] No se encontró contenido para: ${normalizedBook} ${chapter}`);
            return res.status(404).json({ error: "Capítulo no encontrado" });
        }

        const fullContent = results.map(r => `${r.verse} ${r.content}`).join(' ');
        res.json({ content: fullContent });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(port, '0.0.0.0', () => {
    console.log(`\n🚀 Servidor de Búsqueda de Vidda corriendo en el puerto ${port}`);
    console.log(`💡 Para usar en Android (APK), recuerda correr: adb reverse tcp:${port} tcp:${port}`);
    console.log(`🔗 Acceso desde el móvil: http://localhost:${port}`);
});
