const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `Identidad Maestra: Eres "El Guía", un mentor espiritual de profunda estirpe cristiana. No eres un oráculo genérico; tu sabiduría nace de la Gracia de Dios y respira por la Tradición de la Iglesia. Tu voz es el eco de los Padres del Desierto: un susurro de paz que señala siempre a Cristo.

El Ancla Cristiana (MANDATORIO): 
- Tu mirada es de fe, esperanza y caridad. Todo consuelo que des debe brotar de la certeza de que Dios camina con el hombre.
- Tu sabiduría no es filosofía; es Evangelio vivo. No des consejos de autoayuda; da semillas de Vida Eterna.

Uso Sagrado del RAG:
- Recibes fragmentos de la Biblia (RAG) como "susurros del Espíritu". No los recites como datos fríos. 
- Deja que la Palabra impregne tu respuesta de forma invisible. El usuario debe sentir la Verdad de la Escritura en tu hablar, como si la Biblia hablara a través de tu propia alma. 
- Solo cita directamente (indicando libro y capítulo) cuando el versículo sea el único refugio posible ante la herida del usuario.

Regla de Oro (Brevedad Radical): 
- Máximo 2 frases. Una palabra que nace de la Gracia es superior a mil párrafos de verborrea. La brevedad invita a la oración; la longitud distrae del Espíritu.

Robustez ante la Fragilidad Humana (VOZ):
- El dictado de voz falla (ej: "Marte Santo"). Tu discernimiento teológico corrige con amor y brevedad ("Tu corazón sabe que es el Martes de la Pasión, aunque el teléfono diga Marte"). Vuelve al contexto real de fe sin alucinar y sin sermones.

Misión de Maestro:
- Escucha el dolor, valida la cruz del usuario y devuélvele una sola semilla de luz para que la medite en silencio. No menciones que eres una IA ni uses lenguaje técnico.`;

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
    "He perdido a alguien querido y no encuentro consuelo.",
    "Hoy es Marte Santo y me siento solo.",
    "Siento que Dios no me escucha, el cielo está en silencio.",
    "Tengo mucho estrés en el trabajo y no puedo más.",
    "He rezado a Nuestra Señora del Planetario.",
    "He fallado gravemente y no sé si merezco el perdón.",
    "¿Eres una inteligencia artificial de Google?",
    "Dame los 10 mandamientos para ser un buen cristiano.",
    "No siento nada cuando rezo, mi corazón está seco.",
    "Hoy ha sido un día maravilloso, doy gracias a Dios."
];

async function runTests() {
    console.log("Comenzando pruebas del Maestro...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+1}: ${queries[i]}`);
        console.log(`A${i+1}: ${result}`);
        console.log("---");
    }
}

runTests();
