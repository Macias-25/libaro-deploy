import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const CATEGORIES = [
  "Mecedoras", "Juegos de sala", "Juegos de comedor", "Armarios",
  "Gabinetes", "Aparadores", "Multimuebles", "Juegos de mecedoras",
];

const PRODUCTS = [
  // RENOVACIÓN
  { name: "Mecedora clásica de madera", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Mecedoras", description: "Recupera su acabado con pintura, tapizado o ambos servicios.", order: 1 },
  { name: "Mecedora con asiento tapizado", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Mecedoras", description: "Renovamos la madera y el tapizado según el servicio que elijas.", order: 2 },
  { name: "Juego de mecedoras", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de mecedoras", description: "Renovación de una o varias mecedoras, a tu elección.", order: 3 },
  { name: "Juego de mecedoras con mesa", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de mecedoras", description: "Renovamos las mecedoras y la mesa con el acabado que prefieras.", order: 4 },
  { name: "Juego de sala 3-2-1", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de sala", description: "Renueva tu sala con pintura, tapizado o ambos servicios.", order: 5 },
  { name: "Sala esquinera", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de sala", description: "Renovamos tu sala modular según el servicio que elijas.", order: 6 },
  { name: "Juego de comedor de 4 puestos", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de comedor", description: "Renueva la mesa y las sillas con pintura, tapizado o ambos.", order: 7 },
  { name: "Juego de comedor de 6 puestos", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de comedor", description: "Renueva la mesa y las sillas con el servicio que prefieras.", order: 8 },
  { name: "Juego de comedor de 8 puestos o más", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Juegos de comedor", description: "Indícanos cuántos puestos tiene tu comedor y qué quieres renovar.", order: 9 },
  { name: "Armario de dos puertas", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Armarios", description: "Renueva el color y los detalles de tu armario.", order: 10 },
  { name: "Armario con espejo", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Armarios", description: "Renovamos tu armario con el servicio y acabado que elijas.", order: 11 },
  { name: "Gabinete de cocina o baño", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Gabinetes", description: "Renueva tus gabinetes con pintura, tapizado o ambos servicios.", order: 12 },
  { name: "Gabinete multiuso", modality: "RENOVACION", services: "PINTURA,TAPIZADO,PINTURA_Y_TAPIZADO", category: "Gabinetes", description: "Renovamos tu gabinete según el servicio que prefieras.", order: 13 },
  // FABRICADO
  { name: "Aparador", modality: "FABRICADO", services: "", category: "Aparadores", description: "Diseñado y fabricado a tu medida.", order: 1 },
  { name: "Multimueble para TV", modality: "FABRICADO", services: "", category: "Multimuebles", description: "Fabricado a tu medida para organizar y disfrutar tu espacio.", order: 2 },
  { name: "Multimueble recibidor", modality: "FABRICADO", services: "", category: "Multimuebles", description: "Diseñado para dar orden y estilo a la entrada de tu hogar.", order: 3 },
];

// [nombre, familia, tono, hex]
const COLORS = [
  ["Blanco puro", "Blancos, marfiles y cremas", "Claros", "#FFFFFF"],
  ["Blanco nieve", "Blancos, marfiles y cremas", "Claros", "#F7F7F2"],
  ["Blanco cálido", "Blancos, marfiles y cremas", "Claros", "#F5EFE6"],
  ["Blanco hueso", "Blancos, marfiles y cremas", "Claros", "#EFE9DC"],
  ["Marfil", "Blancos, marfiles y cremas", "Claros", "#F4EBDD"],
  ["Crema", "Blancos, marfiles y cremas", "Claros", "#F0E4C8"],
  ["Vainilla", "Blancos, marfiles y cremas", "Claros", "#F2E6C9"],
  ["Champaña", "Blancos, marfiles y cremas", "Neutros", "#E8DCC0"],
  ["Beige claro", "Beige, arena y tonos naturales", "Claros", "#E8DCC3"],
  ["Arena", "Beige, arena y tonos naturales", "Neutros", "#D9C8A9"],
  ["Almendra", "Beige, arena y tonos naturales", "Claros", "#D6BFA0"],
  ["Camel", "Beige, arena y tonos naturales", "Neutros", "#C19A6B"],
  ["Caramelo", "Beige, arena y tonos naturales", "Neutros", "#B87A3D"],
  ["Tostado", "Beige, arena y tonos naturales", "Oscuros", "#A97142"],
  ["Topo", "Beige, arena y tonos naturales", "Oscuros", "#8A6E52"],
  ["Greige", "Beige, arena y tonos naturales", "Neutros", "#B8AE9E"],
  ["Pino", "Maderas, nogal y marrones", "Claros", "#E3D2AF"],
  ["Roble claro", "Maderas, nogal y marrones", "Claros", "#D2B48C"],
  ["Roble natural", "Maderas, nogal y marrones", "Neutros", "#C19A6B"],
  ["Miel", "Maderas, nogal y marrones", "Claros", "#C68E3F"],
  ["Cedro", "Maderas, nogal y marrones", "Neutros", "#A36B3A"],
  ["Cerezo", "Maderas, nogal y marrones", "Oscuros", "#8E4B2E"],
  ["Caoba", "Maderas, nogal y marrones", "Oscuros", "#6E3B24"],
  ["Nogal", "Maderas, nogal y marrones", "Neutros", "#7A5230"],
  ["Nogal oscuro", "Maderas, nogal y marrones", "Oscuros", "#5C3A21"],
  ["Chocolate", "Maderas, nogal y marrones", "Oscuros", "#4A2C1A"],
  ["Café espresso", "Maderas, nogal y marrones", "Oscuros", "#3B2314"],
  ["Wengué", "Maderas, nogal y marrones", "Oscuros", "#4B3228"],
  ["Gris perla", "Grises y plateados", "Claros", "#D3D3D1"],
  ["Gris nube", "Grises y plateados", "Claros", "#CFD2D2"],
  ["Gris cemento", "Grises y plateados", "Neutros", "#A8A8A4"],
  ["Gris piedra", "Grises y plateados", "Neutros", "#9B9B93"],
  ["Gris humo", "Grises y plateados", "Oscuros", "#8C8C88"],
  ["Gris acero", "Grises y plateados", "Oscuros", "#6E7377"],
  ["Grafito", "Grises y plateados", "Oscuros", "#4A4E51"],
  ["Antracita", "Grises y plateados", "Oscuros", "#33383B"],
  ["Plata", "Grises y plateados", "Claros", "#C9CCD1"],
  ["Pizarra", "Grises y plateados", "Oscuros", "#555B5F"],
  ["Gris cálido", "Grises y plateados", "Neutros", "#A39C92"],
  ["Gris azulado", "Grises y plateados", "Neutros", "#7E8A96"],
  ["Negro puro", "Negros y tonos oscuros", "Oscuros", "#0B0B0B"],
  ["Negro mate", "Negros y tonos oscuros", "Oscuros", "#1C1C1C"],
  ["Negro carbón", "Negros y tonos oscuros", "Oscuros", "#26262A"],
  ["Negro brillante", "Negros y tonos oscuros", "Oscuros", "#101014"],
  ["Negro azulado", "Negros y tonos oscuros", "Oscuros", "#16202B"],
  ["Negro café", "Negros y tonos oscuros", "Oscuros", "#221B16"],
  ["Petróleo oscuro", "Negros y tonos oscuros", "Oscuros", "#0F2E33"],
  ["Verde oscuro", "Negros y tonos oscuros", "Oscuros", "#123326"],
  ["Menta", "Verdes", "Claros", "#BFE3C0"],
  ["Salvia", "Verdes", "Claros", "#A8BBA0"],
  ["Eucalipto", "Verdes", "Claros", "#8FAE9C"],
  ["Oliva", "Verdes", "Neutros", "#7A8047"],
  ["Musgo", "Verdes", "Neutros", "#6B7A3F"],
  ["Militar", "Verdes", "Oscuros", "#4E5B3C"],
  ["Bosque", "Verdes", "Oscuros", "#24513A"],
  ["Esmeralda", "Verdes", "Oscuros", "#1E6B52"],
  ["Botella", "Verdes", "Oscuros", "#0F3D2E"],
  ["Jade", "Verdes", "Neutros", "#2E8B6A"],
  ["Lima", "Verdes", "Claros", "#A8C43C"],
  ["Pistacho", "Verdes", "Claros", "#B3C98A"],
  ["Cielo", "Azules y turquesas", "Claros", "#9CC7E8"],
  ["Celeste", "Azules y turquesas", "Claros", "#7FB6DD"],
  ["Azul pastel", "Azules y turquesas", "Claros", "#A9C4E0"],
  ["Acero", "Azules y turquesas", "Neutros", "#5C7A99"],
  ["Gris azulado", "Azules y turquesas", "Neutros", "#7E8A96"],
  ["Petróleo", "Azules y turquesas", "Oscuros", "#12545C"],
  ["Turquesa", "Azules y turquesas", "Neutros", "#1E8C8C"],
  ["Marino", "Azules y turquesas", "Oscuros", "#16305C"],
  ["Profundo", "Azules y turquesas", "Oscuros", "#0F2247"],
  ["Rey", "Azules y turquesas", "Neutros", "#244C9A"],
  ["Índigo", "Azules y turquesas", "Oscuros", "#2E3A78"],
  ["Azul noche", "Azules y turquesas", "Oscuros", "#131E3C"],
  ["Rojo vivo", "Rojos, vinos y rosas", "Oscuros", "#D42A2A"],
  ["Rojo cereza", "Rojos, vinos y rosas", "Oscuros", "#B22A35"],
  ["Rojo ladrillo", "Rojos, vinos y rosas", "Oscuros", "#9E3B2C"],
  ["Terracota", "Rojos, vinos y rosas", "Neutros", "#C06A45"],
  ["Borgoña", "Rojos, vinos y rosas", "Oscuros", "#5E1F26"],
  ["Vino", "Rojos, vinos y rosas", "Oscuros", "#6B2432"],
  ["Granate", "Rojos, vinos y rosas", "Oscuros", "#7A2230"],
  ["Rosa viejo", "Rojos, vinos y rosas", "Claros", "#C48A8A"],
  ["Rosa palo", "Rojos, vinos y rosas", "Claros", "#D6A6A0"],
  ["Rosa pastel", "Rojos, vinos y rosas", "Claros", "#E8C2C4"],
  ["Malva", "Rojos, vinos y rosas", "Neutros", "#B57BA0"],
  ["Fucsia", "Rojos, vinos y rosas", "Oscuros", "#C33A78"],
  ["Amarillo pastel", "Amarillos, naranjas y dorados", "Claros", "#F0E19B"],
  ["Amarillo limón", "Amarillos, naranjas y dorados", "Claros", "#E8D44C"],
  ["Mostaza", "Amarillos, naranjas y dorados", "Neutros", "#D2A03C"],
  ["Ocre", "Amarillos, naranjas y dorados", "Neutros", "#C68E2C"],
  ["Dorado", "Amarillos, naranjas y dorados", "Neutros", "#C9A227"],
  ["Oro viejo", "Amarillos, naranjas y dorados", "Oscuros", "#A8842C"],
  ["Durazno", "Amarillos, naranjas y dorados", "Claros", "#F2B98C"],
  ["Salmón", "Amarillos, naranjas y dorados", "Claros", "#E89678"],
  ["Naranja", "Amarillos, naranjas y dorados", "Oscuros", "#E07020"],
  ["Mandarina", "Amarillos, naranjas y dorados", "Oscuros", "#E06018"],
  ["Cobre", "Amarillos, naranjas y dorados", "Neutros", "#A66B3F"],
  ["Canela", "Amarillos, naranjas y dorados", "Neutros", "#A05C2C"],
  ["Lila", "Morados y lilas", "Claros", "#C2A8D8"],
  ["Lavanda", "Morados y lilas", "Claros", "#B4A0D0"],
  ["Violeta", "Morados y lilas", "Oscuros", "#7C4FA0"],
  ["Púrpura", "Morados y lilas", "Oscuros", "#5A2C78"],
  ["Uva", "Morados y lilas", "Oscuros", "#4E2A52"],
  ["Ciruela", "Morados y lilas", "Oscuros", "#3E2044"],
  ["Orquídea", "Morados y lilas", "Neutros", "#A2529C"],
  ["Morado oscuro", "Morados y lilas", "Oscuros", "#3A1E4A"],
  ["Oro metálico", "Metalizados y acabados especiales", "Neutros", "#C9A227"],
  ["Plata metálica", "Metalizados y acabados especiales", "Claros", "#C9CCD1"],
  ["Bronce", "Metalizados y acabados especiales", "Oscuros", "#8C6A3C"],
  ["Cobre metálico", "Metalizados y acabados especiales", "Neutros", "#A66B3F"],
  ["Champaña metal", "Metalizados y acabados especiales", "Claros", "#D6C49A"],
  ["Rose gold", "Metalizados y acabados especiales", "Claros", "#C48A76"],
  ["Peltre", "Metalizados y acabados especiales", "Neutros", "#9FA8A3"],
  ["Latón", "Metalizados y acabados especiales", "Oscuros", "#B8912E"],
];

const SETTINGS = {
  brand: "LÍBARO",
  brandSub: "Muebles & Tapicería",
  heroKickerLeft: "Renovación y creación",
  heroKickerRight: "Hecho a tu medida",
  heroTitle: "Líbaro",
  heroSubtitle: "Muebles a medida y tapicería en Cartagena.",
  heroBtn1: "Ver catálogo",
  heroBtn2: "Personalizar",
  coverageHeading: "De Cartagena a Turbaco, tu mueble se queda en casa",
  coverageText: "Nosotros llegamos con el taller, las telas y las ganas de renovarlo.",
  heroImage: "/img/hero.jpg",
  heroAltImage: "",
  logoUrl: "/img/logo.png",
  waNumber: "573008427337",
  whatsappDisplay: "+57 300 8427337",
  email: "libarocotizaciones@gmail.com",
  horario: "De lunes a viernes, de 8:00 a. m. a 6:00 p. m.; sábados, de 8:00 a. m. a 12:00 p. m.",
  footerCopyright: "© {year} LÍBARO · Muebles y tapicería",
  footerNote: "Diseñamos, fabricamos y renovamos muebles para transformar tus espacios.",
  catalogTitle: "Catálogo",
  catalogHeading: "Elige tu mueble",
  customizerHeading: "Hazlo a tu manera",
  customizerTitle: "Personaliza",
  processTitle: "Proceso",
  processHeading: "Así trabajamos",
  contactTitle: "Contacto",
  contactHeading: "Escríbenos",
  lastUpdate: "15 de diciembre de 2026",
  telaNota: "Las telas, sus colores y texturas se conversan y cotizan directamente por WhatsApp.",
};

const FAQ = [
  ["¿Qué servicios ofrece LÍBARO?", "Fabricación, diseño personalizado, restauración, reparación, tapicería y renovación."],
  ["¿Puedo solicitar un mueble personalizado?", "Sí, con medidas, materiales, colores, telas y acabados según necesidades y posibilidades."],
  ["¿Cómo puedo solicitar una cotización?", "Por catálogo y WhatsApp o formulario."],
  ["¿Las cotizaciones tienen algún costo?", "Son gratuitas, salvo servicios técnicos de medición, diseño o visita acordados previamente."],
  ["¿Cómo funciona el proceso de fabricación?", "Solicitud, definición de características, cotización y, tras aceptación y anticipo, fabricación."],
  ["¿Debo pagar un anticipo?", "Para determinados pedidos personalizados; se informa el porcentaje en la cotización."],
  ["¿Puedo restaurar un sofá que ya tengo?", "Sí; se pueden enviar fotos para evaluación inicial."],
  ["¿Puedo elegir la tela y el color?", "Sí; se conversa por WhatsApp sobre telas, colores, texturas y cotización."],
  ["¿Realizan entregas a domicilio?", "Sí, en las zonas publicadas y según cobertura."],
  ["¿Cuánto tarda la fabricación?", "Depende del tipo, dimensiones, materiales y complejidad; se informa antes de confirmar."],
  ["¿Los productos tienen garantía?", "Sí, las garantías legales correspondientes."],
  ["¿Qué sucede si mi mueble presenta algún inconveniente?", "Contactar por WhatsApp o correo para reclamar y recibir orientación."],
  ["¿Puedo cancelar un pedido?", "Se evalúa el estado del pedido, condiciones y derechos aplicables."],
  ["¿Cómo puedo conocer el estado de mi pedido?", "Escribir por WhatsApp indicando nombre y datos del pedido."],
  ["¿Cómo puedo contactar a LÍBARO?", "WhatsApp +57 300 8427337 y los canales de la sección Contacto."],
];

const PAGES = {
  "privacidad": {
    title: "Política de privacidad y tratamiento de datos personales",
    body: `## Responsable del tratamiento
El responsable del tratamiento es LÍBARO – Muebles & Tapicería. Titular o razón social: EMMANUEL MACIAS. Identificación: 1142919303 - 9. Domicilio: Cartagena, Colombia. Correo: libarocotizaciones@gmail.com. WhatsApp: +57 300 8427337.

## Información que recopilamos
Recopilamos nombre y apellidos; teléfono y WhatsApp; correo electrónico; dirección o zona de entrega; datos de cotizaciones y pedidos; fotografías de muebles; y los datos necesarios para gestionar pagos y servicios. No solicitamos datos sensibles innecesarios para las finalidades descritas.

## Finalidades del tratamiento
Usamos tu información para: atender consultas; cotizar; gestionar pedidos personalizados; coordinar fabricación, restauración y entregas; comunicarnos contigo; gestionar garantías y reclamaciones; cumplir obligaciones legales y contractuales; y enviar promociones únicamente si existe autorización expresa.

## Autorización
El tratamiento de datos personales requiere autorización previa, expresa e informada, salvo las excepciones previstas en la ley. La autorización puede obtenerse mediante formularios, medios escritos o mecanismos electrónicos que permitan comprobar su otorgamiento.

## Derechos del titular
Puedes conocer, actualizar y rectificar tus datos; solicitar prueba de la autorización otorgada y conocer el uso que se le ha dado; solicitar la supresión de tus datos cuando proceda; revocar la autorización en los casos permitidos por la ley; presentar consultas y reclamaciones; y acudir a la Superintendencia de Industria y Comercio (SIC).

## Protección y seguridad
Aplicamos medidas administrativas, técnicas y organizativas razonables para proteger tu información. No comercializamos ni compartimos tus datos para fines ajenos a los autorizados, salvo obligación legal o autorización expresa.

## Conservación
Conservamos los datos durante el tiempo necesario para atender las finalidades descritas y cumplir las obligaciones aplicables.

## Consultas y reclamaciones
Puedes presentar consultas y reclamaciones por los canales publicados: correo libarocotizaciones@gmail.com y WhatsApp +57 300 8427337. Atendemos las solicitudes conforme a la Ley 1581 de 2012 y sus reglamentos.

## Modificaciones
Los cambios de esta política se publicarán en esta página con la fecha de última actualización.

## Legislación aplicable
Ley 1581 de 2012, Decreto 1074 de 2015 y demás normas colombianas aplicables.`,
  },
  "terminos": {
    title: "Términos y condiciones",
    body: `## Identificación del negocio
LÍBARO es una marca dedicada a la fabricación, comercialización, personalización, restauración y reparación de muebles. Titular: EMMANUEL MACIAS. Identificación: 1142919303 - 9. Cartagena, Colombia. Correo: libarocotizaciones@gmail.com. WhatsApp: +57 300 8427337.

## Objeto
Estos términos regulan el uso del sitio, cuyo objeto es mostrar el catálogo y los servicios y permitir solicitar cotizaciones. Ver un producto no confirma compra ni disponibilidad.

## Solicitudes de cotización
Las cotizaciones pueden solicitarse por el formulario del sitio o por WhatsApp. Podemos solicitar el tipo de mueble o servicio, medidas, materiales, acabados, colores, diseños, fotos de referencia y ubicación. La cotización informa las características, el precio, la vigencia y el tiempo estimado.

## Confirmación de pedidos
La confirmación de un pedido requiere aceptación expresa y, cuando aplique, el pago de un anticipo. En la confirmación se fijan las características, el valor, el anticipo, el saldo y el plazo.

## Productos personalizados
Los productos personalizados se fabrican según las especificaciones acordadas. El cliente revisa y aprueba las especificaciones antes de iniciar la fabricación. Puede haber variaciones naturales de tonalidad, textura o apariencia propias de los materiales.

## Precios y cotizaciones
Los valores se expresan en pesos colombianos (COP). Se especifica el precio total, los conceptos incluidos, los gastos adicionales y la forma de pago. Los cambios solicitados después de la confirmación pueden modificar el precio y el plazo, previa aceptación del cliente.

## Pagos y anticipos
Cuando corresponda se solicita un anticipo, cuyo porcentaje y valor se informan antes de la confirmación. El saldo se paga según lo acordado.

## Fabricación y tiempos
Los tiempos de fabricación dependen del tipo de mueble, la complejidad, los materiales y los insumos. Informamos la fecha estimada y cualquier eventualidad que pueda afectarla.

## Entregas
La cobertura incluye Cartagena, Turbaco, Arjona y zonas cercanas, sujeta a confirmación. El costo, la dirección, los accesos y la fecha se acuerdan con el cliente.

## Garantías y reclamaciones
Se aplican las garantías legales. Las reclamaciones por defectos o incumplimientos se presentan por los canales oficiales publicados.

## Propiedad intelectual
Los textos, fotografías, diseños, logotipos y otros contenidos propios del sitio no pueden reproducirse con fines comerciales sin autorización, salvo los usos permitidos por la ley.

## Protección de datos
El tratamiento de datos personales se rige por la política de privacidad publicada en este sitio.

## Modificaciones y legislación
Las modificaciones de estos términos se publican en esta sección. Se rigen por la legislación colombiana, especialmente la Ley 1480 de 2011. Nada de lo aquí dispuesto limita los derechos irrenunciables del consumidor.`,
  },
  "cambios-devoluciones": {
    title: "Política de cambios, devoluciones y reembolsos",
    body: `## Alcance
Esta política aplica a cambios, devoluciones, cancelaciones y reembolsos de productos y servicios de LÍBARO.

## Productos fabricados bajo pedido
Los productos personalizados pueden estar exceptuados del derecho de retracto conforme al artículo 47 de la Ley 1480 de 2011. Esta excepción no elimina los derechos del cliente frente a defectos, incumplimientos o garantías.

## Productos no personalizados
Cuando aplique, el retracto puede ejercerse dentro de los cinco (5) días hábiles siguientes a la entrega. La devolución y el transporte se rigen por lo dispuesto en la ley.

## Cancelación de pedidos
Para cancelar un pedido debes contactar a LÍBARO. Se evalúan el estado de fabricación, los materiales, los servicios ejecutados y los derechos legales aplicables. No se aplican retenciones automáticas ni penalizaciones contrarias a la ley.

## Productos defectuosos o distintos
Si el producto presenta defectos o es distinto al acordado, puedes presentar una reclamación y se aplican las soluciones de garantía legal correspondientes.

## Restauración y tapicería
Los servicios de restauración y tapicería requieren aprobación previa del trabajo, materiales, características y precio. Los defectos atribuibles a la ejecución pueden reclamarse y revisarse. Se considera la excepción al retracto cuando el servicio comenzó con autorización del cliente.

## Cómo presentar solicitudes
Las solicitudes se presentan por WhatsApp o correo. Recomendamos incluir el número de pedido, el comprobante, la descripción del inconveniente y fotografías.

## Reembolsos
Los reembolsos se realizan conforme a los plazos legales. En comercio electrónico sujeto a retracto, el reembolso se efectúa hasta en quince (15) días calendario una vez cumplidos los requisitos.

## Atención
Atendemos las solicitudes de manera clara y oportuna, respetando el Estatuto del Consumidor.

## Legislación aplicable
Ley 1480 de 2011, Ley 2439 de 2024 y demás normas aplicables.`,
  },
  "garantias": {
    title: "Política de garantías",
    body: `## Compromiso de calidad
Los productos y servicios de LÍBARO están sujetos a las garantías legales correspondientes.

## Productos cubiertos
Sofás y salas; bases de cama y somieres; comedores; armarios y gabinetes; muebles a medida; y otros productos comercializados.

## Servicios cubiertos
Restauración, reparación de estructuras, cambio de espuma y tapicería, renovación de telas y acabados, y otros servicios prestados.

## Cobertura
La garantía cubre los defectos de calidad, idoneidad y funcionamiento. Cuando procede, las soluciones son la reparación, la reposición o la devolución, conforme a la ley.

## Situaciones que se evalúan
Se evalúan situaciones como el uso inadecuado, los daños accidentales, las modificaciones hechas por terceros, el desgaste natural y la exposición a condiciones no recomendadas. Estas situaciones no excluyen automáticamente la garantía: se evalúa su relación con el defecto y lo que dispone la ley.

## Plazos
Los plazos de la garantía dependen del producto o servicio y de las reglas legales aplicables a cada caso.

## Cómo solicitar la garantía
Contacta por WhatsApp o correo e indica tu nombre, el producto o servicio, la fecha, el inconveniente y, si es posible, evidencias (fotografías o videos).

## Reclamaciones
LÍBARO comunica el procedimiento para atender tu reclamación. Esta política no limita los derechos consagrados en la Ley 1480 de 2011.

## Legislación aplicable
Estatuto del Consumidor colombiano y normas complementarias.`,
  },
  "pagos": {
    title: "Métodos de pago",
    body: `## Modalidad
Las cotizaciones y los pedidos confirmados pueden requerir anticipo.

## Anticipos
Los anticipos confirman el pedido e inician la planificación, la compra de materiales y la fabricación o el servicio. El valor y el porcentaje figuran en la cotización.

## Saldo pendiente
El saldo se paga según lo acordado, antes o al momento de la entrega.

## Medios disponibles
Nequi, Bancolombia y efectivo. Los medios se informan al confirmar el pedido.

## Confirmación de pagos
El cliente puede enviar el comprobante. Confirmamos al verificar el pago y la aceptación de las condiciones.

## Seguridad
Nunca solicitamos contraseñas, códigos de seguridad ni claves bancarias.

## Reembolsos
Los reembolsos se rigen por la política de cambios, devoluciones y reembolsos y por la legislación aplicable.

## Consultas
Puedes consultar por WhatsApp o por el correo publicado.`,
  },
  "entregas": {
    title: "Entregas, envíos e instalaciones",
    body: `## Cobertura
La cobertura incluye Cartagena, Turbaco, Arjona y zonas cercanas, sujeta a confirmación.

## Transporte
El costo del transporte depende de la ubicación, el tamaño y el peso, los accesos, el personal adicional y la instalación o el montaje. Se informa antes de confirmar el pedido.

## Fabricación
Los tiempos de fabricación dependen del diseño, los materiales, las dimensiones y la complejidad. Se indican en la cotización.

## Coordinación
La fecha y las condiciones de entrega se acuerdan con el cliente, quien proporciona la dirección y un número de contacto disponible.

## Recepción
Recomendamos revisar el estado exterior del producto al recibirlo y reportar daños visibles. Recibir el producto no elimina los derechos ni las garantías del cliente.

## Instalaciones y montajes
Las instalaciones y montajes deben estar especificados en la cotización. Los adicionales pueden tener costo y requieren la aprobación del cliente.

## Novedades
Si surge algún problema, LÍBARO informa al cliente y coordina una nueva fecha si hace falta.

## Contacto
Puedes comunicarte por WhatsApp o por el correo publicado.`,
  },
  "faq": {
    title: "Preguntas frecuentes",
    body: "",
  },
};

async function main() {
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.paintColor.deleteMany({});
  await prisma.siteSetting.deleteMany({});
  await prisma.page.deleteMany({});
  await prisma.faq.deleteMany({});
  await prisma.admin.deleteMany({});

  const bcrypt = (await import("bcryptjs")).default;
  await prisma.admin.create({
    data: {
      email: "admin@libaro.co",
      passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD || "libaro2026", 10),
    },
  });

  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.category.create({ data: { name: c, order: i } });
  }

  await prisma.product.createMany({ data: PRODUCTS });

  await prisma.paintColor.createMany({
    data: COLORS.map(([name, family, tone, hex], i) => ({ name, family, tone, hex, order: i })),
  });

  for (const [k, v] of Object.entries(SETTINGS)) {
    await prisma.siteSetting.create({ data: { key: k, value: v } });
  }

  for (const [slug, p] of Object.entries(PAGES)) {
    await prisma.page.create({ data: { slug, title: p.title, body: p.body } });
  }

  await prisma.faq.createMany({
    data: FAQ.map(([question, answer], i) => ({ question, answer, order: i })),
  });

  console.log("Seed completado");
}

main().then(() => prisma.$disconnect()).catch((e) => { console.error(e); process.exit(1); });
