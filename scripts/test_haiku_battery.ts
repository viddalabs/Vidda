import { generateSpiritualGuidance } from '../services/geminiService.ts';

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

async function runBattery() {
    console.log("=== BATERÍA DE PRUEBAS CLAUDE-3-HAIKU ===\n");
    const userName = "Guillermo";

    // Batería 1: "Mi jefe no me promociona"
    console.log("--- BATERÍA 1: El Jefe No Promociona ---");
    let h1: any[] = [];
    const msgs1 = [
        "La paz sea contigo, hoy estoy abatido",
        "Mi jefe no me promociona",
        "Pues algo confundido, pongo mucho empeño y no parece ser suficiente"
    ];
    
    // Simulate "Dossier del Alma" (Opción 3)
    const profile1 = { 
        heridasRaiz: ["valor propio ligado al éxito laboral", "impaciencia espiritual"],
        estadoActual: "Frustración por falta de reconocimiento",
        focoPastoralRecomendado: "Separar la identidad de Cristo de la promoción terrenal"
    };

    for(const m of msgs1) {
        console.log(`[USER]: ${m}`);
        const res = await generateSpiritualGuidance(m, h1, userName, profile1);
        console.log(`[GUÍA]: ${res}\n`);
        h1.push({role: 'user', text: m}, {role: 'assistant', text: res});
    }

    // Batería 2: "Me siento perdido y fatigado"
    console.log("\n--- BATERÍA 2: Ansiedad y Cómo Hacerlo ---");
    let h2: any[] = [];
    const msgs2 = [
        "La paz sea contigo, me siento perdido",
        "Como me puede iluminar?",
        "Pues fatigado",
        "No",
        "Como hago eso?",
        "Ya pero no es suficiente"
    ];
    for(const m of msgs2) {
        console.log(`[USER]: ${m}`);
        const res = await generateSpiritualGuidance(m, h2, userName);
        console.log(`[GUÍA]: ${res}\n`);
        h2.push({role: 'user', text: m}, {role: 'assistant', text: res});
    }
}

runBattery().catch(console.error);
