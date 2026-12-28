import { useState } from 'react'
import { ArrowRight, CalendarDays, MapPin, Printer, Users } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  activityTypes,
  categories,
  notice,
  shift,
  sports,
  today,
  tripName,
  uid,
  type Activity,
  type Database,
  type Expense,
  type Trip,
} from './data'
import { useLocale } from './i18n'
import { Records, upsert } from './records'
import { useStore } from './store'
import { Dialog, Empty, Status, Title, num, useCities, val } from './ui'

export function useTrips(global = false) {
  const { db, account } = useStore()
  return db.trips.filter((t) => global || t.owner === account?.id)
}
export function TripPicker({
  trips,
  trip,
  setTrip,
}: {
  trips: Trip[]
  trip: Trip
  setTrip: (id: string) => void
}) {
  const { t, en } = useLocale()
  return (
    <label className="field trip-picker">
      {t('selectTrip')}
      <select value={trip.id} onChange={(e) => setTrip(e.target.value)}>
        {trips.map((trip) => (
          <option key={trip.id} value={trip.id}>
            {tripName(trip, en)}
          </option>
        ))}
      </select>
    </label>
  )
}
export function useTripPicker() {
  const [params] = useSearchParams()
  const [id, setTrip] = useState(params.get('trip') ?? '')
  const trips = useTrips()
  return { trips, trip: trips.find((t) => t.id === id) ?? trips[0], setTrip }
}
function removeTrip(db: Database, id: string): Database {
  return {
    ...db,
    trips: db.trips.filter((t) => t.id !== id),
    bookings: db.bookings.filter((b) => b.tripId !== id),
    activities: db.activities.filter((a) => a.tripId !== id),
    expenses: db.expenses.filter((e) => e.tripId !== id),
  }
}
export function Trips({ global = false }: { global?: boolean }) {
  const { db, account, mutate } = useStore()
  const { t, tr, en, day, money } = useLocale()
  const cities = useCities()
  const trips = useTrips(global)
  const [params, setParams] = useSearchParams()
  return (
    <Records
      title={t('trips')}
      rows={trips}
      initialCreate={params.get('new') === '1' && !global}
      description={tr(
        'Préparez les déplacements, leurs dates et leur budget.',
        'Manage trips, dates and budgets.',
      )}
      columns={[
        {
          label: t('name'),
          render: (trip) =>
            global ? (
              tripName(trip, en)
            ) : (
              <Link
                className="inline-link"
                to={'/espace/team/deplacements/' + trip.id}
              >
                {tripName(trip, en)}
                <ArrowRight size={14} />
              </Link>
            ),
        },
        {
          label: t('city'),
          render: (trip) => cities.find((c) => c.value === trip.city)?.label,
        },
        { label: t('start'), render: (trip) => day(trip.start) },
        { label: t('participants'), render: (trip) => trip.participants },
        { label: t('planned'), render: (trip) => money(trip.budget) },
      ]}
      fields={(trip) => [
        { name: 'name', label: t('name'), value: trip?.name },
        ...(global
          ? [
              {
                name: 'owner',
                label: t('team'),
                options: db.teams.map((c) => ({ value: c.id, label: c.name })),
                value: trip?.owner,
              },
            ]
          : []),
        { name: 'city', label: t('city'), value: trip?.city, options: cities },
        {
          name: 'sport',
          label: t('sport'),
          value: trip?.sport,
          options: sports.map((value) => ({ value, label: t(value) })),
        },
        {
          name: 'type',
          label: t('type'),
          value: trip?.type,
          options: ['camp', 'competition', 'friendly'].map((value) => ({
            value,
            label: t(value),
          })),
        },
        {
          name: 'start',
          label: t('start'),
          value: trip?.start ?? today(),
          type: 'date',
        },
        {
          name: 'end',
          label: t('end'),
          value: trip?.end ?? today(),
          type: 'date',
        },
        {
          name: 'participants',
          label: t('participants'),
          value: trip?.participants,
          type: 'number',
          min: 1,
          max: 10000,
        },
        {
          name: 'budget',
          label: t('planned'),
          value: trip?.budget,
          type: 'number',
          min: 0,
        },
        {
          name: 'notes',
          label: t('notes'),
          value: trip?.notes,
          type: 'textarea',
          optional: true,
        },
      ]}
      save={(data, old) => {
        const id = old?.id ?? uid()
        const owner = global ? val(data, 'owner') : account!.id
        const name = val(data, 'name'),
          start = val(data, 'start'),
          end = val(data, 'end'),
          city = val(data, 'city')
        if (!name) return tr('Le nom est obligatoire.', 'A name is required.')
        if (start > end || shift(start, 365) < end)
          return tr(
            'Choisissez une période comprise entre 1 et 366 jours.',
            'Choose a period between 1 and 366 days.',
          )
        if (
          old &&
          db.bookings.some(
            (b) =>
              b.tripId === id &&
              ['pending', 'confirmed'].includes(b.status) &&
              (b.start < start ||
                b.end > end ||
                old.city !== city ||
                old.owner !== owner ||
                b.participants !== num(data, 'participants')),
          )
        )
          return tr(
            'Annulez d’abord les réservations actives incompatibles avec ces changements.',
            'Cancel active bookings that conflict with these changes first.',
          )
        if (
          old &&
          db.activities.some(
            (a) => a.tripId === id && (a.date < start || a.date > end),
          )
        )
          return tr(
            'Déplacez les activités hors de la nouvelle période avant d’enregistrer.',
            'Reschedule activities outside the new dates before saving.',
          )
        const trip: Trip = {
          id,
          owner,
          name,
          english: name === old?.name ? old.english : undefined,
          start,
          end,
          city,
          sport: val(data, 'sport'),
          type: val(data, 'type'),
          participants: num(data, 'participants'),
          budget: num(data, 'budget'),
          notes: val(data, 'notes'),
        }
        mutate((d) => ({
          ...d,
          trips: upsert(d.trips, trip),
          bookings: d.bookings.map((b) =>
            b.tripId === id ? { ...b, owner } : b,
          ),
        }))
        if (params.has('new')) setParams({}, { replace: true })
      }}
      remove={(trip) => {
        mutate((d) => removeTrip(d, trip.id))
      }}
    />
  )
}
export function TripDetail() {
  const { id } = useParams()
  const trips = useTrips()
  const { db } = useStore()
  const { t, tr, en, day, money } = useLocale()
  const cities = useCities()
  const trip = trips.find((t) => t.id === id)
  if (!trip) return <Empty />
  return (
    <section>
      <Title
        title={tripName(trip, en)}
        description={t(trip.type)}
        action={
          <Link className="button secondary" to="/espace/team/deplacements">
            {t('trips')}
          </Link>
        }
      />
      <article className="card trip-detail">
        <p className="meta">
          <MapPin size={18} />
          {cities.find((c) => c.value === trip.city)?.label}
          <CalendarDays size={18} />
          {day(trip.start)} – {day(trip.end)}
          <Users size={18} />
          {trip.participants}
        </p>
        <p>
          {t(trip.sport)} · {money(trip.budget)}
        </p>
        {trip.notes && <p>{trip.notes}</p>}
        <div className="row-actions">
          {[
            ['programme', 'itinerary'],
            ['budget', 'budget'],
            ['intelligence', 'intelligence'],
          ].map(([path, label]) => (
            <Link
              className="button secondary"
              key={path}
              to={'/espace/team/' + path + '?trip=' + trip.id}
            >
              {t(label)}
              <ArrowRight size={16} />
            </Link>
          ))}
        </div>
      </article>
      <h2>{t('bookings')}</h2>
      {db.bookings.filter((b) => b.tripId === id).length ? (
        <ul className="item-list">
          {db.bookings
            .filter((b) => b.tripId === id)
            .map((b) => (
              <li key={b.id}>
                <span>{b.name}</span>
                <Status value={b.status} />
              </li>
            ))}
        </ul>
      ) : (
        <Empty />
      )}
      <p className="fine-print">
        {tr(
          'Les réservations et les paiements sont simulés.',
          'Bookings and payments are simulated.',
        )}
      </p>
    </section>
  )
}
export function Itinerary() {
  const { db, mutate } = useStore()
  const { t, tr, en, day } = useLocale()
  const { trips, trip, setTrip } = useTripPicker()
  const [date, setDate] = useState('')
  const [mode, setMode] = useState<'timeline' | 'calendar'>('timeline')
  if (!trip)
    return (
      <>
        <Title title={t('itinerary')} />
        <Empty />
      </>
    )
  const activities = db.activities
    .filter((item) => item.tripId === trip.id)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const calendarDays: string[] = []
  for (
    let current = trip.start;
    current <= trip.end && calendarDays.length < 366;
    current = shift(current, 1)
  )
    calendarDays.push(current)
  const selected = calendarDays.includes(date) ? date : trip.start
  const shown =
    mode === 'calendar'
      ? activities.filter((a) => a.date === selected)
      : activities
  const said = (a: Activity) => (en && a.english ? a.english : a.notes)
  return (
    <section>
      <Title
        title={t('itinerary')}
        description={tr(
          'Retrouvez les temps forts et ajustez le planning de votre équipe.',
          'Review key events and adjust your team’s schedule.',
        )}
      />
      <div className="control-row">
        <TripPicker trips={trips} trip={trip} setTrip={setTrip} />
        <div className="segmented">
          <button
            aria-pressed={mode === 'timeline'}
            onClick={() => setMode('timeline')}
          >
            Timeline
          </button>
          <button
            aria-pressed={mode === 'calendar'}
            onClick={() => setMode('calendar')}
          >
            {tr('Calendrier', 'Calendar')}
          </button>
        </div>
      </div>
      {mode === 'calendar' && (
        <div
          className="calendar-grid"
          aria-label={tr('Jours du séjour', 'Trip days')}
        >
          {calendarDays.map((d) => (
            <button
              key={d}
              aria-pressed={d === selected}
              onClick={() => setDate(d)}
            >
              <strong>{day(d)}</strong>
              <span>
                {activities.filter((a) => a.date === d).length}{' '}
                {tr('activité(s)', 'event(s)')}
              </span>
            </button>
          ))}
        </div>
      )}
      {shown.length ? (
        <ol className="timeline">
          {shown.map((a) => (
            <li key={a.id}>
              <time dateTime={a.date + 'T' + a.time}>
                {day(a.date)} · {a.time}
              </time>
              <strong>{t(a.type)}</strong>
              <span>{said(a)}</span>
            </li>
          ))}
        </ol>
      ) : (
        <Empty />
      )}
      <Records
        key={trip.id}
        embedded
        title={tr('Gérer les activités', 'Manage activities')}
        rows={activities}
        columns={[
          { label: t('date'), render: (a) => day(a.date) },
          { label: t('time'), render: (a) => a.time },
          { label: t('activity'), render: (a) => t(a.type) },
          { label: t('notes'), render: said },
        ]}
        fields={(a) => [
          {
            name: 'date',
            label: t('date'),
            type: 'date',
            value: a?.date ?? selected,
            min: trip.start,
            max: trip.end,
          },
          {
            name: 'time',
            label: t('time'),
            type: 'time',
            value: a?.time ?? '09:00',
          },
          {
            name: 'type',
            label: t('activity'),
            value: a?.type,
            options: activityTypes.map((value) => ({ value, label: t(value) })),
          },
          {
            name: 'notes',
            label: t('notes'),
            type: 'textarea',
            value: a ? said(a) : '',
            optional: true,
          },
        ]}
        save={(data, a) => {
          const notes = val(data, 'notes')
          const row: Activity = {
            id: a?.id ?? uid(),
            tripId: trip.id,
            date: val(data, 'date'),
            time: val(data, 'time'),
            type: val(data, 'type'),
            notes: en && a?.english && notes === a.english ? a.notes : notes,
            english: a?.english && notes === said(a) ? a.english : undefined,
          }
          mutate((d) =>
            notice(
              { ...d, activities: upsert(d.activities, row) },
              trip.owner,
              [
                'Programme mis à jour · ' + trip.name,
                'Itinerary updated · ' + tripName(trip, true),
              ],
            ),
          )
        }}
        remove={(a) => {
          mutate((d) =>
            notice(
              { ...d, activities: d.activities.filter((x) => x.id !== a.id) },
              trip.owner,
              [
                'Une activité a été supprimée du programme.',
                'An activity was removed from the itinerary.',
              ],
            ),
          )
        }}
      />
    </section>
  )
}
export function SpendingChart({
  values,
}: {
  values: { name: string; total: number }[]
}) {
  const { money } = useLocale()
  return (
    <div
      className="chart"
      role="img"
      aria-label={values.map((v) => v.name + ' ' + money(v.total)).join(', ')}
    >
      <ResponsiveContainer
        width="100%"
        height={255}
        minWidth={0}
        initialDimension={{ width: 400, height: 255 }}
      >
        <BarChart
          data={values}
          margin={{ top: 8, right: 12, left: 10, bottom: 24 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            interval={0}
            angle={-10}
            textAnchor="end"
          />
          <YAxis tick={{ fontSize: 11 }} />
          <Tooltip
            formatter={(value) =>
              typeof value === 'number' ? money(value) : value
            }
          />
          <Bar dataKey="total" fill="#24896b" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
export function Budget() {
  const { db, mutate } = useStore()
  const { t, tr, en, day, money } = useLocale()
  const { trips, trip, setTrip } = useTripPicker()
  const [invoice, setInvoice] = useState<Expense>()
  if (!trip)
    return (
      <>
        <Title title={t('budget')} />
        <Empty />
      </>
    )
  const expenses = db.expenses.filter((e) => e.tripId === trip.id)
  const spent = expenses.reduce((sum, e) => sum + e.amount, 0)
  const categoriesData = categories.map((c) => ({
    name: t(c),
    total: expenses
      .filter((e) => e.category === c)
      .reduce((sum, e) => sum + e.amount, 0),
  }))
  const label = (e: Expense) => (en && e.english ? e.english : e.name)
  return (
    <section>
      <Title
        title={t('budget')}
        description={tr(
          'Montants en MAD et historique des paiements simulés.',
          'Amounts in MAD and simulated payment history.',
        )}
      />
      <TripPicker trips={trips} trip={trip} setTrip={setTrip} />
      <div className="metric-grid three">
        {[
          [t('planned'), trip.budget],
          [t('expenses'), spent],
          [t('remaining'), trip.budget - spent],
        ].map(([name, total]) => (
          <article className="metric" key={name}>
            <span>{name}</span>
            <strong>{money(Number(total))}</strong>
          </article>
        ))}
      </div>
      <article className="card">
        <h2>{tr('Dépenses par catégorie', 'Spending by category')}</h2>
        <SpendingChart values={categoriesData} />
      </article>
      <Records
        key={trip.id}
        embedded
        title={tr('Historique des paiements', 'Payment history')}
        rows={expenses}
        columns={[
          { label: t('name'), render: label },
          { label: t('date'), render: (e) => day(e.date) },
          { label: t('amount'), render: (e) => money(e.amount) },
          { label: t('status'), render: () => <Status value="paid" /> },
        ]}
        actions={(e) => (
          <button
            className="icon-button"
            aria-label={t('invoice')}
            onClick={() => setInvoice(e)}
          >
            <Printer size={17} />
          </button>
        )}
        fields={(e) => [
          { name: 'name', label: t('name'), value: e?.name },
          {
            name: 'date',
            label: t('date'),
            type: 'date',
            value: e?.date ?? today(),
          },
          {
            name: 'category',
            label: t('type'),
            value: e?.category,
            options: categories.map((value) => ({ value, label: t(value) })),
          },
          {
            name: 'amount',
            label: t('amount'),
            type: 'number',
            min: 1,
            value: e?.amount,
          },
        ]}
        save={(data, e) => {
          const name = val(data, 'name')
          if (!name)
            return tr(
              'Le libellé est obligatoire.',
              'A payment name is required.',
            )
          mutate((d) => ({
            ...d,
            expenses: upsert(d.expenses, {
              id: e?.id ?? uid(),
              tripId: trip.id,
              name,
              english: name === e?.name ? e.english : undefined,
              category: val(data, 'category') as Expense['category'],
              date: val(data, 'date'),
              amount: num(data, 'amount'),
            }),
          }))
        }}
        remove={(e) => {
          mutate((d) => ({
            ...d,
            expenses: d.expenses.filter((x) => x.id !== e.id),
          }))
        }}
      />
      {invoice && (
        <Dialog
          title={tr('Facture de démonstration', 'Demo invoice')}
          close={() => setInvoice(undefined)}
        >
          <div className="invoice">
            <h1>TTI · {tr('Facture de démonstration', 'Demo invoice')}</h1>
            <p>{invoice.id.toUpperCase()}</p>
            <p>
              {tripName(trip, en)} · {day(invoice.date)}
            </p>
            <p>{label(invoice)}</p>
            <strong>{money(invoice.amount)}</strong>
          </div>
          <button className="button primary" onClick={() => window.print()}>
            <Printer size={17} />
            {t('invoice')}
          </button>
        </Dialog>
      )}
    </section>
  )
}
