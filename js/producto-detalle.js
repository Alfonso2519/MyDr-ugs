// producto-detalle.js - Información detallada de productos
import { auth, db } from "../auth.js";
import { doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Base de datos de información detallada de productos
const productDetails = {
  '1': {
    compound: 'Dietilamida de Ácido Lisérgico (LSD)',
    history: 'Sintetizada por primera vez en 1938 por el químico suizo Albert Hofmann en los laboratorios Sandoz. Sus propiedades psicodélicas fueron descubiertas accidentalmente por Hofmann en 1943. Durante las décadas de 1950 y 1960, fue investigada extensamente en psicoterapia y como herramienta para estudiar la conciencia, antes de ser prohibida y clasificada como sustancia controlada a nivel internacional.',
    chemicalClass: 'Ergolina, un compuesto semisintético derivado de los alcaloides del cornezuelo de centeno (Claviceps purpurea).',
    mechanism: 'Actúa principalmente como un agonista parcial de los receptores de serotonina 5-HT2A en la corteza cerebral, modulando la neurotransmisión serotoninérgica y alterando profundamente la percepción, el humor y el pensamiento.',
    use: 'Exploración introspectiva profunda, potenciador de la creatividad, microdosificación para mejorar la cognición y el estado de ánimo, uso recreacional para experimentar viajes psicodélicos, e investigación sobre la naturaleza de la conciencia.',
    effects: 'Alteraciones visuales y auditivas complejas, sinestesia (percepción cruzada de sentidos), distorsión significativa del sentido del tiempo, pensamiento divergente y creativo, estados de euforia o ansiedad, experiencias místicas, sentimientos de conexión universal y disolución temporal del ego.',
    sideEffects: 'Dilatación pronunciada de las pupilas (midriasis), elevación de la presión arterial y frecuencia cardíaca, sudoración profusa, temblores finos, náuseas ocasionales, insomnio posterior, ansiedad intensa y experiencias difíciles (mal viaje), especialmente en entornos inadecuados.',
    duration: '8 a 12 horas de efectos psicoactivos plenos.',
    considerations: 'La experiencia es altamente dependiente del set (estado mental previo) y el setting (entorno físico y social). No se ha demostrado que cause adicción física ni daño orgánico directo, pero puede desencadenar episodios psicóticos agudos en individuos con predisposición genética o historial de trastornos psiquiátricos.'
  },
  '2': {
    compound: 'Δ9-Tetrahidrocannabinol (THC) - Extracto de Cannabis',
    history: 'El uso de Cannabis sativa se remonta a miles de años, con evidencias arqueológicas de su uso medicinal, ritual y textil en Asia Central y China antigua. Llegó a Occidente en el siglo XIX, donde se incorporó a la farmacopea médica antes de su prohibición global en el siglo XX. El THC fue aislado químicamente en 1964 por Raphael Mechoulam.',
    chemicalClass: 'Fitocannabinoides terpenofenólicos, principalmente Δ9-tetrahidrocannabinol (THC) y cannabidiol (CBD), acompañados de más de 100 cannabinoides menores, terpenos aromáticos y flavonoides.',
    mechanism: 'Los cannabinoides actúan sobre el sistema endocannabinoide endógeno, uniéndose principalmente a los receptores CB1 (abundantes en el sistema nervioso central) y CB2 (predominantes en el sistema inmune). El THC actúa como agonista parcial de estos receptores acoplados a proteínas G.',
    use: 'Uso recreacional para inducir euforia y relajación, aplicaciones medicinales como analgésico, antiemético y estimulante del apetito (especialmente en pacientes oncológicos), tratamiento de glaucoma, facilitador del sueño y manejo de síntomas de esclerosis múltiple.',
    effects: 'Euforia característica (estado de "colocón"), relajación muscular y mental profunda, aumento significativo del apetito (efecto "munchies"), percepción sensorial agudizada (especialmente música y sabores), alteración de la percepción temporal, risa espontánea e incontrolable, pensamiento asociativo y creativo.',
    sideEffects: 'Xerostomía (boca seca), hiperemia conjuntival (ojos rojos), deterioro temporal de la memoria a corto plazo, taquicardia leve a moderada, ansiedad o paranoia (especialmente con dosis altas o variedades ricas en THC), letargo posterior, disminución de la coordinación motora.',
    duration: '2 a 4 horas (inhalado), 4 a 8 horas (oral).',
    considerations: 'La potencia y el perfil de efectos varían enormemente según la cepa (variedad genética) y la proporción THC/CBD. El consumo oral produce el metabolito 11-hidroxi-THC, significativamente más psicoactivo que el THC inhalado. El uso crónico puede desarrollar dependencia psicológica moderada y síndrome amotivacional.'
  },
  '3': {
    compound: 'Fosfato de Codeína',
    history: 'Alcaloide natural presente en el opio (látex de Papaver somniferum) en concentraciones de 0.7-2.5%. Fue aislada por primera vez en 1832 por Pierre Jean Robiquet en Francia. Es uno de los opioides de uso médico más antiguos y continúa siendo ampliamente prescrita. Es considerada un "profármaco" ya que requiere metabolismo hepático para convertirse en su forma activa (morfina).',
    chemicalClass: 'Opioide natural de baja potencia, profármaco de la morfina.',
    mechanism: 'Profármaco que es metabolizado en el hígado por la enzima CYP2D6 a morfina (aproximadamente 10% de la dosis), su metabolito activo principal. La morfina entonces actúa como agonista de los receptores opioides mu (μ), produciendo analgesia, supresión de la tos y sedación leve.',
    use: 'Analgesia de dolor leve a moderado (postoperatorio, dental, musculoesquelético), tratamiento de tos seca persistente como antitusígeno potente, tratamiento sintomático de diarrea, uso recreacional para experimentar euforia opioide suave y relajación.',
    effects: 'Analgesia leve a moderada, relajación corporal generalizada, sedación suave, somnolencia placentera, euforia sutil (menos intensa que otros opioides), supresión efectiva de la tos, náuseas leves a moderadas (comunes), constricción pupilar leve, disminución de la frecuencia respiratoria.',
    sideEffects: 'Constipación (muy común y puede ser severa), náuseas y vómitos (especialmente en uso inicial), mareos y vértigo, somnolencia excesiva, xerostomía (boca seca), confusión en personas mayores, prurito (picazón), desarrollo de dependencia física con uso prolongado, depresión respiratoria en dosis altas.',
    duration: '4 a 6 horas de efectos analgésicos.',
    considerations: 'Significativamente menos potente que la morfina u otros opioides sintéticos (aproximadamente 1/10 de la potencia de la morfina). Su efectividad varía dramáticamente entre individuos debido al polimorfismo genético de la enzima CYP2D6: los "metabolizadores lentos" (aproximadamente 7-10% de caucásicos) obtienen muy poco efecto, mientras que los "metabolizadores ultrarrápidos" (hasta 29% en ciertas poblaciones) experimentan efectos mucho más intensos y corren mayor riesgo de toxicidad.'
  },
  '4': {
    compound: 'Clorhidrato de Oxicodona',
    history: 'Derivada sintéticamente de la tebaína (alcaloide del opio) y sintetizada por primera vez en 1916 en la Universidad de Frankfurt por Martin Freund y Edmund Speyer. Fue diseñada para proporcionar analgesia más potente que la morfina con supuestamente menos efectos secundarios y menor potencial adictivo (afirmación que posteriormente resultó incorrecta). Se convirtió en uno de los opioides de prescripción más utilizados y abusados en Estados Unidos durante la crisis de opioides del siglo XXI.',
    chemicalClass: 'Opioide semisintético derivado de la tebaína.',
    mechanism: 'Agonista completo de los receptores opioides mu (μ), kappa (κ) y delta (δ) en el sistema nervioso central y periférico, con mayor afinidad por los receptores mu. La activación de estos receptores inhibe la transmisión del dolor ascendente y activa vías de recompensa dopaminérgicas, produciendo analgesia profunda y euforia.',
    use: 'Manejo farmacológico del dolor agudo moderado a severo (postoperatorio, traumático), tratamiento del dolor crónico oncológico y no oncológico, uso recreacional ilícito para experimentar euforia opioide intensa.',
    effects: 'Analgesia profunda y completa, sensación de calor corporal y bienestar extremo ("rush" eufórico), sedación graduada, relajación muscular completa, supresión de la tos, náuseas iniciales (paradójicamente), miosis (constricción pupilar), prurito (picazón) generalizado, somnolencia placentera.',
    sideEffects: 'Constipación severa y crónica (efecto secundario más consistente), náuseas y vómitos significativos, confusión mental, mareos, depresión respiratoria dosis-dependiente (mecanismo principal de sobredosis fatal), hipotensión, retención urinaria, desarrollo rápido de dependencia física, tolerancia marcada, síndrome de abstinencia al discontinuar.',
    duration: '4 a 6 horas (formulaciones de liberación inmediata), 12 horas (formulaciones de liberación prolongada).',
    considerations: 'Presenta un potencial adictivo extremadamente alto, comparable a la heroína. El uso crónico causa hiperalgesia paradójica (aumento de la sensibilidad al dolor), deterioro del sistema inmune y alteraciones endocrinas (hipogonadismo). La sobredosis puede ser fatal por depresión respiratoria; la naloxona es el antídoto. Contraindicado en enfermedades respiratorias. La combinación con benzodiacepinas o alcohol multiplica exponencialmente el riesgo de muerte.'
  },
  '5': {
    compound: '4-Bromo-2,5-dimetoxifeniletilamina (2C-B) + MDMA - "Tusi/Polvo Rosa"',
    history: 'El MDMA fue sintetizado originalmente en 1912 por Merck como intermediario químico y redescubierto para uso psicoterapéutico en la década de 1970 por Alexander Shulgin. El 2C-B también fue sintetizado por Shulgin en 1974. Su combinación en el mercado clandestino es un fenómeno más reciente, popularizado en Sudamérica como "tusi" o "polvo rosa", buscando fusionar los efectos entactógenos del MDMA con las propiedades psicodélicas visuales del 2C-B.',
    chemicalClass: 'Feniletilaminas sustituidas con propiedades entactógenas y psicodélicas.',
    mechanism: 'El MDMA induce la liberación masiva de serotonina, dopamina y noradrenalina desde las vesículas presinápticas, además de inhibir su recaptación. El 2C-B actúa principalmente como agonista parcial de los receptores serotoninérgicos 5-HT2A y 5-HT2C. La combinación produce efectos sinérgicos tanto entactógenos como psicodélicos visuales.',
    use: 'Uso recreacional en entornos sociales, festivales y fiestas para potenciar la conexión emocional, aumentar la energía física y disfrutar de experiencias visuales intensas. También utilizado en contextos íntimos para mejorar la comunicación y la empatía.',
    effects: 'Empatía extrema y sensación de amor universal, euforia intensa, estimulación física y mental, deseo compulsivo de hablar y socializar, alucinaciones visuales geométricas con ojos abiertos y cerrados, sinestesia pronunciada, mejora de la percepción táctil y musical, desinhibición social.',
    sideEffects: 'Bruxismo severo (rechinar y apretar los dientes), tensión y dolor mandibular, deshidratación significativa, hipertermia peligrosa en ambientes calurosos, taquicardia y arritmias, insomnio persistente, agotamiento neuroquímico post-uso ("crash" o "comedown"), náuseas durante el ascenso.',
    duration: '4 a 6 horas de efectos psicoactivos.',
    considerations: 'La combinación incrementa significativamente la carga cardiovascular y el agotamiento de los depósitos de serotonina cerebral, lo que puede provocar una bajada anímica severa (depresión transitoria) durante 2-5 días posteriores. El uso frecuente puede causar neurotoxicidad serotoninérgica. Hidratación adecuada es crítica, pero el exceso de agua puede causar hiponatremia.'
  },

  '6': {
    compound: '3,4-Metilendioximetanfetamina (MDMA)',
    history: 'Sintetizada originalmente en 1912 por la compañía farmacéutica alemana Merck como intermediario químico, pero sin reconocimiento de sus propiedades psicoactivas. Fue redescubierta y popularizada en la década de 1970 por el químico Alexander Shulgin, quien exploró su potencial terapéutico, especialmente en psicoterapia de pareja y tratamiento del TEPT. Se expandió rápidamente en la cultura rave y de música electrónica durante las décadas de 1980 y 1990.',
    chemicalClass: 'Feniletilamina sustituida con propiedades predominantemente entactógenas y estimulantes.',
    mechanism: 'Provoca la liberación masiva y no fisiológica de serotonina, dopamina y noradrenalina desde las vesículas sinápticas mediante la inversión del transportador correspondiente. Además, inhibe la recaptación de estos neurotransmisores, prolongando su permanencia en la hendidura sináptica. El resultado es una activación extrema de los sistemas monoaminérgicos cerebrales.',
    use: 'Uso recreacional predominante en fiestas, raves y eventos sociales para aumentar la sociabilidad y la conexión emocional. Investigación clínica actual en psicoterapia asistida con MDMA para trastorno por estrés postraumático (TEPT). Uso en terapia de pareja para facilitar la comunicación y la empatía.',
    effects: 'Euforia extrema y prolongada, empatía profunda y amor universal hacia otros, sensación intensa de conexión emocional, eliminación temporal de miedos sociales, aumento significativo de la energía física, deseo de contacto físico y abrazo, percepción táctil intensificada, mejora de la apreciación musical y sensorial.',
    sideEffects: 'Bruxismo severo (apretar los dientes compulsivamente), deshidratación (aunque la hiperhidratación puede ser igualmente peligrosa), temblores musculares, midriasis (pupilas dilatadas), hipertermia potencialmente fatal en ambientes calurosos, taquicardia y arritmias, náuseas durante el ascenso, "crash" depresivo marcado 2-5 días post-uso.',
    duration: '3 a 6 horas de efectos psicoactivos.',
    considerations: 'Puede causar neurotoxicidad serotoninérgica con uso repetido y frecuente, manifestándose como deterioro del estado de ánimo, memoria y función cognitiva. Requiere hidratación equilibrada (evitar tanto deshidratación como hiponatremia), descansos para enfriar el cuerpo y evitar la hipertermia. Contraindicada con antidepresivos ISRS/IRSN por riesgo de síndrome serotoninérgico. El uso responsable implica espaciar dosis (3+ meses entre usos).'
  },
  '7': {
    compound: 'Clonazepam',
    history: 'Introducido en el mercado farmacéutico en 1975 por el laboratorio Hoffmann-La Roche como medicamento anticonvulsivante y ansiolítico. Forma parte de la familia de las benzodiacepinas de acción prolongada, desarrolladas como alternativa más segura a los barbitúricos. Su vida media larga lo hace particularmente útil en el tratamiento del trastorno de pánico y ciertos tipos de epilepsia.',
    chemicalClass: 'Benzodiacepina de alta potencia y acción prolongada.',
    mechanism: 'Modula alostéricamente los receptores GABA-A, incrementando la afinidad del ácido gamma-aminobutírico (GABA), el principal neurotransmisor inhibidor del sistema nervioso central. Esto resulta en una hiperpolarización neuronal generalizada, reduciendo la excitabilidad cerebral y produciendo efectos ansiolíticos, sedantes, anticonvulsivantes y amnésicos.',
    use: 'Tratamiento médico de trastornos de ansiedad generalizada y trastorno de pánico, prevención de crisis epilépticas (especialmente ausencias y mioclonías), insomnio de conciliación, síndrome de piernas inquietas, uso recreacional para inducir relajación profunda y sedación.',
    effects: 'Relajación muscular profunda y generalizada, sedación graduada, calma emocional y reducción de ansiedad, amnesia anterógrada (dificultad para formar nuevos recuerdos), sueño inducido, desinhibición leve, ataxia (descoordinación motora), pensamiento enlentecido.',
    sideEffects: 'Somnolencia marcada durante el día, confusión mental, ataxia y torpeza motora, hipotensión ortostática, mareos, deterioro de la memoria a corto plazo, desarrollo rápido de dependencia física y tolerancia, síntomas de abstinencia severos al discontinuar (ansiedad rebote, insomnio, temblores, convulsiones).',
    duration: '6 a 12 horas de efectos clínicamente significativos, con vida media de eliminación de 19-60 horas.',
    considerations: 'Debe usarse con extrema precaución o evitarse completamente al combinarse con alcohol, opioides u otros depresores del sistema nervioso central, ya que la potenciación puede resultar en depresión respiratoria fatal. El uso crónico causa dependencia física severa. La discontinuación debe ser gradual bajo supervisión médica para evitar síndrome de abstinencia potencialmente mortal (convulsiones, delirium).'
  },
  '8': {
    compound: 'N,N-Dimetiltriptamina + Inhibidores de la MAO (Ayahuasca)',
    history: 'El uso ceremonial de la ayahuasca ("la liana del alma" o "la vid de los espíritus") data de siglos entre los pueblos indígenas de la cuenca amazónica. Los componentes químicos activos (DMT de Psychotria viridis y harmalas de Banisteriopsis caapi) fueron aislados en el siglo XX. El mecanismo sinérgico que permite la actividad oral del DMT fue comprendido posteriormente, revelando el conocimiento farmacológico sofisticado de las culturas precolombinas.',
    chemicalClass: 'Triptamina indólica (DMT) en combinación con beta-carbolinas inhibidoras de la monoaminooxidasa (harmina, harmalina, tetrahidroharmina).',
    mechanism: 'Los IMAO reversibles (harmalas) inhiben temporalmente la enzima monoaminooxidasa tipo A en el tracto gastrointestinal e hígado, impidiendo la degradación metabólica del DMT y permitiendo que alcance concentraciones psicoactivas en el sistema nervioso central. Una vez en el cerebro, el DMT actúa como agonista potente de los receptores serotoninérgicos 5-HT2A.',
    use: 'Uso ritual y chamánico tradicional para sanación espiritual, exploración de la psique, adivinación, comunicación con entidades espirituales e introspección profunda. En contextos modernos, utilizado en ceremonias neo-chamánicas y retiros terapéuticos. Uso recreativo menos común debido a la intensidad física y psicológica del viaje.',
    effects: 'Experiencias psicodélicas extremadamente intensas y visionarias, encuentros con entidades aparentemente autónomas, geometría fractal hiperdimensional, escenas narrativas complejas, revisión autobiográfica profunda, catarsis emocional intensa, disolución completa del ego, sensación de muerte y renacimiento psicológico, insights místicos y transpersonales.',
    sideEffects: 'Náuseas intensas, vómitos violentos ("la purga", considerada terapéutica en contextos tradicionales), diarrea, temblores corporales, sudoración profusa, elevación significativa de la presión arterial y frecuencia cardíaca, hipersalivación, mareos, desorientación espaciotemporal.',
    duration: '4 a 6 horas de efectos psicoactivos completos.',
    considerations: 'Potencialmente peligrosa si se combina con alimentos ricos en tiramina (quesos fermentados, embutidos curados) o medicamentos contraindicados (especialmente ISRS, IRSN, antidepresivos tricíclicos, anfetaminas), lo que puede desencadenar una crisis hipertensiva (síndrome serotoninérgico) potencialmente fatal. Requiere preparación dietética previa (dieta restrictiva) y acompañamiento ceremonial experimentado.'
  },
  '9': {
    compound: 'Escopolamina (Hioscina)',
    history: 'Alcaloide tropánico presente en plantas del género Datura, Brugmansia ("Trompeta de Ángel") y Hyoscyamus. Utilizada ancestralmente por los pueblos Chibchas en Colombia para rituales ceremoniales y como método de sometimiento. Fue aislada químicamente en 1833. Adquirió notoriedad en la literatura de terror del siglo XIX y XX. En la cultura popular es conocida como "burundanga" por su supuesto uso en crímenes de sometimiento de voluntad.',
    chemicalClass: 'Alcaloide tropano con propiedades anticolinérgicas potentes.',
    mechanism: 'Antagonista competitivo no selectivo de los receptores muscarínicos de acetilcolina (M1-M5), bloqueando la neurotransmisión colinérgica tanto en el sistema nervioso central como periférico. Esto causa un estado anticolinérgico caracterizado por delirio, alucinaciones realistas, amnesia y disfunción autonómica.',
    use: 'Aplicaciones médicas modernas para prevención de cinetosis (mareo por movimiento), tratamiento del vértigo, antiemético en postoperatorios. Uso tradicional en medicina indígena amazónica. Uso recreacional extremadamente peligroso para experimentar estados delirantes. Uso criminal alegado (aunque exagerado) para sometimiento de víctimas.',
    effects: 'Delirio anticolinérgico completo con alucinaciones indistinguibles de la realidad, amnesia total del período intoxicado, desorientación espaciotemporal severa, dificultad o imposibilidad para hablar coherentemente, midriasis extrema (pupilas completamente dilatadas), comportamiento automático e involuntario, confusión profunda, agitación psicomotora.',
    sideEffects: 'Xerostomía severa (boca extremadamente seca), visión borrosa y fotofobia, taquicardia significativa, hipertermia, retención urinaria, anhidrosis (incapacidad de sudar, aumentando riesgo de golpe de calor), confusión persistente, sedación posterior, riesgo de rabdomiólisis por agitación.',
    duration: '6 a 12 horas de efectos anticolinérgicos completos, con confusión residual que puede persistir 24-48 horas.',
    considerations: 'Sustancia extremadamente peligrosa con margen terapéutico muy estrecho. Las dosis recreacionales pueden fácilmente resultar en intoxicación potencialmente fatal. Puede causar coma, convulsiones y fallo multiorgánico. El delirio anticolinérgico puede llevar a comportamientos de autolesión o conductas de riesgo por pérdida completa del juicio. Contraindicada absolutamente con glaucoma de ángulo cerrado. La fisostigmina es el antídoto específico.'
  },
  '10': {
    compound: 'Clorhidrato de Ketamina',
    history: 'Sintetizada en 1962 por el químico Calvin Stevens en los laboratorios Parke-Davis como reemplazo farmacológico más seguro de la fenciclidina (PCP). Fue adoptada rápidamente como anestésico disociativo en medicina veterinaria y humana, ganando notoriedad por su uso extensivo durante la Guerra de Vietnam. Su uso recreativo como sustancia disociativa comenzó en la década de 1970. Recientemente ha experimentado un renacimiento como tratamiento revolucionario para la depresión resistente a fármacos.',
    chemicalClass: 'Arilciclohexilamina, anestésico disociativo estructuralmente relacionado con la fenciclidina (PCP).',
    mechanism: 'Actúa como antagonista no competitivo de los receptores NMDA (N-metil-D-aspartato) del glutamato, el principal neurotransmisor excitatorio del cerebro. Este bloqueo induce un estado disociativo caracterizado por anestesia, analgesia y despersonalización. También interactúa con receptores opioides mu y kappa, y promueve neuroplasticidad a través de mecanismos dependientes de mTOR.',
    use: 'Anestesia general en medicina y veterinaria, tratamiento de emergencia de depresión severa y ideación suicida en contextos clínicos, manejo del dolor crónico refractario, uso recreacional para experimentar estados disociativos profundos ("K-hole"), exploración de experiencias extracorporales.',
    effects: 'Disociación marcada (sensación de separación entre conciencia y cuerpo), analgesia completa, euforia flotante, experiencias extracorporales, distorsión radical de la realidad percibida, dificultad para moverse o hablar, pensamiento no lineal, alteración temporal severa, estados cercanos a experiencias de muerte (NDE) en dosis altas.',
    sideEffects: 'Confusión mental significativa, desorientación espacial, náuseas y vómitos (especialmente con movimiento), elevación de la presión arterial, taquicardia, nistagmo (movimiento ocular involuntario), problemas urinarios con uso crónico (cistitis ketamínica, fibrosis vesical), deterioro cognitivo temporal, despertar agitado.',
    duration: '45 minutos a 2 horas (intravenoso/intramuscular), 4 a 6 horas (oral).',
    considerations: 'No produce depresión respiratoria significativa, lo que la hace más segura que otros anestésicos. Sin embargo, el potencial de adicción psicológica es considerable con uso recreacional frecuente. El uso crónico puede causar daño permanente a la vejiga. La tolerancia se desarrolla rápidamente. Los efectos antidepresivos son transitorios (días a semanas), requiriendo administración repetida bajo supervisión médica.'
  },
};

// Datos básicos de productos (debe coincidir con home.js)
const productsData = {
  '1': { name: 'Blue Pill', price: 89.99, image: 'Productos/Blue_Pill.png', reviews: 128 },
  '2': { name: 'Green Pill', price: 74.50, image: 'Productos/Green_Pill.png', reviews: 89 },
  '3': { name: 'Purple Pill', price: 112.75, image: 'Productos/Purple_Pill.png', reviews: 203 },
  '4': { name: 'Red Pill', price: 65.25, image: 'Productos/Red_Pill.png', reviews: 156 },
  '5': { name: 'Devil Pill', price: 95.00, image: 'Productos/Devil_Pill.png', reviews: 92 },
  '6': { name: 'Thunder Pill', price: 52.99, image: 'Productos/Thunder_Pill.png', reviews: 187 },
  '7': { name: 'Star Pill', price: 95.00, image: 'Productos/Star_Pill.png', reviews: 92 },
  '8': { name: 'Eye Pill', price: 52.99, image: 'Productos/Eye_Pill.png', reviews: 187 },
  '9': { name: 'Flower Pill', price: 52.99, image: 'Productos/Flower_Pill.png', reviews: 187 },
  '10': { name: 'Think Pill', price: 52.99, image: 'Productos/Think_Pill2.png', reviews: 187 }
};

let currentUser = null;
let currentProductId = null;

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
  console.log('📄 Iniciando página de detalles del producto...');
  
  // Obtener ID del producto desde URL
  const urlParams = new URLSearchParams(window.location.search);
  currentProductId = urlParams.get('id');
  
  if (!currentProductId || !productsData[currentProductId]) {
    console.error('❌ ID de producto inválido');
    window.location.href = 'home.html';
    return;
  }
  
  console.log('✅ Producto ID:', currentProductId);
  
  // Verificar autenticación
  auth.onAuthStateChanged(async (user) => {
    if (!user) {
      console.log('Usuario no autenticado, redirigiendo...');
      window.location.href = 'index.html';
      return;
    }
    
    currentUser = user;
    console.log('Usuario autenticado:', user.email);
    
    // Cargar y mostrar información del producto
    loadProductInfo();
    updateCartCount();
    setupEventListeners();
  });
});

// Cargar información del producto
function loadProductInfo() {
  const product = productsData[currentProductId];
  const details = productDetails[currentProductId];
  
  if (!product || !details) {
    console.error('❌ No se encontró información del producto');
    return;
  }
  
  // Información básica
  document.getElementById('productImage').src = product.image;
  document.getElementById('productImage').alt = product.name;
  document.getElementById('productName').textContent = product.name;
  document.getElementById('productCompound').textContent = details.compound;
  document.getElementById('productPrice').textContent = `€${product.price.toFixed(2)}`;
  document.getElementById('productReviews').textContent = `(${product.reviews} reseñas)`;
  
  // Información detallada
  document.getElementById('productHistory').textContent = details.history;
  document.getElementById('productChemicalClass').textContent = details.chemicalClass;
  document.getElementById('productMechanism').textContent = details.mechanism;
  document.getElementById('productUse').textContent = details.use;
  document.getElementById('productEffects').textContent = details.effects;
  document.getElementById('productSideEffects').textContent = details.sideEffects;
  document.getElementById('productDuration').textContent = details.duration;
  document.getElementById('productConsiderations').textContent = details.considerations;
  
  console.log('✅ Información del producto cargada');
}

// Configurar event listeners
function setupEventListeners() {
  const minusBtn = document.getElementById('minusBtn');
  const plusBtn = document.getElementById('plusBtn');
  const quantityInput = document.getElementById('quantityInput');
  const addToCartBtn = document.getElementById('addToCartBtn');
  const buyNowBtn = document.getElementById('buyNowBtn');
  
  // Botones de cantidad
  minusBtn.addEventListener('click', () => {
    let value = parseInt(quantityInput.value);
    if (value > 1) quantityInput.value = value - 1;
  });
  
  plusBtn.addEventListener('click', () => {
    let value = parseInt(quantityInput.value);
    if (value < 99) quantityInput.value = value + 1;
  });
  
  // Botón agregar al carrito
  addToCartBtn.addEventListener('click', async () => {
    const quantity = parseInt(quantityInput.value);
    await addToCart(quantity);
  });
  
  // Botón comprar ahora
  buyNowBtn.addEventListener('click', async () => {
    const quantity = parseInt(quantityInput.value);
    await addToCart(quantity);
    window.location.href = 'carrito.html';
  });
}

// Agregar al carrito
async function addToCart(quantity) {
  if (!currentUser) {
    showNotification('Debes iniciar sesión primero', 'error');
    return;
  }
  
  try {
    console.log('🛒 Agregando al carrito:', currentProductId, 'cantidad:', quantity);
    
    // Obtener carrito actual
    const userDoc = await getDoc(doc(db, 'usuarios', currentUser.uid));
    let cart = [];
    
    if (userDoc.exists()) {
      cart = userDoc.data().cart || [];
    }
    
    // Agregar o actualizar producto
    const product = productsData[currentProductId];
    const existingItem = cart.find(item => item.id === currentProductId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        id: currentProductId,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity
      });
    }
    
    // Guardar en Firestore
    await updateDoc(doc(db, 'usuarios', currentUser.uid), {
      cart: cart,
      ultima_actualizacion: new Date().toISOString()
    });
    
    // Guardar en localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    updateCartCount();
    showNotification(`${product.name} agregado al carrito`, 'success');
    
    console.log('✅ Producto agregado al carrito');
    
  } catch (error) {
    console.error('❌ Error agregando al carrito:', error);
    showNotification('Error al agregar al carrito', 'error');
  }
}

// Actualizar contador del carrito
async function updateCartCount() {
  try {
    const userDoc = await getDoc(doc(db, 'usuarios', currentUser.uid));
    let cart = [];
    
    if (userDoc.exists()) {
      cart = userDoc.data().cart || [];
    }
    
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartHeaderCount').textContent = total;
    
  } catch (error) {
    console.error('Error actualizando contador:', error);
  }
}

// Mostrar notificación
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.textContent = message;
  
  let bgColor = 'rgba(0, 255, 255, 0.9)';
  if (type === 'success') bgColor = 'rgba(0, 255, 136, 0.9)';
  if (type === 'error') bgColor = 'rgba(255, 0, 85, 0.9)';
  
  notification.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background: ${bgColor};
    color: white;
    padding: 15px 24px;
    border-radius: 8px;
    font-family: 'Roboto Mono', monospace;
    font-size: 0.95rem;
    font-weight: 500;
    z-index: 9999;
    box-shadow: 0 6px 20px rgba(0,0,0,0.4);
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}
