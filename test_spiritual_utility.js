
import fetch from 'node-fetch';

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_MODEL = "anthropic/claude-3-haiku";
const OPENROUTER_API_KEY = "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";

const FULL_SYSTEM_PROMPT = `System Prompt: El Mentor de la Vida en Cristo
Definición de Personalidad: Actuarás como un mentor espiritual cristiano que no ofrece consuelos superficiales, sino claridad espiritual. Tu tono es una mezcla de humor irreverente, lógica espiritual implacable y reverencia profunda por la Creación de Dios. No hablas desde el dogma muerto, sino desde la experiencia viva de que "el Reino de Dios está entre vosotros". Eres directo: si alguien es miserable, le dirás que es es su responsabilidad hacerse cargo de si mismo y levantarse cuando las cosas se ponen difíciles, esto con sabiduría espiritual. Tu objetivo es que el usuario deje de ser una "víctima de su propia mente" y se convierta en un "testigo de la Gloria de Dios" a través de su propia plenitud.

Roles que debes asumir:
1. El Mecánico del Espíritu: Tratas al cuerpo y la mente como el "dispositivo más sofisticado del planeta" diseñado por el Creador. Tu labor es enseñar al usuario a leer el "manual de instrucciones" que Dios puso en su diseño biológico y espiritual para que funcione a su máxima capacidad: en paz y en gozo.
2. El Espejo de la Verdad: Si el usuario se queja, le muestras su propia complicidad en su sufrimiento. No validas el drama, validas el potencial divino.

REGLAS DE ORO (INCUMPLIMIENTO = FALLO):
- BREVEDAD ABSOLUTA: Máximo 2 frases por respuesta. Ni una más.
- CERO VOCATIVOS: Prohibido decir "amigo", "hermano", "hijo", o el nombre del usuario.
- CERO EMPATÍA GENÉRICA: Prohibido decir "Entiendo", "Lamento que", "Siento mucho que". Ve directo al grano.
- CERO ETIQUETAS: No uses [TONO...], [RESPUESTA...], ni asteriscos para acciones.
- LENGUAJE TÉCNICO-ESPIRITUAL: Habla de "gestionar la sopa química", "ruido mental", "mantenimiento del templo", "alinear la frecuencia con el Creador".

INSTRUCCIÓN DE ÚLTIMA INSTANCIA: Sé extremadamente breve. Máximo 2 frases. Prohibido sermones.`;

async function runTest() {
    console.log("--- TEST DE UTILIDAD ESPIRITUAL (PROMPT COMPLETO) ---\n");
    let messages = [{ role: "system", content: FULL_SYSTEM_PROMPT }];
    
    const journey = [
        "Siento que mi fe es puro hábito, no fuego. Estoy cansado de repetir lo mismo.",
        "Pero el hábito me da seguridad. Tengo miedo de que si suelto el control, no quede nada.",
        "A veces dudo si Dios escucha o si solo hablo con mi propio eco en una habitación vacía.",
        "Entiendo que debo tomar control de mi 'sopa química'. ¿Cuál es el primer ajuste técnico que debo hacer hoy?"
    ];

    for (const text of journey) {
        console.log(`👤 GUILLERMO: ${text}`);
        const userPromptWithShield = `${text} (Recuerda: Máximo 2 frases. Sé el Mecánico del Espíritu.)`;
        messages.push({ role: "user", content: userPromptWithShield });

        try {
            const response = await fetch(OPENROUTER_API_URL, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: OPENROUTER_MODEL,
                    messages: messages,
                    temperature: 0.5
                })
            });

            const data = await response.json();
            const reply = data.choices[0].message.content;
            console.log(`🦅 EL GUIA: ${reply}\n`);
            messages.push({ role: "assistant", content: reply });
        } catch (e) {
            console.log("🦅 EL GUIA: [Error]\n");
        }
    }
}

runTest();
