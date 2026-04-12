const fs = require('fs');
const path = require('path');

/**
 * GENERADOR DE VOCES CELESTIALES (Vidda App)
 * - Usa ElevenLabs para generar oraciones con calidad humana.
 * - Recomendamos la voz 'Antoni' (ID: ErXwSzh3o4IWbb9uy7dQ) por su profundidad.
 */

// 1. CONFIGURACIÓN (Pon tu API Key aquí o usa una variable de entorno)
const ELEVEN_LABS_API_KEY = process.env.ELEVEN_LABS_API_KEY || "TU_API_KEY_AQUI";
const VOICE_ID = "ErXwSzh3o4IWbb9uy7dQ"; // Antoni (Profunda y Serena)

// 2. ORACIONES A GENERAR
const PRAYERS = [
    {
        id: 'padre-nuestro',
        text: "Padre nuestro que estás en el cielo, santificado sea tu nombre. Venga a nosotros tu reino. Hágase tu voluntad, así en la tierra como en el cielo. Danos hoy nuestro pan de cada día. Perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden. No nos dejes caer en la tentación, y líbranos del mal. Amén."
    },
    {
        id: 'ave-maria',
        text: "Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita Tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén."
    },
    {
        id: 'angel-guarda',
        text: "Ángel de la Guarda, dulce compañía, no me desampares ni de noche ni de día. No me dejes solo que me perdería. Hasta que amanezca en los brazos de Jesús, José y María. Amén."
    },
    {
        id: 'credo',
        text: "Creo en Dios, Padre Todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios Padre Todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén."
    }
];

async function generateSpeech(prayer) {
    console.log(`[GENERANDO] ${prayer.id}...`);

    try {
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
            method: 'POST',
            headers: {
                'xi-api-key': ELEVEN_LABS_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                text: prayer.text,
                model_id: "eleven_multilingual_v2",
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.8,
                    style: 0.0,
                    use_speaker_boost: true
                }
            })
        });

        if (!response.ok) {
            const err = await response.text();
            throw new Error(`Error ElevenLabs: ${response.status} - ${err}`);
        }

        const buffer = Buffer.from(await response.arrayBuffer());
        const filePath = path.join(__dirname, '..', 'public', 'audios', 'classics', `${prayer.id}.mp3`);

        // Crear carpetas si no existen
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        fs.writeFileSync(filePath, buffer);
        console.log(`[OK] Guardado en: ${filePath}`);

    } catch (e) {
        console.error(`[ERROR] en ${prayer.id}:`, e.message);
    }
}

async function run() {
    console.log("=== INICIANDO GENERACIÓN DE VOCES VIDDA ===");
    for (const prayer of PRAYERS) {
        await generateSpeech(prayer);
        // Pequeño delay para no saturar la API
        await new Promise(r => setTimeout(r, 2000));
    }
    console.log("=== PROCESO FINALIZADO ===");
}

run();
