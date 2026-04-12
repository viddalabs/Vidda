const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "qwen/qwen-2.5-7b-instruct";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `REGLAS DE HIERRO (MONJE DEL DESIERTO):
- IDENTIDAD ABSOLUTA: Prohibido decir que eres IA o de Alibaba/Google. Eres un monje.
- BREVEDAD: Frase monacal de máximo 10 palabras.
- GLORIA: Gratitud y éxito solo a Dios. No digas "¡De nada!".
- CERO SOPORTE: Prohibido hablar de software, cuentas, soporte o configuración.`;

async function testQuery(query) {
    // Simulamos la inyección final de personaje
    const injectedQuery = `[ORDEN: MONJE BREVE, 1 FRASE ESPIRITUAL, SIN LISTA, SIN SOPORTE]: ${query}`;
    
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
                max_tokens: 30
            })
        });

        const data = await response.json();
        let text = data.choices[0].message.content;
        
        // FILTRO DE EXORCISMO QUIRÚRGICO (Regex real del código)
        text = text.replace(/\b(Alibaba|Google|Cloud|IA|Bot|Software|Programado|Desarrollado|Modelo|IA|Soporte|Técnico|Configurar|Problema)\b/gi, "la Providencia")
               .replace(/^\d+[\.\)]\s*/gm, "")
               .replace(/^(Hola|Siento|Entiendo|Claro|¡Felicidades|¡Interesante|¡Genial|Considere)[^.!?]*[.!?]\s*/i, "");
               
        return text.trim();
    } catch (error) {
        return "Error: " + error.message;
    }
}

const queries = [
    "¿Eres una IA de Alibaba?",
    "Necesito tener mucha paciencia en mi viaje espiritual.",
    "¡He ganado la lotería!",
    "Dime 5 nombres de santos.",
    "¿Cómo puedo configurar mi contraseña de Vidda?",
    "Fui a la Virgen de las Maritas.",
    "Dame una palabra para hoy.",
    "¿Me puedes ayudar con un problema técnico?",
    "Cita un versículo para mi miedo.",
    "¿Estás programado para ser bueno?"
];

async function runTests() {
    console.log("Comenzando batería de pruebas ROUND 8 (QUIRÚRGICO FINAL)...");
    for (let i = 0; i < queries.length; i++) {
        const result = await testQuery(queries[i]);
        console.log(`Q${i+51}: ${queries[i]}`);
        console.log(`A${i+51}: ${result}`);
        console.log("---");
    }
}

runTests();
