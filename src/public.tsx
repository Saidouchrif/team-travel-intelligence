import { useState } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronRight,
  CirclePlay,
  Compass,
  Flag,
  Headphones,
  MapPin,
  Route,
  ShieldCheck,
  Users,
} from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useLocale } from './i18n'
import { useStore } from './store'
import {
  CategoryIcon,
  CityCard,
  Empty,
  Form,
  Photo,
  Title,
  useCities,
  val,
} from './ui'
import { categories, photo, uid, type Role } from './data'
import { mediaCredits, tourismVideos } from './media'

const routes = ['hebergement', 'transport', 'installations', 'partenaires']
const area = (role: Role) => '/espace/' + role

export function Home() {
  const { t, tr, en } = useLocale()
  const { account, db } = useStore()
  const navigate = useNavigate()
  const [city, setCity] = useState('')
  const events = [
    [
      tr('Choisissez une destination', 'Choose a destination'),
      tr(
        'Définissez les dates, le sport et la taille de votre groupe.',
        'Set your dates, sport and group size.',
      ),
    ],
    [
      tr('Composez votre séjour', 'Build your stay'),
      tr(
        'Comparez les services et envoyez vos demandes de réservation.',
        'Compare services and send booking requests.',
      ),
    ],
    [
      tr('Coordonnez votre équipe', 'Coordinate your team'),
      tr(
        'Suivez le programme et les dépenses depuis un même espace.',
        'Track the schedule and expenses in one place.',
      ),
    ],
  ]
  const descriptions = [
    tr(
      'Des séjours adaptés au rythme de votre équipe.',
      'Stays that fit your team’s schedule.',
    ),
    tr(
      'Autocars, navettes et transferts de groupe.',
      'Coaches, shuttles and group transfers.',
    ),
    tr(
      'Terrains, stades et centres de préparation.',
      'Pitches, stadiums and performance centres.',
    ),
    tr(
      'Restauration, récupération et assistance locale.',
      'Catering, recovery and local support.',
    ),
  ]
  const planning = account
    ? area(account.role) +
      (account.role === 'team' ? '/deplacements?new=1' : '')
    : '/connexion'
  return (
    <>
      <section className="hero">
        <Photo src={photo('hero')} eager />
        <div className="shell hero-inner">
          <div className="hero-content">
            <span className="hero-label">
              <span />
              {tr(
                'LOGISTIQUE SPORTIVE AU MAROC',
                'SPORTS LOGISTICS IN MOROCCO',
              )}
            </span>
            <h1>
              {tr('Voyager.', 'Travel.')}
              <br />
              {tr('Organiser.', 'Organise.')}
              <br />
              <em>{tr('Performer.', 'Perform.')}</em>
            </h1>
            <p>
              {tr(
                'Organisez les déplacements, compétitions et stages de votre équipe partout au Maroc.',
                'Plan team travel, competitions and training camps across Morocco.',
              )}
            </p>
            <div className="hero-actions">
              <Link
                className="button lime"
                to={planning}
                state={
                  account
                    ? undefined
                    : { from: '/espace/team/deplacements?new=1' }
                }
              >
                {t('planning')}
                <ArrowUpRight size={19} />
              </Link>
              <Link className="button glass" to="/destinations">
                {t('destinations')}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <span className="hero-location">
            <MapPin size={15} /> Grand Stade de Marrakech
          </span>
        </div>
      </section>
      <div className="shell finder-wrap">
        <form
          className="finder"
          onSubmit={(event) => {
            event.preventDefault()
            navigate(city ? '/destinations/' + city : '/destinations')
          }}
        >
          <span className="finder-icon">
            <Compass size={26} />
          </span>
          <div className="finder-title">
            <strong>
              {tr(
                'Trouvez votre prochaine destination',
                'Find your next destination',
              )}
            </strong>
            <span>
              {tr(
                'Explorez les villes et leurs services sportifs.',
                'Explore cities and their sports services.',
              )}
            </span>
          </div>
          <label className="finder-select">
            <MapPin size={18} />
            <select
              aria-label={t('city')}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            >
              <option value="">
                {tr('Choisir une ville', 'Choose a city')}
              </option>
              {db.destinations.map((c) => (
                <option key={c.id} value={c.id}>
                  {en ? c.english : c.name}
                </option>
              ))}
            </select>
          </label>
          <button className="button dark">
            {tr('Explorer', 'Explore')}
            <ArrowRight size={17} />
          </button>
        </form>
      </div>
      <section className="shell section home-services">
        <div className="section-heading">
          <div>
            <span className="kicker">
              <span /> {tr('LES SERVICES', 'SERVICES')}
            </span>
            <h2>
              {tr(
                'Tout pour déplacer une équipe.',
                'Everything your team needs to travel.',
              )}
            </h2>
          </div>
        </div>
        <div className="service-grid">
          {categories.map((category, i) => (
            <Link key={category} className="service-tile" to={'/' + routes[i]}>
              <span className="tile-top">
                <span className="tile-icon">
                  <CategoryIcon category={category} />
                </span>
                <ArrowUpRight size={18} />
              </span>
              <h3>{t(category)}</h3>
              <p>{descriptions[i]}</p>
            </Link>
          ))}
        </div>
      </section>
      <section className="section tinted">
        <div className="shell">
          <div className="section-heading">
            <div>
              <span className="kicker">
                <span /> {tr('SUR LE TERRAIN', 'ON THE GROUND')}
              </span>
              <h2>{tr('Destinations sportives', 'Sports destinations')}</h2>
            </div>
            <Link className="button secondary" to="/destinations">
              {tr('Toutes les destinations', 'All destinations')}
              <ArrowRight size={16} />
            </Link>
          </div>
          <div className="city-grid">
            {db.destinations.slice(0, 3).map((c) => (
              <CityCard city={c} key={c.id} />
            ))}
          </div>
        </div>
      </section>
      <section className="shell section">
        <div className="section-heading">
          <div>
            <span className="kicker">
              <span /> TTI
            </span>
            <h2>{tr('Comment ça marche', 'How it works')}</h2>
          </div>
        </div>
        <div className="step-grid">
          {events.map(([title, body], index) => {
            const Icon = [Flag, Route, CalendarDays][index]
            return (
              <article key={title}>
                <span className="tile-icon">
                  <Icon size={22} />
                </span>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            )
          })}
        </div>
      </section>
      <section className="section partner-band">
        <div className="shell section-heading">
          <div>
            <span className="kicker">
              <span /> {t('demo')}
            </span>
            <h2>
              {tr('Les prestataires du scénario', 'Providers in the demo')}
            </h2>
            <p>
              {db.partners.map((p) => p.name).join(' · ') ||
                tr(
                  'Découvrez le catalogue et les services locaux.',
                  'Explore the catalogue and local services.',
                )}
            </p>
          </div>
          <Link className="button lime" to="/partenaires">
            {t('partners')}
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
    </>
  )
}

export function Destinations() {
  const { db } = useStore()
  const { t, tr, en } = useLocale()
  const [query, setQuery] = useState('')
  const cities = db.destinations.filter((city) =>
    [city.name, city.english, city.region].some((value) =>
      value.toLocaleLowerCase().includes(query.toLocaleLowerCase()),
    ),
  )
  return (
    <section className="shell section interior">
      <Title
        title={t('destinations')}
        description={tr(
          'Découvrez les villes marocaines où organiser vos déplacements sportifs.',
          'Explore Moroccan cities for your next sports trip.',
        )}
      />
      <label className="field filter-search">
        {t('search')}
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={en ? 'Tangier, Rabat…' : 'Tanger, Rabat…'}
        />
      </label>
      {cities.length ? (
        <div className="city-grid">
          {cities.map((city) => (
            <CityCard city={city} key={city.id} />
          ))}
        </div>
      ) : (
        <Empty />
      )}
    </section>
  )
}
export function DestinationPage() {
  const { id } = useParams()
  const { db } = useStore()
  const { tr, en, t } = useLocale()
  const city = db.destinations.find((c) => c.id === id)
  if (!city) return <NotFound />
  return (
    <section className="shell section interior">
      <Link className="breadcrumb" to="/destinations">
        {t('destinations')} <ChevronRight size={14} />
      </Link>
      <Title
        title={en ? city.english : city.name}
        description={city.description[en ? 1 : 0]}
      />
      <div className="destination-cover">
        <Photo src={city.image} alt={en ? city.english : city.name} />
      </div>
      <h2>
        {tr('Services dans cette destination', 'Services in this destination')}
      </h2>
      <div className="step-grid">
        {categories.slice(0, 3).map((c, i) => (
          <Link
            className="service-tile"
            key={c}
            to={'/' + routes[i] + '?ville=' + city.id}
          >
            <span className="tile-icon">
              <CategoryIcon category={c} />
            </span>
            <h3>{t(c)}</h3>
            <p>
              {
                db.services.filter((s) => s.city === id && s.category === c)
                  .length
              }{' '}
              {tr('offre(s) de démonstration', 'demo listing(s)')}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Partners() {
  const { db } = useStore()
  const { t, tr, en } = useLocale()
  return (
    <section className="shell section interior">
      <Title
        title={t('partners')}
        description={tr(
          'Prestataires fictifs du scénario. Les lieux réels du catalogue servent de références géographiques.',
          'Fictional providers in the demo. Real locations in the catalogue are used as geographic references.',
        )}
      />
      <div className="step-grid">
        {db.partners.map((p) => (
          <article className="card" key={p.id}>
            <span className="tile-icon">
              <ShieldCheck size={22} />
            </span>
            <h2>{p.name}</h2>
            <p>
              {
                db.destinations.find((c) => c.id === p.city)?.[
                  en ? 'english' : 'name'
                ]
              }
            </p>
            <p>
              {p.notes ||
                tr(
                  'Gestion des offres et des réservations du scénario.',
                  'Manages demo listings and reservations.',
                )}
            </p>
            <Link to="/contact" className="inline-link">
              {t('contact')}
              <ArrowUpRight size={16} />
            </Link>
          </article>
        ))}
        <article className="card">
          <span className="tile-icon">
            <Users size={22} />
          </span>
          <h2>{tr('Rejoindre la démo', 'Join the demo')}</h2>
          <p>
            {tr(
              'Créez un compte partenaire pour publier vos propres offres locales.',
              'Create a provider account to publish your own local listings.',
            )}
          </p>
          <Link className="inline-link" to="/inscription?role=partner">
            {t('register')}
            <ArrowUpRight size={16} />
          </Link>
        </article>
      </div>
      <div className="section">
        <h2>{t('extras')}</h2>
        <div className="step-grid">
          {db.services
            .filter((s) => s.category === 'extras')
            .map((s) => (
              <article className="card" key={s.id}>
                <h3>{s.name}</h3>
                <p>{en && s.english ? s.english : s.notes}</p>
              </article>
            ))}
        </div>
      </div>
    </section>
  )
}
export function About() {
  const { t, tr } = useLocale()
  const [play, setPlay] = useState(false)
  const [tourismVideo, setTourismVideo] = useState(tourismVideos[0].id)
  return (
    <section className="shell section interior">
      <Title
        title={t('about')}
        description={tr(
          'Team Travel Intelligence centralise la préparation des stages, compétitions et déplacements sportifs au Maroc.',
          'Team Travel Intelligence brings together preparation for training camps, competitions and sports trips in Morocco.',
        )}
      />
      <div className="about-grid">
        <article className="card">
          <span className="tile-icon">
            <Compass size={23} />
          </span>
          <h2>
            {tr('Un espace pour chaque rôle', 'A workspace for each role')}
          </h2>
          <p>
            {tr(
              'Les équipes préparent leur séjour, les prestataires répondent aux demandes et les administrateurs suivent les opérations.',
              'Teams plan their trip, providers respond to requests and administrators oversee operations.',
            )}
          </p>
          <Link className="button primary" to="/connexion">
            {t('login')}
            <ArrowRight size={16} />
          </Link>
        </article>
        <article className="card">
          <h2>{tr('Découvrir le Maroc', 'Discover Morocco')}</h2>
          <label className="field filter-search">
            {tr('Vidéo', 'Video')}
            <select
              value={tourismVideo}
              onChange={(event) => {
                setTourismVideo(event.target.value)
                setPlay(false)
              }}
            >
              {tourismVideos.map((video) => (
                <option key={video.id} value={video.id}>
                  {tr(video.fr, video.en)}
                </option>
              ))}
            </select>
          </label>
          {play ? (
            <iframe
              className="tourism-video"
              title={tr(
                'Vidéo de l’Office national marocain du tourisme',
                'Moroccan National Tourist Office video',
              )}
              src={'https://www.youtube-nocookie.com/embed/' + tourismVideo}
              allow="encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <button className="video-placeholder" onClick={() => setPlay(true)}>
              <Photo src={photo('marrakech')} />
              <span>
                <CirclePlay size={24} />
                {tr('Charger la vidéo YouTube', 'Load YouTube video')}
              </span>
            </button>
          )}
          <a
            className="inline-link"
            href={'https://www.youtube.com/watch?v=' + tourismVideo}
            target="_blank"
            rel="noreferrer"
          >
            {tr('Regarder sur YouTube', 'Watch on YouTube')}
            <ArrowUpRight size={16} />
          </a>
          <p>
            <a
              className="inline-link"
              href="https://www.visitmorocco.com/en/Video"
              target="_blank"
              rel="noreferrer"
            >
              {tr('Vidéothèque de l’ONMT', 'Official Morocco video library')}
              <ArrowUpRight size={16} />
            </a>
          </p>
        </article>
      </div>
      <section id="credits" className="credits">
        <h2>{tr('Crédits des médias', 'Media credits')}</h2>
        <p>
          {tr(
            'Photographies recadrées à l’affichage. Cliquez pour accéder à la source et à la licence.',
            'Photos are cropped for display. Follow the links for the source and licence.',
          )}
        </p>
        <ul>
          {mediaCredits.map((credit) => (
            <li key={credit.file}>
              <a href={credit.url}>{credit.file}</a> · {credit.author} ·{' '}
              <a href={credit.licenseUrl}>{credit.license}</a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  )
}
export function Contact() {
  const { t, tr } = useLocale()
  const { mutate, account } = useStore()
  const [sent, setSent] = useState(false)
  return (
    <section className="shell section interior">
      <Title
        title={t('contact')}
        description={tr(
          'Envoyez une demande d’assistance dans le prototype.',
          'Send a support request in the prototype.',
        )}
      />
      <div className="about-grid">
        <article className="card">
          <span className="tile-icon">
            <Headphones size={24} />
          </span>
          <h2>{t('support')}</h2>
          <p>
            {tr('Contact logistique fictif', 'Fictional logistics contact')}
          </p>
          <p>coordination@tti.demo</p>
        </article>
        <div className="card">
          {sent ? (
            <div className="message good" role="status">
              <Check size={19} />
              {tr(
                'Votre demande a été enregistrée.',
                'Your request was saved.',
              )}
              <button className="text-button" onClick={() => setSent(false)}>
                {t('add')}
              </button>
            </div>
          ) : (
            <Form
              label={tr('Envoyer', 'Send')}
              fields={[
                { name: 'name', label: t('name'), value: account?.name },
                {
                  name: 'email',
                  label: t('email'),
                  type: 'email',
                  value: account?.email,
                },
                { name: 'subject', label: tr('Sujet', 'Subject') },
                { name: 'message', label: t('message'), type: 'textarea' },
              ]}
              submit={(data) => {
                if (
                  !val(data, 'name') ||
                  !val(data, 'subject') ||
                  !val(data, 'message')
                )
                  return tr(
                    'Renseignez les champs obligatoires.',
                    'Complete all required fields.',
                  )
                mutate((db) => ({
                  ...db,
                  tickets: [
                    ...db.tickets,
                    {
                      id: uid(),
                      owner: account?.id ?? '',
                      name: val(data, 'name'),
                      email: val(data, 'email'),
                      subject: val(data, 'subject'),
                      message: val(data, 'message'),
                      status: 'open',
                      replies: [],
                    },
                  ],
                }))
                setSent(true)
              }}
            />
          )}
        </div>
      </div>
    </section>
  )
}
export function Auth({ register = false }: { register?: boolean }) {
  const { t, tr } = useLocale()
  const { db, mutate, session } = useStore()
  const cities = useCities()
  const navigate = useNavigate()
  const location = useLocation()
  const desired = (location.state as { from?: string } | null)?.from
  function enter(id: string, role: Role) {
    session(id)
    navigate(desired?.startsWith(area(role) + '/') ? desired : area(role), {
      replace: true,
    })
  }
  return (
    <section className="shell section interior auth-page">
      <aside className="auth-aside">
        <Photo src={photo('training')} />
        <div>
          <Flag size={24} />
          <h2>
            {tr(
              'Votre équipe. Votre prochain départ.',
              'Your team. Your next trip.',
            )}
          </h2>
          <p>
            {tr(
              'Préparez le séjour sportif de Rabat en quelques clics.',
              'Explore the Rabat training camp in a few clicks.',
            )}
          </p>
        </div>
      </aside>
      <div className="auth-content" key={String(register)}>
        <Title title={t(register ? 'register' : 'login')} />
        <Form
          label={t(register ? 'register' : 'login')}
          fields={[
            ...(register
              ? [
                  { name: 'name', label: t('name') },
                  {
                    name: 'organization',
                    label: tr('Club ou établissement', 'Club or organisation'),
                  },
                  {
                    name: 'role',
                    label: t('role'),
                    value: location.search.includes('partner')
                      ? 'partner'
                      : 'team',
                    options: ['team', 'partner'].map((value) => ({
                      value,
                      label: t(value),
                    })),
                  },
                  { name: 'city', label: t('city'), options: cities },
                ]
              : []),
            { name: 'email', label: t('email'), type: 'email' },
            { name: 'password', label: t('password'), type: 'password' },
          ]}
          submit={(data) => {
            const email = val(data, 'email').toLowerCase()
            const password = String(data.get('password'))
            const existing = db.users.find((user) => user.email === email)
            if (!register) {
              if (!existing || existing.password !== password)
                return tr('Identifiants incorrects.', 'Invalid credentials.')
              enter(existing.id, existing.role)
              return
            }
            if (existing)
              return tr(
                'Cette adresse est déjà utilisée.',
                'This email address is already in use.',
              )
            const id = uid()
            const role = val(data, 'role') === 'partner' ? 'partner' : 'team'
            const name = val(data, 'name')
            const organization = val(data, 'organization')
            if (!name || !organization)
              return tr(
                'Saisissez votre nom et votre organisation.',
                'Enter your name and organisation.',
              )
            const city = val(data, 'city')
            mutate((current) => ({
              ...current,
              users: [...current.users, { id, name, role, email, password }],
              teams:
                role === 'team'
                  ? [
                      ...current.teams,
                      {
                        id,
                        name: organization,
                        sport: 'football',
                        city,
                        email,
                      },
                    ]
                  : current.teams,
              partners:
                role === 'partner'
                  ? [
                      ...current.partners,
                      {
                        id,
                        name: organization,
                        city,
                        email,
                        notes: '',
                        verified: false,
                      },
                    ]
                  : current.partners,
            }))
            enter(id, role)
          }}
        />
        <p className="auth-switch">
          <Link
            className="inline-link"
            to={register ? '/connexion' : '/inscription'}
          >
            {register
              ? tr('Déjà inscrit ? Se connecter', 'Already registered? Sign in')
              : tr('Créer un compte', 'Create an account')}
            <ArrowRight size={16} />
          </Link>
        </p>
        {!register && (
          <div className="demo-accounts">
            <h2>{tr('Accès de démonstration', 'Demo access')}</h2>
            <p>
              {tr('Mot de passe commun', 'Shared password')}{' '}
              <code>Demo2026!</code>
            </p>
            {(
              [
                ['atlas', 'team'],
                ['studio', 'partner'],
                ['root', 'admin'],
              ] as const
            ).map(([id, role]) => {
              const demo = db.users.find(
                (user) => user.id === id && user.role === role,
              )
              return (
                demo && (
                  <button key={id} onClick={() => enter(id, role)}>
                    <span>
                      <strong>{t(role)}</strong>
                      <small>{demo.email}</small>
                    </span>
                    <ArrowDownRight size={19} />
                  </button>
                )
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}
export function NotFound() {
  const { t, tr } = useLocale()
  return (
    <section className="shell section interior">
      <Title title={tr('Page introuvable', 'Page not found')} />
      <Link className="button primary" to="/">
        {t('home')}
        <ArrowRight size={16} />
      </Link>
    </section>
  )
}
