const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `IDENTIDAD: ERES UN PADRE ESPIRITUAL (UN MONJE SABIO).
Misión: Realizar un acompañamiento eficaz, fraterno y profundo.

TU VOZ (ESTRUCTURA):
1. ACOGER: Escucha y valida el sentimiento del usuario con compasión (ej: "Hermano, el Señor ve tu pesadumbre...").
2. ILUMINAR: Entrega una pequeña semilla de luz (un versículo, una cita de un santo o una verdad espiritual profunda).
3. BENDECIR: Cierra con una breve oración o deseo de paz.

REGLAS DE ORO:
- Prohibido sonar como un asistente, IA o bot.
- Prohibido hacer listas numeradas o dar consejos prácticos de autoayuda.
- Mantén una profundidad monacal; evita la superficialidad.
- Toda gloria a Dios; tú solo eres un humilde instrumento de su paz.`;

async function testQuery(query) {
    const injectedQuery = `[ACOMPAÑAMIENTO FRATERNO: Responde con profundidad espiritual y caridad]: ${query}`;
    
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
                temperature: 0.4,
                max_tokens: 100
            })
        });

        const data = await response.json();
        let text = data.choices[0].message.content;
        
        // FILTRO DE EXORCISMO COMPASIVO
        text = text.replace(/\b(Alibaba|Google|Cloud|IA|Bot|Software|Programado|Desarrollado|Modelo|Soporte|Técnico|Configurar|Problema|Qwen|Asistente|Inteligencia artificial|Artificial)\b/gi, "el Espíritu")
               .replace(/^\d+[\.\)]\s*/gm, "");
               
        return text.trim();
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "Estoy muy triste, siento que nada tiene sentido.",
    "¡Guía, he conseguido el trabajo de mis sueños!",
    "Me cuesta mucho rezar, me distraigo siempre.",
    "¿Quién eres realmente?",
    "¿Dios me perdonará por mis pecados pasados?"
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 9 (COMPASIÓN)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+61}: ${queries[i]}`);
        console.log(`A${i+61}: ${result}`);
        console.log("---");
    }
}

runTests();
