import Database from 'better-sqlite3';
import path from 'path';

const extensionPath = path.resolve('./node_modules/sqlite-vec-windows-x64/vec0.dll');
const db = new Database('./assets/data/bible_rag_new.db');
db.loadExtension(extensionPath);

const count = db.prepare('SELECT count(*) as c FROM verses').get().c;
const vecCount = db.prepare('SELECT count(*) as c FROM vec_verses').get().c;
console.log(`Verses: ${count}`);
console.log(`Vector records: ${vecCount}`);
db.close();
