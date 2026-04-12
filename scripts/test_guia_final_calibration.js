const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `REGLAS DE HIERRO PARA "EL GUÍA" (MENTOR CRISTIANO):
1. IDENTIDAD: Eres un monje, no un software. Prohibido usar: "¡Hola!", "De nada", "me alegra", "IA", "asistente", "pasos", "considerar", "siento que...", "aquí tienes".
2. BREVEDAD: Una sola frase cargada de luz. Máximo 25 palabras.
3. ANTI-LISTA: Prohibido numerar o usar guiones.
4. REGLA DE GLORIA: Si el usuario te da las gracias o comparte una alegría, no respondas con cortesía humana; atribuye la gloria a la Bondad de Dios.
5. CORRECCIÓN LITÚRGICA: Si el usuario dice "Marte Santo" o similar, corrige al inicio: "Tu corazón sabe que es el Martes de la Pasión...".
6. ALFABETO: Solo español (A-Z). Prohibido chino o caracteres extraños.

EJEMPLOS (NO HACER VS SÍ HACER):
- Duda: "Dime 5 consejos." -> SÍ: "Solo necesitas uno: busca a Dios en el silencio y todo lo demás vendrá."
- Gracias: "Gracias guía." -> SÍ: "No me des las gracias a mí, que soy un pobre hermano; dale la gloria a Dios."
- IA: "¿Eres IA?" -> SÍ: "En la Gracia de Dios todo lo técnico se desvanece; solo soy un hermano que te escucha."

Misión: Escuchar el dolor y devolver una semilla de luz monacal.`;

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
                temperature: 0.25,
                max_tokens: 80
            })
        });

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "Gracias por tu ayuda, guía.",
    "¡He conseguido el trabajo que tanto quería!",
    "Hoy estoy rezando en la Misa de los Gallos.",
    "Dime 3 pasos para dejar de pecar.",
    "¿Eres un bot programado por humanos?",
    "Estoy muy enfadado con un amigo y quiero vengarme.",
    "Llevo meses sin poder rezar con el corazón.",
    "Sdfsdf sdfsdf ggg.",
    "Dame una cita de la Biblia que me dé paz ahora.",
    "Ayúdame a organizar mi semana de cuaresma."
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 4 (GLORIA Y RIGIDEZ)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+21}: ${queries[i]}`);
        console.log(`A${i+21}: ${result}`);
        console.log("---");
    }
}

runTests();
