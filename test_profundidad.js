
const { generateSpiritualGuidance } = require('./services/geminiService');

async function runDeepTest() {
    console.log("--- INICIANDO TEST DE PROFUNDIDAD ESPIRITUAL (EL MECÁNICO) ---");
    
    let history = [];
    const userName = "Guillermo";
    
    const journey = [
        "Siento que mi fe es puro hábito, no fuego. Estoy cansado de repetir lo mismo.",
        "Pero el hábito me da seguridad. Tengo miedo de que si suelto el control, no quede nada.",
        "A veces dudo si Dios escucha o si solo hablo con mi propio eco en una habitación vacía.",
        "Entiendo que debo tomar control de mi 'sopa química'. ¿Cuál es el primer ajuste técnico que debo hacer hoy?"
    ];

    for (const step of journey) {
        console.log(`\n👤 Guillermo: "${step}"`);
        
        try {
            const response = await generateSpiritualGuidance(step, history, userName, null);
            console.log(`\n🦅 El Guía: "${response}"`);
            
            // Actualizar historial para mantener el contexto
            history.push({ role: 'user', text: step });
            history.push({ role: 'model', text: response });
            
        } catch (error) {
            console.error("Error en el test:", error);
        }
    }
    
    console.log("\n--- TEST FINALIZADO ---");
}

runDeepTest();
