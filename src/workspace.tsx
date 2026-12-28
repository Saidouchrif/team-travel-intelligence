import { useState } from 'react'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ClipboardList,
  Compass,
  Headphones,
  Plus,
  Users,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Catalog } from './catalog'
import {
  categories,
  notice,
  today,
  tripName,
  uid,
  type Category,
  type Role,
  type Ticket,
} from './data'
import { useLocale } from './i18n'
import { Intelligence } from './intelligence'
import {
  Bookings,
  Club,
  DestinationsManagement,
  Notifications,
  PartnerProfile,
  Profile,
  ServiceManagement,
  UsersManagement,
} from './management'
import { NotFound } from './public'
import { Records, upsert } from './records'
import { useStore } from './store'
import { Budget, Itinerary, TripDetail, Trips, useTrips } from './trips'
import { Dialog, Empty, Form, Status, Title, val } from './ui'

function Dashboard({ role }: { role: Role }) {
  const { account, db } = useStore()
  const { t, tr, money, en, day } = useLocale()
  const trips = useTrips(role === 'admin')
  const base = '/espace/' + role
  const services = db.services.filter(
    (s) => role === 'admin' || s.partnerId === account?.id,
  )
  const bookings = db.bookings.filter(
    (b) =>
      role === 'admin' ||
      (role === 'team'
        ? b.owner === account?.id
        : services.some((s) => s.id === b.serviceId)),
  )
  const upcoming = trips
    .filter((trip) => trip.end >= today())
    .sort((a, b) => a.start.localeCompare(b.start))
  const budget = trips.reduce((sum, trip) => sum + trip.budget, 0)
  const expenses = db.expenses
    .filter((e) => trips.some((t) => t.id === e.tripId))
    .reduce((sum, e) => sum + e.amount, 0)
  const unread = db.notifications.filter(
    (n) => n.owner === account?.id && !n.read,
  )
  const activities = db.activities
    .filter((a) => upcoming.some((t) => t.id === a.tripId) && a.date >= today())
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const counts =
    role === 'team'
      ? [
          {
            label: tr('Déplacements à venir', 'Upcoming trips'),
            value: upcoming.length,
            icon: Compass,
          },
          { label: t('bookings'), value: bookings.length, icon: ClipboardList },
          { label: t('planned'), value: money(budget), icon: Wallet },
          { label: t('expenses'), value: money(expenses), icon: Wallet },
        ]
      : [
          { label: t('services'), value: services.length, icon: Compass },
          { label: t('bookings'), value: bookings.length, icon: ClipboardList },
          {
            label: t('pending'),
            value: bookings.filter((b) => b.status === 'pending').length,
            icon: CalendarDays,
          },
          {
            label: role === 'partner' ? t('confirmed') : t('users'),
            value:
              role === 'partner'
                ? bookings.filter((b) => b.status === 'confirmed').length
                : db.users.length,
            icon: Users,
          },
        ]
  const data = ['pending', 'confirmed', 'declined', 'cancelled'].map(
    (status) => ({
      name: t(status),
      count: bookings.filter((b) => b.status === status).length,
    }),
  )
  return (
    <section>
      <Title
        title={t('dashboard')}
        description={tr('Bienvenue, ', 'Welcome, ') + account?.name + '.'}
        action={
          role === 'team' && (
            <Link className="button primary" to={base + '/deplacements?new=1'}>
              <Plus size={18} />
              {t('planning')}
            </Link>
          )
        }
      />
      <div className="metric-grid">
        {counts.map(({ label, value, icon: Icon }) => (
          <article className="metric" key={label}>
            <span className="tile-icon">
              <Icon size={20} />
            </span>
            <span>{label}</span>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      {role === 'team' ? (
        <>
          <div className="dashboard-grid">
            <article className="card">
              <div className="section-heading">
                <h2>{tr('Déplacements à venir', 'Upcoming trips')}</h2>
                <Link className="inline-link" to={base + '/deplacements'}>
                  {t('all')}
                  <ArrowRight size={16} />
                </Link>
              </div>
              {upcoming.length ? (
                <ul className="item-list">
                  {upcoming.slice(0, 4).map((t) => (
                    <li key={t.id}>
                      <span>
                        <strong>{tripName(t, en)}</strong>
                        <small>
                          {day(t.start)} – {day(t.end)}
                        </small>
                      </span>
                      <Link
                        className="icon-button"
                        aria-label={tripName(t, en)}
                        to={base + '/deplacements/' + t.id}
                      >
                        <ArrowRight size={18} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty />
              )}
            </article>
            <article className="card">
              <div className="section-heading">
                <h2>{t('notifications')}</h2>
                <Bell size={19} />
              </div>
              {unread.length ? (
                <ul className="item-list">
                  {unread.slice(0, 4).map((n) => (
                    <li key={n.id}>{n.text[en ? 1 : 0]}</li>
                  ))}
                </ul>
              ) : (
                <Empty />
              )}
              <Link className="inline-link" to={base + '/notifications'}>
                {t('notifications')}
                <ArrowRight size={16} />
              </Link>
            </article>
          </div>
          <article className="card dashboard-lower">
            <div className="section-heading">
              <h2>{tr('Prochaines activités', 'Next activities')}</h2>
              <Link className="inline-link" to={base + '/programme'}>
                {t('itinerary')}
                <ArrowRight size={16} />
              </Link>
            </div>
            {activities.length ? (
              <ul className="item-list">
                {activities.slice(0, 5).map((a) => (
                  <li key={a.id}>
                    <strong>{t(a.type)}</strong>
                    <span>
                      {day(a.date)} · {a.time}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty />
            )}
          </article>
        </>
      ) : (
        <div className="dashboard-grid">
          <article className="card">
            <h2>{tr('Réservations par statut', 'Bookings by status')}</h2>
            <div
              className="chart"
              role="img"
              aria-label={data.map((d) => d.name + ' ' + d.count).join(', ')}
            >
              <ResponsiveContainer
                width="100%"
                height={255}
                minWidth={0}
                initialDimension={{ width: 400, height: 255 }}
              >
                <BarChart
                  data={data}
                  margin={{ left: 0, right: 8, top: 12, bottom: 12 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name={t('bookings')}
                    fill="#24896b"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </article>
          <article className="card">
            <h2>
              {role === 'admin'
                ? tr('Activité de la plateforme', 'Platform activity')
                : tr('Demandes récentes', 'Recent requests')}
            </h2>
            {role === 'admin' ? (
              <ul className="item-list">
                {[
                  ['equipes', 'teams', db.teams.length],
                  ['partenaires', 'partners', db.partners.length],
                  ['destinations', 'destinations', db.destinations.length],
                  ['deplacements', 'trips', trips.length],
                  [
                    'assistance',
                    'support',
                    db.tickets.filter((x) => x.status === 'open').length,
                  ],
                ].map(([path, label, count]) => (
                  <li key={path}>
                    <Link className="inline-link" to={base + '/' + path}>
                      {t(String(label))}
                      <ArrowRight size={15} />
                    </Link>
                    <strong>{count}</strong>
                  </li>
                ))}
              </ul>
            ) : bookings.length ? (
              <ul className="item-list">
                {bookings
                  .slice(-4)
                  .reverse()
                  .map((b) => (
                    <li key={b.id}>
                      <strong>{b.name}</strong>
                      <Status value={b.status} />
                    </li>
                  ))}
              </ul>
            ) : (
              <Empty />
            )}
            <Link className="inline-link" to={base + '/reservations'}>
              {t('bookings')}
              <ArrowRight size={16} />
            </Link>
          </article>
        </div>
      )}
    </section>
  )
}

function Support({ admin }: { admin: boolean }) {
  const { db, account, mutate } = useStore()
  const { t, tr, day } = useLocale()
  const [view, setView] = useState('')
  const [create, setCreate] = useState(false)
  const [sent, setSent] = useState(false)
  const cases = db.tickets.filter(
    (ticket) => admin || ticket.owner === account?.id,
  )
  const current = cases.find((ticket) => ticket.id === view)
  function toggle(ticket: Ticket) {
    const status: Ticket['status'] =
      ticket.status === 'open' ? 'resolved' : 'open'
    mutate((d) => {
      const updated = {
        ...d,
        tickets: upsert(d.tickets, { ...ticket, status }),
      }
      return ticket.owner
        ? notice(
            updated,
            ticket.owner,
            status === 'resolved'
              ? [
                  'Demande résolue · ' + ticket.subject,
                  'Request resolved · ' + ticket.subject,
                ]
              : [
                  'Demande rouverte · ' + ticket.subject,
                  'Request reopened · ' + ticket.subject,
                ],
          )
        : updated
    })
  }
  return (
    <section>
      {!admin && (
        <div className="support-strip">
          <Headphones size={21} />
          <div>
            <strong>
              {tr(
                'Coordination logistique fictive',
                'Fictional logistics coordination',
              )}
            </strong>
            <span>coordination@tti.demo · +212 500 00 00 00</span>
          </div>
          <button className="button primary" onClick={() => setCreate(true)}>
            <Plus size={16} />
            {tr('Nouvelle demande', 'New request')}
          </button>
        </div>
      )}
      {sent && (
        <p className="message good" role="status">
          {tr('Demande enregistrée.', 'Request saved.')}
        </p>
      )}
      <Records
        title={t('support')}
        description={tr(
          'Demandes d’assistance et échanges locaux.',
          'Support requests and local messaging.',
        )}
        rows={cases}
        columns={[
          { label: tr('Sujet', 'Subject'), render: (x) => x.subject },
          { label: t('name'), render: (x) => x.name },
          { label: t('status'), render: (x) => <Status value={x.status} /> },
        ]}
        actions={(x) => (
          <button
            className="button compact secondary"
            onClick={() => setView(x.id)}
          >
            {t('details')}
            <ArrowRight size={15} />
          </button>
        )}
      />
      {create && account && (
        <Dialog
          title={tr('Nouvelle demande', 'New request')}
          close={() => setCreate(false)}
        >
          <Form
            fields={[
              { name: 'subject', label: tr('Sujet', 'Subject') },
              { name: 'message', label: t('message'), type: 'textarea' },
            ]}
            submit={(data) => {
              const subject = val(data, 'subject'),
                message = val(data, 'message')
              if (!subject || !message)
                return tr(
                  'Renseignez le sujet et le message.',
                  'Enter a subject and message.',
                )
              mutate((d) => ({
                ...d,
                tickets: [
                  {
                    id: uid(),
                    owner: account.id,
                    name: account.name,
                    email: account.email,
                    subject,
                    message,
                    status: 'open',
                    replies: [],
                  },
                  ...d.tickets,
                ],
              }))
              setCreate(false)
              setSent(true)
            }}
          />
        </Dialog>
      )}
      {current && account && (
        <Dialog title={current.subject} close={() => setView('')}>
          <p>
            <strong>{current.name}</strong> · {current.email}
          </p>
          <p className="thread-message">{current.message}</p>
          <Status value={current.status} />
          <ul className="item-list">
            {current.replies.map((r) => (
              <li key={r.id}>
                <div>
                  <strong>
                    {r.sender} · {day(r.date)}
                  </strong>
                  <p>{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
          {current.status === 'open' && (
            <Form
              key={current.replies.length}
              label={tr('Répondre', 'Reply')}
              fields={[
                { name: 'reply', label: t('message'), type: 'textarea' },
              ]}
              submit={(data) => {
                const text = val(data, 'reply')
                if (!text)
                  return tr('Saisissez un message.', 'Enter a message.')
                mutate((d) => {
                  const ticket = d.tickets.find((k) => k.id === current.id)
                  if (!ticket || ticket.status !== 'open') return d
                  const updated = {
                    ...d,
                    tickets: upsert(d.tickets, {
                      ...ticket,
                      replies: [
                        ...ticket.replies,
                        {
                          id: uid(),
                          sender: account.name,
                          text,
                          date: today(),
                        },
                      ],
                    }),
                  }
                  return admin && ticket.owner
                    ? notice(updated, ticket.owner, [
                        'Réponse de l’assistance · ' + ticket.subject,
                        'Support reply · ' + ticket.subject,
                      ])
                    : updated
                })
              }}
            />
          )}
          {admin && (
            <button
              className="button secondary"
              onClick={() => toggle(current)}
            >
              {current.status === 'open'
                ? tr('Résoudre', 'Resolve')
                : tr('Rouvrir', 'Reopen')}
            </button>
          )}
        </Dialog>
      )}
    </section>
  )
}
export function Area({ page, role }: { page: string; role: Role }) {
  if (page.startsWith('catalogue/')) {
    const category = page.split('/')[1] as Category
    return categories.includes(category) ? (
      <Catalog key={category} category={category} />
    ) : (
      <NotFound />
    )
  }
  switch (page) {
    case '':
      return <Dashboard role={role} />
    case 'deplacements':
      return <Trips global={role === 'admin'} />
    case 'trip':
      return <TripDetail />
    case 'equipe':
      return <Club />
    case 'equipes':
      return <Club admin />
    case 'etablissement':
      return <PartnerProfile />
    case 'partenaires':
      return <PartnerProfile admin />
    case 'profil':
      return <Profile />
    case 'utilisateurs':
      return <UsersManagement />
    case 'destinations':
      return <DestinationsManagement />
    case 'services':
      return <ServiceManagement admin={role === 'admin'} />
    case 'reservations':
      return <Bookings />
    case 'programme':
      return <Itinerary />
    case 'budget':
      return <Budget />
    case 'intelligence':
      return <Intelligence />
    case 'notifications':
      return <Notifications />
    case 'assistance':
      return <Support admin={role === 'admin'} />
    default:
      return <NotFound />
  }
}
