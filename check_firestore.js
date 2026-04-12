const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // assuming I might need it or default

admin.initializeApp({
  projectId: 'vidda-4aca9'
});

const db = admin.firestore();

async function checkDocs() {
  const categories = ['General', 'Cultura', 'Ciencia', 'Salud', 'Animales'];
  for (const cat of categories) {
    const snap = await db.collection('news_master').where('category', '==', cat).get();
    console.log(`Categoria ${cat}: ${snap.size} noticias en Firestore.`);
  }
  process.exit(0);
}

checkDocs();
