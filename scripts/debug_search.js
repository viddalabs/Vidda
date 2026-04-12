import Database from 'better-sqlite3';
import path from 'path';
import { pipeline } from '@huggingface/transformers';

const extensionPath = path.resolve('./node_modules/sqlite-vec-windows-x64/vec0.dll');
const dbPath = path.resolve('./assets/data/bible_rag.db');

async function debug() {
    const db = new Database(dbPath);
    db.loadExtension(extensionPath);

    console.log("Comprobando filas en la DB...");
    const counts = db.prepare(`
        SELECT 
            (SELECT count(*) FROM verses) as verses_count,
            (SELECT count(*) FROM vec_verses) as vec_count
    `).get();
    console.log(counts);

    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
    const output = await embedder("paz", { pooling: 'mean', normalize: true });
    const queryVector = new Float32Array(output.tolist()[0]);

    console.log("Probando búsqueda básica...");
    const raw = db.prepare(`
        SELECT rowid, distance FROM vec_verses 
        WHERE embedding MATCH ? 
        ORDER BY distance 
        LIMIT 3
    `).all(queryVector);
    console.log("Raw results:", raw);

    db.close();
}
debug();
