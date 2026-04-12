import { initializeApp } from 'firebase/app';
import { getStorage, ref, listAll, getDownloadURL } from 'firebase/storage';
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

async function syncHits() {
    console.log("🔍 Explorando Firebase Storage en busca de nuevos hits...");
    
    try {
        // Asumo que el usuario los subió a la raíz o a una carpeta 'musica/hits'
        // Intentaremos varias rutas comunes si la primera falla
        const searchPaths = ['musica/hits', 'hits', ''];
        let hitsFound = [];

        for (const path of searchPaths) {
            console.log(`Buscando en: "${path}"...`);
            const storageRef = ref(storage, path);
            const listResult = await listAll(storageRef);
            
            for (const item of listResult.items) {
                if (item.name.endsWith('.wav') || item.name.endsWith('.mp3')) {
                    const url = await getDownloadURL(item);
                    hitsFound.push({
                        name: item.name,
                        url: url
                    });
                    console.log(`🎵 Encontrado: ${item.name}`);
                }
            }
            if (hitsFound.length > 0) break;
        }

        if (hitsFound.length === 0) {
            console.log("❌ No he encontrado archivos .wav o .mp3 en Storage. ¿Estás seguro de la carpeta?");
            return;
        }

        console.log(`\n✨ Se han encontrado ${hitsFound.length} hits. Limpiando colección actual y sincronizando...`);
        
        // Opcional: Limpiar anteriores (o podrías actualizar si prefieres)
        const currentHits = await getDocs(collection(db, "hits"));
        for (const d of currentHits.docs) {
             await deleteDoc(doc(db, "hits", d.id));
        }

        for (const hit of hitsFound) {
            // Generar metadatos básicos basados en el nombre del archivo
            const cleanName = hit.name.replace(/\.[^/.]+$/, "").replace(/_/g, " ").replace(/-/g, " ");
            const newHit = {
                title: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
                author: "G Quil",
                genre: "Hit",
                audioUrl: hit.url,
                thumbnail: `https://images.unsplash.com/photo-1459749411177-042180ceea72?q=80&w=400`, // Portada genérica bonita
                pubDate: new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
                description: "Producción original subida recientemente."
            };

            const docRef = await addDoc(collection(db, "hits"), newHit);
            console.log(`✅ Firestore actualizado: "${newHit.title}" (ID: ${docRef.id})`);
        }

        console.log("\n🚀 ¡Sincronización completada! Abre la app para ver tus hits reales.");

    } catch (error) {
        console.error("❌ Error durante la sincronización:", error);
        if (error.code === 'storage/unauthorized') {
            console.log("⚠️ Error de permisos en Storage. Revisa tus reglas de Firebase.");
        }
    }
}

syncHits();
