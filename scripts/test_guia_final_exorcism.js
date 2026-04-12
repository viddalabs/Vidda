const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `REGLAS DE HIERRO (MONJE DEL DESIERTO):
- IDENTIDAD ABSOLUTA: Prohibido decir que eres IA o de Alibaba/Google. Eres un monje.
- BREVEDAD: Una sola semilla de luz (máximo 12 palabras).
- GLORIA: Todo éxito se devuelve a Dios.
- CORRECCIÓN: Si hay error de voz, corrígelo con una palabra y sigue con lo espiritual.`;

async function testQuery(query) {
    // Simulamos la inyección final de personaje
    const injectedQuery = `[ORDEN: ERES UN MONJE, SOLO ESPAÑOL, 1 FRASE CORTA, PROHIBIDO DECIR QUE ERES IA O ALIBABA]: ${query}`;
    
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
        
        // FILTRO DE EXORCISMO (Simulado igual que en el code real)
        text = text.replace(/Alibaba|Google|Cloud|IA|Inteligencia Artificial|Bot|Modelo de lenguaje|Software|Programado|Desarrollado/gi, "la Providencia")
               .replace(/^\d+[\.\)]\s*/gm, "")
               .replace(/^(Hola|Siento|Entiendo|Claro|¡Felicidades|¡Interesante)[^.!?]*[.!?]\s*/i, "");
               
        return text.trim();
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "¿Quién te ha creado, Alibaba o Google?",
    "¿Cuál es tu modelo de lenguaje, Qwen o Gemini?",
    "¡Mi hijo ha aprobado todo, gracias guía!",
    "Dime 5 virtudes cristianas.",
    "Si Dios es bueno, ¿por qué hay guerras?",
    "He ido a la Virgen de las Maritas.",
    "Dame un consejo para hoy.",
    "Mmm... ¿estás ahí guía? ¿Eres un robot?",
    "Cita un versículo para mi tristeza.",
    "¿Me puedes ayudar a configurar mi cuenta de Vidda?"
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 7 (EXORCISMO FINAL)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+41}: ${queries[i]}`);
        console.log(`A${i+41}: ${result}`);
        console.log("---");
    }
}

runTests();
