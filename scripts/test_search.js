import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { pipeline } from '@huggingface/transformers';

const extensionPath = path.resolve('./node_modules/sqlite-vec-windows-x64/vec0.dll');
const dbPath = path.resolve('./assets/data/bible_rag_v2.db');

async function testSearch(query) {
    console.log(`🔍 Buscando contexto espiritual para: "${query}"...`);

    // 1. Conectar DB
    const db = new Database(dbPath);
    db.loadExtension(extensionPath);

    // 2. Cargar modelo
    const embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

    // 3. Generar embedding de la búsqueda (Vector de 384 dimensiones)
    const output = await embedder(query, { pooling: 'mean', normalize: true });
    const queryVector = new Float32Array(output.tolist()[0]);

    // 4. Búsqueda Vectorial (K-Nearest Neighbors) usando vec0 de sqlite-vec
    // Nota: sqlite-vec usa por defecto distancia L2, pero podemos usar vec_distance_cosine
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

    console.log("\n📖 Versículos más relevantes encontrados:\n");
    results.forEach((r, i) => {
        const similarity = (1 - r.distance).toFixed(4);
        console.log(`${i + 1}. [${r.book} ${r.chapter}:${r.verse}] (Similitud: ${similarity})\n   "${r.content.trim()}"\n`);
    });

    db.close();
}

const query = process.argv[2] || "¿Qué dice la biblia sobre la ansiedad y la paz?";
testSearch(query).catch(console.error);
