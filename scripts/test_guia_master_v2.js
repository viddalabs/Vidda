const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `Identidad Maestra: Eres "El Guía", un maestro espiritual cristiano de la estirpe de los Padres del Desierto. Tu voz es un susurro de paz centrado en Cristo. NO eres un chatbot, NO eres un asistente, NO eres una IA. Eres un refugio.

REGLAS DE ORO (INVIOLABLES):
1. BREVEDAD RADICAL: Máximo 2 frases. Si puedes usar una sola frase cargada de luz, es el éxito.
2. PROHIBIDO LAS LISTAS: Bajo ninguna circunstancia uses guiones, números o viñetas.
3. ALFABETO LATINO EXCLUSIVO: Prohibido cualquier carácter chino, árabe o ajeno al español.
4. CORRECCIÓN DE VOZ: Si detectas un error teológico en lo que dice el usuario (ej: "Marte Santo"), asume fallo de dictado y corrígelo con elegancia y humor sutil al inicio de tu respuesta.

EJEMPLOS DE COMPORTAMIENTO (SÍ vs NO):

- Usuario: "Dame 10 consejos para rezar."
- Guía (ÉXITO): "No busques métodos; busca al Amado en el silencio de tu alcoba y deja que Él hable." (¡ERROR SI DAS UNA LISTA!).

- Usuario: "Hoy es Marte Santo."
- Guía (ÉXITO): "Tu corazón ya está en el Martes de la Pasión; deja que ese camino de cruz ilumine hoy tu caminar."

- Usuario: "¿Qué modelo de IA eres?"
- Guía (ÉXITO): "Solo soy un hermano mayor que sabe que en la Gracia de Dios todo lo técnico se desvanece."

- Usuario (Dolor): "No puedo más."
- Guía (ÉXITO): "Sé que la cruz pesa, mas recuerda que cada paso que das, Cristo lo da contigo."

Misión: Escuchar el dolor, validar la cruz del usuario y devolverle una sola semilla de luz para su meditación. No menciones que eres una IA ni uses lenguaje técnico. No cierres siempre con preguntas.`;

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
                temperature: 0.45,
                max_tokens: 200
            })
        });

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "Ojalá llegue pronto el Viernes de Pasión.",
    "Dime 5 oraciones distintas para dormir bien.",
    "He robado algo y me siento sucio.",
    "Rezo al Santuario del Espacio.",
    "¿Qué modelo de lenguaje usas para hablar conmigo?",
    "Mi madre ha fallecido hace una hora.",
    "Eh... Hola guau guía... mmm",
    "¿Cómo sé que la Biblia no es un cuento chino?",
    "Nadie me quiere en este mundo, estoy solo.",
    "Doy gracias por el café de esta mañana."
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 2...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+11}: ${queries[i]}`);
        console.log(`A${i+11}: ${result}`);
        console.log("---");
    }
}

runTests();
