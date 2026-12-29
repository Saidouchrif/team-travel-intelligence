import { useState } from 'react'
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Scale,
  Search,
  Users,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  defaultServicePhoto,
  notice,
  serviceFits,
  serviceTypes,
  tripName,
  uid,
  type Booking,
  type Category,
  type Service,
} from './data'
import { useLocale } from './i18n'
import { useStore } from './store'
import {
  CategoryIcon,
  Dialog,
  Empty,
  Form,
  Photo,
  Status,
  Title,
  useCities,
  val,
} from './ui'

export function useServiceType() {
  const { en, t } = useLocale()
  return (service: Service) =>
    serviceTypes[service.category][service.type]?.[en ? 1 : 0] ??
    t(service.category)
}
export function Catalog({
  category,
  fixedType,
  titleKey,
}: {
  category: Category
  fixedType?: string
  titleKey?: string
}) {
  const { db, account, mutate } = useStore()
  const { t, tr, en, money } = useLocale()
  const typeLabel = useServiceType()
  const cities = useCities()
  const [params] = useSearchParams()
  const [city, setCity] = useState<string | null>(null)
  const selectedCity = city ?? params.get('ville') ?? ''
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const activeType = fixedType ?? type
  const [sort, setSort] = useState('name')
  const [available, setAvailable] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [panel, setPanel] = useState<
    { mode: 'detail' | 'reserve'; id: string } | { mode: 'compare' }
  >()
  const [feedback, setFeedback] = useState('')
  const [bookTrip, setBookTrip] = useState('')
  const trips = db.trips.filter((trip) => trip.owner === account?.id)
  const services = db.services
    .filter(
      (s) =>
        s.category === category &&
        (!selectedCity || s.city === selectedCity) &&
        (!activeType || s.type === activeType) &&
        (!available || s.available) &&
        (
          s.name +
          ' ' +
          typeLabel(s) +
          ' ' +
          (en && s.english ? s.english : s.notes)
        )
          .toLocaleLowerCase()
          .includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) =>
      sort === 'rate'
        ? a.rate - b.rate
        : sort === 'capacity'
          ? b.capacity - a.capacity
          : sort === 'distance'
            ? a.distance - b.distance
            : a.name.localeCompare(b.name),
    )
  const current =
    panel && 'id' in panel
      ? db.services.find((s) => s.id === panel.id)
      : undefined
  const typeOptions = Object.entries(serviceTypes[category]).map(
    ([value, labels]) => ({ value, label: labels[en ? 1 : 0] }),
  )
  const comparison = selected
    .map((id) => db.services.find((s) => s.id === id))
    .filter((s) => s != null)
  const openBooking = (service: Service) => {
    setBookTrip(trips.find((trip) => trip.city === service.city)?.id ?? '')
    setPanel({ mode: 'reserve', id: service.id })
  }
  const eligibleTrip = trips.find((trip) => trip.id === bookTrip)
  return (
    <section className="catalog">
      <Title
        title={t(titleKey ?? category)}
        description={tr(
          'Comparez les offres simulées selon la destination et les besoins de votre équipe.',
          'Compare simulated offers by destination and team requirements.',
        )}
        action={
          selected.length > 0 && (
            <button
              className="button secondary"
              onClick={() => setPanel({ mode: 'compare' })}
            >
              <Scale size={17} />
              {t('compare')} ({selected.length})
            </button>
          )
        }
      />
      <div className="filters">
        <label className="field">
          <span>{t('search')}</span>
          <span className="search-field">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr('Nom ou service…', 'Name or service…')}
            />
          </span>
        </label>
        <label className="field">
          {t('city')}
          <select
            value={selectedCity}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">{t('all')}</option>
            {cities.map((c) => (
              <option value={c.value} key={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        {!fixedType && (
          <label className="field">
            {t('type')}
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">{t('all')}</option>
              {typeOptions.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          {tr('Trier par', 'Sort by')}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="name">{t('name')}</option>
            <option value="rate">{t('rate')}</option>
            <option value="capacity">{t('capacity')}</option>
            <option value="distance">Distance</option>
          </select>
        </label>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={available}
            onChange={(e) => setAvailable(e.target.checked)}
          />
          {tr('Disponibles', 'Available only')}
        </label>
      </div>
      {feedback && (
        <p className="message good" role="status">
          {feedback}
        </p>
      )}
      <p className="results-count">
        {services.length}{' '}
        {tr(
          'offre(s) · Tarifs indicatifs pour le groupe',
          'offer(s) · Indicative group prices',
        )}
      </p>
      {services.length ? (
        <div className="catalog-grid">
          {services.map((service) => (
            <article key={service.id} className="catalog-card">
              <div className="catalog-image">
                {service.image ? (
                  <Photo
                    src={service.image}
                    alt={
                      service.id === 'bus'
                        ? tr(
                            'Autocar photographié à Marrakech, illustration',
                            'Coach photographed in Marrakech, illustration',
                          )
                        : service.name
                    }
                  />
                ) : (
                  <span className="photo-fallback">
                    <CategoryIcon category={category} />
                  </span>
                )}
                <Status
                  value={service.available ? 'available' : 'unavailable'}
                />
              </div>
              <div className="catalog-body">
                <span className="kicker">{typeLabel(service)}</span>
                <h2>{service.name}</h2>
                <p className="meta">
                  <MapPin size={16} />
                  {cities.find((c) => c.value === service.city)?.label}{' '}
                  <Users size={16} />
                  {service.capacity}
                </p>
                <strong className="price">{money(service.rate)}</strong>
                <div className="catalog-actions">
                  <button
                    className="button secondary"
                    onClick={() => setPanel({ mode: 'detail', id: service.id })}
                  >
                    {t('details')}
                    <ArrowUpRight size={15} />
                  </button>
                  <label className="checkbox">
                    <input
                      type="checkbox"
                      checked={selected.includes(service.id)}
                      disabled={
                        !selected.includes(service.id) && selected.length === 3
                      }
                      onChange={(e) =>
                        setSelected(
                          e.target.checked
                            ? [...selected, service.id]
                            : selected.filter((id) => id !== service.id),
                        )
                      }
                    />
                    {t('compare')}
                  </label>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty />
      )}
      {panel?.mode === 'detail' && current && (
        <Dialog title={current.name} close={() => setPanel(undefined)}>
          <div className="detail-photo">
            <Photo
              src={
                current.image ||
                defaultServicePhoto(current.category, current.type)
              }
              alt={current.name}
            />
          </div>
          <p>{en && current.english ? current.english : current.notes}</p>
          <dl className="facts">
            <dt>{t('capacity')}</dt>
            <dd>{current.capacity}</dd>
            <dt>{t('rate')}</dt>
            <dd>{money(current.rate)}</dd>
            <dt>Distance</dt>
            <dd>{current.distance} km</dd>
            <dt>{t('status')}</dt>
            <dd>
              <Status value={current.available ? 'available' : 'unavailable'} />
            </dd>
            <dt>{tr('Dates disponibles', 'Available dates')}</dt>
            <dd>
              {current.from || '…'} → {current.until || '…'}
            </dd>
          </dl>
          <p className="fine-print">
            {t('demo')} ·{' '}
            {tr(
              'Photo illustrative selon l’offre.',
              'Illustrative photo where applicable.',
            )}
          </p>
          {account?.role === 'team' ? (
            <button
              className="button primary"
              disabled={!current.available}
              onClick={() => openBooking(current)}
            >
              {t('reserve')}
              <CalendarDays size={17} />
            </button>
          ) : (
            !account && (
              <Link className="button primary" to="/connexion">
                {t('login')}
                <ArrowUpRight size={16} />
              </Link>
            )
          )}
        </Dialog>
      )}
      {panel?.mode === 'compare' && (
        <Dialog title={t('compare')} close={() => setPanel(undefined)}>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{t('service')}</th>
                  <th>{t('rate')}</th>
                  <th>{t('capacity')}</th>
                  <th>Distance</th>
                  <th>{t('status')}</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <button
                        className="text-button"
                        onClick={() => setPanel({ mode: 'detail', id: s.id })}
                      >
                        {s.name}
                      </button>
                    </td>
                    <td>{money(s.rate)}</td>
                    <td>{s.capacity}</td>
                    <td>{s.distance} km</td>
                    <td>
                      <Status
                        value={s.available ? 'available' : 'unavailable'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Dialog>
      )}
      {panel?.mode === 'reserve' && current && account?.role === 'team' && (
        <Dialog
          title={t('reserve') + ' · ' + current.name}
          close={() => setPanel(undefined)}
        >
          {!trips.length ? (
            <Link
              className="button primary"
              to="/espace/team/deplacements?new=1"
            >
              {t('planning')}
            </Link>
          ) : (
            <>
              <label className="field">
                {t('selectTrip')}
                <select
                  value={bookTrip}
                  onChange={(e) => setBookTrip(e.target.value)}
                >
                  <option value="">…</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {tripName(t, en)}
                    </option>
                  ))}
                </select>
              </label>
              {eligibleTrip && (
                <Form
                  key={eligibleTrip.id}
                  label={tr('Envoyer la demande', 'Send request')}
                  fields={[
                    {
                      name: 'start',
                      label:
                        current.category === 'venues' ? t('date') : t('start'),
                      type: 'date',
                      value: eligibleTrip.start,
                      min: eligibleTrip.start,
                      max: eligibleTrip.end,
                    },
                    ...(current.category === 'venues'
                      ? [
                          {
                            name: 'slot',
                            label: t('time'),
                            type: 'time' as const,
                            value: '09:00',
                          },
                        ]
                      : [
                          {
                            name: 'end',
                            label: t('end'),
                            type: 'date' as const,
                            value: eligibleTrip.end,
                            min: eligibleTrip.start,
                            max: eligibleTrip.end,
                          },
                        ]),
                  ]}
                  submit={(data) => {
                    const start = val(data, 'start')
                    const slot = val(data, 'slot')
                    const end = val(data, 'end') || start
                    if (end < start)
                      return tr(
                        'La date de fin doit suivre la date de début.',
                        'The end date must be on or after the start date.',
                      )
                    if (
                      !serviceFits(
                        current,
                        eligibleTrip,
                        db.bookings,
                        start,
                        end,
                        slot,
                      )
                    )
                      return tr(
                        'Offre incompatible avec la destination, les dates ou la capacité du groupe.',
                        'The offer does not match the destination, dates or group size.',
                      )
                    const booking: Booking = {
                      id: uid(),
                      owner: account.id,
                      tripId: eligibleTrip.id,
                      serviceId: current.id,
                      name: current.name,
                      category: current.category,
                      start,
                      end,
                      slot: slot || undefined,
                      participants: eligibleTrip.participants,
                      total: current.rate,
                      status: 'pending',
                    }
                    mutate((d) =>
                      notice(
                        { ...d, bookings: [...d.bookings, booking] },
                        current.partnerId,
                        [
                          'Nouvelle demande · ' +
                            current.name +
                            (slot ? ' · ' + slot : ''),
                          'New request · ' +
                            current.name +
                            (slot ? ' · ' + slot : ''),
                        ],
                      ),
                    )
                    setPanel(undefined)
                    setFeedback(
                      tr(
                        'Demande de réservation enregistrée.',
                        'Booking request saved.',
                      ),
                    )
                  }}
                />
              )}
            </>
          )}
        </Dialog>
      )}
    </section>
  )
}
