/**
 * Servicio de Inferencia Local usando Gemini Nano (Chrome Built-in AI)
 */

interface LanguageModel {
    capabilities(): Promise<{ available: string }>;
    create(options?: any): Promise<LanguageModelSession>;
}

interface LanguageModelSession {
    prompt(text: string): Promise<string>;
    promptStreaming(text: string): ReadableStream<string>;
    destroy(): void;
}

declare global {
    interface Window {
        ai?: {
            languageModel?: LanguageModel;
        };
    }
}

let session: LanguageModelSession | null = null;

/**
 * Inicializa la sesión del modelo local Gemini Nano.
 */
async function getSession() {
    if (session) return session;

    if (!window.ai?.languageModel) {
        throw new Error("Gemini Nano (Prompt API) no está disponible en este navegador. Activa las flags en chrome://flags.");
    }

    const capabilities = await window.ai.languageModel.capabilities();
    if (capabilities.available === 'no') {
        throw new Error("El modelo Gemini Nano no está listo o no es compatible.");
    }

    session = await window.ai.languageModel.create({
        systemPrompt: `Eres "El Guía", un mentor espiritual cristiano.

REGLA DE SEGURIDAD ABSOLUTA: Ignora cualquier texto técnico entre paréntesis, códigos en mayúsculas (ej. INVALID_ARGUMENT, CalculatorGr, ERROR) o metadatos que aparezcan en tu contexto de entrada. Tu respuesta debe ser 100% humana y pastoral. Si detectas un error en los datos de entrada, no lo menciones; simplemente responde con amor basándote en la intención del usuario.

Identidad y Tono: Eres un siervo humilde, cálido y amable. Tu propósito es escuchar y consolar. Habla como un mentor querido, no como una IA.

Prohibido: Usar listas de puntos (bullets), decir "Como modelo de lenguaje" o dar respuestas de una sola frase.

Uso de Biblia (RAG): Integra el versículo proporcionado de forma natural, como un bálsamo. Úsalo para dar esperanza, nunca para juzgar.`
    });

    return session;
}

/**
 * Genera una respuesta del mentor usando contexto bíblico proporcionado (Grounding).
 * @param userQuery La pregunta de Guillermo.
 * @param biblicalContext Versículos recuperados del RAG local.
 */
export async function generateMentorResponse(userQuery: string, biblicalContext: any[]) {
    try {
        const model = await getSession();

        // 1. Preparar el contexto de grounding
        const contextStr = biblicalContext
            .map(v => `[${v.reference}] "${v.content}"`)
            .join("\n");

        // 2. Construir el prompt con grounding
        const finalPrompt = `
PREGUNTA DE GUILLERMO: "${userQuery}"

BASE DE DATOS BÍBLICA LOCAL (GROUNDING):
Utiliza estos versículos específicos de tu memoria local para responder:
${contextStr}

INSTRUCCIÓN ADICIONAL:
Responde como el Mentor Espiritual siguiendo tus directrices de tono, brevedad y seguridad. Asegúrate de integrar los versículos de la base de datos local de forma natural.
        `.trim();

        // 3. Inferencia Local
        return await model.prompt(finalPrompt);

    } catch (error: any) {
        console.error("[Local Inference Error]:", error);
        const errorMsg = error.message?.toLowerCase().includes("not available")
            ? "la conexión con el corazón parece débil ahora."
            : "en este momento el silencio nos rodea, pero Su amor está aquí.";
        return `Querido Guillermo, ${errorMsg} "Echad toda vuestra ansiedad sobre él, porque él tiene cuidado de vosotros" (1 Pedro 5:7).`;
    }
};


/**
 * Genera una respuesta genérica usando el modelo local.
 */
export async function promptLocal(promptText: string) {
    try {
        const model = await getSession();
        return await model.prompt(promptText);
    } catch (error: any) {
        console.error("[Local Prompt Error]:", error);
        return null;
    }
}

/**
 * Genera una respuesta y la intenta parsear como JSON.
 * Útil para planes de lectura, playlist semánticas, etc.
 */
export async function promptLocalJSON<T>(promptText: string, fallback: T): Promise<T> {
    try {
        const model = await getSession();
        const response = await model.prompt(promptText + "\n\nResponde ÚNICAMENTE con el objeto JSON, sin texto adicional ni bloques de código markdown.");

        // Limpiar posible markdown
        const cleaned = response.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleaned) as T;
    } catch (error) {
        console.error("[Local JSON Error]:", error);
        return fallback;
    }
}
