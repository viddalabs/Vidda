const admin = require('firebase-admin');

// Usamos la misma ruta segura que nos diste
const serviceAccount = require('D:\\Descargas\\vidda-4aca9-firebase-adminsdk-fbsvc-fbec09101a.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'vidda-4aca9.firebasestorage.app'
});

const bucket = admin.storage().bucket();

async function migrateMusic() {
  console.log('--- Iniciando migración de música ---');
  
  try {
    // 1. Listar archivos dentro de la carpeta 'musica/'
    const [files] = await bucket.getFiles({ prefix: 'musica/' });
    
    // Filtrar solo los .wav que NO estén ya en una subcarpeta
    // (es decir, que estén directamente en 'musica/')
    const wavFiles = files.filter(file => {
      const parts = file.name.split('/');
      return file.name.endsWith('.wav') && parts.length === 2;
    });
    
    if (wavFiles.length === 0) {
      console.log('No se encontraron archivos .wav sueltos en musica/.');
      return;
    }

    console.log(`Se encontraron ${wavFiles.length} canciones para mover.`);

    for (const file of wavFiles) {
      const fileName = file.name.split('/').pop();
      // Destino: musica/El Reino Interior/nombre.wav
      const newPath = `musica/El Reino Interior/${fileName}`;

      console.log(`Moviendo: ${file.name} -> ${newPath}`);
      
      await file.copy(newPath);
      await file.delete();
      
      console.log(`✅ OK: ${fileName}`);
    }

    console.log('\n--- Migración de música completada ---');
  } catch (error) {
    console.error('❌ Error durante la migración de música:', error);
  }
}

migrateMusic();
