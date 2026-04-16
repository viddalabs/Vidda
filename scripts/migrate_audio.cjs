const admin = require('firebase-admin');
const path = require('path');

// 1. Cargar la clave de cuenta de servicio usando la ruta absoluta segura
const serviceAccount = require('D:\\Descargas\\vidda-4aca9-firebase-adminsdk-fbsvc-fbec09101a.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  storageBucket: 'vidda-4aca9.firebasestorage.app'
});

const bucket = admin.storage().bucket();

async function migrateFiles() {
  console.log('--- Iniciando migración de audios ---');
  
  try {
    // 2. Listar archivos en el raíz
    // Usamos un delimitador para solo ver el raíz y no subcarpetas
    const [files] = await bucket.getFiles({ delimiter: '/' });
    
    const mp3Files = files.filter(file => file.name.endsWith('.mp3'));
    
    if (mp3Files.length === 0) {
      console.log('No se encontraron archivos .mp3 en el raíz.');
      return;
    }

    console.log(`Se encontraron ${mp3Files.length} archivos para mover.`);

    for (const file of mp3Files) {
      const oldPath = file.name;
      const newPath = `oraciones/${oldPath}`;

      console.log(`Moviendo: ${oldPath} -> ${newPath}`);
      
      // En Cloud Storage, "mover" es copiar + borrar
      await file.copy(newPath);
      await file.delete();
      
      console.log(`✅ OK: ${oldPath}`);
    }

    console.log('\n--- Migración completada con éxito ---');
  } catch (error) {
    console.error('❌ Error durante la migración:', error);
  }
}

migrateFiles();
