import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyCiM-Yom9Wb0j8xliwUvUO4QA3TwLmAJFY",
    authDomain: "vidda-4aca9.firebaseapp.com",
    projectId: "vidda-4aca9",
    storageBucket: "vidda-4aca9.firebasestorage.app",
    messagingSenderId: "33590785805",
    appId: "1:33590785805:web:8675aea089a36c9c3a2244"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const HITS_DATA = [
    {
        title: "Sinfonía de Esperanza",
        author: "Vidda Studio",
        genre: "Celestial",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        thumbnail: "https://images.unsplash.com/photo-1514525253361-bee8d4ada93c?q=80&w=400",
        pubDate: "Marzo 2024",
        description: "Una melodía inspiradora para comenzar tu sendero diario."
    },
    {
        title: "Camino de Verdad",
        author: "G Quil",
        genre: "Hits",
        audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
        thumbnail: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=400",
        pubDate: "Abril 2024",
        description: "Ritmos que elevan el espíritu y te conectan con lo alto."
    }
];

async function createHits() {
    console.log("🚀 Creando colección 'hits' en Firestore...");
    try {
        const hitsCol = collection(db, "hits");
        
        for (const hit of HITS_DATA) {
            const docRef = await addDoc(hitsCol, hit);
            console.log(`✅ Hit añadido: "${hit.title}" (ID: ${docRef.id})`);
        }
        
        console.log("\n✨ ¡Colección 'hits' inicializada con éxito!");
        console.log("Nota: Recuerda luego actualizar las 'audioUrl' con tus ficheros reales de Firebase Storage.");
    } catch (error) {
        console.error("❌ Error al crear la colección:", error);
    }
}

createHits();
