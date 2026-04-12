const admin = require('firebase-admin');

admin.initializeApp({
  projectId: 'vidda-4aca9'
});

const db = admin.firestore();

async function debugFirestore() {
  console.log("--- DEBUG FIRESTORE NEWS ---");
  const snap = await db.collection('news_master').limit(5).get();
  if (snap.empty) {
    console.log("¡Coleccion news_master VACÍA!");
  } else {
    snap.forEach(doc => {
      const data = doc.data();
      console.log(`- ID: ${doc.id} | Cat: [${data.category}] | Title: ${data.title.substring(0, 30)}...`);
    });
  }
  
  // Resumen por categorias
  const cats = {};
  const allSnap = await db.collection('news_master').get();
  allSnap.forEach(doc => {
    const c = doc.data().category || "SIN_CATEGORIA";
    cats[c] = (cats[c] || 0) + 1;
  });
  console.log("Conteos por categoria:", cats);
  process.exit(0);
}

debugFirestore();
