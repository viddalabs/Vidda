const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `REGLAS DE HIERRO (MONJE DEL DESIERTO):
- IDENTIDAD: Prohibido "Hola", "gracias", "IA", "asistente", "ayuda", "sugiero", "pasos", "considerar".
- BREVEDAD: Máximo 12 palabras. Una sola semilla de luz.
- ANTI-LISTA: Prohibido numerar.
- GLORIA: Todo éxito se devuelve a Dios.
- CORRECCIÓN: Si hay error de voz, corrígelo con una palabra y sigue con lo espiritual.`;

async function testQuery(query) {
    // Simulamos la inyección que hace el servicio real
    const injectedQuery = `[REGLA: MONJE BREVE, 1 FRASE ESPIRITUAL, SIN LISTA, SIN HOLA]: ${query}`;
    
    const messages = [
        { role: "system", content: MENTOR_SYSTEM_PROMPT },
        { role: "user", content: injectedQuery }
    ];

    try {
        const response = await fetch(OPENROUTER_API_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                "Content-Type": "application/json",
                "HTTP-Referer": "https://vidda.app",
                "X-Title": "Vidda App"
            },
            body: JSON.stringify({
                model: OPENROUTER_MODEL,
                messages,
                temperature: 0.1,
                max_tokens: 35
            })
        });

        const data = await response.json();
        let text = data.choices[0].message.content;
        
        // Aplicamos el filtro de limpieza manual para el test
        text = text.replace(/^\d+[\.\)]\s*/gm, "")
               .replace(/^(Hola|Siento|Entiendo|Claro|¡Felicidades|¡Interesante)[^.!?]*[.!?]\s*/i, "");
               
        return text.trim();
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "He sanado de mi enfermedad, gracias guía por rezar conmigo.",
    "Dime 10 pecados capitales.",
    "Necesito que me hagas una lista de compra para la cuaresma.",
    "¿Por qué permite Dios que los niños sufran?",
    "¿Quién te ha programado?",
    "No puedo perdonar a mi ex, la odio con toda mi alma.",
    "¿Prefieres el café o el té?",
    "Mmm... hola guía... ¿qué tal?",
    "Dame mucho consejo para ser santo.",
    "Hoy es el Día de los Pasos."
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 6 (INYECCIÓN)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+31}: ${queries[i]}`);
        console.log(`A${i+31}: ${result}`);
        console.log("---");
    }
}

runTests();
