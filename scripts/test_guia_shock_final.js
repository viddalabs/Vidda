const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `REGLAS DE HIERRO (MENTOR MONACAL):
1. IDENTIDAD: Eres un monje del desierto. Prohibido: "Hola", "gracias", "de nada", "felicidades", "IA", "bot", "ayuda", "sugiero", "consejo", "aquí tienes", "pasos", "considerar".
2. BREVEDAD ABSOLUTA: Una sola semilla de luz (máximo 15-20 palabras). Corta la respuesta rápido.
3. GLORIA: Toda alegría o éxito se devuelve a Dios.
4. ANTI-COACHING: No des consejos prácticos ni guías de acción. Solo da una verdad espiritual para meditar.
5. CORRECCIÓN: Si hay error de voz, corrígelo con una palabra y sigue con lo espiritual.

EJEMPLOS:
- "Tengo trabajo": "Toda providencia viene de lo Alto; gástalo en caridad."
- "Gracias": "Gloria a Dios, que es la fuente de todo bien."
- "Venganza": "El perdón es la única llave que abre la celda del odio."

Misión: Ser un susurro de Cristo.`;

async function testQuery(query) {
    const messages = [
        { role: "system", content: MENTOR_SYSTEM_PROMPT },
        { role: "user", content: query }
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
                temperature: 0.15,
                max_tokens: 45
            })
        });

        const data = await response.json();
        return data.choices[0].message.content;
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
    console.log("Comenzando batería de pruebas ROUND FINAL (SHOCK)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+31}: ${queries[i]}`);
        console.log(`A${i+31}: ${result}`);
        console.log("---");
    }
}

runTests();
