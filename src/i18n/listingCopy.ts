import type { Listing } from '../data/listings'
import type { Locale } from './locale'

export type ListingEnglish = {
  title?: string
  neighborhood?: string
  address?: string
  bedroomsLabel?: string
  areaLabel?: string
  parkingNote?: string
  furnishedNote?: string
  petNote?: string
  highlights?: string[]
  amenities?: string[]
  summary?: string
  description?: string[]
  minStay?: string
  requirements?: string
  promoBadge?: string
  promoDetails?: string
}

const amenityEn: Record<string, string> = {
  Alberca: 'Pool',
  'Alberca climatizada': 'Heated pool',
  Gimnasio: 'Gym',
  'Gimnasio 24/7': '24/7 gym',
  Coworking: 'Coworking',
  'Terraza y asador': 'Terrace and grill',
  'Roof garden': 'Roof garden',
  'Roof garden y asadores': 'Roof garden and grills',
  'Mantenimiento en sitio': 'On-site maintenance',
  'Seguridad 24 horas': '24-hour security',
  Elevador: 'Elevator',
  'Espacio pet friendly': 'Pet-friendly area',
  'Cocina integral': 'Full kitchen',
  'Lavadora y secadora': 'Washer and dryer',
  Refrigerador: 'Refrigerator',
  'Salón social': 'Social lounge',
  Lounge: 'Lounge',
  'Flex Studio': 'Flex Studio',
  'Sala de juntas': 'Meeting room',
  'Private dining': 'Private dining',
  Asadores: 'Grills',
  'Patio central': 'Central courtyard',
  'Horno de pizza': 'Pizza oven',
  'Área de bar': 'Bar area',
  Fogateros: 'Fire pits',
  'Vigilancia 24/7, CCTV y accesos electrónicos': '24/7 security, CCTV, and electronic access',
  'Cocina integral con estufa de 4 quemadores, microondas y refrigerador':
    'Full kitchen with 4-burner stove, microwave, and refrigerator',
  'Cuarto de lavado': 'Laundry room',
  'Persianas blackout': 'Blackout blinds',
  'Game room': 'Game room',
  'Sala de eventos': 'Event room',
  'Pet zone': 'Pet zone',
  'Estacionamiento para bicicletas': 'Bike parking',
  Seguridad: 'Security',
  Lavandería: 'Laundry',
  'Área para mascotas': 'Pet area',
  'Salón de juegos': 'Game room',
  'Salón de eventos': 'Event hall',
}

const phraseEn: Record<string, string> = {
  'Contrato a 1 año': '1-year lease',
  'Visitas presenciales': 'In-person visits',
  'Mantenimiento incluido': 'Maintenance included',
  'Contrato mínimo de 12 meses': 'Minimum 12-month lease',
  'Amenidades y mantenimiento incluidos': 'Amenities and maintenance included',
  'Se aceptan mascotas': 'Pets welcome',
  '12 meses': '12 months',
  Inmediata: 'Immediate',
  'Aval o póliza jurídica, según el arrendador': 'Guarantor or legal policy, depending on the landlord',
  'Aval o póliza jurídica': 'Guarantor or legal policy',
  Loft: 'Loft',
  Estudio: 'Studio',
  '1 recámara': '1 bedroom',
  '2 recámaras': '2 bedrooms',
}

const listingEnglish: Record<string, ListingEnglish> = {
  'bucareli-2-habitaciones': {
    title: 'Bucareli – 2 Bedrooms',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, Juárez',
    bedroomsLabel: '2 bedrooms',
    areaLabel: '2 bedrooms · 2 bathrooms · approx. 76 m²',
    parkingNote: 'Parking: $2,000 MXN per month.',
    furnishedNote:
      'Full kitchen, refrigerator, washer, and dryer. Furniture can be added for 20% above the rent.',
    petNote: 'Pet friendly. Pet deposit: $3,000 MXN.',
    highlights: ['1-year lease', 'In-person visits', 'Maintenance included'],
    summary:
      'Two bedrooms at Bucareli 35, minutes from Reforma, in a new building with contemporary amenities.',
    description: [
      'Come see Bucareli 35 in Juárez, minutes from Paseo de la Reforma, the Monument to the Revolution, and Avenida Insurgentes. It is a new, well-connected building with current amenities.',
      'The 2-bedroom, 2-bathroom apartment is about 76 m². It includes a full kitchen, refrigerator, washer, and dryer. If you prefer it furnished, furniture costs an extra 20% on top of the rent.',
      'The process is a clear screening and the corresponding deposit. The standard lease is 12 months. Tours are available before signing.',
      'Parking is $2,000 MXN per month. If you come with a pet, the pet-friendly deposit is $3,000 MXN. Utilities are billed by usage; the rest of what the building includes is part of the stay.',
    ],
    minStay: '12 months',
    requirements: 'Guarantor or legal policy, depending on the landlord',
  },
  'bucareli-loft': {
    title: 'Bucareli – Loft',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, Juárez',
    bedroomsLabel: 'Loft',
    areaLabel: 'Loft · 1 bathroom · approx. 38 m²',
    parkingNote: 'Parking: $2,000 MXN per month.',
    furnishedNote: 'Full kitchen and refrigerator. Furniture can be added for 20% above the rent.',
    petNote: 'Pet friendly. Pet deposit: $3,000 MXN.',
    highlights: ['1-year lease', 'In-person visits', 'Maintenance included'],
    summary: 'A 38 m² loft at Bucareli 35, minutes from Reforma and downtown.',
    description: [
      'The Bucareli 35 loft is in Juárez, near Reforma, the Monument to the Revolution, and Insurgentes. The building is new and the connection to the city is immediate.',
      'The unit is about 38 m² and includes a full kitchen and refrigerator. Furniture is optional, for an extra 20% on top of the rent.',
      'First you book a visit, then we complete screening and the deposit. The standard term is one year.',
      'Parking is $2,000 MXN per month. The pet deposit is $3,000 MXN. Utilities are billed by usage.',
    ],
    minStay: '12 months',
    requirements: 'Guarantor or legal policy, depending on the landlord',
  },
  'bucareli-1-habitacion': {
    title: 'Bucareli – 1 Bedroom',
    neighborhood: 'Juárez',
    address: 'Bucareli 35, Juárez',
    bedroomsLabel: '1 bedroom',
    areaLabel: '1 bedroom · 1 bathroom · approx. 47–51 m²',
    parkingNote: 'Parking: $2,000 MXN per month.',
    furnishedNote: 'Full kitchen and refrigerator. Furniture can be added for 20% above the rent.',
    petNote: 'Pet friendly. Pet deposit: $3,000 MXN.',
    highlights: ['1-year lease', 'In-person visits', 'Maintenance included'],
    summary: 'One bedroom at Bucareli 35, with an open kitchen and Juárez at the door.',
    description: [
      'This 1-bedroom apartment is at Bucareli 35 in Juárez, minutes from Reforma, the Monument to the Revolution, and Insurgentes.',
      'The approximate size is 47 to 51 m². It includes a full kitchen and refrigerator. If you want it furnished, furniture is quoted as an extra 20% on top of the rent.',
      'The process combines an in-person visit, screening, and deposit. The standard lease is 12 months.',
      'Parking: $2,000 MXN per month. Pet deposit: $3,000 MXN. Utilities are billed by usage; the building has a pool, gym, coworking, terrace, and 24-hour security.',
    ],
    minStay: '12 months',
    requirements: 'Guarantor or legal policy, depending on the landlord',
  },
  'gran-ciudad-chapultepec-1-recamara': {
    title: 'Gran Ciudad Chapultepec – 1 Bedroom, from $34,500',
    neighborhood: 'Roma Norte',
    address: 'Tampico 10, Roma Norte, Cuauhtémoc, Mexico City 06700',
    bedroomsLabel: '1 bedroom',
    areaLabel: '1 bedroom · 1 bathroom',
    parkingNote: 'Ask about parking availability when you book a visit.',
    furnishedNote: 'Unfurnished: from $34,500 MXN per month. Furnished option: from $37,980 MXN per month.',
    petNote: 'Pet deposit of $2,500 MXN and $348 MXN per month',
    highlights: [
      'Minimum 12-month lease',
      'Amenities and maintenance included',
      'Pets welcome',
      'Furnished from $37,980 MXN per month',
    ],
    summary:
      '1-bedroom, 1-bathroom apartments in Roma Norte, near Chapultepec. From $34,500 MXN per month, available now, with amenities and maintenance included.',
    description: [
      'Apartments in Mexico City at Gran Ciudad Chapultepec. Live in Roma Norte, near Chapultepec, in a 1-bedroom, 1-bathroom apartment.',
      'We have 4 options available now: $34,500, $34,800, $36,000, and $42,100 MXN per month.',
      'Promotions: on the $34,500, $34,800, and $36,000 options, 1 month free on a 12-month lease (subject to availability). On the $42,100 option, half a month free on a 12-month lease (subject to availability).',
      'Prices and discounts apply to leases of at least 12 months.',
      'Includes a full kitchen with a 4-burner stove, microwave, and refrigerator, a laundry room, and blackout blinds. Unfurnished: from $34,500 MXN per month. Furnished option: from $37,980 MXN per month.',
      'Rent includes amenity use and maintenance, plus preventive maintenance. The building has a gym, social lounge, coworking, meeting room, grills, central courtyard, and more. There is 24/7 security, CCTV, and electronic access.',
      'Optional internet: $1,218 MXN per month. Water, gas, and electricity are billed separately, by usage.',
      'Pets are welcome, with a pet deposit of $2,500 MXN and $348 MXN per month.',
      'Photos are of Gran Ciudad Chapultepec and similar apartments in the building; they are illustrative.',
    ],
    minStay: '12 months',
    requirements:
      'No guarantor. Proof of income of 2.5 times the rent and a good credit history. Refundable deposit of one month of rent. Screening: $910 MXN for an individual and $1,165 MXN for a company. Optional internet: $1,218 MXN per month. Utilities billed by usage.',
    promoBadge: 'Up to 1 month free on a 12-month lease',
    promoDetails:
      'Options at $34,500, $34,800, and $36,000: 1 month free on a 12-month lease (subject to availability). Option at $42,100: half a month free on a 12-month lease (subject to availability).',
  },
  'gran-ciudad-chapultepec-estudio': {
    title: 'Gran Ciudad Chapultepec – Studio, from $31,500',
    neighborhood: 'Roma Norte',
    address: 'Tampico 10, Roma Norte, Cuauhtémoc, Mexico City 06700',
    bedroomsLabel: 'Studio',
    areaLabel: 'Studio · 1 bathroom',
    parkingNote: 'Ask about parking availability when you book a visit.',
    furnishedNote: 'Unfurnished: $31,500 MXN per month. Furnished option: $34,400 MXN per month.',
    petNote: 'Pet deposit of $2,500 MXN and $348 MXN per month',
    highlights: [
      'Minimum 12-month lease',
      'Amenities and maintenance included',
      'Pets welcome',
      'Furnished for $34,400 MXN per month',
    ],
    summary:
      'Studio with 1 bathroom in Roma Norte, near Chapultepec. From $31,500 MXN per month, available from January 15, 2027.',
    description: [
      'Apartments in Mexico City at Gran Ciudad Chapultepec. This studio with 1 bathroom is in Roma Norte, near Chapultepec.',
      'Rent starts at $31,500 MXN per month, with a minimum 12-month lease. Available from January 15, 2027.',
      'Includes a full kitchen with a 4-burner stove, microwave, and refrigerator, a laundry room, and blackout blinds. Unfurnished: $31,500 MXN per month. Furnished option: $34,400 MXN per month.',
      'Rent includes amenity use and maintenance, plus preventive maintenance. The building has a gym, social lounge, coworking, meeting room, grills, central courtyard, and more. There is 24/7 security, CCTV, and electronic access.',
      'Optional internet: $1,218 MXN per month. Water, gas, and electricity are billed separately, by usage.',
      'Pets are welcome, with a pet deposit of $2,500 MXN and $348 MXN per month.',
      'Photos are of Gran Ciudad Chapultepec and are illustrative. Furniture shown in some images corresponds to the furnished option.',
    ],
    minStay: '12 months',
    requirements:
      'No guarantor. Proof of income of 2.5 times the rent and a good credit history. Refundable deposit of one month of rent. Screening: $910 MXN for an individual and $1,165 MXN for a company. Optional internet: $1,218 MXN per month. Utilities billed by usage.',
  },
}

function firstFilled(...values: Array<string | undefined>): string {
  for (const value of values) {
    const next = value?.trim()
    if (next) return next
  }
  return ''
}

function translatePhrase(value: string): string {
  return phraseEn[value] ?? amenityEn[value] ?? value
}

function translateList(values: string[], english?: string[]): string[] {
  if (english && english.length > 0) return english
  return values.map((item) => translatePhrase(item))
}

export function localizeListing(listing: Listing, locale: Locale): Listing {
  if (locale === 'es') return listing

  const fallback = listingEnglish[listing.slug]
  const title = firstFilled(listing.titleEn, fallback?.title, listing.title)
  const amenities = listing.amenitiesEn?.length
    ? listing.amenitiesEn
    : translateList(listing.amenities, fallback?.amenities)
  const highlights = listing.highlightsEn?.length
    ? listing.highlightsEn
    : translateList(listing.highlights, fallback?.highlights)
  const description = listing.descriptionEn?.length
    ? listing.descriptionEn
    : fallback?.description?.length
      ? fallback.description
      : listing.description

  return {
    ...listing,
    title,
    neighborhood: firstFilled(listing.neighborhoodEn, fallback?.neighborhood, listing.neighborhood),
    address: firstFilled(listing.addressEn, fallback?.address, listing.address),
    bedroomsLabel: firstFilled(
      listing.bedroomsLabelEn,
      fallback?.bedroomsLabel,
      translatePhrase(listing.bedroomsLabel),
    ),
    areaLabel: firstFilled(listing.areaLabelEn, fallback?.areaLabel, translateAreaLabel(listing.areaLabel)),
    parkingNote: firstFilled(listing.parkingNoteEn, fallback?.parkingNote, listing.parkingNote),
    furnishedNote: firstFilled(listing.furnishedNoteEn, fallback?.furnishedNote, listing.furnishedNote),
    petNote: firstFilled(listing.petNoteEn, fallback?.petNote, listing.petNote),
    summary: firstFilled(listing.summaryEn, fallback?.summary, listing.summary),
    minStay: firstFilled(listing.minStayEn, fallback?.minStay, translatePhrase(listing.minStay ?? ''), listing.minStay),
    requirements: firstFilled(
      listing.requirementsEn,
      fallback?.requirements,
      translatePhrase(listing.requirements ?? ''),
      listing.requirements,
    ),
    promoBadge: firstFilled(listing.promoBadgeEn, fallback?.promoBadge, listing.promoBadge) || listing.promoBadge,
    promoDetails:
      firstFilled(listing.promoDetailsEn, fallback?.promoDetails, listing.promoDetails) || listing.promoDetails,
    highlights,
    amenities,
    description,
    images: listing.images.map((image, index) => ({
      ...image,
      alt: image.altEn?.trim() || `${title}, photo ${index + 1}`,
    })),
    nearbyPoints: listing.nearbyPoints?.map((point) => ({
      ...point,
      name: point.nameEn?.trim() || translateNearby(point.name),
    })),
  }
}

function translateAreaLabel(value: string): string {
  return value
    .replaceAll('recámaras', 'bedrooms')
    .replaceAll('recámara', 'bedroom')
    .replaceAll('baños', 'bathrooms')
    .replaceAll('baño', 'bathroom')
    .replaceAll('aprox.', 'approx.')
    .replaceAll('Estudio', 'Studio')
}

function translateNearby(name: string): string {
  return name
    .replace('Metro Juárez (Línea 3)', 'Juárez Metro (Line 3)')
    .replace('Metro Hidalgo (Líneas 2 y 3)', 'Hidalgo Metro (Lines 2 and 3)')
    .replace('Metro Revolución (Línea 2)', 'Revolución Metro (Line 2)')
    .replace('Monumento a la Revolución', 'Monument to the Revolution')
    .replace('Alameda Central', 'Alameda Central')
}
