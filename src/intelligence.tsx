import { useState } from 'react'
import { ArrowRight, Check, Compass, WandSparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  notice,
  serviceFits,
  shift,
  uid,
  type Activity,
  type Service,
  type Trip,
} from './data'
import { useLocale } from './i18n'
import { useStore } from './store'
import { TripPicker, useTripPicker } from './trips'
import { CategoryIcon, Empty, Title } from './ui'

function schedule(
  trip: Trip,
  services: Service[],
  slots: Map<string, { start: string; time: string }>,
): Activity[] {
  const output: Activity[] = []
  function add(
    date: string,
    time: string,
    type: string,
    notes = '',
    english = notes,
  ) {
    output.push({
      id: uid(),
      tripId: trip.id,
      date,
      time,
      type,
      notes,
      english,
    })
  }
  const names = (matches: Service[]) => matches.map((s) => s.name).join(' · ')
  const lodging = names(services.filter((s) => s.category === 'lodging'))
  const transport = names(services.filter((s) => s.category === 'transport'))
  const meals = names(
    services.filter((s) => s.category === 'extras' && s.type === 'catering'),
  )
  const recovery = names(
    services.filter((s) => s.category === 'extras' && s.type === 'wellness'),
  )
  const logistics = names(
    services.filter(
      (s) =>
        s.category === 'extras' && !['catering', 'wellness'].includes(s.type),
    ),
  )
  const venues = services.filter((s) => s.category === 'venues')
  add(trip.start, '08:00', 'arrivals')
  if (transport) add(trip.start, '08:30', 'transfers', transport)
  if (lodging) add(trip.start, '11:30', 'checkin', lodging)
  if (logistics) add(trip.start, '11:45', 'logistics', logistics)
  for (let date = trip.start; date <= trip.end; date = shift(date, 1)) {
    if (meals) add(date, '12:30', 'meals', meals)
    const time = date === trip.start ? '15:00' : '09:00'
    const type = trip.type === 'competition' ? 'match' : 'training'
    if (!venues.length) add(date, time, type)
    venues.forEach((venue) => {
      const booking = slots.get(venue.id)
      if (!booking || booking.start === date)
        add(date, booking?.time ?? time, type, venue.name)
    })
    if (recovery) add(date, '16:30', 'recovery', recovery)
  }
  if (lodging) add(trip.end, '17:30', 'checkout', lodging)
  if (transport) add(trip.end, '18:00', 'transfers', transport)
  add(trip.end, '19:00', 'departure')
  return output
}

export function Intelligence() {
  const { db, mutate } = useStore()
  const { t, tr, money } = useLocale()
  const { trips, trip, setTrip } = useTripPicker()
  const [selection, setSelection] = useState<Record<string, string[]>>({})
  const [feedback, setFeedback] = useState('')
  if (!trip)
    return (
      <>
        <Title title={t('intelligence')} />
        <Empty />
      </>
    )
  const active = db.bookings.filter(
    (b) => b.tripId === trip.id && ['pending', 'confirmed'].includes(b.status),
  )
  const reservedServices = db.services.filter((s) =>
    active.some((b) => b.serviceId === s.id),
  )
  const committed = active.reduce((sum, b) => sum + b.total, 0)
  const budget = Math.max(0, trip.budget - committed)
  const recommendations = db.services
    .filter(
      (s) =>
        serviceFits(s, trip, db.bookings) &&
        s.rate <= budget &&
        (s.sport === 'multisport' || s.sport === trip.sport),
    )
    .sort((a, b) => a.distance - b.distance || a.rate - b.rate)
  const chosen = selection[trip.id] ?? reservedServices.map((s) => s.id)
  const availableOptions = [...reservedServices, ...recommendations]
  const extraCost = recommendations
    .filter((s) => chosen.includes(s.id))
    .reduce((sum, s) => sum + s.rate, 0)
  return (
    <section>
      <Title
        title={t('intelligence')}
        description={tr(
          'Moteur de recommandation de démonstration fondé sur des règles locales.',
          'Demo recommendation engine powered by local rules.',
        )}
      />
      <div className="control-row">
        <TripPicker
          trips={trips}
          trip={trip}
          setTrip={(id) => {
            setTrip(id)
            setFeedback('')
          }}
        />
        <span className="status status-confirmed">
          {money(budget)}{' '}
          {tr(
            'disponibles pour de nouvelles offres',
            'available for new offers',
          )}
        </span>
      </div>
      <div className="insight-banner">
        <Compass size={30} />
        <div>
          <h2>{tr('Composer le programme', 'Build an itinerary')}</h2>
          <p>
            {tr(
              'Sélectionnez les services à intégrer. Le programme existant peut être remplacé après confirmation.',
              'Select services to include. You can replace the existing itinerary after confirmation.',
            )}
          </p>
        </div>
        <button
          className="button lime"
          onClick={() => {
            if (
              db.activities.some((a) => a.tripId === trip.id) &&
              !window.confirm(
                tr(
                  'Remplacer le programme existant ?',
                  'Replace the existing itinerary?',
                ),
              )
            )
              return
            const slots = new Map(
              active
                .filter((b) => b.slot)
                .map((b) => [b.serviceId, { start: b.start, time: b.slot! }]),
            )
            const activities = schedule(
              trip,
              availableOptions.filter((s) => chosen.includes(s.id)),
              slots,
            )
            mutate((d) =>
              notice(
                {
                  ...d,
                  activities: [
                    ...d.activities.filter((a) => a.tripId !== trip.id),
                    ...activities,
                  ],
                },
                trip.owner,
                [
                  'Un programme de séjour a été généré.',
                  'A trip itinerary was generated.',
                ],
              ),
            )
            setFeedback(tr('Programme enregistré.', 'Itinerary saved.'))
          }}
          disabled={extraCost > budget}
        >
          <WandSparkles size={18} />
          {tr('Générer le programme', 'Generate itinerary')}
        </button>
      </div>
      {feedback && (
        <p className="message good" role="status">
          {feedback}
          <Link
            className="inline-link"
            to={'/espace/team/programme?trip=' + trip.id}
          >
            {t('itinerary')}
            <ArrowRight size={16} />
          </Link>
        </p>
      )}
      {extraCost > budget && (
        <p role="alert" className="form-error">
          {tr(
            'Le total des offres sélectionnées dépasse le budget restant.',
            'The selected offers exceed the remaining budget.',
          )}
        </p>
      )}
      {availableOptions.length ? (
        <div className="catalog-grid">
          {availableOptions.map((service) => {
            const existing = reservedServices.some((s) => s.id === service.id)
            return (
              <article className="card recommendation" key={service.id}>
                <span className="tile-icon">
                  <CategoryIcon category={service.category} />
                </span>
                <h3>{service.name}</h3>
                <strong className="price">{money(service.rate)}</strong>
                <ul>
                  <li>
                    <Check size={15} />
                    {existing
                      ? tr(
                          'Déjà dans vos réservations',
                          'Already in your bookings',
                        )
                      : tr(
                          'Destination et dates compatibles',
                          'Matching destination and dates',
                        )}
                  </li>
                  <li>
                    <Check size={15} />
                    {service.capacity} {tr('places', 'places')} ·{' '}
                    {trip.participants} {t('participants').toLowerCase()}
                  </li>
                  <li>
                    <Check size={15} />
                    {t(service.sport)} · {service.distance} km
                  </li>
                  {!existing && (
                    <li>
                      <Check size={15} />
                      {tr(
                        'Compatible avec le budget et disponible',
                        'Within budget and available',
                      )}
                    </li>
                  )}
                </ul>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={chosen.includes(service.id)}
                    onChange={(e) =>
                      setSelection({
                        ...selection,
                        [trip.id]: e.target.checked
                          ? [...chosen, service.id]
                          : chosen.filter((id) => id !== service.id),
                      })
                    }
                  />
                  {tr('Inclure au programme', 'Include in itinerary')}
                </label>
                <Link
                  className="inline-link"
                  to={
                    '/espace/team/catalogue/' +
                    service.category +
                    '?ville=' +
                    trip.city
                  }
                >
                  {t(service.category)}
                  <ArrowRight size={15} />
                </Link>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty />
      )}
    </section>
  )
}
