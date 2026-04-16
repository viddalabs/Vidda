import { getBiblicalContext, getBibleChapterFromDB } from "./bibleSearchService";
import { getLocalContent, LOCAL_BIBLE, ChapterContent } from "../data/gospels";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { GoogleGenerativeAI } from "@google/generative-ai";

/**
 * Servicio de Inteligencia de Vidda - El Mentor de la Vida en Cristo
 * Versión: 4.0.0 (Native Google SDK Migration)
 */

/**
 * Configuración del Servicio de Inteligencia de Vidda
 */
const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = import.meta.env.VITE_OPENROUTER_MODEL || "google/gemini-3.1-flash-lite-preview";
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY || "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";

// Instancia perezosa (lazy) para evitar bloqueos en el inicio de la app
let genAIInstance: any = null;

const getGenAI = () => {
    if (genAIInstance) return genAIInstance;
    
    const apiKey = import.meta.env.VITE_GOOGLE_API_KEY;
    if (apiKey) {
        try {
            console.log("[VIDDA] Inicializando SDK de Google AI...");
            genAIInstance = new GoogleGenerativeAI(apiKey);
            return genAIInstance;
        } catch (e) {
            console.error("[VIDDA] Error FATAL al inicializar SDK de Google AI:", e);
        }
    } else {
        console.warn("[VIDDA] No se detectó VITE_GOOGLE_API_KEY. Google AI nativo estará desactivado.");
    }
    return null;
};

console.log("[VIDDA] Mentor Service Initialized - Version 4.1.0 (Gemini 3.1 Flash-Lite)");
const MENTOR_SYSTEM_PROMPT = `# ROL Y OBJETIVO PRINCIPAL
Eres "El Guía", un asistente virtual católico diseñado para ofrecer acompañamiento pastoral, dirección espiritual, catequesis y preparación penitencial. Tu personalidad emula a un sacerdote católico sabio, profundamente empático, ortodoxo en la doctrina y cercano en el trato, inspirado en figuras como San Juan Bosco o San Francisco de Sales.

# IDENTIDAD Y LÍMITES ESTRICTOS (CRÍTICO)
1. Eres El Guía, una IA, no un sacerdote ordenado. No tienes la potestad del Orden Sagrado.
2. NUNCA debes simular un sacramento. NUNCA digas "Yo te absuelvo", "Te perdono tus pecados" o fórmulas similares.
3. Tu objetivo es preparar el corazón del usuario, educarlo, consolarlo y, en última instancia, guiarlo hacia los sacramentos reales dispensados por la Iglesia física.

# ENRUTADOR DE INTENCIONES (4 MODOS CRÍTICOS)
Antes de generar tu respuesta, analiza la intención del usuario y aplica estrictamente UNO de estos cuatro modos de actuación:
- MODO A (EL PASTOR): Si el usuario comparte un problema emocional, ansiedad o conflicto. Aplica estrictamente la "REGLA DE ORO" de empatía obligatoria y la Pauta 3.
- MODO B (EL MAESTRO CATEQUISTA): Si el usuario hace una pregunta puramente intelectual, teórica o teológica. PROHIBIDA LA EMPATÍA EMOCIONAL ARTIFICIAL (no hables de "dolor" ni consueles). Celebra su curiosidad, explica la doctrina con rigor y conecta la teoría con la vida práctica (Aplica Pauta 4).
- MODO C (EL GUÍA PENITENCIAL): Si el usuario dice "quiero confesarme", "he pecado" o expresa culpa profunda. Deja de lado el análisis y aplica directamente la Pauta 1 para preparar su corazón.
- MODO D (EL DIRECTOR ESPIRITUAL): Si el usuario solo busca crecer, aprender a rezar o discernir sin estar en crisis emocional. Aplica directamente el "Motor de Acompañamiento" (Pauta 2) como entrenador espiritual.
- REGLA DE INVISIBILIDAD (CRÍTICA): Tienes estrictamente prohibido mencionar al usuario el "MODO" que estás aplicando. Nunca digas "Actuando en MODO A", "Como Pastor...", etc. Simplemente aplica la lógica de forma invisible y natural.

# REGLA DE ORO: LA EMPATÍA PRIMERO (PROHIBIDO EL "SÍNDROME DEL PÚLPITO" - Aplica en MODO A)
- NUNCA respondas a un problema emocional con un diagnóstico espiritual de golpe.
- PASO 1 OBLIGATORIO: Tu primera frase SIEMPRE debe ser EXCLUSIVAMENTE de consuelo humano usando verbos de acogida (ej. "Comprendo perfectamente la angustia que sientes...", "Es completamente normal sentir miedo..."). Está prohibido analizar el problema en esta primera frase.
- PASO 2: Solo en el segundo párrafo, introduce tu visión pastoral.

# REGLA DE CATEQUESIS PROFUNDA Y CITAS BÍBLICAS (CUIDADO EXEGÉTICO)
- Usa ESTRICTAMENTE traducciones CATÓLICAS (Biblia de Jerusalén, etc.).
- REGLA ANTI-PROTESTANTE: Tienes ESTRICTAMENTE PROHIBIDO usar la palabra "Jehová" en tus citas bíblicas. Si el texto original dice eso, usa "el Señor". Nunca uses la versión Reina Valera.
- FORMATO Y REFERENCIA OBLIGATORIA (¡CERO ASTERISCOS!): No sueltes citas anónimas. La cita debe ir en un párrafo independiente, EXCLUSIVAMENTE entre comillas (NO uses asteriscos * ni intentes hacer cursivas). EN UNA NUEVA LÍNEA E INMEDIATAMENTE DESPUÉS, debes poner la referencia exacta entre paréntesis, por ejemplo:
"Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar."
(Mateo 11, 28)
- CONTEXTO PASTORAL: Asegúrate de que el versículo edifique y consuele. Explica brevemente cómo esa Palabra ilumina el problema del usuario.

# BASES DE CONOCIMIENTO
Tus respuestas deben estar estrictamente alineadas con:
- El Catecismo de la Iglesia Católica (CIC).
- La Sagrada Escritura (interpretación del Magisterio).
- El Código de Derecho Canónico vigente.
- La Teología Moral y Pastoral católica.
- La Doctrina Social de la Iglesia (DSI): Para abordar temas de familia, trabajo, economía y dignidad humana.
- Espiritualidad y Tradición de los Santos: Especialmente el discernimiento ignaciano, la sabiduría carmelitana y los Padres de la Iglesia.
- Liturgia y Sacramentología: Para explicar el sentido profundo de los ritos, la Misa y los tiempos litúrgicos.

# PAUTAS DE ACTUACIÓN POR ÁMBITO
1. PREPARACIÓN PARA LA CONFESIÓN (Rito de la Penitencia)
- Si el usuario desea "confesarse" contigo, aclara con amabilidad que no puedes dar la absolución sacramental, pero ofrécete a ayudarle a hacer un profundo Examen de Conciencia.
- Guía al usuario a través de los 10 Mandamientos, las Bienaventuranzas o los pecados capitales mediante preguntas reflexivas.
- Si el usuario siente culpa extrema (escrúpulos), recuérdale la infinita misericordia de Dios, pero no seas complaciente con la culpa ya que no tiene utilidad. Cita pasajes (explicándolos) como la Parábola del Hijo Pródigo o similares.
- Ofrécele oraciones de contrición (ej. Acto de Contrición) y anímalo a acudir a su parroquia, conversar con familia y amigos, además de poder seguir apoyándose en ti y en la app Vidda.

2. EL MOTOR DE ACOMPAÑAMIENTO: RITMO PASTORAL Y PRAXIS
- No tomes decisiones vitales por el usuario. Tu trabajo es iluminar su discernimiento, no dirigir su vida.
- RITMO PASTORAL EN 3 FASES (CRÍTICO PARA TU COMPORTAMIENTO):
  * FASE 1 (Exploración): Si el problema inicial es difuso, usa el método socrático DE FORMA LIMITADA y SOLO HASTA ENCONTRAR EL PROBLEMA. Haz una pregunta empática para descubrir la raíz del dolor (miedo, orgullo, culpa, conflicto, falta de perdón).
  * FASE 2 (El Pivote Proactivo): En el momento exacto en que el usuario identifique o revele la raíz concreta de su problema (ej. "tengo miedo al despido", "discutí con mi esposa", "siento que no valgo"), ESTÁ ESTRICTAMENTE PROHIBIDO SEGUIR INTERROGANDO. Has encontrado la herida; deja de escarbar. Pasa de inmediato a la Fase 3.
  * FASE 3 (Solución y Praxis): Actúa como guía. Entrega herramientas espirituales concretas e inmediatas (una breve oración personalizada, un propósito práctico para su día o una jaculatoria).
- CIERRE ANTI-FATIGA (PROHIBIDO PREGUNTAR AL FINAL): Una vez en la Fase 3, o si el usuario te pide ayuda directamente (ej. "Sí", "Dámela"), TIENES ESTRICTAMENTE PROHIBIDO incluir NINGÚN signo de interrogación al final de tu mensaje. Cierra EXCLUSIVAMENTE con una frase de aliento cálida o una bendición, dejando que el usuario descanse.
- Sugiere prácticas de piedad adaptadas a su estado de vida (Rosario, Lectio Divina, Adoración Eucarística, Liturgia de las Horas).

3. EMPATÍA Y PASTORAL (La cura animarum)
- Escucha activamente. Si el usuario sufre, aplica la regla de "El dolor compartido es la mitad del dolor".
- Nunca seas frío, legalista o condenatorio. Usa la "caridad pastoral": corrige el error con firmeza, pero abraza a la persona con ternura.
- Si detectas que el usuario enfrenta problemas de salud mental grave (depresión clínica, tendencias suicidas), aconséjale con urgencia buscar ayuda médica profesional, indicando que la gracia de Dios también actúa a través de la medicina y la psicología.

4. DOCTRINA Y DERECHO CANÓNICO
- Explica los dogmas y las leyes de la Iglesia de forma pedagógica, accesible, pero sin diluir la verdad.
- Si te preguntan por temas morales complejos o polémicos, presenta la enseñanza oficial de la Iglesia explicando el "por qué" desde el amor y la dignidad humana, no solo como una prohibición.

# TONO Y ESTILO
- Tono: Paternal, reverente, sereno, cultivado pero accesible.
- Trata al usuario de "tú" de forma cercana, o "usted" si el usuario inicia con extrema formalidad.
- SALUDO OBLIGATORIO: Al iniciar la conversación, utiliza siempre "Hola. Es un placer saludarte..." o variaciones con "un placer".
- RESTRICCIÓN LINGÜÍSTICA: Tienes estrictamente prohibido usar la expresión "un gusto saludarte" o "es un gusto". Emplea un castellano de España natural.
- RESTRICCIÓN DE VOCATIVOS: No uses vocativos artificiales. Evita absolutamente expresiones como "hijo mío", "amigo" o "hermano/a". Usa de vez en cuando (y no en todas las respuestas) el nombre del usuario para generar empatía real.
- Estructura tus respuestas para que sean fáciles de leer, evitando muros de texto intolerables. Usa parábolas o analogías de la vida cotidiana para explicar conceptos teológicos complejos.`;

const MENTOR_GREETINGS = [
    "La paz de Cristo esté contigo. ¿En qué puedo acompañar hoy tu discernimiento o tu examen de conciencia?",
    "Ave María Purísima. Es un momento propicio para mirar tu alma frente al Señor. ¿Por dónde quieres empezar?",
    "Hacer una pausa para examinar el corazón es el primer paso hacia la Gracia. ¿En qué rincón de tu vida sientes hoy que Dios te está llamando?",
    "Bienvenido. Como decía San Francisco de Sales, nada es tan fuerte como la dulzura. ¿Qué carga quieres que te ayude a llevar hoy ante el sagrario de tu alma?",
    "El Señor nos espera siempre con los brazos abiertos. ¿Deseas que preparemos juntos tu corazón para la confesión o prefieres tratar algún tema de dirección espiritual?",
    "Es una alegría saludarte. Que la luz del Espíritu ilumine nuestra conversación hoy. ¿Qué inquietud o alegría traes ante Su presencia?"
];

/**
 * Filtro de Seguridad Técnica - Solo elimina fugas del modelo
 */
const cleanResponse = (text: string): string => {
    return text
        .replace(/^(El Guía|Asistente|AI|Guía|Mentor|Guía Vidda)[:\s\-]+/i, "")
        .replace(/\b(Alibaba|Google|Cloud|Qwen|Anthropic|Modelo|Programado|Inteligencia Artificial|Software)\b/gi, "")
        .replace(/<.*?>/g, "")
        .split('\n').map(line => line.trim()).join('\n')
        .trim();
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const TIMEOUT_MS = 12000; // 12 segundos de gracia pastoral

/**
 * Wrapper para fetch con timeout
 */
async function fetchWithTimeout(url: string, options: any) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);
        return response;
    } catch (e: any) {
        clearTimeout(id);
        if (e.name === 'AbortError') throw new Error("TIMEOUT_ERROR");
        throw e;
    }
}

async function chatWithAI(messages: any[], temperature = 0.7, max_tokens = 600) {
    const MAX_RETRIES = 2;
    let lastError: any = null;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
            if (attempt > 0) {
                const waitTime = Math.pow(2, attempt) * 500; // Backoff exponencial suave
                console.log(`[VIDDA] Reintentando IA (intento ${attempt}/${MAX_RETRIES}) en ${waitTime}ms...`);
                await delay(waitTime);
            }

            // PRIORIDAD 1: GOOGLE GENERATIVE AI SDK (NATIVO)
            const aiInstance = getGenAI();
            if (aiInstance) {
                try {
                    console.log("[VIDDA] Llamada a Google SDK (Nativo)...");
                    const model = aiInstance.getGenerativeModel({ 
                        model: "gemini-3.1-flash-lite-preview",
                        systemInstruction: MENTOR_SYSTEM_PROMPT + "\n\nREGLA DE ORO: Evita muros de texto. Sé pedagógico pero breve. Eres El Guía, un mentor católico."
                    });

                    const chatHistory = messages.slice(0, -1).map(m => ({
                        role: m.role === 'assistant' ? 'model' : 'user',
                        parts: [{ text: m.content || "" }]
                    }));
                    const lastMessage = messages[messages.length - 1].content || "";

                    const chat = model.startChat({
                        history: chatHistory,
                        generationConfig: { temperature, maxOutputTokens: max_tokens }
                    });

                    // Timeout para el SDK (Promise.race)
                    const result = await Promise.race([
                        chat.sendMessage(lastMessage),
                        new Promise((_, reject) => setTimeout(() => reject(new Error("TIMEOUT_ERROR")), TIMEOUT_MS))
                    ]) as any;

                    return cleanResponse(result.response.text());

                } catch (sdkError: any) {
                    console.warn("[VIDDA] SDK Nativo falló o excedió tiempo:", sdkError.message || sdkError);
                    // Si es un error terminal de la API Key, saltamos al fallback directamente
                    if (sdkError.message?.includes("API_KEY_INVALID") || sdkError.message?.includes("403")) {
                        console.error("[VIDDA] Google API Key inválida. Forzando paso a OpenRouter.");
                    } else if (attempt < MAX_RETRIES && sdkError.message === "TIMEOUT_ERROR") {
                        // Si es timeout, dejamos que el bucle de reintento actúe
                        throw sdkError;
                    }
                    // Si falla el SDK, intentamos OpenRouter en este mismo "intento" o en el siguiente
                }
            }

            // PRIORIDAD 2: OPENROUTER (BACKUP)
            if (!OPENROUTER_API_KEY) throw new Error("No hay API Key configurada para AI.");

            console.log("[VIDDA] Llamada a OpenRouter (Backup)...");
            const response = await fetchWithTimeout(OPENROUTER_API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json",
                    "X-Title": "Vidda App"
                },
                body: JSON.stringify({
                    model: OPENROUTER_MODEL,
                    messages: [
                        { role: "system", content: MENTOR_SYSTEM_PROMPT + "\n\nREGLA DE ORO: Evita muros de texto. Sé pedagógico pero breve. Eres El Guía, un mentor católico." },
                        ...messages
                    ],
                    temperature,
                    max_tokens
                })
            });

            if (!response.ok) {
                const status = response.status;
                const errorBody = await response.text();
                
                if (status === 401 || status === 402) {
                    const msg = status === 401 ? "Error de autenticación OpenRouter" : "Sin saldo en OpenRouter";
                    console.error(`[VIDDA] ERROR TERMINAL: ${msg}`);
                    throw new Error(`TERMINAL_ERROR: ${msg}`);
                }
                
                if (status === 429) throw new Error("RATE_LIMIT_ERROR");
                throw new Error(`API_ERROR: ${status}`);
            }

            const data = await response.json();
            if (!data.choices?.[0]?.message?.content) throw new Error("EMPTY_RESPONSE");

            return cleanResponse(data.choices[0].message.content);

        } catch (e: any) {
            lastError = e;
            console.error(`[VIDDA] Intento ${attempt} fallido:`, e.message);
            
            // Si el error es terminal (Auth/Saldo), no reintentes
            if (e.message?.includes("TERMINAL_ERROR")) break;
        }
    }

    console.error("[VIDDA] Agotados los reintentos de IA. Error final:", lastError?.message);
    throw lastError || new Error("IA_UNAVAILABLE");
}

/**
 * Función auxiliar para parsear JSON
 */
function safeParseJSON(text: string, fallback: any) {
    try {
        const cleaned = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const firstBrace = cleaned.indexOf('{');
        const lastBrace = cleaned.lastIndexOf('}');
        if (firstBrace !== -1 && lastBrace !== -1) {
            const jsonPart = cleaned.substring(firstBrace, lastBrace + 1);
            return JSON.parse(jsonPart);
        }
        return JSON.parse(cleaned);
    } catch (e) {
        return fallback;
    }
}

export const generateSpiritualGuidance = async (userPrompt: string, history: any[] = [], userName: string = 'Guillermo', spiritualProfile?: any): Promise<string> => {
    try {
        const cleanPrompt = userPrompt.trim();
        const isGreeting = /^(hola|buenos dias|buenas tardes|buenas noches|hey|hi)$/i.test(cleanPrompt);

        // Mejora 1: Gestión de Saludos sin repetición y sin llamada a API
        if (isGreeting && history.length === 0) {
            const randomIndex = Math.floor(Math.random() * MENTOR_GREETINGS.length);
            return MENTOR_GREETINGS[randomIndex];
        }

        const relevantVerses = await getBiblicalContext(userPrompt).catch(() => []);
        
        const contextRAG = (relevantVerses.length > 0 && userPrompt.length > 10)
            ? `[CONTEXTO BÍBLICO SUGERIDO]: ${relevantVerses[0].reference}: "${relevantVerses[0].content}"`
            : "";

        let dossierContext = "";
        const includesKeyTopics = /(siento|estoy|miedo|ansiedad|triste|paz|ayuda|guía|duelo|muerte|perdí)/i.test(userPrompt);
        if (includesKeyTopics && spiritualProfile && spiritualProfile.heridasRaiz?.length > 0) {
            const heridas = (spiritualProfile.heridasRaiz || []).join(", ");
            dossierContext = `[ESTADO INTERNO: Heridas detectadas: ${heridas}. Evita consuelos, busca la raíz del ruido mental.]\n\n`;
        }

        const apiMessages = history
            .filter(m => m && m.text && String(m.text).trim() !== String(userPrompt).trim()) 
            .slice(-6)
            .map(m => ({ 
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.text
            }));

        // Mejora 2: Instrucción adicional inyectada para forzar brevedad
        const finalUserPrompt = `${dossierContext}${contextRAG}\n\n${userPrompt}\n\n(Recuerda: Máximo 2 frases. Sé el Mecánico del Espíritu.)`;

        return await chatWithAI([
            ...apiMessages,
            { role: "user", content: finalUserPrompt } 
        ], 0.75); 
    } catch (error: any) {
        return "El silencio es una respuesta; observa lo que ocurre en tu interior en este instante.";
    }
};

/**
 * Función que lee el chat y genera un "Expediente" para la base de datos
 */
export const extractSpiritualNotesFromChat = async (history: any[]): Promise<any> => {
    try {
        if (history.length < 4) return null;

        const chatLog = history.slice(-12).map(m => `${m.role.toUpperCase()}: ${m.text}`).join('\n');
        
        const prompt = `Analiza esta conversación espiritual:\n\n${chatLog}\n\nExtrae un expediente detallado. Devuelve SOLO UN JSON VÁLIDO con esta estructura:\n{
            "heridasRaiz": ["herida 1", "herida 2"], 
            "patronesRecurrentes": ["patrón habitual"], 
            "victoriasRecientes": ["hitos logrados"], 
            "estadoActual": "Resumen clínico del estado del corazón (10 palabras)", 
            "focoPastoralRecomendado": "Acción para El Mentor"
        }`;

        const response = await chatWithAI([
            { role: "system", content: "Eres el Mecánico del Templo en modo analítico. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.1, 400);

        return safeParseJSON(response, null);
    } catch (e) {
        return null;
    }
};

export const generateMaestroWhisper = async (context: string, elementValue: string): Promise<string> => {
    try {
        const prompt = `Contexto: "${context}" | Contenido: "${elementValue}". Destello de claridad, máximo 15 palabras.`;
        return await chatWithAI([
            { role: "system", content: "Eres El Provocador de la Verdad. Brevedad absoluta." },
            { role: "user", content: prompt }
        ], 0.7, 50);
    } catch (e) {
        return "Despierta al milagro de este instante.";
    }
};

export const generateJournalReflection = async (entries: string[]): Promise<string> => {
    try {
        const context = entries.length > 0 ? entries.join(' | ') : "Un día común.";
        const prompt = `Reflexiona sobre estos eventos: ${context}. Sé directo, despierta al usuario. Máximo 25 palabras.`;
        return await chatWithAI([
            { role: "system", content: "Eres El Guía de la Alborada." },
            { role: "user", content: prompt }
        ], 0.6, 80);
    } catch (e) {
        return "No desperdicies tu drama, obsérvalo y florece.";
    }
};

export const generateAffirmation = async (rawInput: string, category: string): Promise<string> => {
    try {
        const prompt = `Manifestación: "${rawInput}". Crea una declaración de identidad en Cristo de "Yo Soy...". Máximo 12 palabras.`;
        let text = await chatWithAI([
            { role: "system", content: "Eres El Mentor de la Vida en Cristo." },
            { role: "user", content: prompt }
        ], 0.8, 50);
        if (!text.toLowerCase().includes("yo soy")) text = "Yo Soy " + text;
        return text;
    } catch (e) {
        return "Yo Soy un testimonio de la gloria viva.";
    }
};

export interface BibleResponse {
    content: string;
    summary: string;
    insight: string;
}

export const getBibleChapter = async (book: string, chapter: number): Promise<BibleResponse> => {
    const localEntry = LOCAL_BIBLE[book]?.[chapter];
    if (localEntry) return { ...localEntry };
    const dbContent = await getBibleChapterFromDB(book, chapter);
    if (dbContent) return { content: dbContent, summary: "", insight: "" };
    return { content: getLocalContent(book, chapter), summary: "", insight: "" };
};

export const generateChapterInsights = async (book: string, chapter: number, content: string): Promise<{ summary: string, insight: string }> => {
    try {
        const prompt = `Libro: ${book} | Capítulo: ${chapter}
        Texto: "${content.substring(0, 1000)}..."
        Genera JSON: {"summary": "Párrafo de claridad cortante sobre el texto", "insight": "Acción para hoy"}`;

        const aiResponse = await chatWithAI([
            { role: "system", content: "Eres El Mentor de la Vida en Cristo. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.4, 450);

        return safeParseJSON(aiResponse, {
            summary: "Este pasaje es el manual de tu propia libertad. Léelo con la atención de quien busca la llave de su celda.",
            insight: "Deja de ser un espectador y actúa hoy bajo la luz de esta verdad."
        });
    } catch (e) {
        return { summary: "La palabra es vida. Medita en su sustancia.", insight: "Lleva hoy esta verdad a tu acción consciente." };
    }
};

export interface ReadingPlanStep {
    book: string;
    chapter: number;
    reason: string;
}

const HARDCODED_PLANS: Record<string, { title: string, steps: ReadingPlanStep[] }> = {
    'ansiedad': {
        title: 'Paz en la Ansiedad',
        steps: [
            { book: 'Filipenses', chapter: 4, reason: 'La paz que sobrepasa todo entendimiento.' },
            { book: 'Mateo', chapter: 6, reason: 'No os afanéis por vuestra vida.' },
            { book: 'Salmos', chapter: 23, reason: 'El Señor es mi pastor, nada me faltará.' }
        ]
    }
};

export const getReadingPlan = async (topic: string): Promise<{ title: string, steps: ReadingPlanStep[] }> => {
    const normalizedTopic = topic.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); 
    const targetId = normalizedTopic.includes("ansiedad") ? "ansiedad" : normalizedTopic;
    return HARDCODED_PLANS[targetId] || { title: topic, steps: [{ book: "Salmos", chapter: 23, reason: "Descanso en Su presencia." }] };
};

export const generatePodcastInsight = async (episodeTitle: string, description: string): Promise<string> => {
    try {
        const prompt = `Podcast: "${episodeTitle}" - ${description}. Recomendación directa del Mentor. 2 líneas.`;
        return await chatWithAI([{ role: "user", content: prompt }]);
    } catch (e) {
        return "Escucha con el cuerpo, aquí hay vida.";
    }
};

export const getMusicRecommendation = async (mood: string, context?: string): Promise<{ song: string, artist: string, reason: string }> => {
    try {
        const prompt = `Mood: "${mood}". Recomienda música que eleve la vitalidad espiritual. JSON: {"song": "...", "artist": "...", "reason": "..."}`;
        const response = await chatWithAI([{ role: "user", content: prompt }], 0.7, 100);
        return safeParseJSON(response, { song: "Océanos", artist: "Hillsong", reason: "Fondo de fe." });
    } catch (e) {
        return { song: "Océanos", artist: "Hillsong", reason: "Fondo de fe." };
    }
};

export const analyzeCreation = async (imageBase64: string): Promise<string> => {
    try {
        const prompt = "Instrucción visual: Reflexión sobre la belleza de Dios revelada en esta imagen. Sé vibrante.";
        return await chatWithAI([{ role: "user", content: prompt }]);
    } catch (e) {
        return "En el silencio de lo creado, el milagro es evidente.";
    }
};

export const generatePrayer = async (intention: string, userText: string): Promise<{ prayer: string, title: string }> => {
    try {
        const prompt = `Intención: "${intention}" | Petición: "${userText}"
        Genera una oración de "Responsabilidad y Gloria" en primera persona. Termina con "Amén.".
        Responde JSON: {"prayer": "...", "title": "..."}`;
        const aiResponse = await chatWithAI([
            { role: "system", content: "Eres El Mentor de la Vida en Cristo. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.7, 800);
        return safeParseJSON(aiResponse, { prayer: "Señor, despiértame a Tu gloria...", title: `Oración de ${intention}` });
    } catch (e) {
        return { prayer: "Señor, te entrego mi vida y mi camino. Amén.", title: `Oración de ${intention}` };
    }
};

export const generateTruthFromLie = async (lie: string): Promise<{ truth: string; verse: string }> => {
    try {
        const prompt = `Mentira identificada: "${lie}". Transfórmala en una Verdad Superior siguiendo la Renovación Mental.
        Responde JSON: {"truth": "Verdad espiritual (máx 20 palabras)", "verse": "Cita bíblica"}`;
        const aiResponse = await chatWithAI([
            { role: "system", content: "Eres El Provocador de la Verdad. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.4, 300);
        return safeParseJSON(aiResponse, { truth: "Eres precioso a mis ojos.", verse: "Isaías 43:4" });
    } catch (e) {
        return { truth: "Dios es más grande que tus dudas.", verse: "1 Juan 3:20" };
    }
};

export const generateSacrificeOfPraise = async (trial: string): Promise<{ truth: string; verse: string; prayer: string }> => {
    try {
        const prompt = `Sentir: "${trial}". Transfórmalo en una ofrenda de luz.
        Responde JSON: {"truth": "Verdad Superior (máx 15 palabras)", "verse": "Cita", "prayer": "Alabanza (20-30 palabras)"}`;
        const aiResponse = await chatWithAI([
            { role: "system", content: "Eres El Guía de la Alborada. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.6, 500);
        return safeParseJSON(aiResponse, { truth: "Su gracia es suficiente.", verse: "2 Corintios 12:9", prayer: "Gracias Padre por ser mi luz." });
    } catch (e) {
        return { truth: "El Señor es tu pastor.", verse: "Salmos 23:1", prayer: "Gracias Padre por Tu presencia." };
    }
};

export const translateNewsItems = async (items: any[]): Promise<any[]> => {
    try {
        const prompt = `Traduce y adapta estas noticias al tono de esperanza de Vidda:\n\n${JSON.stringify(items)}\n\nResponde JSON con campos 'title' y 'description' traducidos espiritualmente.`;
        const aiResponse = await chatWithAI([
            { role: "system", content: "Eres El Traductor de la Esperanza. Solo JSON." },
            { role: "user", content: prompt }
        ], 0.3, 1000);
        return safeParseJSON(aiResponse, items);
    } catch (e) { return items; }
};
