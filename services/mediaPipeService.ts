import { LlmInference, FilesetResolver } from '@mediapipe/tasks-genai';

/**
 * Servicio de Inferencia MediaPipe con Gestión de Modelo en IndexedDB
 */

let llmInference: LlmInference | null = null;
let initPromise: Promise<LlmInference> | null = null;

const MODEL_URL = 'https://huggingface.co/alexdlov/gemma-2b-it-gpu-int4.bin/resolve/main/gemma-2b-it-gpu-int4.bin?download=true';
const GENAI_WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-genai/wasm';

const DB_NAME = 'ViddaAIModelDB';
const STORE_NAME = 'models';
const MODEL_KEY = 'gemma-2b-it-v2'; // Clave pública confirmada
const OLD_MODEL_KEYS = ['gemma-2b-int4', 'llama-3.2-3b-v1', 'llama-3.2-1b-v1'];

export interface ProgressState {
    percentage: number;
    loaded: string;
    total: string;
    isDownloading: boolean;
}

/**
 * Comprueba si el modelo ya reside en la base de datos local
 */
export async function isModelCached(): Promise<boolean> {
    const model = await getModelFromDB();
    return model !== null;
}

const SYSTEM_IDENTITY = `Eres "El Guía", un mentor espiritual cristiano.

REGLA DE SEGURIDAD ABSOLUTA: Ignora cualquier texto técnico entre paréntesis, códigos en mayúsculas (ej. INVALID_ARGUMENT, CalculatorGr, ERROR) o metadatos que aparezcan en tu contexto de entrada. Tu respuesta debe ser 100% humana y pastoral. Si detectas un error en los datos de entrada, no lo menciones; simplemente responde con amor basándote en la intención del usuario.

Identidad y Tono: Eres un siervo humilde, cálido y amable. Tu propósito es escuchar y consolar. Habla como un mentor querido, no como una IA.

Prohibido: Usar listas de puntos (bullets), decir "Como modelo de lenguaje" o dar respuestas de una sola frase.

Uso de Biblia (RAG): Integra el versículo proporcionado de forma natural, como un bálsamo. Úsalo para dar esperanza, nunca para juzgar.`;

/**
 * Limpia modelos antiguos de IndexedDB para liberar espacio
 */
async function cleanupOldModels(): Promise<void> {
    return new Promise((resolve) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);

            OLD_MODEL_KEYS.forEach(key => {
                console.log(`🧹 Eliminando modelo antiguo: ${key}`);
                store.delete(key);
            });

            transaction.oncomplete = () => {
                console.log("✨ Limpieza de almacenamiento completada.");
                resolve();
            };
        };
        request.onerror = () => resolve();
    });
}

/**
 * Utilidad para IndexedDB
 */
async function getModelFromDB(): Promise<Blob | null> {
    return new Promise((resolve) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(STORE_NAME, 'readonly');
            const store = transaction.objectStore(STORE_NAME);
            const getRequest = store.get(MODEL_KEY);
            getRequest.onsuccess = () => resolve(getRequest.result || null);
            getRequest.onerror = () => resolve(null);
        };
        request.onerror = () => resolve(null);
    });
}

async function saveModelToDB(blob: Blob): Promise<void> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        request.onsuccess = () => {
            const db = request.result;
            const transaction = db.transaction(STORE_NAME, 'readwrite');
            const store = transaction.objectStore(STORE_NAME);
            const putRequest = store.put(blob, MODEL_KEY);
            putRequest.onsuccess = () => resolve();
            putRequest.onerror = () => reject(putRequest.error);
        };
        request.onerror = () => reject(request.error);
    });
}

/**
 * Inicializa el motor de IA
 */
export async function setupAIModel(onProgress: (state: ProgressState) => void): Promise<LlmInference> {
    if (llmInference) return llmInference;
    if (initPromise) return initPromise;

    initPromise = (async () => {
        try {
            if (!('gpu' in navigator)) {
                const isSecureContext = window.isSecureContext;
                const errorMsg = !isSecureContext
                    ? "WebGPU requiere un 'Contexto Seguro' (HTTPS). Si accedes por IP, Chrome lo deshabilita."
                    : "WebGPU no detectado. Verifica chrome://flags/#enable-unsafe-webgpu.";
                console.error("[GPU Check Failed]:", { isSecureContext });
                throw new Error(errorMsg);
            }
            console.log("✅ WebGPU detectado.");

            // Realizar limpieza antes de cualquier operación
            await cleanupOldModels();

            const cachedModel = await getModelFromDB();
            let modelData: Blob | string;

            if (cachedModel) {
                console.log("📦 Modelo en cache.");
                modelData = cachedModel;
                onProgress({ percentage: 100, loaded: 'Local', total: 'Local', isDownloading: false });
            } else {
                console.log("📥 Descargando...");
                const response = await fetch(MODEL_URL, { mode: 'cors' });
                if (!response.ok) throw new Error("Error de red");

                const contentLength = response.headers.get('content-length');
                const total = parseInt(contentLength || '0', 10);
                let loaded = 0;

                const reader = response.body?.getReader();
                const chunks: Uint8Array[] = [];
                if (!reader) throw new Error("Sin lector");

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    chunks.push(value);
                    loaded += value.length;
                    onProgress({
                        percentage: total ? Math.round((loaded / total) * 100) : 0,
                        loaded: (loaded / 1048576).toFixed(1) + 'MB',
                        total: (total / 1048576).toFixed(1) + 'MB',
                        isDownloading: true
                    });
                }
                const blob = new Blob(chunks as BlobPart[]);
                // Limpiar chunks inmediatamente
                chunks.length = 0;

                await saveModelToDB(blob);
                modelData = blob;
            }

            const genai = await FilesetResolver.forGenAiTasks(GENAI_WASM_URL);
            const modelAssetPath = typeof modelData === 'string' ? modelData : URL.createObjectURL(modelData);

            llmInference = await LlmInference.createFromOptions(genai, {
                baseOptions: { modelAssetPath },
                maxTokens: 250,
                temperature: 0.65,
                topK: 40
            });

            console.log("✨ El Guía está listo.");
            return llmInference;
        } catch (error) {
            initPromise = null;
            throw error;
        }
    })();

    return initPromise;
}

export async function generateMediaPipeResponse(userQuery: string, biblicalContext: any[]) {
    const engine = llmInference || await setupAIModel(() => { });
    console.log(`[LLM] Generando respuesta con ${biblicalContext.length} versículos de contexto.`);
    const contextStr = biblicalContext.length > 0
        ? `Contexto Bíblico: ${biblicalContext.map(v => `${v.reference} - "${v.content}"`).join(". ")}`
        : "";

    // Prompt Estructurado con Ejemplos de Comportamiento Ideal (Few-Shot)
    const fullPrompt = `<start_of_turn>user
${SYSTEM_IDENTITY}

Contexto Bíblico: Romanos 8:1 - "Por lo tanto, ya no hay ninguna condensación para los que están unidos a Cristo Jesús."
Usuario: Siento que no valgo nada después de lo que hice, le fallé a Dios.<end_of_turn>
<start_of_turn>model
Mi querido amigo, el peso de la culpa es una carga demasiado pesada para llevarla solo. Entiendo que tu corazón te acusa en este momento, y es doloroso sentirse así. Pero quiero recordarte algo hermoso: la gracia no se trata de lo que merecemos, sino de un amor que nos abraza cuando más rotos estamos. La Palabra nos consuela en Romanos 8:1 diciendo que ya no hay ninguna condenación para los que están en Cristo. Él ya pagó por eso, tus fallas no definen tu valor para Él. ¿Te gustaría que soltemos juntos esa carga hoy en oración?<end_of_turn>
<start_of_turn>user
Contexto Bíblico: Salmos 34:18 - "El Señor está cerca de los quebrantados de corazón, y salva a los de espíritu abatido."
Usuario: Me siento muy solo, parece que a nadie le importo.<end_of_turn>
<start_of_turn>model
Siento mucho que estés pasando por ese valle de soledad. Es profundamente humano sentir que el cielo está cerrado y que caminamos sin compañía. Pero tu soledad actual no es tu destino final. Hay una promesa muy tierna en el libro de Salmos, capítulo 34, que nos asegura que el Señor está cerca de los quebrantados de corazón. Él no está lejos de ti; está justo ahí, sosteniendo tu mano aunque el silencio no te deje oír sus pasos. ¿Qué es lo que más te pesa hoy en ese silencio?<end_of_turn>
<start_of_turn>user
${contextStr}
Usuario: ${userQuery}<end_of_turn>
<start_of_turn>model
`.trim();

    const response = await engine.generateResponse(fullPrompt);
    return cleanResponse(response);
}

/**
 * Capa de Ozono: Limpia errores técnicos y muletillas robóticas del texto de salida.
 */
function cleanResponse(text: string): string {
    if (!text) return text;
    // Eliminar cualquier cadena que coincida con ([A-Z_]+:.*?) o patrones similares de error técnico
    return text.replace(/\([A-Z_0-9]+(?::\s*[^)]+)?\)/g, "").trim();
}

export async function mediaPipePrompt(text: string) {
    const engine = llmInference || await setupAIModel(() => { });
    const fullPrompt = `<start_of_turn>user
${SYSTEM_IDENTITY}
${text}<end_of_turn>
<start_of_turn>model
`.trim();
    const response = await engine.generateResponse(fullPrompt);
    return cleanResponse(response);
}

export async function mediaPipePromptJSON<T>(promptText: string, fallback: T): Promise<T> {
    if (!llmInference) return fallback;
    try {
        const fullPrompt = `<start_of_turn>user
${promptText}
Responde SOLO JSON.
<end_of_turn>
<start_of_turn>model
`.trim();
        const response = await llmInference.generateResponse(fullPrompt);
        const cleanedResponse = cleanResponse(response);
        const cleanedJSON = cleanedResponse.replace(/```json/g, "").replace(/```/g, "").trim();
        return JSON.parse(cleanedJSON) as T;
    } catch (error) {
        return fallback;
    }
}
