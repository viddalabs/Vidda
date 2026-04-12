import { initializeApp } from 'firebase/app';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';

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
const db = getFirestore(app);

const FILENAMES = [
    "El Reino Interior - Rebeca V.wav",
    "Creyendo Lo Recibiré - Rebeca V.wav",
    "El Umbral - Rebeca V.wav"
];

const COVERS = [
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400",
    "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=400",
    "https://images.unsplash.com/photo-1459749411177-042180ceea72?q=80&w=400"
];

async function updateHits() {
    console.log("🚀 Sincronizando tus nuevos hits con Firestore...");
    
    try {
        // 1. Limpiar hits anteriores
        const currentHits = await getDocs(collection(db, "hits"));
        for (const d of currentHits.docs) {
             await deleteDoc(doc(db, "hits", d.id));
             console.log(`🗑️ Eliminado hit antiguo: ${d.id}`);
        }

        // 2. Añadir nuevos con URLs reales
        for (let i = 0; i < FILENAMES.length; i++) {
            const filename = FILENAMES[i];
            
            // Rebeca V. es la artista
            const artist = "Rebeca V.";
            const title = filename.split(" - ")[0]; // Quitamos el "- Rebeca V.wav"
            
            // Intentar obtener URL de Storage (Probamos en raíz)
            let audioUrl = "";
            try {
                const storageRef = ref(storage, filename);
                audioUrl = await getDownloadURL(storageRef);
                console.log(`✅ URL obtenida para: ${title}`);
            } catch (err) {
                console.log(`⚠️ No se pudo obtener la URL de Storage para "${filename}". ¿Está en la raíz del bucket con ese nombre exacto?`);
                // Placeholder por si falla algo, pero con log de error
                continue;
            }

            const hitData = {
                title: title,
                author: artist,
                genre: "Celestial Hit",
                audioUrl: audioUrl,
                thumbnail: COVERS[i % COVERS.length],
                pubDate: "Marzo 2024",
                description: "Una alabanza poderosa de Rebeca V. para elevar tu espíritu."
            };

            const docRef = await addDoc(collection(db, "hits"), hitData);
            console.log(`✨ Hit guardado en Firestore: "${title}" (ID: ${docRef.id})`);
        }

        console.log("\n🚀 ¡Sincronización de Hits Rebeca V. completada!");

    } catch (error) {
        console.error("❌ Error en la sincronización:", error);
    }
}

updateHits();
