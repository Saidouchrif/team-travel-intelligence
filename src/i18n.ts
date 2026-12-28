import i18next from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'

const labels = {
  home: ['Accueil', 'Home'],
  destinations: ['Destinations', 'Destinations'],
  lodging: ['Hébergement', 'Accommodation'],
  transport: ['Transport', 'Transport'],
  venues: ['Installations sportives', 'Sports facilities'],
  extras: ['Services complémentaires', 'Additional services'],
  catering: ['Restauration sportive', 'Sports catering'],
  wellness: ['Santé et récupération', 'Health and recovery'],
  partners: ['Nos partenaires', 'Our partners'],
  about: ['À propos', 'About'],
  contact: ['Contact', 'Contact'],
  login: ['Connexion', 'Sign in'],
  register: ['Inscription', 'Sign up'],
  logout: ['Déconnexion', 'Sign out'],
  team: ['Équipe sportive', 'Sports team'],
  partner: ['Partenaire', 'Partner'],
  admin: ['Administration', 'Administration'],
  dashboard: ['Tableau de bord', 'Dashboard'],
  trips: ['Déplacements', 'Trips'],
  club: ['Mon équipe', 'My team'],
  members: ['Membres et staff', 'Members and staff'],
  bookings: ['Réservations', 'Bookings'],
  itinerary: ['Programme du séjour', 'Trip itinerary'],
  budget: ['Budget et factures', 'Budget and invoices'],
  intelligence: ['Travel Intelligence', 'Travel Intelligence'],
  support: ['Assistance', 'Support'],
  notifications: ['Notifications', 'Notifications'],
  profile: ['Mon profil', 'My profile'],
  services: ['Services', 'Services'],
  users: ['Utilisateurs', 'Users'],
  teams: ['Équipes', 'Teams'],
  add: ['Ajouter', 'Add'],
  edit: ['Modifier', 'Edit'],
  remove: ['Supprimer', 'Delete'],
  details: ['Voir les détails', 'View details'],
  save: ['Enregistrer', 'Save'],
  cancel: ['Annuler', 'Cancel'],
  close: ['Fermer', 'Close'],
  search: ['Rechercher', 'Search'],
  all: ['Tous', 'All'],
  empty: ['Aucun résultat pour le moment.', 'No results yet.'],
  saved: ['Modifications enregistrées.', 'Changes saved.'],
  deleted: ['Élément supprimé.', 'Item deleted.'],
  name: ['Nom', 'Name'],
  city: ['Destination', 'Destination'],
  sport: ['Sport', 'Sport'],
  type: ['Type', 'Type'],
  start: ['Date de début', 'Start date'],
  end: ['Date de fin', 'End date'],
  date: ['Date', 'Date'],
  time: ['Heure', 'Time'],
  participants: ['Participants', 'Participants'],
  amount: ['Montant', 'Amount'],
  notes: ['Informations complémentaires', 'Additional information'],
  email: ['Adresse e-mail', 'Email address'],
  password: ['Mot de passe', 'Password'],
  role: ['Rôle', 'Role'],
  pending: ['En attente', 'Pending'],
  confirmed: ['Confirmée', 'Confirmed'],
  declined: ['Refusée', 'Declined'],
  cancelled: ['Annulée', 'Cancelled'],
  paid: ['Payé', 'Paid'],
  open: ['Ouverte', 'Open'],
  resolved: ['Résolue', 'Resolved'],
  status: ['Statut', 'Status'],
  capacity: ['Capacité', 'Capacity'],
  rate: ['Tarif indicatif', 'Indicative rate'],
  available: ['Disponible', 'Available'],
  unavailable: ['Indisponible', 'Unavailable'],
  reset: ['Réinitialiser la démo', 'Reset the demo'],
  planning: ['Organiser un déplacement', 'Plan a trip'],
  demo: ['Données de démonstration', 'Demo data'],
  compare: ['Comparer', 'Compare'],
  reserve: ['Réserver', 'Book'],
  service: ['Service', 'Service'],
  accept: ['Accepter', 'Accept'],
  decline: ['Refuser', 'Decline'],
  upcoming: ['À venir', 'Upcoming'],
  planned: ['Budget prévu', 'Planned budget'],
  expenses: ['Dépenses enregistrées', 'Recorded spending'],
  remaining: ['Budget restant', 'Remaining budget'],
  activity: ['Activité', 'Activity'],
  message: ['Message', 'Message'],
  selectTrip: ['Choisir un déplacement', 'Select a trip'],
  invoice: ['Imprimer la facture', 'Print invoice'],
  arrivals: ['Arrivée', 'Arrival'],
  transfers: ['Transport', 'Transfer'],
  checkin: ['Check-in', 'Check-in'],
  checkout: ['Check-out', 'Check-out'],
  meals: ['Repas', 'Meals'],
  training: ['Entraînement', 'Training'],
  match: ['Match', 'Match'],
  recovery: ['Récupération', 'Recovery'],
  departure: ['Départ', 'Departure'],
  logistics: ['Coordination', 'Coordination'],
  camp: ['Stage', 'Training camp'],
  competition: ['Compétition', 'Competition'],
  friendly: ['Match amical', 'Friendly match'],
  football: ['Football', 'Football'],
  basketball: ['Basketball', 'Basketball'],
  swimming: ['Natation', 'Swimming'],
  athletics: ['Athlétisme', 'Athletics'],
  multisport: ['Multisport', 'Multisport'],
  player: ['Joueur', 'Player'],
  coach: ['Entraîneur', 'Coach'],
  staff: ['Staff', 'Staff'],
  verified: ['Vérifié pour la démo', 'Verified for demo'],
  unverified: ['À vérifier', 'Unverified'],
} as const

const resources = Object.fromEntries(
  ['fr', 'en'].map((lng, index) => [
    lng,
    {
      translation: Object.fromEntries(
        Object.entries(labels).map(([key, values]) => [key, values[index]]),
      ),
    },
  ]),
)

void i18next.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('tti.language') === 'en' ? 'en' : 'fr',
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
})

export function useLocale() {
  const { t, i18n } = useTranslation()
  const en = i18n.language === 'en'
  const locale = en ? 'en-GB' : 'fr-MA'
  const tr = (fr: string, english: string) => (en ? english : fr)
  const money = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'MAD',
      maximumFractionDigits: 0,
    }).format(amount)
  const day = (value: string) =>
    new Intl.DateTimeFormat(locale, {
      dateStyle: 'medium',
      timeZone: 'UTC',
    }).format(new Date(value + 'T00:00:00Z'))
  function language(value: 'en' | 'fr') {
    localStorage.setItem('tti.language', value)
    document.documentElement.lang = value
    void i18n.changeLanguage(value)
  }
  return { t, tr, money, day, en, language }
}
