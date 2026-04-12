const { initializeApp } = require('firebase/app');
const { getStorage, ref, uploadBytes } = require('firebase/storage');
const fs = require('fs');
const path = require('path');

const firebaseConfig = {
    apiKey: "AIzaSyCiM-Yom9Wb0j8xliwUvUO4QA3TwLmAJFY",
    authDomain: "vidda-4aca9.firebaseapp.com",
    projectId: "vidda-4aca9",
    storageBucket: "vidda-4aca9.firebasestorage.app",
    messagingSenderId: "33590785805",
    appId: "1:33590785805:web:8675aea089a36c9c3a2244"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

async function uploadFile() {
    const sourcePath = 'C:\\Users\\gquil\\Downloads\\padre_nuestro.mp3';
    const destinationPath = 'audios/classics/padre-nuestro.mp3';

    if (!fs.existsSync(sourcePath)) {
        console.error(`Error: El archivo no existe en ${sourcePath}`);
        return;
    }

    try {
        console.log(`Leyendo archivo de: ${sourcePath}...`);
        const fileBuffer = fs.readFileSync(sourcePath);
        const uint8Array = new Uint8Array(fileBuffer);
        const storageRef = ref(storage, destinationPath);

        console.log(`Subiendo a Firebase Storage: ${destinationPath} (${uint8Array.length} bytes)...`);
        await uploadBytes(storageRef, uint8Array, { contentType: 'audio/mpeg' });

        console.log('¡Éxito! El audio ha sido subido correctamente.');
        console.log('Ahora la App debería reconocerlo como "VOZ CELESTIAL".');
    } catch (error) {
        console.error('Error al subir a Firebase Storage:', error);
        if (error.code === 'storage/unauthorized') {
            console.log('\nNOTA: Parece que las reglas de Firebase Storage no permiten subidas sin autenticación.');
        }
    }
}

uploadFile();
