export type ZoneId = string
export type UnitType = 'loft' | '1' | '2'
export type ListingStatus = 'available' | 'paused' | 'rented'

export type ListingImage = {
  src: string
  fallback?: string
  alt: string
  altEn?: string
}

export type NearbyPoint = {
  name: string
  lat: number | null
  lng: number | null
  nameEn?: string
}

export type Listing = {
  slug: string
  title: string
  zone: ZoneId
  neighborhood: string
  address: string
  unitType: UnitType
  bedroomsLabel: string
  bedrooms: number
  bathrooms: number
  areaLabel: string
  price: number
  petFriendly: boolean
  parkingAvailable: boolean
  parkingNote: string
  maintenanceIncluded: boolean
  furnishedNote: string
  petNote: string
  highlights: string[]
  amenities: string[]
  summary: string
  description: string[]
  images: ListingImage[]
  featured: boolean
  status?: ListingStatus
  minStay?: string
  requirements?: string
  furnished?: boolean
  areaM2?: number | null
  promoBadge?: string
  promoDetails?: string
  availableFrom?: string
  lat?: number | null
  lng?: number | null
  nearbyPoints?: NearbyPoint[]
  titleEn?: string
  neighborhoodEn?: string
  addressEn?: string
  bedroomsLabelEn?: string
  areaLabelEn?: string
  parkingNoteEn?: string
  furnishedNoteEn?: string
  petNoteEn?: string
  highlightsEn?: string[]
  amenitiesEn?: string[]
  summaryEn?: string
  descriptionEn?: string[]
  minStayEn?: string
  requirementsEn?: string
  promoBadgeEn?: string
  promoDetailsEn?: string
}

function gallery(
  slug: string,
  count: number,
  title: string,
  fallbacks: string[] = [],
): ListingImage[] {
  return Array.from({ length: count }, (_, index) => {
    const n = String(index + 1).padStart(2, '0')
    const fallback = fallbacks[index]
    return {
      src: `/images/listings/${slug}/${n}.jpg`,
      fallback: fallback && !fallback.includes('nesteyliving.com') ? fallback : undefined,
      alt: `${title}, fotografía ${index + 1}`,
    }
  })
}

const toreoAmenities = [
  'Alberca climatizada',
  'Gimnasio 24/7',
  'Coworking',
  'Game room',
  'Roof garden y asadores',
  'Sala de eventos',
  'Pet zone',
  'Estacionamiento para bicicletas',
  'Elevador',
  'Seguridad',
]

const bucareliAmenities = [
  'Alberca',
  'Gimnasio',
  'Coworking',
  'Terraza y asador',
  'Roof garden',
  'Mantenimiento en sitio',
  'Seguridad 24 horas',
  'Elevador',
  'Espacio pet friendly',
]

const losPinosAmenities = [
  'Alberca',
  'Gimnasio',
  'Coworking',
  'Roof garden',
  'Salón de juegos',
  'Lavandería',
  'Área para mascotas',
  'Salón de eventos',
  'Elevador',
  'Seguridad',
]

const bucareliLocation = {
  lat: 19.433252,
  lng: -99.150835,
  nearbyPoints: [
    { name: 'Metro Juárez (Línea 3)', lat: 19.433167, lng: -99.147792 },
    { name: 'Metro Hidalgo (Líneas 2 y 3)', lat: 19.437295, lng: -99.147105 },
    { name: 'Metro Revolución (Línea 2)', lat: 19.4392, lng: -99.154347 },
    { name: 'Monumento a la Revolución', lat: 19.436179, lng: -99.154629 },
    { name: 'Alameda Central', lat: 19.435556, lng: -99.143889 },
  ] satisfies NearbyPoint[],
}

const toreoLocation = {
  lat: 19.4544,
  lng: -99.2191,
  nearbyPoints: [
    { name: 'Metro Cuatro Caminos / Toreo (Línea 2)', lat: 19.459592, lng: -99.215899 },
    { name: 'Toreo Parque Central', lat: 19.453979, lng: -99.219054 },
    { name: 'Periférico Blvd. Manuel Ávila Camacho', lat: 19.454722, lng: -99.219123 },
  ] satisfies NearbyPoint[],
}

const losPinosLocation = {
  lat: 19.391851,
  lng: -99.189211,
  nearbyPoints: [
    { name: 'Metro San Pedro de los Pinos (Línea 7)', lat: 19.391275, lng: -99.186051 },
    { name: 'Metro Constituyentes (Línea 7)', lat: 19.411858, lng: -99.191265 },
    { name: 'Metro Chapultepec (Línea 1)', lat: 19.420783, lng: -99.176288 },
    { name: 'Los Pinos, Bosque de Chapultepec', lat: 19.41362, lng: -99.19188 },
  ] satisfies NearbyPoint[],
}

const listingsSeed: Listing[] = [
  {
    slug: 'toreo-2-habitaciones',
    title: 'Toreo – 2 Habitaciones',
    zone: 'Toreo',
    neighborhood: 'Lomas de Sotelo',
    address: 'Lomas de Sotelo, a unos pasos de Plaza Toreo',
    unitType: '2',
    bedroomsLabel: '2 recámaras',
    bedrooms: 2,
    bathrooms: 2,
    areaLabel: '2 recámaras · 2 baños',
    price: 30000,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento disponible por $1,500 al mes.',
    maintenanceIncluded: false,
    furnishedNote: 'El espacio se entrega listo para habitar, con sala y comedor amueblados.',
    petNote: 'Pet friendly, con pet zone en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Pet friendly'],
    amenities: toreoAmenities,
    summary:
      'Departamento de dos recámaras en Lomas de Sotelo, con vista abierta y amenidades de torre.',
    description: [
      'Ubicado en Lomas de Sotelo, a tan solo pasos de Plaza Comercial Toreo, este departamento te deja en una de las zonas más dinámicas del poniente. El acceso a Periférico y a las vías principales mantiene la ciudad a la mano.',
      'La unidad de 2 recámaras y 2 baños se renta con contrato estándar de 12 meses; un plazo menor solo aplica si el propietario lo autoriza. Puedes visitar el departamento antes de firmar.',
      'El desarrollo ofrece alberca climatizada, gimnasio 24/7, coworking, game room, roof garden con asadores, sala de eventos, pet zone y estacionamiento para bicicletas. El cajón de estacionamiento está disponible por $1,500 al mes.',
      'Agua, luz y gas se pagan según consumo. El internet se contrata con el proveedor autorizado del edificio.',
    ],
    images: gallery('toreo-2-habitaciones', 8, 'Toreo – 2 Habitaciones', [
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8589-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8590-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8593-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8595-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8596-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8598-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8602-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8604-scaled.jpeg',
    ]),
    featured: true,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...toreoLocation,
  },
  {
    slug: 'toreo-loft',
    title: 'Toreo – Loft',
    zone: 'Toreo',
    neighborhood: 'Lomas de Sotelo',
    address: 'Lomas de Sotelo, a unos pasos de Plaza Toreo',
    unitType: 'loft',
    bedroomsLabel: 'Loft',
    bedrooms: 0,
    bathrooms: 1,
    areaLabel: 'Loft · 1 baño',
    price: 15000,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento disponible por $1,500 al mes.',
    maintenanceIncluded: false,
    furnishedNote: 'Loft amueblado, con sala, comedor y área de descanso integrados.',
    petNote: 'Pet friendly, con pet zone en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Pet friendly'],
    amenities: toreoAmenities,
    summary: 'Loft luminoso en Toreo, pensado para quien busca un espacio compacto y bien resuelto.',
    description: [
      'Este loft está en Lomas de Sotelo, a unos pasos de Plaza Comercial Toreo, con salida rápida a Periférico y al resto de la ciudad.',
      'Se renta con contrato estándar de 12 meses. Si necesitas un plazo más corto, lo revisamos con el propietario. Las visitas presenciales están disponibles antes de firmar.',
      'El edificio suma alberca climatizada, gimnasio 24/7, coworking, game room, roof garden con asadores, sala de eventos y pet zone. El estacionamiento se puede contratar por $1,500 al mes.',
      'Los servicios de agua, luz y gas se pagan según consumo. El internet se contrata con el proveedor autorizado.',
    ],
    images: gallery('toreo-loft', 8, 'Toreo – Loft', [
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8554-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8555-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8556-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8557-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8558-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8559-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8560-scaled.jpeg',
      'https://nesteyliving.com/wp-content/uploads/2025/04/IMG_8561-scaled.jpeg',
    ]),
    featured: false,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...toreoLocation,
  },
  {
    slug: 'toreo-1-hab',
    title: 'Toreo – 1 Hab',
    zone: 'Toreo',
    neighborhood: 'Lomas de Sotelo',
    address: 'Lomas de Sotelo, a unos pasos de Plaza Toreo',
    unitType: '1',
    bedroomsLabel: '1 recámara',
    bedrooms: 1,
    bathrooms: 1,
    areaLabel: '1 recámara · 1 baño',
    price: 17900,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento disponible por $1,500 al mes.',
    maintenanceIncluded: false,
    furnishedNote: 'Departamento amueblado, con sala y área de trabajo junto a la ventana.',
    petNote: 'Pet friendly, con pet zone en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Pet friendly'],
    amenities: toreoAmenities,
    summary: 'Una recámara en Toreo, con luz natural y amenidades completas de torre.',
    description: [
      'Departamento de 1 recámara y 1 baño en Lomas de Sotelo, junto a Plaza Comercial Toreo. La ubicación conecta con Periférico y con el resto de la zona metropolitana.',
      'El plazo estándar es de un año; una estancia más corta queda sujeta a lo que acepte el propietario. Puedes recorrer el departamento en persona antes de firmar.',
      'Como residente tienes acceso a alberca climatizada, gimnasio 24/7, coworking, game room, roof garden con asadores, sala de eventos y pet zone. El cajón de estacionamiento cuesta $1,500 al mes.',
      'Agua, luz y gas se cobran según consumo. El internet se contrata con el proveedor autorizado del desarrollo.',
    ],
    images: gallery('toreo-1-hab', 8, 'Toreo – 1 Hab', [
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8563-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8564-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8565-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8566-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8567-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8568-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8569-de-tamano-grande.jpeg',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/IMG_8570-de-tamano-grande.jpeg',
    ]),
    featured: false,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...toreoLocation,
  },
  {
    slug: 'bucareli-2-habitaciones',
    title: 'Bucareli – 2 Habitaciones',
    zone: 'Bucareli',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, colonia Juárez',
    unitType: '2',
    bedroomsLabel: '2 recámaras',
    bedrooms: 2,
    bathrooms: 2,
    areaLabel: '2 recámaras · 2 baños · 76 m² aprox.',
    price: 36488.07,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento: $2,000 al mes.',
    maintenanceIncluded: true,
    furnishedNote:
      'Cocina integral, refrigerador, lavadora y secadora. El mobiliario se puede agregar por un 20% adicional sobre la renta.',
    petNote: 'Pet friendly. Depósito por mascota: $3,000.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: [
      ...bucareliAmenities,
      'Cocina integral',
      'Lavadora y secadora',
    ],
    summary:
      'Dos recámaras en Bucareli 35, a minutos de Reforma, con edificio nuevo y amenidades contemporáneas.',
    description: [
      'Ven a conocer Bucareli 35, en la colonia Juárez, a minutos de Paseo de la Reforma, el Monumento a la Revolución y Avenida Insurgentes. Es un edificio nuevo, bien conectado y con amenidades actuales.',
      'El departamento de 2 recámaras y 2 baños mide alrededor de 76 m². Incluye cocina integral, refrigerador, lavadora y secadora. Si lo prefieres amueblado, el mobiliario tiene un costo adicional del 20% sobre la renta.',
      'El proceso es una verificación clara y el depósito correspondiente. El contrato estándar es de 12 meses. Hay tours disponibles antes de firmar.',
      'El estacionamiento cuesta $2,000 al mes. Si vienes con mascota, el depósito pet friendly es de $3,000. Los servicios se pagan por consumo; el resto de lo incluido en el edificio forma parte de la estancia.',
    ],
    images: gallery('bucareli-2-habitaciones', 11, 'Bucareli – 2 Habitaciones', [
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4585-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4586-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4589-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4594-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4606-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4607-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4598-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4611-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4544-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4667-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4674-de-tamano-grande.png',
    ]),
    featured: true,
    availableFrom: 'Inmediata',
    ...bucareliLocation,
  },
  {
    slug: 'bucareli-loft',
    title: 'Bucareli – Loft',
    zone: 'Bucareli',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, colonia Juárez',
    unitType: 'loft',
    bedroomsLabel: 'Loft',
    bedrooms: 0,
    bathrooms: 1,
    areaLabel: 'Loft · 1 baño · 38 m² aprox.',
    price: 19851.08,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento: $2,000 al mes.',
    maintenanceIncluded: true,
    furnishedNote:
      'Cocina integral y refrigerador. El mobiliario se puede agregar por un 20% adicional sobre la renta.',
    petNote: 'Pet friendly. Depósito por mascota: $3,000.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: [...bucareliAmenities, 'Cocina integral', 'Refrigerador'],
    summary: 'Loft de 38 m² en Bucareli 35, a minutos de Reforma y del centro de la ciudad.',
    description: [
      'El loft de Bucareli 35 está en la colonia Juárez, cerca de Reforma, el Monumento a la Revolución e Insurgentes. El edificio es nuevo y la conexión con la ciudad es inmediata.',
      'La unidad mide alrededor de 38 m² e incluye cocina integral y refrigerador. El mobiliario es opcional, con un costo adicional del 20% sobre la renta.',
      'Primero agendas una visita, después hacemos la verificación y el depósito. El plazo estándar es de un año.',
      'El estacionamiento cuesta $2,000 al mes. El depósito por mascota es de $3,000. Los servicios se pagan por consumo.',
    ],
    images: gallery('bucareli-loft', 11, 'Bucareli – Loft', [
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4545-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4548-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4550-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4551-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4553-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4558-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4544-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4667-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4674-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4684-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4693-de-tamano-grande-1.png',
    ]),
    featured: false,
    availableFrom: 'Inmediata',
    ...bucareliLocation,
  },
  {
    slug: 'bucareli-1-habitacion',
    title: 'Bucareli – 1 Habitación',
    zone: 'Bucareli',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, colonia Juárez',
    unitType: '1',
    bedroomsLabel: '1 recámara',
    bedrooms: 1,
    bathrooms: 1,
    areaLabel: '1 recámara · 1 baño · 47–51 m² aprox.',
    price: 23683.48,
    petFriendly: true,
    parkingAvailable: true,
    parkingNote: 'Estacionamiento: $2,000 al mes.',
    maintenanceIncluded: true,
    furnishedNote:
      'Cocina integral y refrigerador. El mobiliario se puede agregar por un 20% adicional sobre la renta.',
    petNote: 'Pet friendly. Depósito por mascota: $3,000.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: [...bucareliAmenities, 'Cocina integral', 'Refrigerador'],
    summary:
      'Una recámara en Bucareli 35, con cocina abierta y la colonia Juárez a la puerta.',
    description: [
      'Este departamento de 1 recámara está en Bucareli 35, colonia Juárez, a minutos de Reforma, el Monumento a la Revolución e Insurgentes.',
      'El metraje aproximado va de 47 a 51 m². Incluye cocina integral y refrigerador. Si quieres el departamento amueblado, el mobiliario se cotiza como un 20% adicional sobre la renta.',
      'El proceso combina visita presencial, verificación y depósito. El contrato estándar es de 12 meses.',
      'Estacionamiento: $2,000 al mes. Depósito por mascota: $3,000. Los servicios se pagan por consumo; el edificio cuenta con alberca, gimnasio, coworking, terraza y seguridad las 24 horas.',
    ],
    images: gallery('bucareli-1-habitacion', 12, 'Bucareli – 1 Habitación', [
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4561-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4564-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4565-de-tamano-grande-1.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4570-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4572-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4576-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4581-de-tamano-grande.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4544-de-tamano-grande-2.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4667-de-tamano-grande-2.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4674-de-tamano-grande-2.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4684-de-tamano-grande-2.png',
      'https://nesteyliving.com/wp-content/uploads/formidable/3/Nomad-Bucareli35-4693-de-tamano-grande-2.png',
    ]),
    featured: false,
    availableFrom: 'Inmediata',
    ...bucareliLocation,
  },
  {
    slug: 'los-pinos-2-hab',
    title: 'Los Pinos – 2 Hab',
    zone: 'Los Pinos',
    neighborhood: 'Nápoles / Periférico',
    address: 'Los Pinos, sobre Periférico',
    unitType: '2',
    bedroomsLabel: '2 recámaras',
    bedrooms: 2,
    bathrooms: 2,
    areaLabel: '2 recámaras · 2 baños',
    price: 22027,
    petFriendly: true,
    parkingAvailable: false,
    parkingNote: 'Consulta disponibilidad de estacionamiento al agendar tu visita.',
    maintenanceIncluded: true,
    furnishedNote: 'Opción a amueblar con costo extra.',
    petNote: 'Pet friendly, con área para mascotas en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: losPinosAmenities,
    summary:
      'Dos recámaras en Los Pinos, con acabados nuevos, mantenimiento incluido y salida directa a Periférico.',
    description: [
      'Los Pinos ofrece departamentos de 1 y 2 recámaras, además de lofts, todos con acabados nuevos y amenidades modernas. La ubicación sobre Periférico facilita el acceso al resto de la ciudad.',
      'Esta unidad de 2 recámaras y 2 baños incluye mantenimiento. Hay opción de amueblar con costo extra.',
      'El contrato estándar es de 12 meses. Un plazo menor solo aplica si el propietario lo acepta. Los tours se pueden agendar sin costo antes de firmar.',
      'El desarrollo cuenta con salón de juegos, lavandería, área para mascotas, salón de eventos, gimnasio, roof garden, elevador, alberca y coworking.',
    ],
    images: gallery('los-pinos-2-hab', 13, 'Los Pinos – 2 Hab'),
    featured: true,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...losPinosLocation,
  },
  {
    slug: 'los-pinos-1-hab',
    title: 'Los Pinos – 1 Hab',
    zone: 'Los Pinos',
    neighborhood: 'Nápoles / Periférico',
    address: 'Los Pinos, sobre Periférico',
    unitType: '1',
    bedroomsLabel: '1 recámara',
    bedrooms: 1,
    bathrooms: 1.5,
    areaLabel: '1 recámara · 1.5 baños',
    price: 18254,
    petFriendly: true,
    parkingAvailable: false,
    parkingNote: 'Consulta disponibilidad de estacionamiento al agendar tu visita.',
    maintenanceIncluded: true,
    furnishedNote: 'Opción a amueblar con costo extra.',
    petNote: 'Pet friendly, con área para mascotas en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: losPinosAmenities,
    summary:
      'Una recámara y baño y medio en Los Pinos, con mantenimiento incluido y amenidades de conjunto.',
    description: [
      'Departamento de 1 recámara y 1.5 baños en Los Pinos, sobre Periférico, con acabados nuevos y una distribución pensada para el día a día.',
      'El mantenimiento está incluido y puedes amueblar el departamento con un costo extra.',
      'La estancia estándar es de un año. Si buscas un plazo distinto, lo confirmamos con el propietario. Las visitas se pueden agendar sin costo.',
      'Como residente tienes acceso a gimnasio, roof garden, alberca, coworking, lavandería, salón de juegos, salón de eventos y área para mascotas.',
    ],
    images: gallery('los-pinos-1-hab', 9, 'Los Pinos – 1 Hab'),
    featured: false,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...losPinosLocation,
  },
  {
    slug: 'los-pinos-loft',
    title: 'Los Pinos – Loft',
    zone: 'Los Pinos',
    neighborhood: 'Nápoles / Periférico',
    address: 'Los Pinos, sobre Periférico',
    unitType: 'loft',
    bedroomsLabel: 'Loft',
    bedrooms: 0,
    bathrooms: 1,
    areaLabel: 'Loft · 1 baño',
    price: 13701.18,
    petFriendly: true,
    parkingAvailable: false,
    parkingNote: 'Consulta disponibilidad de estacionamiento al agendar tu visita.',
    maintenanceIncluded: true,
    furnishedNote: 'Por ahora, las unidades loft se entregan sin amueblar.',
    petNote: 'Pet friendly, con área para mascotas en el desarrollo.',
    highlights: ['Contrato a 1 año', 'Visitas presenciales', 'Mantenimiento incluido'],
    amenities: losPinosAmenities,
    summary: 'Loft en Los Pinos, la entrada más accesible del catálogo, con mantenimiento incluido.',
    description: [
      'El loft de Los Pinos está sobre Periférico, con acabados nuevos y acceso rápido al resto de la ciudad.',
      'Por el momento, las unidades loft se ofrecen sin amueblar. El mantenimiento está incluido.',
      'El contrato estándar es de 12 meses. Puedes agendar un tour sin costo antes de firmar y completar la verificación con documentos claros.',
      'El desarrollo incluye elevador, gimnasio, roof garden, espacio pet friendly y seguridad.',
    ],
    images: gallery('los-pinos-loft', 8, 'Los Pinos – Loft'),
    featured: false,
    status: 'paused',
    availableFrom: 'Inmediata',
    ...losPinosLocation,
  },
]

export const listings: Listing[] = listingsSeed

export function seedListingBySlug(slug: string): Listing | undefined {
  return listings.find((listing) => listing.slug === slug)
}

export const zones: Array<ZoneId | 'Todas'> = ['Todas', 'Bucareli']

export function listingStatus(listing: Listing): ListingStatus {
  return listing.status ?? 'available'
}

export function isRetiredListing(listing: Pick<Listing, 'zone' | 'title' | 'slug'>): boolean {
  const haystack = `${listing.zone} ${listing.title} ${listing.slug}`.toLowerCase()
  return haystack.includes('toreo') || haystack.includes('los pinos') || haystack.includes('los-pinos')
}

export function isPublicListing(listing: Listing): boolean {
  return listingStatus(listing) === 'available' && !isRetiredListing(listing)
}

export function getListing(slug: string, source: Listing[] = listings): Listing | undefined {
  return source.find((listing) => listing.slug === slug)
}

export function zonesFromListings(source: Listing[]): string[] {
  const fromListings = Array.from(
    new Set(source.map((listing) => listing.zone).filter((zone) => zone && zone !== 'Todas')),
  )
  return ['Todas', ...fromListings]
}

export function formatPrice(price: number, locale: 'es' | 'en' = 'es'): string {
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price)
}
