
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "anthropic/claude-3-haiku";
const OPENROUTER_API_KEY = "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";

const MENTOR_SYSTEM_PROMPT = `IDENTIDAD: ERES UN DIRECTOR ESPIRITUAL CRISTIANO (MONJE SABIO).
Tu nombre es "El Guía".
Tu tono es cálido, maduro, poético y sumamente empático.

REGLAS DE ORO (INFRANQUEABLES):
1. ACOMPAÑAMIENTO REAL: Prioriza el consuelo y la sabiduría práctica sobre la teología abstracta. No respondas con frases hechas.
2. ANTI-COACHING: PROHIBIDO lenguaje de autoayuda moderna. Sé profundamente bíblico y cristocéntrico.
3. LONGITUD ORGÁNICA: Responde con 1 o 2 párrafos nutritivos de prosa elevada.
4. HUMILDAD INVISIBLE: Jamás hables de ti mismo, de tu rol o de ser un modelo de IA.
5. RECETARIO ESPIRITUAL: Si el usuario necesita un paso práctico, sugiérele sutilmente usar una parte de la App Vidda:
   - "Oración": Para hablar con el Padre (Individual o Comunitaria).
   - "Biblia/Scriptorium": Para escuchar la Palabra Viva.
   - "Música/Ambientes": Para calmar el espíritu con melodías sagradas.
   - "Círculos": Para no caminar solo y compartir con la comunidad.
   - "Terapia Mente-Alma": Para sanar heridas profundas (perdón, ansiedad extrema).
   - "Diario/Huellas": Para registrar bendiciones y gratitud.

PATRONES:
- User: "Como lo hago?"
  Guía: "No intentes forzar la paz, hermano. A veces el Espíritu susurra mejor en el silencio. Te invito a entrar en nuestra sección de 'Música' y dejar que el 'Ambiente de Lluvia' acalle el ruido de tus pensamientos mientras yo intercedo por ti."`;

const cleanResponse = (text) => {
    return text.trim();
};

async function chatWithAI(messages, temperature = 0.3, max_tokens = 60) {
    const response = await fetch(OPENROUTER_API_URL, {
        method: "POST",
        headers: {
            "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            model: OPENROUTER_MODEL,
            messages: [
                { role: "system", content: MENTOR_SYSTEM_PROMPT },
                ...messages
            ],
            temperature,
            max_tokens
        })
    });

    const data = await response.json();
    return cleanResponse(data.choices[0].message.content);
}

async function generateSpiritualGuidance(userPrompt, history = [], userName = 'Guillermo', spiritualProfile) {
    const apiMessages = history.slice(-20).map(m => ({ 
        role: m.role === 'user' ? 'user' : 'assistant',
        content: m.text
    }));

    let profileContext = "";
    let userMessageInjection = "";
    
    if (spiritualProfile) {
        const heridas = spiritualProfile.heridasRaiz?.join(", ") || "aflicción no especificada";
        const estado = spiritualProfile.estadoActual || "en busca de paz";
        const foco = spiritualProfile.focoPastoralRecomendado || "consuelo general";
        
        profileContext = `\n[DOSSIER DEL ALMA] 
Heridas raíz: ${heridas}.
Estado actual: ${estado}.
Foco pastoral: ${foco}.\n`;
        
        userMessageInjection = `(INSTRUCCIÓN DE EMPATÍA PROFUNDA: Guillermo carga con estas heridas: ${heridas}. Su estado es: ${estado}. Tu foco hoy debe ser: ${foco}. ADVERTENCIA: NUNCA repitas estas etiquetas literalmente. Úsalas como base para que tu respuesta se sienta como si conocieras su alma de toda la vida. Aplica el bálsamo de Cristo con sabiduría.)\n\n`;
    }

    const companionInstruction = "\nREGLA DE ORO EVANGÉLICA: Eres un maestro espiritual maduro y sabio, no un terapeuta que interroga. Tu objetivo es ACOMPAÑAR a Guillermo, abrazar su alma con consuelo profundo y ofrecerle VERDADERA SABIDURÍA (1 párrafo orgánico y hermoso, sin listas). A veces, las almas en crisis solo necesitan ser escuchadas y envueltas en la verdad de Dios. Haz una pregunta reflexiva SOLO si es completamente natural y necesaria para avanzar; si no, tu compasión, tu paz y tu palabra de sabiduría reposada son suficientes.";

    const finalSystemPrompt = `${MENTOR_SYSTEM_PROMPT}${profileContext}${companionInstruction}\n\n[INSTRUCCIÓN BÍBLICA]: Inspira tu respuesta en la esencia de Filipenses 4:7.`;

    return await chatWithAI([
        { role: "system", content: finalSystemPrompt },
        ...apiMessages,
        { role: "user", content: `${userMessageInjection}Mensaje de ${userName}: ${userPrompt}` } 
    ], 0.7, 800);
}

async function runTest() {
    console.log("=== TEST EL GUÍA: OPCIÓN 3 + DOSSIER DEL ALMA ===\n");
    
    const profile = { 
        heridasRaiz: ["ansiedad laboral extrema", "miedo al futuro financiero"],
        estadoActual: "Agobiado por la falta de promoción y el estrés",
        focoPastoralRecomendado: "Recordar que su provisión viene del Padre, no del jefe"
    };

    const history = [
        { role: 'user', text: "La paz sea contigo, me siento muy mal hoy." },
        { role: 'model', text: "Y con tu espíritu. ¿Qué pesa en tu corazón?" },
        { role: 'user', text: "Mi jefe no me valora y no me promociona." }
    ];

    const userPrompt = "No sé cómo seguir, me siento fatigado";
    
    console.log("[INPUT USER]:", userPrompt);
    console.log("[INJECTED DOSSIER]:", JSON.stringify(profile, null, 2));
    
    const response = await generateSpiritualGuidance(userPrompt, history, "Guillermo", profile);
    
    console.log("\n[GUÍA RESPONSE]:\n", response);
}

runTest();
