import { useState } from 'react'
import { Check, ShieldCheck, X } from 'lucide-react'
import {
  categories,
  defaultServicePhoto,
  notice,
  serviceTypes,
  sports,
  uid,
  type BookingStatus,
  type Category,
  type Database,
  type Partner,
} from './data'
import { useServiceType } from './catalog'
import { useLocale } from './i18n'
import { Records, upsert } from './records'
import { useStore } from './store'
import { Empty, Form, Status, Title, num, useCities, val } from './ui'

export function Profile() {
  const { account, mutate, db } = useStore()
  const { t, tr } = useLocale()
  const [saved, setSaved] = useState(false)
  if (!account) return null
  return (
    <>
      <Title title={t('profile')} />
      <div className="card narrow">
        {saved && (
          <p className="message good" role="status">
            {t('saved')}
          </p>
        )}
        <Form
          fields={[
            { name: 'name', label: t('name'), value: account.name },
            {
              name: 'email',
              label: t('email'),
              type: 'email',
              value: account.email,
            },
            {
              name: 'password',
              label: t('password'),
              type: 'password',
              optional: true,
            },
          ]}
          submit={(data) => {
            const email = val(data, 'email').toLowerCase(),
              name = val(data, 'name'),
              password = String(data.get('password'))
            if (!name)
              return tr('Le nom est obligatoire.', 'A name is required.')
            if (db.users.some((u) => u.email === email && u.id !== account.id))
              return tr(
                'Cette adresse est déjà utilisée.',
                'This email address is already in use.',
              )
            mutate((d) => ({
              ...d,
              users: upsert(d.users, {
                ...account,
                name,
                email,
                password: password || account.password,
              }),
            }))
            setSaved(true)
          }}
        />
      </div>
    </>
  )
}
export function Club({ admin = false }: { admin?: boolean }) {
  const { db, account, mutate } = useStore()
  const { t, tr } = useLocale()
  const [saved, setSaved] = useState(false)
  const cities = useCities()
  const club = db.teams.find((c) => c.id === account?.id)
  const clubFields = (c: typeof club) => [
    { name: 'name', label: t('name'), value: c?.name },
    {
      name: 'email',
      label: t('email'),
      value: c?.email,
      type: 'email' as const,
    },
    { name: 'city', label: t('city'), options: cities, value: c?.city },
    {
      name: 'sport',
      label: t('sport'),
      options: sports.map((value) => ({ value, label: t(value) })),
      value: c?.sport,
    },
  ]
  function save(data: FormData, id: string) {
    const name = val(data, 'name')
    if (!name)
      return tr('Le nom du club est obligatoire.', 'A club name is required.')
    mutate((d) => ({
      ...d,
      teams: upsert(d.teams, {
        id,
        name,
        email: val(data, 'email'),
        city: val(data, 'city'),
        sport: val(data, 'sport'),
      }),
    }))
  }
  if (admin)
    return (
      <Records
        title={t('teams')}
        rows={db.teams}
        columns={[
          { label: t('name'), render: (c) => c.name },
          {
            label: t('city'),
            render: (c) => cities.find((o) => o.value === c.city)?.label,
          },
          { label: t('sport'), render: (c) => t(c.sport) },
        ]}
        fields={(c) => [
          ...(!c
            ? [
                {
                  name: 'owner',
                  label: t('users'),
                  options: db.users
                    .filter(
                      (u) =>
                        u.role === 'team' &&
                        !db.teams.some((x) => x.id === u.id),
                    )
                    .map((u) => ({ value: u.id, label: u.name })),
                },
              ]
            : []),
          ...clubFields(c),
        ]}
        save={(data, c) => save(data, c?.id ?? val(data, 'owner'))}
        remove={(c) => {
          if (db.trips.some((x) => x.owner === c.id))
            return tr(
              'Supprimez d’abord les déplacements du club.',
              'Delete the club’s trips first.',
            )
          mutate((d) => ({
            ...d,
            teams: d.teams.filter((x) => x.id !== c.id),
            members: d.members.filter((x) => x.owner !== c.id),
          }))
        }}
      />
    )
  if (!account) return null
  const owner = account.id
  return (
    <>
      <Title title={t('club')} />
      <article className="card narrow">
        <h2>{tr('Informations du club', 'Club information')}</h2>
        {saved && (
          <p className="message good" role="status">
            {t('saved')}
          </p>
        )}
        <Form
          fields={clubFields(club)}
          submit={(data) => {
            const error = save(data, owner)
            if (error) return error
            setSaved(true)
          }}
        />
      </article>
      <Records
        embedded
        title={t('members')}
        rows={db.members.filter((m) => m.owner === owner)}
        columns={[
          { label: t('name'), render: (m) => m.name },
          { label: t('email'), render: (m) => m.email },
          { label: t('role'), render: (m) => t(m.role) },
        ]}
        fields={(m) => [
          { name: 'name', label: t('name'), value: m?.name },
          { name: 'email', label: t('email'), type: 'email', value: m?.email },
          {
            name: 'role',
            label: t('role'),
            value: m?.role,
            options: ['player', 'coach', 'staff'].map((value) => ({
              value,
              label: t(value),
            })),
          },
        ]}
        save={(data, m) => {
          const name = val(data, 'name'),
            email = val(data, 'email').toLowerCase()
          if (!name) return tr('Le nom est obligatoire.', 'A name is required.')
          if (
            db.members.some(
              (x) => x.owner === owner && x.email === email && x.id !== m?.id,
            )
          )
            return tr('Ce membre existe déjà.', 'This member already exists.')
          mutate((d) => ({
            ...d,
            members: upsert(d.members, {
              id: m?.id ?? uid(),
              owner,
              name,
              email,
              role: val(data, 'role'),
            }),
          }))
        }}
        remove={(m) => {
          mutate((d) => ({
            ...d,
            members: d.members.filter((x) => x.id !== m.id),
          }))
        }}
      />
    </>
  )
}

export function PartnerProfile({ admin = false }: { admin?: boolean }) {
  const { db, account, mutate } = useStore()
  const { t, tr } = useLocale()
  const cities = useCities()
  const current = db.partners.find((p) => p.id === account?.id)
  const [saved, setSaved] = useState(false)
  const fields = (p?: Partner) => [
    { name: 'name', label: t('name'), value: p?.name },
    {
      name: 'email',
      label: t('email'),
      type: 'email' as const,
      value: p?.email,
    },
    { name: 'city', label: t('city'), options: cities, value: p?.city },
    {
      name: 'notes',
      label: t('notes'),
      type: 'textarea' as const,
      optional: true,
      value: p?.notes,
    },
  ]
  function save(data: FormData, id: string, old?: Partner) {
    const name = val(data, 'name')
    if (!name) return tr('Le nom est obligatoire.', 'A name is required.')
    mutate((d) => ({
      ...d,
      partners: upsert(d.partners, {
        id,
        name,
        email: val(data, 'email'),
        city: val(data, 'city'),
        notes: val(data, 'notes'),
        verified: old?.verified ?? false,
      }),
    }))
  }
  if (!admin)
    return (
      <>
        <Title title={tr('Mon établissement', 'My organisation')} />
        <div className="card narrow">
          <Status value={current?.verified ? 'verified' : 'unverified'} />
          {saved && (
            <p className="message good" role="status">
              {t('saved')}
            </p>
          )}
          <Form
            fields={fields(current)}
            submit={(data) => {
              const error = save(data, account!.id, current)
              if (error) return error
              setSaved(true)
            }}
          />
        </div>
      </>
    )
  return (
    <Records
      title={t('partners')}
      rows={db.partners}
      columns={[
        { label: t('name'), render: (p) => p.name },
        {
          label: t('city'),
          render: (p) => cities.find((c) => c.value === p.city)?.label,
        },
        {
          label: t('status'),
          render: (p) => (
            <Status value={p.verified ? 'verified' : 'unverified'} />
          ),
        },
      ]}
      fields={(p) => [
        ...(!p
          ? [
              {
                name: 'owner',
                label: t('users'),
                options: db.users
                  .filter(
                    (u) =>
                      u.role === 'partner' &&
                      !db.partners.some((x) => x.id === u.id),
                  )
                  .map((u) => ({ value: u.id, label: u.name })),
              },
            ]
          : []),
        ...fields(p),
      ]}
      save={(data, p) => save(data, p?.id ?? val(data, 'owner'), p)}
      actions={(p) => (
        <button
          className="icon-button"
          aria-label={
            p.verified
              ? tr('Retirer la vérification', 'Revoke verification')
              : tr('Vérifier', 'Verify')
          }
          onClick={() =>
            mutate((d) =>
              notice(
                {
                  ...d,
                  partners: upsert(d.partners, { ...p, verified: !p.verified }),
                },
                p.id,
                p.verified
                  ? ['Vérification retirée.', 'Verification revoked.']
                  : [
                      'Établissement vérifié pour la démo.',
                      'Organisation verified for the demo.',
                    ],
              ),
            )
          }
        >
          <ShieldCheck size={18} />
        </button>
      )}
      remove={(p) => {
        if (db.services.some((s) => s.partnerId === p.id))
          return tr(
            'Supprimez d’abord les services associés.',
            'Delete associated services first.',
          )
        mutate((d) => ({
          ...d,
          partners: d.partners.filter((x) => x.id !== p.id),
        }))
      }}
    />
  )
}

export function ServiceManagement({ admin = false }: { admin?: boolean }) {
  const { db, account, mutate } = useStore()
  const { t, tr, en, money } = useLocale()
  const typeLabel = useServiceType()
  const cities = useCities()
  return (
    <Records
      title={t('services')}
      description={tr(
        'Gérez les tarifs, capacités et périodes de disponibilité de vos offres.',
        'Manage listing prices, capacities and availability windows.',
      )}
      rows={db.services.filter((s) => admin || s.partnerId === account?.id)}
      columns={[
        { label: t('name'), render: (s) => s.name },
        { label: t('type'), render: typeLabel },
        { label: t('rate'), render: (s) => money(s.rate) },
        { label: t('capacity'), render: (s) => s.capacity },
        {
          label: t('status'),
          render: (s) => (
            <Status value={s.available ? 'available' : 'unavailable'} />
          ),
        },
      ]}
      fields={(s) => [
        { name: 'name', label: t('name'), value: s?.name },
        { name: 'city', label: t('city'), value: s?.city, options: cities },
        ...(admin
          ? [
              {
                name: 'partnerId',
                label: t('partner'),
                value: s?.partnerId,
                options: db.partners.map((p) => ({
                  value: p.id,
                  label: p.name,
                })),
              },
            ]
          : []),
        {
          name: 'kind',
          label: t('type'),
          value: s ? s.category + '/' + s.type : undefined,
          options: categories.flatMap((category) =>
            Object.entries(serviceTypes[category]).map(([type, names]) => ({
              value: category + '/' + type,
              label: t(category) + ' · ' + names[en ? 1 : 0],
            })),
          ),
        },
        {
          name: 'sport',
          label: t('sport'),
          value: s?.sport ?? 'multisport',
          options: sports.map((value) => ({ value, label: t(value) })),
        },
        {
          name: 'capacity',
          label: t('capacity'),
          type: 'number',
          min: 1,
          value: s?.capacity,
        },
        {
          name: 'rate',
          label: t('rate'),
          type: 'number',
          min: 0,
          value: s?.rate,
        },
        {
          name: 'distance',
          label: tr('Distance indicative (km)', 'Indicative distance (km)'),
          type: 'number',
          min: 0,
          value: s?.distance,
        },
        {
          name: 'available',
          label: t('available'),
          type: 'checkbox',
          value: s?.available ?? true,
        },
        {
          name: 'from',
          label: tr('Disponible à partir du', 'Available from'),
          type: 'date',
          optional: true,
          value: s?.from,
        },
        {
          name: 'until',
          label: tr('Disponible jusqu’au', 'Available until'),
          type: 'date',
          optional: true,
          value: s?.until,
        },
        {
          name: 'notes',
          label: tr('Description FR', 'French description'),
          type: 'textarea',
          optional: true,
          value: s?.notes,
        },
        {
          name: 'english',
          label: tr('Description EN', 'English description'),
          type: 'textarea',
          optional: true,
          value: s?.english,
        },
      ]}
      save={(data, s) => {
        const name = val(data, 'name'),
          from = val(data, 'from'),
          until = val(data, 'until')
        if (!name) return tr('Le nom est obligatoire.', 'A name is required.')
        if (from && until && from > until)
          return tr(
            'Les dates de disponibilité sont inversées.',
            'Availability dates are reversed.',
          )
        const [category, type] = val(data, 'kind').split('/') as [
          Category,
          string,
        ]
        const partnerId = admin ? val(data, 'partnerId') : account!.id
        if (!db.partners.some((p) => p.id === partnerId))
          return tr(
            'Enregistrez d’abord le profil de l’établissement.',
            'Save the organisation profile first.',
          )
        const city = val(data, 'city'),
          capacity = num(data, 'capacity')
        if (
          s &&
          db.bookings.some(
            (b) =>
              b.serviceId === s.id &&
              ['pending', 'confirmed'].includes(b.status) &&
              (s.city !== city ||
                s.partnerId !== partnerId ||
                s.category !== category ||
                b.participants > capacity),
          )
        )
          return tr(
            'Des réservations actives sont liées à cette offre.',
            'Active bookings are linked to this listing.',
          )
        mutate((d) => ({
          ...d,
          services: upsert(d.services, {
            id: s?.id ?? uid(),
            name,
            city,
            partnerId,
            category,
            type,
            sport: val(data, 'sport'),
            capacity,
            rate: num(data, 'rate'),
            distance: num(data, 'distance'),
            available: data.has('available'),
            from,
            until,
            notes: val(data, 'notes'),
            english: val(data, 'english'),
            image: s?.image || defaultServicePhoto(category, type),
          }),
        }))
      }}
      remove={(s) => {
        if (db.bookings.some((b) => b.serviceId === s.id))
          return tr(
            'Cette offre est liée à un historique de réservation.',
            'This listing has a booking history.',
          )
        mutate((d) => ({
          ...d,
          services: d.services.filter((x) => x.id !== s.id),
        }))
      }}
    />
  )
}

export function Bookings() {
  const { db, account, mutate } = useStore()
  const { t, tr, day, money } = useLocale()
  const role = account?.role
  const [filter, setFilter] = useState('')
  const all = db.bookings.filter(
    (b) =>
      role === 'admin' ||
      (role === 'team'
        ? b.owner === account?.id
        : db.services.some(
            (s) => s.id === b.serviceId && s.partnerId === account?.id,
          )),
  )
  function update(id: string, status: BookingStatus) {
    mutate((d) => {
      const booking = d.bookings.find((b) => b.id === id)
      if (
        !booking ||
        (status !== 'cancelled' && booking.status !== 'pending') ||
        (status === 'cancelled' &&
          !['confirmed', 'pending'].includes(booking.status))
      )
        return d
      const service = d.services.find((s) => s.id === booking.serviceId)
      const labels: Record<
        Exclude<BookingStatus, 'pending'>,
        [string, string]
      > = {
        confirmed: ['Réservation confirmée', 'Booking confirmed'],
        declined: ['Réservation refusée', 'Booking declined'],
        cancelled: ['Réservation annulée', 'Booking cancelled'],
      }
      if (status === 'pending') return d
      const updated = {
        ...d,
        bookings: upsert(d.bookings, { ...booking, status }),
      }
      const receiver = role === 'team' ? service?.partnerId : booking.owner
      return receiver
        ? notice(updated, receiver, [
            labels[status][0] + ' · ' + booking.name,
            labels[status][1] + ' · ' + booking.name,
          ])
        : updated
    })
  }
  return (
    <>
      <label className="field trip-picker">
        {t('status')}
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">{t('all')}</option>
          {['pending', 'confirmed', 'declined', 'cancelled'].map((s) => (
            <option key={s} value={s}>
              {t(s)}
            </option>
          ))}
        </select>
      </label>
      <Records
        title={t('bookings')}
        description={tr(
          'Demandes, décisions et historique des réservations de démonstration.',
          'Demo booking requests, decisions and history.',
        )}
        rows={filter ? all.filter((b) => b.status === filter) : all}
        columns={[
          { label: t('service'), render: (b) => b.name },
          {
            label: t('start'),
            render: (b) => day(b.start) + (b.slot ? ' · ' + b.slot : ''),
          },
          { label: t('end'), render: (b) => day(b.end) },
          { label: t('participants'), render: (b) => b.participants },
          { label: t('amount'), render: (b) => money(b.total) },
          { label: t('status'), render: (b) => <Status value={b.status} /> },
        ]}
        actions={(b) =>
          role !== 'team' && b.status === 'pending' ? (
            <>
              <button
                className="button compact primary"
                onClick={() => update(b.id, 'confirmed')}
              >
                <Check size={15} />
                {t('accept')}
              </button>
              <button
                className="button compact secondary"
                onClick={() => update(b.id, 'declined')}
              >
                <X size={15} />
                {t('decline')}
              </button>
            </>
          ) : (role === 'team' || role === 'admin') &&
            ['pending', 'confirmed'].includes(b.status) ? (
            <button
              className="button compact secondary"
              onClick={() => update(b.id, 'cancelled')}
            >
              {t('cancel')}
            </button>
          ) : null
        }
      />
    </>
  )
}

export function UsersManagement() {
  const { db, account, mutate } = useStore()
  const { t, tr } = useLocale()
  return (
    <Records
      title={t('users')}
      rows={db.users}
      columns={[
        { label: t('name'), render: (u) => u.name },
        { label: t('email'), render: (u) => u.email },
        { label: t('role'), render: (u) => t(u.role) },
      ]}
      fields={(u) => [
        { name: 'name', label: t('name'), value: u?.name },
        { name: 'email', label: t('email'), type: 'email', value: u?.email },
        {
          name: 'role',
          label: t('role'),
          value: u?.role,
          options: ['team', 'partner', 'admin'].map((value) => ({
            value,
            label: t(value),
          })),
        },
        {
          name: 'password',
          label: t('password'),
          type: 'password',
          optional: Boolean(u),
        },
      ]}
      save={(data, u) => {
        const name = val(data, 'name'),
          email = val(data, 'email').toLowerCase(),
          role = val(data, 'role') as Database['users'][number]['role']
        if (!name) return tr('Le nom est obligatoire.', 'A name is required.')
        if (db.users.some((x) => x.id !== u?.id && x.email === email))
          return tr(
            'Cette adresse est déjà utilisée.',
            'This email address is already in use.',
          )
        if (
          u &&
          role !== u.role &&
          (u.id === account?.id ||
            db.teams.some((x) => x.id === u.id) ||
            db.partners.some((x) => x.id === u.id))
        )
          return tr(
            'Retirez d’abord le profil associé. Votre propre rôle est verrouillé.',
            'Remove the linked profile first. Your own role is locked.',
          )
        mutate((d) => ({
          ...d,
          users: upsert(d.users, {
            id: u?.id ?? uid(),
            name,
            email,
            role,
            password: String(data.get('password')) || u?.password || '',
          }),
        }))
      }}
      remove={(u) => {
        if (
          u.id === account?.id ||
          db.teams.some((x) => x.id === u.id) ||
          db.partners.some((x) => x.id === u.id)
        )
          return tr(
            'Ce compte est connecté ou possède un profil associé.',
            'This account is signed in or has a linked profile.',
          )
        mutate((d) => ({
          ...d,
          users: d.users.filter((x) => x.id !== u.id),
          notifications: d.notifications.filter((x) => x.owner !== u.id),
        }))
      }}
    />
  )
}
export function DestinationsManagement() {
  const { db, mutate } = useStore()
  const { t, tr, en } = useLocale()
  return (
    <Records
      title={t('destinations')}
      rows={db.destinations}
      columns={[
        { label: t('city'), render: (c) => (en ? c.english : c.name) },
        { label: tr('Région', 'Region'), render: (c) => c.region },
      ]}
      fields={(c) => [
        { name: 'name', label: tr('Nom FR', 'French name'), value: c?.name },
        {
          name: 'english',
          label: tr('Nom EN', 'English name'),
          value: c?.english,
        },
        { name: 'region', label: tr('Région', 'Region'), value: c?.region },
        {
          name: 'fr',
          label: tr('Description FR', 'French description'),
          type: 'textarea',
          value: c?.description[0],
        },
        {
          name: 'en',
          label: tr('Description EN', 'English description'),
          type: 'textarea',
          value: c?.description[1],
        },
      ]}
      save={(data, c) => {
        if (
          ['name', 'english', 'region', 'fr', 'en'].some(
            (key) => !val(data, key),
          )
        )
          return tr('Complétez tous les champs.', 'Complete all fields.')
        mutate((d) => ({
          ...d,
          destinations: upsert(d.destinations, {
            id: c?.id ?? uid(),
            name: val(data, 'name'),
            english: val(data, 'english'),
            region: val(data, 'region'),
            description: [val(data, 'fr'), val(data, 'en')],
            image: c?.image ?? '',
          }),
        }))
      }}
      remove={(c) => {
        if (
          [db.trips, db.services, db.teams, db.partners].some((rows) =>
            rows.some((x) => x.city === c.id),
          )
        )
          return tr(
            'Cette destination est utilisée par un autre élément.',
            'This destination is used by another record.',
          )
        mutate((d) => ({
          ...d,
          destinations: d.destinations.filter((x) => x.id !== c.id),
        }))
      }}
    />
  )
}
export function Notifications() {
  const { account, db, mutate } = useStore()
  const { t, tr, en, day } = useLocale()
  const rows = db.notifications.filter((n) => n.owner === account?.id)
  return (
    <>
      <Title
        title={t('notifications')}
        action={
          <button
            className="button secondary"
            disabled={!rows.some((n) => !n.read)}
            onClick={() =>
              mutate((d) => ({
                ...d,
                notifications: d.notifications.map((n) =>
                  n.owner === account?.id ? { ...n, read: true } : n,
                ),
              }))
            }
          >
            {tr('Tout marquer comme lu', 'Mark all as read')}
          </button>
        }
      />
      {rows.length ? (
        <ul className="item-list">
          {rows.map((n) => (
            <li key={n.id}>
              <span>
                <strong>{n.text[en ? 1 : 0]}</strong>
                <small>{day(n.date)}</small>
              </span>
              {!n.read && (
                <button
                  className="button compact secondary"
                  onClick={() =>
                    mutate((d) => ({
                      ...d,
                      notifications: upsert(d.notifications, {
                        ...n,
                        read: true,
                      }),
                    }))
                  }
                >
                  {tr('Marquer comme lu', 'Mark as read')}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <Empty />
      )}
    </>
  )
}
