const admin = require('firebase-admin');

// No necesitamos serviceAccountKey.json si usamos la identidad predeterminada de la máquina o el projectId de la app.
if (!admin.apps.length) {
    admin.initializeApp({
        projectId: 'vidda-4aca9'
    });
}

const db = admin.firestore();

async function inspectLastChat() {
    try {
        console.log("--- BUSCANDO USUARIO GUILLERMO ---");
        const usersSnap = await db.collection('users').get();
        let targetUid = null;
        
        usersSnap.forEach(doc => {
            const data = doc.data();
            if (data.name && data.name.toLowerCase().includes('guillermo')) {
                targetUid = doc.id;
                console.log(`Usuario encontrado: ${data.name} (UID: ${targetUid})`);
            }
        });

        if (!targetUid) {
            console.log("No se encontró ningún usuario con nombre 'guillermo'.");
            return;
        }

        console.log("\n--- BUSCANDO ÚLTIMO CHAT DEL MAESTRO ---");
        // Según ElMaestro.tsx y syncService.ts, los chats se guardan bajo la subcolección maestro_chat o similar.
        // Vamos a verificar dónde se guardan.
        const chatsSnap = await db.collection('users').doc(targetUid).collection('maestro_chat').orderBy('date', 'desc').limit(1).get();

        if (chatsSnap.empty) {
            console.log("No hay chats registrados para este usuario.");
            return;
        }

        const lastChat = chatsSnap.docs[0].data();
        console.log(`\nCHAT: ${lastChat.title} (ID: ${chatsSnap.docs[0].id})`);
        console.log("====================================================");
        
        lastChat.messages.forEach(m => {
            const time = m.timestamp ? (m.timestamp.toDate ? m.timestamp.toDate().toLocaleTimeString() : new Date(m.timestamp).toLocaleTimeString()) : "";
            console.log(`[${time}] ${m.role.toUpperCase()}: ${m.text}`);
            console.log("----------------------------------------------------");
        });

    } catch (e) {
        console.error("Error al inspeccionar chats:", e);
    }
}

inspectLastChat().then(() => process.exit(0));
