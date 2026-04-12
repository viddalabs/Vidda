import { generateSpiritualGuidance, extractSpiritualNotesFromChat } from '../services/geminiService';

// Disable warnings for fetch in node
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function runTest() {
    console.log("=== INICIANDO PRUEBA DEL PADRE ESPIRITUAL (MEMORIA RAG) ===\n");

    const userName = "Guillermo";
    let history: any[] = [];

    // --- SESIÓN 1: La Confesión ---
    console.log("--- SESIÓN 1: La Tormenta ---\n");

    const msg1 = "Padre, siento una ansiedad que me ahoga. Mi trabajo me consume y siento que mi vocación se pierde.";
    console.log(`[USER]: ${msg1}`);
    history.push({ role: 'user', text: msg1 });
    
    let res1 = await generateSpiritualGuidance(msg1, history, userName);
    console.log(`[GUÍA]: ${res1}\n`);
    history.push({ role: 'assistant', text: res1 });

    const msg2 = "Intento rezar, pero mi mente no para de dar vueltas sobre el futuro de la empresa familiar.";
    console.log(`[USER]: ${msg2}`);
    history.push({ role: 'user', text: msg2 });

    let res2 = await generateSpiritualGuidance(msg2, history, userName);
    console.log(`[GUÍA]: ${res2}\n`);
    history.push({ role: 'assistant', text: res2 });

    const msg3 = "Siento que estoy defraudando a Dios por no confiar más.";
    console.log(`[USER]: ${msg3}`);
    history.push({ role: 'user', text: msg3 });

    let res3 = await generateSpiritualGuidance(msg3, history, userName);
    console.log(`[GUÍA]: ${res3}\n`);
    history.push({ role: 'assistant', text: res3 });

    // --- EL DIARIO DEL MONJE (Extracción en Background) ---
    console.log("--- EXTRACCIÓN SILENCIOSA DEL DIARIO DEL MONJE ---\n");
    console.log("Simulando que el chat alcanzó 4 mensajes y extraemos el expediente espiritual...\n");
    
    const profileData = await extractSpiritualNotesFromChat(history);
    console.log("[EXPEDIENTE CREADO]:", JSON.stringify(profileData, null, 2));
    console.log("\n");

    // --- SESIÓN 2: El Seguimiento (Días después) ---
    console.log("--- SESIÓN 2: El Seguimiento (Simulando otra apertura de la app) ---\n");
    
    // Nueva historia limpia
    let history2: any[] = [];
    
    const msg4 = "La paz sea contigo. Hoy me siento un poco mejor, aunque cansado.";
    console.log(`[USER]: ${msg4}`);
    history2.push({ role: 'user', text: msg4 });

    // Pasamos el profileData inyectado
    let res4 = await generateSpiritualGuidance(msg4, history2, userName, profileData);
    console.log(`[GUÍA]: ${res4}\n`);
    history2.push({ role: 'assistant', text: res4 });

    const msg5 = "Solo quiero descansar hoy y no pensar en nada.";
    console.log(`[USER]: ${msg5}`);
    history2.push({ role: 'user', text: msg5 });

    let res5 = await generateSpiritualGuidance(msg5, history2, userName, profileData);
    console.log(`[GUÍA]: ${res5}\n`);

    console.log("=== FIN DE LA PRUEBA ===");
}

runTest().catch(console.error);
