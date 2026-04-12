import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { pipeline } from '@huggingface/transformers';

const extensionPath = path.resolve('./node_modules/sqlite-vec-windows-x64/vec0.dll');

async function run() {
    console.log("🚀 Iniciando preparación de Base de Datos RAG Local (Optimizado)...");

    const dbPath = './assets/data/bible_rag.db';

    // Si el archivo está bloqueado, intentamos usar uno nuevo y luego reemplazarlo
    let finalPath = dbPath;
    try {
        if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);
    } catch (e) {
        console.warn("⚠️ No se pudo borrar el archivo original (está bloqueado). Usando archivo temporal.");
        finalPath = './assets/data/bible_rag_new.db';
        if (fs.existsSync(finalPath)) fs.unlinkSync(finalPath);
    }

    const db = new Database(finalPath);

    console.log("📦 Cargando extensión sqlite-vec...");
    try {
        db.loadExtension(extensionPath);
    } catch (err) {
        console.error("❌ Error cargando vec0.dll:", err.message);
        process.exit(1);
    }

    db.exec(`
        CREATE TABLE IF NOT EXISTS verses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            book TEXT,
            chapter INTEGER,
            verse INTEGER,
            content TEXT
        );
        CREATE VIRTUAL TABLE IF NOT EXISTS vec_verses USING vec0(
            embedding FLOAT[384]
        );
    `);

    console.log("🧠 Cargando modelo de Transformers (all-MiniLM-L6-v2)...");
    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    console.log("📖 Cargando Biblia...");
    const bibleData = JSON.parse(fs.readFileSync('./assets/data/bible_rv1960.json', 'utf8'));
    const allVerses = [];
    for (const book in bibleData) {
        for (const chapter in bibleData[book]) {
            for (const verse in bibleData[book][chapter]) {
                allVerses.push({
                    book,
                    chapter: parseInt(chapter),
                    verse: parseInt(verse),
                    content: bibleData[book][chapter][verse]
                });
            }
        }
    }

    console.log(`📊 Procesando ${allVerses.length} versículos...`);
    const insertVerse = db.prepare('INSERT INTO verses (book, chapter, verse, content) VALUES (?, ?, ?, ?)');
    const insertVec = db.prepare('INSERT INTO vec_verses(rowid, embedding) VALUES (?, ?)');

    db.exec('BEGIN');
    const startTime = Date.now();

    const batchSize = 100;
    for (let i = 0; i < allVerses.length; i += batchSize) {
        try {
            const batch = allVerses.slice(i, i + batchSize);
            const texts = batch.map(v => v.content);

            const outputs = await embedder(texts, { pooling: 'mean', normalize: true });
            const embeddingsData = outputs.tolist();

            for (let j = 0; j < batch.length; j++) {
                const v = batch[j];
                const result = insertVerse.run(v.book, v.chapter, v.verse, v.content);
                const verseId = BigInt(result.lastInsertRowid);

                const vector = new Float32Array(embeddingsData[j]);
                insertVec.run(verseId, vector);
            }

            if ((i + batchSize) % 500 === 0 || i + batchSize >= allVerses.length) {
                const current = Math.min(i + batchSize, allVerses.length);
                const elapsed = (Date.now() - startTime) / 1000;
                const progress = (current / allVerses.length) * 100;
                const estTotal = elapsed / (current / allVerses.length);
                const remaining = estTotal - elapsed;

                process.stdout.write(`\r✅ Progreso: ${current}/${allVerses.length} (${progress.toFixed(1)}%) - Tiempo: ${elapsed.toFixed(1)}s - Restante est.: ${remaining.toFixed(0)}s`);
            }
        } catch (err) {
            console.error(`\n❌ Error en el batch empezando en ${i}:`, err.message);
        }
    }

    db.exec('COMMIT');
    console.log(`\n\n✨ ¡Éxito! Base de datos RAG lista.`);
    console.log(`📂 Ubicación: ${finalPath}`);

    db.close();
    process.exit(0);
}

run().catch(err => {
    console.error("\n❌ Error:", err);
    process.exit(1);
});
