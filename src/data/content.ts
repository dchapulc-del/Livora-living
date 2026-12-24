export const colonias = [
  {
    id: 'polanco',
    name: 'Polanco',
    image: '/images/colonias/polanco.jpg',
    copy: 'Calles arboladas, museos y una vida de barrio que se siente contenida. Ideal si buscas calma sin salir del poniente.',
    action: 'inquire' as const,
    href: '/agendar?colonia=Polanco',
    cta: 'Consultar esta zona',
  },
  {
    id: 'condesa-roma',
    name: 'Condesa & Roma',
    image: '/images/colonias/condesa-roma.jpg',
    copy: 'Fachadas porfirianas, cafés de banqueta y un ritmo peatonal. El centro cultural de quienes quieren vivir la ciudad a pie.',
    action: 'inquire' as const,
    href: '/agendar?colonia=Condesa%20%26%20Roma',
    cta: 'Consultar esta zona',
  },
  {
    id: 'juarez-bucareli',
    name: 'Juárez & Bucareli',
    image: '/images/colonias/juarez-bucareli.jpg',
    copy: 'A minutos de Reforma, con edificios nuevos y la ciudad histórica alrededor. Aquí están nuestros hogares en Bucareli 35.',
    action: 'catalog' as const,
    href: '/hogares?zona=Bucareli',
    cta: 'Ver hogares en Bucareli',
  },
  {
    id: 'napoles-los-pinos',
    name: 'Nápoles & Los Pinos',
    image: '/images/colonias/napoles-los-pinos.jpg',
    copy: 'Residencial, bien conectado y con Periférico a la mano. Los Pinos suma mantenimiento incluido y amenidades de conjunto.',
    action: 'catalog' as const,
    href: '/hogares?zona=Los%20Pinos',
    cta: 'Ver hogares en Los Pinos',
  },
  {
    id: 'toreo',
    name: 'Toreo',
    image: '/images/colonias/toreo.jpg',
    copy: 'Lomas de Sotelo, junto a Plaza Toreo. Torres con vista abierta, alberca climatizada y salida rápida a Periférico.',
    action: 'catalog' as const,
    href: '/hogares?zona=Toreo',
    cta: 'Ver hogares en Toreo',
  },
  {
    id: 'santa-fe-coyoacan',
    name: 'Santa Fe & Coyoacán',
    image: '/images/colonias/santa-fe-coyoacan.jpg',
    copy: 'Dos ritmos distintos: corporativo y vertical al poniente, o barrio, plazas y sombra al sur. Te ayudamos a ubicar la siguiente opción.',
    action: 'inquire' as const,
    href: '/agendar?colonia=Santa%20Fe%20%26%20Coyoac%C3%A1n',
    cta: 'Consultar esta zona',
  },
]

export const steps = [
  {
    number: '01',
    title: 'Explora y agenda tu visita',
    copy: 'Revisa el catálogo, elige zona y tipo de hogar, y agenda un recorrido presencial. Conoces el departamento antes de decidir.',
  },
  {
    number: '02',
    title: 'Verificación rápida sin aval',
    copy: 'Pedimos identificación oficial, comprobantes de ingreso de los últimos 3 meses, revisión de crédito y constancia laboral. Hay alternativas para extranjeros y empresas.',
  },
  {
    number: '03',
    title: 'Firma de contrato a 1 año',
    copy: 'El plazo estándar es de 12 meses. Una estancia más corta solo aplica si el propietario la autoriza. Sin membresías ni porcentajes de reserva en línea.',
  },
  {
    number: '04',
    title: 'Entrega de llaves',
    copy: 'Con el contrato firmado y el depósito cubierto, coordinamos la entrega. Te mudas con fechas claras y un equipo que da seguimiento.',
  },
]

export const faqs = [
  {
    question: '¿Qué es Livora?',
    answer:
      'Livora es una plataforma de renta residencial en la Ciudad de México. Reunimos departamentos en zonas bien conectadas y te acompañamos desde la visita hasta la firma, con un proceso claro y sin letras chiquitas.',
  },
  {
    question: '¿Realmente no necesito aval ni fiador?',
    answer:
      'Así es. En Livora no pedimos aval, fiador ni póliza jurídica. El aval se sustituye por una verificación del inquilino: identidad, ingresos, historial crediticio y situación laboral. Si el perfil es sólido, avanzamos a contrato.',
  },
  {
    question: '¿Cuál es la estancia mínima?',
    answer:
      'El contrato estándar es de 1 año. Una estancia más corta es posible solo si el propietario la acepta. En el formulario puedes indicar el plazo que tienes en mente; 12 meses aparece seleccionado de inicio.',
  },
  {
    question: '¿Puedo visitar el departamento antes de firmar?',
    answer:
      'Sí. Las visitas presenciales están disponibles antes de cualquier firma. Agenda el recorrido desde la ficha del hogar o con el botón Agendar visita, y confirma horario con el equipo.',
  },
  {
    question: '¿Cuáles son los requisitos de verificación para nacionales y extranjeros?',
    answer:
      'Para residentes en México pedimos identificación oficial vigente, comprobantes de ingreso de los últimos 3 meses, revisión de crédito y comprobante de empleo. Si eres extranjero o aplicas como empresa, armamos un expediente equivalente: pasaporte o forma migratoria, estados de cuenta o carta laboral internacional, y en su caso documentos de la compañía. Te decimos exactamente qué falta, sin vueltas.',
  },
  {
    question: '¿Aceptan mascotas?',
    answer:
      'Los hogares de este catálogo son pet friendly. En Bucareli el depósito por mascota es de $3,000. En Toreo y Los Pinos hay área o pet zone en el desarrollo. Confirma raza, tamaño y condiciones al agendar la visita.',
  },
  {
    question: '¿Qué incluyen los servicios y el mantenimiento?',
    answer:
      'En Los Pinos el mantenimiento está incluido. En Bucareli los servicios se pagan por consumo y el edificio cubre amenidades, mantenimiento en sitio y seguridad. En Toreo, agua, luz y gas se pagan según consumo, y el internet se contrata con el proveedor autorizado. En cada ficha ves el detalle de esa unidad.',
  },
  {
    question: '¿Hay estacionamiento?',
    answer:
      'En Toreo el cajón está disponible por $1,500 al mes. En Bucareli, por $2,000 al mes. En Los Pinos la disponibilidad se confirma al agendar la visita. Ningún precio de renta incluye el estacionamiento, salvo que se indique lo contrario.',
  },
  {
    question: '¿Se puede vivir con roomies?',
    answer:
      'Sí, siempre que las personas que van a habitar el departamento queden declaradas en el contrato y pasen la verificación. En unidades de 2 recámaras es una opción natural; en lofts y de 1 recámara lo revisamos según ocupación y reglamento del edificio.',
  },
  {
    question: '¿Cómo funcionan el depósito y los pagos?',
    answer:
      'Al firmar se cubre el primer mes de renta y un depósito en garantía, por lo general equivalente a un mes, salvo que el propietario indique otra condición. Los pagos siguientes son mensuales, en pesos. Livora no cobra membresías ni porcentajes de reserva en línea.',
  },
]

export const budgetOptions = [
  { label: 'Cualquiera', value: '' },
  { label: 'Hasta $15,000', value: '15000' },
  { label: 'Hasta $20,000', value: '20000' },
  { label: 'Hasta $25,000', value: '25000' },
  { label: 'Hasta $35,000+', value: '36000' },
]

export const typeOptions = [
  { label: 'Cualquiera', value: '' },
  { label: 'Loft', value: 'loft' },
  { label: '1 recámara', value: '1' },
  { label: '2 recámaras', value: '2' },
]
