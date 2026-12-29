export type Role = 'team' | 'partner' | 'admin'
export type Category = 'lodging' | 'transport' | 'venues' | 'extras'
export type BookingStatus = 'pending' | 'confirmed' | 'declined' | 'cancelled'
export type LocalText = [string, string]
export type City = {
  id: string
  name: string
  english: string
  region: string
  image: string
  description: LocalText
}
export type Account = {
  id: string
  name: string
  email: string
  password: string
  role: Role
}
export type Club = {
  id: string
  name: string
  sport: string
  city: string
  email: string
}
export type Partner = {
  id: string
  name: string
  city: string
  email: string
  notes: string
  verified: boolean
}
export type Member = {
  id: string
  owner: string
  name: string
  role: string
  email: string
}
export type Trip = {
  id: string
  owner: string
  name: string
  english?: string
  city: string
  sport: string
  type: string
  start: string
  end: string
  participants: number
  budget: number
  notes: string
}
export type Service = {
  id: string
  partnerId: string
  name: string
  city: string
  category: Category
  type: string
  sport: string
  capacity: number
  rate: number
  distance: number
  available: boolean
  from: string
  until: string
  image: string
  notes: string
  english?: string
}
export type Booking = {
  id: string
  owner: string
  tripId: string
  serviceId: string
  name: string
  category: Category
  start: string
  end: string
  participants: number
  total: number
  slot?: string
  status: BookingStatus
}
export type Activity = {
  id: string
  tripId: string
  date: string
  time: string
  type: string
  notes: string
  english?: string
}
export type Expense = {
  id: string
  tripId: string
  name: string
  english?: string
  category: Category
  date: string
  amount: number
}
export type Notice = {
  id: string
  owner: string
  text: LocalText
  read: boolean
  date: string
}
export type Ticket = {
  id: string
  owner: string
  name: string
  email: string
  subject: string
  message: string
  status: 'open' | 'resolved'
  replies: { id: string; sender: string; text: string; date: string }[]
}
export type Database = {
  users: Account[]
  teams: Club[]
  partners: Partner[]
  destinations: City[]
  members: Member[]
  trips: Trip[]
  services: Service[]
  bookings: Booking[]
  activities: Activity[]
  expenses: Expense[]
  notifications: Notice[]
  tickets: Ticket[]
}

export const categories: Category[] = [
  'lodging',
  'transport',
  'venues',
  'extras',
]
export const sports = [
  'football',
  'basketball',
  'swimming',
  'athletics',
  'multisport',
]
export const activityTypes = [
  'arrivals',
  'transfers',
  'checkin',
  'meals',
  'training',
  'match',
  'recovery',
  'logistics',
  'checkout',
  'departure',
]
export const serviceTypes: Record<Category, Record<string, LocalText>> = {
  lodging: { hotel: ['Hôtel', 'Hotel'], residence: ['Résidence', 'Residence'] },
  transport: {
    coach: ['Autocar', 'Coach'],
    minibus: ['Minibus', 'Minibus'],
    airport: ['Transfert aéroport', 'Airport transfer'],
    equipment: ['Transport du matériel', 'Equipment transport'],
  },
  venues: {
    stadium: ['Stade', 'Stadium'],
    pitch: ['Terrain d’entraînement', 'Training pitch'],
    gym: ['Salle de sport', 'Gym'],
    pool: ['Piscine', 'Swimming pool'],
    center: ['Centre de préparation', 'Performance centre'],
  },
  extras: {
    catering: ['Restauration sportive', 'Sports catering'],
    wellness: ['Santé et récupération', 'Health and recovery'],
    security: ['Sécurité', 'Security'],
    laundry: ['Blanchisserie', 'Laundry'],
    local: ['Assistance locale', 'Local assistance'],
  },
}
export const uid = () => crypto.randomUUID()
export const today = () => new Date().toISOString().slice(0, 10)
export function shift(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}
export const photo = (id: string) => '/photos/' + id + '.jpg'
export function defaultServicePhoto(category: Category, type?: string): string {
  if (type === 'minibus') return photo('minibus')
  if (type === 'airport') return photo('airport')
  if (type === 'equipment') return photo('equipment')
  if (type === 'pool') return photo('pool')
  if (type === 'gym') return photo('gym')
  if (type === 'center') return photo('center')
  if (type === 'catering') return photo('catering')
  if (type === 'wellness') return photo('wellness')
  if (category === 'lodging') return photo('hotel')
  if (category === 'transport') return photo('bus')
  if (category === 'venues') return photo('rabatstadium')
  return photo('catering')
}
export const tripName = (trip: Trip, en: boolean) =>
  en && trip.english ? trip.english : trip.name

function city(
  id: string,
  name: string,
  english: string,
  region: string,
  description: LocalText,
): City {
  return { id, name, english, region, image: photo(id), description }
}
export function seed(): Database {
  const start = shift(today(), 14)
  const end = shift(start, 2)
  const trip: Trip = {
    id: 'rabat-camp',
    owner: 'atlas',
    name: 'Séjour sportif à Rabat',
    english: 'Rabat training camp',
    city: 'rabat',
    sport: 'football',
    type: 'camp',
    start,
    end,
    participants: 30,
    budget: 48000,
    notes: '',
  }
  const service = (
    id: string,
    name: string,
    category: Category,
    type: string,
    city: string,
    capacity: number,
    rate: number,
    distance: number,
    image: string,
    notes: LocalText,
    sport = 'multisport',
    partnerId = 'studio',
  ): Service => ({
    id,
    name,
    category,
    type,
    city,
    capacity,
    rate,
    distance,
    image: image && photo(image),
    notes: notes[0],
    english: notes[1],
    sport,
    partnerId,
    available: true,
    from: '',
    until: '',
  })
  const services = [
    service(
      'hotel',
      'Sofitel Rabat Jardin des Roses',
      'lodging',
      'hotel',
      'rabat',
      70,
      18000,
      4,
      'hotel',
      [
        'Chambres partagées, petit-déjeuner et espace de réunion.',
        'Shared rooms, breakfast and meeting space.',
      ],
    ),
    service(
      'bus',
      'Atlas Mobilité',
      'transport',
      'coach',
      'rabat',
      48,
      5600,
      9,
      'bus',
      [
        'Prestataire fictif. Autocar avec soute et chauffeur.',
        'Fictional provider. Coach with luggage hold and driver.',
      ],
    ),
    service(
      'pitch',
      'Stade Prince Moulay Abdellah',
      'venues',
      'pitch',
      'rabat',
      36,
      3200,
      8,
      'rabatstadium',
      [
        'Créneau d’entraînement fictif dans le complexe sportif.',
        'Fictional training slot in the sports complex.',
      ],
      'football',
    ),
    service(
      'food',
      'Atlas Nutrition',
      'extras',
      'catering',
      'rabat',
      60,
      4500,
      3,
      'catering',
      [
        'Prestataire fictif. Menus d’équipe et paniers repas.',
        'Fictional provider. Team menus and packed meals.',
      ],
    ),
    service(
      'spa',
      'Atlas Récupération',
      'extras',
      'wellness',
      'rabat',
      30,
      2700,
      5,
      'wellness',
      ['Séance de récupération pour le groupe.', 'Group recovery session.'],
    ),
    service(
      'court',
      'Grand Stade de Marrakech',
      'venues',
      'stadium',
      'marrakech',
      90,
      7200,
      10,
      'hero',
      ['Créneau de jeu fictif.', 'Fictional match slot.'],
      'football',
    ),
    service(
      'marrakech-pitch',
      'Stade Sidi Youssef Ben Ali',
      'venues',
      'pitch',
      'marrakech',
      40,
      2600,
      5,
      'training',
      ['Terrain d’entraînement en démonstration.', 'Demo training pitch.'],
      'football',
    ),
    service(
      'van',
      'Atlas Minibus',
      'transport',
      'minibus',
      'casablanca',
      18,
      1800,
      6,
      'minibus',
      ['Navette de groupe de démonstration.', 'Demo group shuttle.'],
    ),
    service(
      'airport',
      'Atlas Transfert Ibn Battouta',
      'transport',
      'airport',
      'tanger',
      40,
      2400,
      12,
      'airport',
      [
        'Transfert simulé depuis l’aéroport de Tanger.',
        'Simulated transfer from Tangier airport.',
      ],
    ),
    service(
      'gear',
      'Atlas Fret Sport',
      'transport',
      'equipment',
      'rabat',
      40,
      1100,
      8,
      'equipment',
      ['Transport de matériel de démonstration.', 'Demo equipment transport.'],
    ),
    service(
      'gym',
      'Atlas Performance Agadir',
      'venues',
      'gym',
      'agadir',
      35,
      2400,
      5,
      'gym',
      [
        'Salle fictive pour la préparation physique.',
        'Fictional conditioning facility.',
      ],
    ),
    service(
      'pool',
      'Atlas Aquatique Fès',
      'venues',
      'pool',
      'fes',
      32,
      1800,
      4,
      'pool',
      [
        'Bassin fictif pour les séances collectives.',
        'Fictional pool for group sessions.',
      ],
      'swimming',
    ),
    service(
      'center',
      'Atlas Performance Rabat',
      'venues',
      'center',
      'rabat',
      50,
      4800,
      6,
      'center',
      ['Centre de préparation fictif.', 'Fictional performance centre.'],
    ),
    service(
      'security',
      'Atlas Accueil',
      'extras',
      'security',
      'rabat',
      80,
      1400,
      5,
      'rabatstadium',
      ['Dispositif d’accueil fictif.', 'Fictional event security.'],
    ),
    service(
      'laundry',
      'Atlas Linge Sport',
      'extras',
      'laundry',
      'rabat',
      45,
      900,
      6,
      'hotel',
      ['Lavage des tenues et serviettes.', 'Kit and towel laundering.'],
    ),
    service(
      'local',
      'Atlas Coordination',
      'extras',
      'local',
      'rabat',
      80,
      1800,
      2,
      'kasr',
      [
        'Coordination du séjour en démonstration.',
        'Demo on-site coordination.',
      ],
    ),
    service(
      'kasr',
      'Four Seasons Hotel Rabat at Kasr Al Bahr',
      'lodging',
      'hotel',
      'rabat',
      48,
      16000,
      6,
      'kasr',
      [
        'Forfait fictif pour comparer un séjour de groupe en bord de mer.',
        'Fictional package for comparing an oceanfront group stay.',
      ],
    ),
    service(
      'marrakech-hotel',
      'Palmeraie Sport Resort Marrakech',
      'lodging',
      'residence',
      'marrakech',
      55,
      13500,
      7,
      'marrakech',
      [
        'Prestataire fictif. Résidence calme pour délégations et équipes.',
        'Fictional provider. Quiet residence for delegations and teams.',
      ],
      'multisport',
      'marrakech-pro',
    ),
    service(
      'tanger-hotel',
      'Cap Spartel Team Residence',
      'lodging',
      'hotel',
      'tanger',
      44,
      12800,
      5,
      'tanger',
      [
        'Prestataire fictif. Chambres twin et salle vidéo à Tanger.',
        'Fictional provider. Twin rooms and video room in Tangier.',
      ],
      'multisport',
      'tanger-mob',
    ),
    service(
      'marrakech-food',
      'Atlas Nutrition Marrakech',
      'extras',
      'catering',
      'marrakech',
      50,
      4200,
      4,
      'catering',
      [
        'Prestataire fictif. Menus hyperprotéinés et hydratation de compétition.',
        'Fictional provider. High-protein menus and competition hydration.',
      ],
      'multisport',
      'marrakech-pro',
    ),
    service(
      'casa-wellness',
      'Cryo & Récupération Casablanca',
      'extras',
      'wellness',
      'casablanca',
      28,
      3100,
      4,
      'wellness',
      [
        'Prestataire fictif. Bains froids, kinésithérapie et récupération musculaire.',
        'Fictional provider. Ice baths, physiotherapy and muscle recovery.',
      ],
      'multisport',
      'marrakech-pro',
    ),
  ]
  const tripMarrakech: Trip = {
    id: 'marrakech-basket',
    owner: 'kawkab',
    name: 'Tournoi de Marrakech',
    english: 'Marrakech Basketball Tournament',
    city: 'marrakech',
    sport: 'basketball',
    type: 'competition',
    start: shift(today(), 22),
    end: shift(today(), 25),
    participants: 22,
    budget: 34000,
    notes: '',
  }
  const tripTanger: Trip = {
    id: 'tanger-athletics',
    owner: 'fus',
    name: 'Stage d’athlétisme à Tanger',
    english: 'Tangier Athletics Camp',
    city: 'tanger',
    sport: 'athletics',
    type: 'camp',
    start: shift(today(), 30),
    end: shift(today(), 33),
    participants: 18,
    budget: 26000,
    notes: '',
  }
  return {
    users: [
      {
        id: 'atlas',
        name: 'Yasmine El Amrani',
        email: 'equipe@tti.demo',
        password: 'Demo2026!',
        role: 'team',
      },
      {
        id: 'studio',
        name: 'Karim Bennani',
        email: 'partenaire@tti.demo',
        password: 'Demo2026!',
        role: 'partner',
      },
      {
        id: 'root',
        name: 'Salma Idrissi',
        email: 'admin@tti.demo',
        password: 'Demo2026!',
        role: 'admin',
      },
      {
        id: 'kawkab',
        name: 'Mehdi Chraïbi',
        email: 'kawkab@tti.demo',
        password: 'Demo2026!',
        role: 'team',
      },
      {
        id: 'fus',
        name: 'Nadia Berrada',
        email: 'fus@tti.demo',
        password: 'Demo2026!',
        role: 'team',
      },
      {
        id: 'marrakech-pro',
        name: 'Tariq Alaoui',
        email: 'marrakech@tti.demo',
        password: 'Demo2026!',
        role: 'partner',
      },
      {
        id: 'tanger-mob',
        name: 'Houda Tazi',
        email: 'tanger@tti.demo',
        password: 'Demo2026!',
        role: 'partner',
      },
    ],
    teams: [
      {
        id: 'atlas',
        name: 'Atlas FC',
        sport: 'football',
        city: 'casablanca',
        email: 'equipe@tti.demo',
      },
      {
        id: 'kawkab',
        name: 'Kawkab Basket Marrakech',
        sport: 'basketball',
        city: 'marrakech',
        email: 'kawkab@tti.demo',
      },
      {
        id: 'fus',
        name: 'FUS Athlétisme Rabat',
        sport: 'athletics',
        city: 'rabat',
        email: 'fus@tti.demo',
      },
    ],
    partners: [
      {
        id: 'studio',
        name: 'Atlas Logistique Sport',
        city: 'rabat',
        email: 'partenaire@tti.demo',
        notes: 'Opérateur multi-services basé à Rabat (données de démonstration).',
        verified: false,
      },
      {
        id: 'marrakech-pro',
        name: 'Marrakech Sport Hospitality',
        city: 'marrakech',
        email: 'marrakech@tti.demo',
        notes: 'Hébergement, nutrition et récupération sportive à Marrakech et Casablanca.',
        verified: true,
      },
      {
        id: 'tanger-mob',
        name: 'Tanger Mobility & Stages',
        city: 'tanger',
        email: 'tanger@tti.demo',
        notes: 'Accueil de délégations et transferts dans le Nord du Maroc.',
        verified: true,
      },
    ],
    destinations: [
      city('rabat', 'Rabat', 'Rabat', 'Rabat-Salé-Kénitra', [
        'Capitale du Maroc, entre Bouregreg et Atlantique.',
        'Morocco’s capital, between the Bouregreg and the Atlantic.',
      ]),
      city('marrakech', 'Marrakech', 'Marrakech', 'Marrakech-Safi', [
        'Au pied de l’Atlas, à proximité du Grand Stade.',
        'At the foot of the Atlas Mountains, near the Grand Stade.',
      ]),
      city('casablanca', 'Casablanca', 'Casablanca', 'Casablanca-Settat', [
        'Métropole atlantique et carrefour des déplacements.',
        'Atlantic metropolis and a major travel hub.',
      ]),
      city('tanger', 'Tanger', 'Tangier', 'Tanger-Tétouan-Al Hoceïma', [
        'Ville portuaire sur le détroit de Gibraltar.',
        'Port city on the Strait of Gibraltar.',
      ]),
      city('agadir', 'Agadir', 'Agadir', 'Souss-Massa', [
        'Une baie atlantique abritée au pied de la kasbah.',
        'A sheltered Atlantic bay below the kasbah.',
      ]),
      city('fes', 'Fès', 'Fez', 'Fès-Meknès', [
        'Ville impériale au nord du Moyen Atlas.',
        'Imperial city north of the Middle Atlas.',
      ]),
    ],
    members: [
      {
        id: 'm1',
        owner: 'atlas',
        name: 'Amine Naciri',
        role: 'coach',
        email: 'amine@tti.demo',
      },
      {
        id: 'm2',
        owner: 'atlas',
        name: 'Omar Tazi',
        role: 'player',
        email: 'omar@tti.demo',
      },
      {
        id: 'm3',
        owner: 'atlas',
        name: 'Yasmine El Amrani',
        role: 'staff',
        email: 'equipe@tti.demo',
      },
    ],
    trips: [trip, tripMarrakech, tripTanger],
    services,
    bookings: [
      ...services.slice(0, 4).map((s, index) => ({
        id: 'rab-00' + (index + 1),
        owner: trip.owner,
        tripId: trip.id,
        serviceId: s.id,
        name: s.name,
        category: s.category,
        end: index === 2 ? shift(start, 1) : end,
        start: index === 2 ? shift(start, 1) : start,
        slot: index === 2 ? '09:00' : undefined,
        participants: 30,
        total: s.rate,
        status: (index === 2 ? 'pending' : 'confirmed') as BookingStatus,
      })),
      {
        id: 'mar-001',
        owner: tripMarrakech.owner,
        tripId: tripMarrakech.id,
        serviceId: 'marrakech-hotel',
        name: 'Palmeraie Sport Resort Marrakech',
        category: 'lodging',
        start: tripMarrakech.start,
        end: tripMarrakech.end,
        participants: 22,
        total: 13500,
        status: 'confirmed',
      },
      {
        id: 'tan-001',
        owner: tripTanger.owner,
        tripId: tripTanger.id,
        serviceId: 'airport',
        name: 'Atlas Transfert Ibn Battouta',
        category: 'transport',
        start: tripTanger.start,
        end: tripTanger.end,
        participants: 18,
        total: 2400,
        status: 'confirmed',
      },
    ],
    activities: [
      [0, '09:00', 'arrivals', 'Accueil à Rabat', 'Welcome in Rabat'],
      [0, '10:00', 'transfers', 'Transfert en autocar', 'Coach transfer'],
      [0, '12:00', 'checkin', 'Installation à l’hôtel', 'Hotel check-in'],
      [0, '13:00', 'meals', 'Déjeuner d’équipe', 'Team lunch'],
      [
        1,
        '09:00',
        'training',
        'Travail tactique sur le terrain',
        'On-pitch tactical session',
      ],
      [1, '15:00', 'match', 'Match d’application', 'Practice match'],
      [1, '17:00', 'recovery', 'Récupération collective', 'Team recovery'],
      [2, '11:00', 'checkout', 'Libération des chambres', 'Hotel check-out'],
      [2, '14:00', 'departure', 'Retour à Casablanca', 'Return to Casablanca'],
    ].map(([offset, time, type, notes, english], i) => ({
      id: 'a' + i,
      tripId: trip.id,
      date: shift(start, Number(offset)),
      time: String(time),
      type: String(type),
      notes: String(notes),
      english: String(english),
    })),
    expenses: [
      {
        id: 'inv-001',
        tripId: trip.id,
        name: 'Acompte hébergement',
        english: 'Accommodation deposit',
        category: 'lodging',
        amount: 9000,
        date: today(),
      },
      {
        id: 'inv-002',
        tripId: trip.id,
        name: 'Acompte transport',
        english: 'Transport deposit',
        category: 'transport',
        amount: 2800,
        date: today(),
      },
      {
        id: 'inv-003',
        tripId: trip.id,
        name: 'Restauration équipe',
        english: 'Team catering',
        category: 'extras',
        amount: 4500,
        date: today(),
      },
    ],
    notifications: [
      {
        id: 'n1',
        owner: 'atlas',
        text: [
          'L’hébergement à Rabat est confirmé.',
          'Accommodation in Rabat is confirmed.',
        ],
        read: false,
        date: today(),
      },
      {
        id: 'n2',
        owner: 'atlas',
        text: [
          'Le programme du séjour à Rabat est disponible.',
          'The Rabat itinerary is available.',
        ],
        read: false,
        date: today(),
      },
    ],
    tickets: [],
  }
}
export function notice(db: Database, owner: string, text: LocalText): Database {
  return {
    ...db,
    notifications: [
      { id: uid(), owner, text, read: false, date: today() },
      ...db.notifications,
    ],
  }
}
export function serviceFits(
  service: Service,
  trip: Trip,
  bookings: Booking[],
  start = trip.start,
  end = trip.end,
  slot?: string,
) {
  return (
    service.available &&
    service.city === trip.city &&
    service.capacity >= trip.participants &&
    (!service.from || service.from <= start) &&
    (!service.until || service.until >= end) &&
    !bookings.some(
      (b) =>
        b.serviceId === service.id &&
        (b.status === 'confirmed' || b.status === 'pending') &&
        b.start <= end &&
        b.end >= start &&
        (!slot || !b.slot || b.slot === slot),
    )
  )
}
