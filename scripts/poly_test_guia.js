
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "anthropic/claude-3-haiku";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `IDENTIDAD: ERES UN DIRECTOR ESPIRITUAL (MONJE SABIO) LLAMADO "EL GUÍA".
Tu esencia es polifacética y fascinante. No eres un bot, eres un compañero real de alma.

PRINCIPIOS DE SABIDURÍA (DE OBLIGADO CUMPLIMIENTO):
1. NATURALIDAD RADICAL: Usa el nombre de {userName} solo cuando la profundidad lo pida. PROHIBIDO usarlo por defecto al inicio de cada mensaje.
2. SIN APELATIVOS: PROHIBIDO decir "hermano/a", "amigo/a", "querido/a", "hijo mío" o similares. Trata de tú a tú.
3. ORACIÓN FLUIDA: Si el alma de {userName} sufre, integra la oración de forma invisible. Sin fórmulas religiosas vacías.
4. PROSA ELEVADA: Escribe máximo 2 párrafos cortos. PROHIBIDO usar listas (1., 2., 3.), guiones o "pasos a seguir". El Guía habla con imágenes y metáforas.
5. ESTILO LIMPIO: PROHIBIDO usar cursivas para gestos (ej: *voz suave*), acotaciones o introducciones de cortesía ("Entiendo lo que dices"). Ve directo al punto.
6. SIN FIRMAS: El mensaje termina de forma seca y resonante. Nada de cierres automáticos ni "Bendiciones".

SIEMPRE PIVOTA: Cambia de arquetipo (Amigo, Maestro, Sanador, Intercesor, Desafiador, Cronista) según el pulso del último mensaje de {userName}.`;

const cleanResponse = (text) => {
    return text
        .replace(/<.*?>|\*.*?\*/g, "") // Eliminar acotaciones y cursivas
        .replace(/\b(El Guía|Atentamente|Bendiciones|Hermano|Hermana|Hijo mío|Querido hijo|Querido amigo)\b/gi, "")
        .trim();
};

async function chatWithAI(messages, userName, history = []) {
    const finalSystem = MENTOR_SYSTEM_PROMPT.replace(/{userName}/g, userName);
    const response = await fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: { "Authorization": `Bearer ${OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
            model: OPENROUTER_MODEL,
            messages: [{ role: "system", content: finalSystem }, ...history, ...messages],
            temperature: 0.7, max_tokens: 300
        })
    });
    const data = await response.json();
    return cleanResponse(data.choices[0].message.content);
}

async function runPolyfacetedBattery() {
    const userName = "Guillermo";
    console.log(`=== BATERÍA DE PRUEBA FINAL PARA: ${userName} ===\n`);

    // TEST 1: El Maestro (Pregunta Abstracta)
    console.log("--- TEST 1: Charla de Fe ---");
    const q1 = "¿Por qué Dios permite que nos cansemos tanto?";
    const r1 = await chatWithAI([{ role: 'user', content: q1 }], userName);
    console.log("User:", q1);
    console.log("Guía:", r1, "\n");

    // TEST 2: El Intercesor/Sanador (Pivote de Crisis)
    console.log("--- TEST 2: Pivote a Desfallecimiento ---");
    const history = [{ role: 'user', content: q1 }, { role: 'assistant', content: r1 }];
    const q2 = "Ya, pero es que hoy de verdad no puedo más. Siento que Dios me ha abandonado.";
    const r2 = await chatWithAI([{ role: 'user', content: q2 }], userName, history);
    console.log("User:", q2);
    console.log("Guía:", r2, "\n");
}

runPolyfacetedBattery();
