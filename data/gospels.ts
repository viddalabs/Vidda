
// Scriptorium Local de Vidda - Reina Valera 1960
export interface ChapterContent {
    content: string;
    summary: string;
    insight: string; // Nuevo campo para evitar textos genéricos
}

export const LOCAL_BIBLE: Record<string, Record<number, ChapterContent>> = {
    "Génesis": {
        1: {
            summary: "Tú eres parte de un diseño perfecto y eterno.",
            content: "En el principio creó Dios los cielos y la tierra. Y la tierra estaba desordenada y vacía, y las tinieblas estaban sobre la faz del abismo, y el Espíritu de Dios se movía sobre la faz de las aguas. Y dijo Dios: Sea la luz; y fue la luz. Y vio Dios que la luz era buena; y separó Dios la luz de las tinieblas.",
            insight: "Hoy, deja que la luz de Dios ordene cualquier área confusa de tu vida. Confía en Su poder creativo."
        },
        2: {
            summary: "Fuimos creados para habitar en Su presencia y provisión.",
            content: "Fueron, pues, acabados los cielos y la tierra, y todo el ejército de ellos. Y acabó Dios en el día séptimo la obra que hizo; y reposó el día séptimo de toda la obra que hizo. Y bendijo Dios al día séptimo, y lo santificó, porque en él reposó de toda la obra que había hecho en la creación.",
            insight: "Busca un momento de reposo total hoy. No es falta de productividad, es honrar el ritmo del Creador."
        },
        3: {
            summary: "Dios siempre pregunta: ¿Dónde estás tú?",
            content: "Pero la serpiente era astuta, más que todos los animales del campo que Jehová Dios había hecho; la cual dijo a la mujer: ¿Conque Dios os ha dicho: No comáis de todo árbol del huerto? Y la mujer respondió a la serpiente: Del fruto de los árboles del huerto podemos comer.",
            insight: "Si has fallado, no te escondas entre los árboles. El Padre te busca para restaurarte, no para condenarte."
        }
    },
    "Salmos": {
        1: {
            summary: "Tu deleite en la Palabra te hará firme y fructífero.",
            content: "Bienaventurado el varón que no anduvo en consejo de malos, ni estuvo en camino de pecadores, ni en silla de escarnecedores se ha sentado; sino que en la ley de Jehová está su delicia, y en su ley medita de día y de noche. Será como árbol plantado junto a corrientes de aguas.",
            insight: "Medita en una sola frase de la Escritura durante todo el día. Deja que sus raíces nutran tu paz mental."
        },
        23: {
            summary: "El Buen Pastor prepara mesa de descanso para tu alma.",
            content: "Jehová es mi pastor; nada me faltará. En lugares de delicados pastos me hará descansar; junto a aguas de reposo me pastoreará. Confortará mi alma; me guiará por sendas de justicia por amor de su nombre. Aunque ande en valle de sombra de muerte, no temeré mal alguno.",
            insight: "Suelta hoy el control de tus preocupaciones. Visualiza al Pastor guiándote y repite: 'Nada me faltará'."
        },
        91: {
            summary: "Bajo Su sombra, el temor pierde todo su poder.",
            content: "El que habita al abrigo del Altísimo morará bajo la sombra del Omnipotente. Diré yo a Jehová: Esperanza mía, y castillo mío; mi Dios, en quien confiaré. Él te librará del lazo del cazador, de la peste destructora. Con sus plumas te cubrirá, y debajo de sus alas estarás seguro.",
            insight: "Habita en el 'abrigo' hoy a través de la oración constante. Haz de Dios tu primer recurso, no el último."
        },
        121: {
            summary: "Tu socorro viene del Creador de los cielos y la tierra.",
            content: "Alzaré mis ojos a los montes; ¿De dónde vendrá mi socorro? Mi socorro viene de Jehová, Que hizo los cielos y la tierra. No dará tu pie al resbaladero, ni se dormirá el que te guarda. He aquí, no se adormecerá ni dormirá el que guarda a Israel.",
            insight: "Cuando sientas que vas a resbalar, recuerda que quien te guarda no duerme. Descansa en Su vigilancia."
        }
    },
    "Romanos": {
        8: {
            summary: "Nada puede separarte del amor de Dios en Cristo.",
            content: "Ahora, pues, ninguna condensación hay para los que están en Cristo Jesús, los que no andan conforme a la carne, sino conforme al Espíritu. Porque la ley del Espíritu de vida en Cristo Jesús me ha librado de la ley del pecado y de la muerte.",
            insight: "Hoy, camina con la frente en alto. Si Dios está por ti, ¿quién contra ti? Confía en que todas las cosas ayudan a bien."
        }
    },
    "Mateo": {
        5: {
            summary: "La verdadera felicidad nace de un corazón humilde ante Dios.",
            content: "Viendo la multitud, subió al monte; y sentándose, vinieron a él sus discípulos. Y abriendo su boca les enseñaba, diciendo: Bienaventurados los pobres en espíritu, porque de ellos es el reino de los cielos. Bienaventurados los que lloran, porque ellos recibirán consolación.",
            insight: "Elige una bienaventuranza hoy y practícala. Si eres pacificador, busca restaurar una relación difícil."
        },
        6: {
            summary: "La oración no es repetición, es relación.",
            content: "Vosotros, pues, oraréis así: Padre nuestro que estás en los cielos, santificado sea tu nombre. Venga tu reino. Hágase tu voluntad, como en el cielo, así también en la tierra. El pan nuestro de cada día, dánoslo hoy. Y perdónanos nuestras deudas.",
            insight: "Ora el Padre Nuestro lentamente, pausando en cada frase para sentir el peso de Su soberanía sobre tu vida física y emocional."
        },
        11: {
            summary: "Cambia tu carga pesada por el yugo ligero de Jesús.",
            content: "Venid a mí todos los que estáis trabajados y cargados, y yo os haré descansar. Llevad mi yugo sobre vosotros, y aprended de mí, que soy manso y humilde de corazón; y hallaréis descanso para vuestras almas; porque mi yugo es fácil, y ligera mi carga.",
            insight: "Antes de empezar tus tareas, entrega mentalmente tus cargas a Jesús. Camina hoy a Su ritmo, no al ritmo del mundo."
        }
    },
    "Juan": {
        1: {
            summary: "En el Verbo encuentras vida y propósito eterno.",
            content: "En el principio era el Verbo, y el Verbo era con Dios, y el Verbo era Dios. Este era en el principio con Dios. Todas las cosas por él fueron hechas, y sin él nada de lo que ha sido hecho, fue hecho. En él estaba la vida, y la vida era la luz de los hombres.",
            insight: "Reconoce hoy a Jesús como la fuente de tu vida. Sin Él nada puedes hacer, pero con Él todo tiene sentido."
        },
        14: {
            summary: "No dejes que tu corazón se turbe, Él camina a tu lado.",
            content: "No se turbe vuestro corazón; creéis en Dios, creed también en mí. En la casa de mi Padre muchas moradas hay; si así no fuera, yo os lo hubiera dicho; voy, pues, a preparar lugar para vosotros. Y si me fuere y os preparare lugar, vendré otra vez.",
            insight: "Si sientes turbación, invita al Espíritu Santo (el Consolador) a tomar el mando de tus emociones y pensamientos ahora mismo."
        },
        15: {
            summary: "Permanecer en Jesús es el secreto de la fecundidad.",
            content: "Yo soy la vid verdadera, y mi Padre es el labrador. Todo pámpano que en mí no lleva fruto, lo quitará; y todo aquel que lleva fruto, lo limpiará, para que lleve más fruto. Ya vosotros estáis limpios por la palabra que os he hablado. Permaneced en mí, y yo en vosotros.",
            insight: "Identifica algo que estés intentando hacer por tus propias fuerzas. Suéltalo y dile al Señor: 'Sin Ti, nada puedo hacer'."
        }
    },
    "1 Corintios": {
        13: {
            summary: "El amor es el vínculo perfecto que nunca deja de ser.",
            content: "Si yo hablase lenguas humanas y angélicas, y no tengo amor, vengo a ser como metal que resuena, o címbalo que retiñe. El amor es sufrido, es benigno; el amor no tiene envidia, el amor no es jactancioso, no se envanece; no hace nada indebido, no busca lo suyo, no se irrita, no guarda rencor.",
            insight: "Realiza hoy un acto de amor sacrificial, algo que no te beneficie a ti pero bendiga profundamente a otra persona."
        }
    },
    "Filipenses": {
        4: {
            summary: "La paz de Dios guarda tu corazón más allá de todo entendimiento.",
            content: "Por nada estéis afanosos, sino sean conocidas vuestras peticiones delante de Dios en toda oración y ruego, con acción de gracias. Y la paz de Dios, que sobrepasa todo entendimiento, guardará vuestros corazones y vuestros pensamientos en Cristo Jesús.",
            insight: "Cuando venga un pensamiento de ansiedad, cámbialo por uno de gratitud. Declara: 'Todo lo puedes en Cristo que me fortalece'."
        }
    },
    "Isaías": {
        40: {
            summary: "Dios multiplica las fuerzas al que no tiene ningunas.",
            content: "¿No has sabido, no has oído que el Dios eterno es Jehová, el cual creó los confines de la tierra? No desfallece, ni se fatiga con cansancio, y su entendimiento no hay quien lo alcance. Él da esfuerzo al cansado, y multiplica las fuerzas al que no tiene ningunas.",
            insight: "Si te sientes agotado, no te rindas. Deja de luchar en tus fuerzas y espera en el Señor; Él renovará tus alas hoy mismo."
        },
        43: {
            summary: "Eres precioso a Sus ojos y Él te llamó por tu nombre.",
            content: "Ahora, así dice Jehová, Creador tuyo, oh Jacob, y Formador tuyo, oh Israel: No temas, porque yo te redimí; te puse nombre, mío eres tú. Cuando pases por las aguas, yo estaré contigo; y si por los ríos, no te anegarán.",
            insight: "Enfrenta tu mayor reto de hoy recordando que no vas solo. El Creador del universo camina a tu lado y te sostiene."
        }
    },
    "Jeremías": {
        29: {
            summary: "Dios tiene para ti un futuro lleno de esperanza.",
            content: "Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis. Entonces me llamaréis, y vendréis y oraréis a mí, y yo os oiré; y me buscaréis y me hallaréis, porque me buscaréis de todo vuestro corazón.",
            insight: "Tu futuro no depende de las circunstancias, sino de la fidelidad de Dios. Descansa hoy en Sus buenos planes para ti."
        }
    },
    "Proverbios": {
        1: {
            summary: "El principio de la sabiduría es el temor del Señor.",
            content: "Los proverbios de Salomón hijo de David, rey de Israel. Para entender sabiduría y doctrina, para conocer razones prudentes, para recibir el consejo de prudencia, justicia, juicio y equidad. El principio de la sabiduría es el temor de Jehová.",
            insight: "Hoy, busca aprender algo nuevo de alguien a quien normalmente no escucharías. La humildad es la puerta del conocimiento."
        },
        3: {
            summary: "Fíate de Dios de todo corazón y Él enderezará tus veredas.",
            content: "Fíate de Jehová de todo tu corazón, Y no te apoyes en tu propia prudencia. Reconócelo en todos tus caminos, Y él enderezará tus veredas. No seas sabio en tu propia opinión; Teme a Jehová, y apártate del mal.",
            insight: "Antes de tomar cualquier decisión hoy, por pequeña que sea, consulta al Espíritu Santo y confía en Su guía interna."
        }
    }
};

export const getLocalContent = (book: string, chapter: number): string => {
    if (LOCAL_BIBLE[book] && LOCAL_BIBLE[book][chapter]) {
        return LOCAL_BIBLE[book][chapter].content;
    }

    const KEY_VERSES: Record<string, string> = {
        "Josué": "Mira que te mando que te esfuerces y seas valiente; no temas ni desmayes, porque Jehová tu Dios estará contigo en dondequiera que vayas. (Josué 1:9)",
        "Isaías": "Pero los que esperan a Jehová tendrán nuevas fuerzas; levantarán alas como las águilas; correrán, y no se cansarán; caminarán, y no se fatigarán. (Isaías 40:31)",
        "Filipenses": "Todo lo puedo en Cristo que me fortalece. (Filipenses 4:13)",
    };

    if (KEY_VERSES[book]) {
        return `Lectura de ${book}, Capítulo ${chapter}.\n\n"${KEY_VERSES[book]}"\n\nEste es un fragmento de la Verdad contenida en este libro. La Palabra de Dios permanece para siempre y guía tus pasos hoy.`;
    }

    return `Lectura de ${book}, Capítulo ${chapter}.\n\nSintonizando Palabra de Vidda...\n\nSi el contenido no aparece en unos segundos, asegúrate de tener la última versión de la App instalada.`;
}
