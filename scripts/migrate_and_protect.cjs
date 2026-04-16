const admin = require('firebase-admin');
const serviceAccount = require('D:\\Descargas\\vidda-4aca9-firebase-adminsdk-fbsvc-fbec09101a.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'vidda-4aca9.firebasestorage.app'
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

async function runMigration() {
  console.log('🚀 Iniciando Migración Profesional...');

  try {
    const [files] = await bucket.getFiles({ prefix: 'musica/' });
    const toMigrate = files.filter(f => f.name.split('/').length === 2 && (f.name.endsWith('.mp3') || f.name.endsWith('.wav')));
    
    if (toMigrate.length === 0) {
      console.log('ℹ️ No hay archivos sueltos en musica/ para migrar.');
      return;
    }

    console.log(`📦 Encontrados ${toMigrate.length} archivos para migrar.`);

    const hitsSnapshot = await db.collection('hits').get();
    const hits = hitsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    for (const file of toMigrate) {
      const fileName = file.name.split('/').pop();
      const newPath = `musica/rebeca-v/el-reino-interior/${fileName}`;

      console.log(`➡️  Moviendo: ${fileName}`);
      await file.copy(newPath);
      await file.delete();

      const docToUpdate = hits.find(h => {
        const titleMatch = h.title && fileName.toLowerCase().includes(h.title.toLowerCase());
        const urlMatch = h.audioUrl && h.audioUrl.includes(encodeURIComponent(fileName)) || h.audioUrl?.includes(fileName);
        return titleMatch || urlMatch;
      });

      if (docToUpdate) {
        await db.collection('hits').doc(docToUpdate.id).update({
          storagePath: newPath,
          album: 'El Reino Interior',
          artist: 'Rebeca V.',
          format: fileName.endsWith('.wav') ? 'wav' : 'mp3',
          migratedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        console.log(`✨ Firestore Actualizado: ${docToUpdate.title} -> ${newPath}`);
      } else {
        console.warn(`⚠️  Atención: Movido ${fileName} pero no se encontró doc en Firestore.`);
      }
    }

    console.log('\n✅ MIGRACIÓN COMPLETADA');

  } catch (error) {
    console.error('❌ Error crítico:', error);
  }
}

runMigration();
