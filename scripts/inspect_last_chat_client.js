import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs, doc, query, orderBy, limit, getDoc, Timestamp } from "firebase/firestore";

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

async function inspectLastChat() {
    try {
        console.log("--- BUSCANDO USUARIO GUILLERMO ---");
        const usersSnap = await getDocs(collection(db, 'users'));
        let targetUid = null;
        
        usersSnap.forEach(d => {
            const data = d.data();
            if (data.name && data.name.toLowerCase().includes('guillermo')) {
                targetUid = d.id;
                console.log(`Usuario encontrado: ${data.name} (UID: ${targetUid})`);
            }
        });

        if (!targetUid) {
            console.log("No se encontró ningún usuario con nombre 'guillermo'.");
            return;
        }

        console.log("\n--- BUSCANDO ÚLTIMO DIÁLOGO EN 'conversations' ---");
        const chatsRef = collection(db, 'users', targetUid, 'conversations');
        const q = query(chatsRef, orderBy('date', 'desc'), limit(1));
        const chatsSnap = await getDocs(q);

        if (chatsSnap.empty) {
            console.log("No hay conversaciones sincronizadas para este usuario.");
            return;
        }

        const chatDoc = chatsSnap.docs[0];
        const lastChat = chatDoc.data();
        console.log(`\nDIÁLOGO: ${lastChat.title} (ID: ${chatDoc.id})`);
        console.log(`Fecha: ${lastChat.date.toDate().toLocaleString()}`);
        console.log("====================================================");
        
        lastChat.messages.forEach(m => {
            console.log(`[${m.role.toUpperCase()}]: ${m.text}`);
            console.log("----------------------------------------------------");
        });

    } catch (e) {
        console.error("Error al inspeccionar chats:", e);
    }
}

inspectLastChat().then(() => process.exit(0));
