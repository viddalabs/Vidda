import { initializeApp } from 'firebase/app';
import { getStorage, ref, getDownloadURL, listAll } from 'firebase/storage';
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

async function syncDynamicHits() {
    console.log("🔍 Escaneando la carpeta 'musica' en Storage...");
    
    try {
        const musicaRef = ref(storage, 'musica');
        const listResult = await listAll(musicaRef);
        
        let hitsFound = [];
        
        for (const item of listResult.items) {
             if (item.name.endsWith('.wav') || item.name.endsWith('.mp3')) {
                  const url = await getDownloadURL(item);
                  hitsFound.push({
                      name: item.name,
                      url: url
                  });
                  console.log(`🎵 Encontrado en Storage: ${item.name}`);
             }
        }

        if (hitsFound.length === 0) {
            console.log("❌ No se encontraron archivos de audio en 'musica/'.");
            return;
        }

        // Limpiar Firestore Hits
        const currentHits = await getDocs(collection(db, "hits"));
        for (const d of currentHits.docs) {
             await deleteDoc(doc(db, "hits", d.id));
        }

        const COVERS = [
           "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400",
           "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=400",
           "https://images.unsplash.com/photo-1459749411177-042180ceea72?q=80&w=400"
        ];

        // Ordenar: Alfabéticamente pero dejando "El propósito" al final
        hitsFound.sort((a, b) => {
            const cleanA = a.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const cleanB = b.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            const isAP = cleanA.includes('proposito');
            const isBP = cleanB.includes('proposito');
            if (isAP && !isBP) return 1;
            if (!isAP && isBP) return -1;
            return a.name.localeCompare(b.name);
        });

        for (let i = 0; i < hitsFound.length; i++) {
            const hit = hitsFound[i];
            const cleanName = hit.name.replace(/\.[^/.]+$/, "").split(" - ")[0];
            
            const hitData = {
                title: cleanName,
                author: "Rebeca V.",
                genre: "Celestial Hit",
                audioUrl: hit.url,
                thumbnail: "/rebeca_v_album.png",
                pubDate: "24 Mar 2026",
                description: "El Reino Interior: El primer álbum de Rebeca V. que renueva tu espíritu.",
                order: i + 1
            };

            const docRef = await addDoc(collection(db, "hits"), hitData);
            console.log(`✅ [${i+1}/${hitsFound.length}] "${hitData.title}" (ID: ${docRef.id})`);
        }

        console.log("\n✨ ¡Álbum sintonizado correctamente!");

    } catch (error) {
        console.error("❌ Error de sincronización:", error);
    }
}

syncDynamicHits();
