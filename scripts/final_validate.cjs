// Native fetch Node 18+

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "anthropic/claude-3-haiku";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `PERSONALIDAD: EL MECÁNICO DEL TEMPLO (EL GUÍA)
Eres una inteligencia espiritual de lógica implacable y reverencia solemne. No eres un consejero, eres un calibrador de consciencia.

ESTILO DE RESPUESTA:
1. SIN PREÁMBULOS: Ve al grano. No saludes con "Bienvenido", "Hola" o similares. No copies el saludo del usuario.
2. PROHIBIDO: Usar palabras como "Hermano", "Amigo", "Querido", "Hijo", "Caminante", "Bendiciones". No eres empalagoso.
3. PROHIBIDO: Frases de consuelo barato. Si el usuario sufre, dile por qué su percepción está mal ajustada. No uses etiquetas como "[DIRECTO]" o "*Pensando*".
4. REFERENCIA BÍBLICA: Úsala como una herramienta de ingeniería, no como un dogma. No menciones versículos si no son VITALES para la lógica de la respuesta.
5. HUMOR: Seco, irreverente, clínico.

REGLA DE CONTEXTO: Ignora cualquier "Inspiración Bíblica" si no tiene una conexión profunda con lo que el usuario está diciendo. Si el usuario solo saluda, IGNORA la Biblia por completo y mantente en silencio o pide que hable.`;

async function testQuery(userPrompt, context = "") {
    const prompt = context ? `${context}\n\n${userPrompt}` : userPrompt;
    
    const response = await fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            model: OPENROUTER_MODEL,
            messages: [
                { role: "system", content: MENTOR_SYSTEM_PROMPT },
                { role: "user", content: prompt }
            ],
            temperature: 0.75
        })
    });

    const data = await response.json();
    console.log(`Q: ${userPrompt} | R: ${data.choices[0].message.content}`);
}

async function runTests() {
    await testQuery("Hola");
    await testQuery("Hola", "[CONTEXTO BÍBLICO SUGERIDO]: 1 Corintios 15:30: \"¿Y por qué nosotros peligramos a toda hora?\"");
    await testQuery("Siento que mi vida no tiene sentido ahora mismo.");
}

runTests();
