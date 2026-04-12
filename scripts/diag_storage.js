import { initializeApp } from 'firebase/app';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';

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

async function diag() {
    const filenames = [
        "El Reino Interior - Rebeca V.wav",
        "/musica/hits/El Reino Interior - Rebeca V.wav",
        "hits/El Reino Interior - Rebeca V.wav"
    ];

    for (const f of filenames) {
        try {
            console.log(`Intentando: "${f}"...`);
            const url = await getDownloadURL(ref(storage, f));
            console.log(`✅ ¡ÉXITO! URL: ${url}`);
        } catch (e) {
            console.log(`❌ FAILED with code: ${e.code}`);
        }
    }
}

diag();
