import { lazy, Suspense, useEffect, useState } from 'react'
import {
  ArrowRight,
  Bell,
  CalendarDays,
  CircleHelp,
  ClipboardList,
  Compass,
  House,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import {
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { useLocale } from './i18n'
import { useStore } from './store'
import { Brand, Language, serviceIcons } from './ui'
import {
  About,
  Auth,
  Contact,
  DestinationPage,
  Destinations,
  Home,
  Partners,
  NotFound,
} from './public'
import { Catalog } from './catalog'
import { categories, type Role } from './data'

const Area = lazy(() =>
  import('./workspace').then((module) => ({ default: module.Area })),
)
const publicNav = [
  ['destinations', '/destinations'],
  ['lodging', '/hebergement'],
  ['transport', '/transport'],
  ['venues', '/installations'],
  ['partners', '/partenaires'],
]
export const homeFor = (role: Role) => '/espace/' + role
function PublicLayout() {
  const { t, tr } = useLocale()
  const { account, reset } = useStore()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  return (
    <>
      <header className="site-header">
        <div className="shell nav-shell">
          <Brand />
          <nav
            className={menu ? 'public-nav is-open' : 'public-nav'}
            aria-label={tr('Navigation principale', 'Main navigation')}
          >
            {publicNav.map(([label, path]) => (
              <NavLink key={path} to={path} onClick={() => setMenu(false)}>
                {t(label)}
              </NavLink>
            ))}
          </nav>
          <div className="nav-actions">
            <Language />
            <Link
              className="button nav-cta"
              to={account ? homeFor(account.role) : '/connexion'}
            >
              {account ? tr('Mon espace', 'Workspace') : t('login')}
              <ArrowRight size={15} />
            </Link>
            <button
              className="icon-button mobile-menu"
              aria-label={tr('Menu principal', 'Main menu')}
              aria-expanded={menu}
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="shell">
          <div className="footer-grid">
            <div>
              <Brand light />
              <p>
                {tr(
                  'La logistique des déplacements sportifs au Maroc.',
                  'Travel logistics for sports teams in Morocco.',
                )}
              </p>
            </div>
            <div>
              <h3>{tr('Explorer', 'Explore')}</h3>
              {publicNav.slice(0, 4).map(([label, path]) => (
                <Link key={path} to={path}>
                  {t(label)}
                </Link>
              ))}
              <Link to="/restauration">{t('catering')}</Link>
              <Link to="/sante">{t('wellness')}</Link>
            </div>
            <div>
              <h3>TTI</h3>
              <Link to="/a-propos">{t('about')}</Link>
              <Link to="/partenaires">{t('partners')}</Link>
              <Link to="/contact">{t('contact')}</Link>
            </div>
            <div>
              <h3>{tr('Prototype', 'Prototype')}</h3>
              <p>{t('demo')}</p>
              <button
                className="text-button"
                onClick={() => {
                  if (
                    window.confirm(
                      tr(
                        'Supprimer les modifications locales et rétablir le scénario initial ?',
                        'Delete local changes and restore the original demo?',
                      ),
                    )
                  ) {
                    reset()
                    navigate('/')
                  }
                }}
              >
                {t('reset')}
              </button>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Team Travel Intelligence</span>
            <Link to="/a-propos#credits">
              {tr('Crédits des médias', 'Media credits')}
            </Link>
          </div>
        </div>
      </footer>
    </>
  )
}
const common = [{ label: 'dashboard', path: '', icon: LayoutDashboard }]
const roleMenus = {
  team: [
    { label: 'trips', path: 'deplacements', icon: Compass },
    { label: 'club', path: 'equipe', icon: Users },
    ...categories.map((c) => ({
      label: c,
      path: 'catalogue/' + c,
      icon: serviceIcons[c],
    })),
    { label: 'bookings', path: 'reservations', icon: ClipboardList },
    { label: 'itinerary', path: 'programme', icon: CalendarDays },
    { label: 'budget', path: 'budget', icon: Wallet },
    { label: 'intelligence', path: 'intelligence', icon: Compass },
    { label: 'notifications', path: 'notifications', icon: Bell },
    { label: 'support', path: 'assistance', icon: CircleHelp },
  ],
  partner: [
    { label: 'partner', path: 'etablissement', icon: House },
    { label: 'services', path: 'services', icon: ClipboardList },
    { label: 'bookings', path: 'reservations', icon: CalendarDays },
    { label: 'notifications', path: 'notifications', icon: Bell },
    { label: 'support', path: 'assistance', icon: CircleHelp },
  ],
  admin: [
    { label: 'teams', path: 'equipes', icon: Users },
    { label: 'partners', path: 'partenaires', icon: ShieldCheck },
    { label: 'users', path: 'utilisateurs', icon: Users },
    { label: 'services', path: 'services', icon: ClipboardList },
    { label: 'destinations', path: 'destinations', icon: Compass },
    { label: 'trips', path: 'deplacements', icon: Compass },
    { label: 'bookings', path: 'reservations', icon: CalendarDays },
    { label: 'support', path: 'assistance', icon: CircleHelp },
  ],
}
function WorkspaceLayout({ role }: { role: Role }) {
  const { db, account, session } = useStore()
  const { t, tr } = useLocale()
  const location = useLocation()
  const [period, setPeriod] = useState('')
  if (!account)
    return (
      <Navigate to="/connexion" state={{ from: location.pathname }} replace />
    )
  if (account.role !== role)
    return <Navigate to={homeFor(account.role)} replace />
  const base = homeFor(role)
  const unread = db.notifications.filter(
    (n) => n.owner === account.id && !n.read,
  ).length
  const menu = [
    ...common,
    ...roleMenus[role],
    { label: 'profile', path: 'profil', icon: Settings },
  ]
  return (
    <div className="workspace">
      <aside
        id="workspace-nav"
        className={period === location.pathname ? 'sidebar open' : 'sidebar'}
      >
        <Brand light />
        <div className="sidebar-caption">{t(role)}</div>
        <nav aria-label={tr('Espace de travail', 'Workspace')}>
          {menu.map(({ label, path, icon: Icon }) => (
            <NavLink
              end={!path}
              key={label}
              to={path ? base + '/' + path : base}
              onClick={() => setPeriod('')}
            >
              <Icon size={17} />
              {t(label)}
              {label === 'notifications' && unread > 0 && (
                <span className="nav-count">{unread}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <button
          className="sidebar-logout"
          onClick={() => {
            session()
            window.location.replace('/')
          }}
        >
          <LogOut size={17} />
          {t('logout')}
        </button>
      </aside>
      <div className="workspace-main">
        <header className="work-header">
          <div className="work-account">
            <button
              className="icon-button workspace-toggle"
              aria-label={tr('Menu de l’espace', 'Workspace menu')}
              aria-controls="workspace-nav"
              aria-expanded={period === location.pathname}
              onClick={() => setPeriod(period ? '' : location.pathname)}
            >
              <Menu />
            </button>
            <span className="avatar">
              {account.name.slice(0, 2).toUpperCase()}
            </span>
            <span>
              <strong>{account.name}</strong>
              <small>{t(role)}</small>
            </span>
          </div>
          <div className="nav-actions">
            <Language />
            <Link className="button secondary public-link" to="/">
              <House size={16} />
              {tr('Site public', 'Public site')}
            </Link>
          </div>
        </header>
        <main className="workspace-content" id="main">
          <Suspense
            fallback={<p role="status">{tr('Chargement…', 'Loading…')}</p>}
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
export default function App() {
  const location = useLocation()
  const { tr } = useLocale()
  useEffect(() => {
    if (location.hash)
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [location.pathname, location.hash])
  return (
    <>
      <a className="skip-link" href="#main">
        {tr('Aller au contenu', 'Skip to content')}
      </a>
      <Routes location={location}>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="destinations" element={<Destinations />} />
          <Route path="destinations/:id" element={<DestinationPage />} />
          <Route path="hebergement" element={<Catalog category="lodging" />} />
          <Route path="transport" element={<Catalog category="transport" />} />
          <Route path="installations" element={<Catalog category="venues" />} />
          <Route
            path="restauration"
            element={
              <Catalog
                category="extras"
                fixedType="catering"
                titleKey="catering"
              />
            }
          />
          <Route
            path="sante"
            element={
              <Catalog
                category="extras"
                fixedType="wellness"
                titleKey="wellness"
              />
            }
          />
          <Route path="partenaires" element={<Partners />} />
          <Route path="a-propos" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="connexion" element={<Auth />} />
          <Route path="inscription" element={<Auth register />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        {(['team', 'partner', 'admin'] as const).map((role) => (
          <Route
            key={role}
            path={homeFor(role)}
            element={<WorkspaceLayout role={role} />}
          >
            <Route index element={<Area page="" role={role} />} />
            {roleMenus[role].map(({ path }) => (
              <Route
                key={path}
                path={path}
                element={<Area page={path} role={role} />}
              />
            ))}
            {role === 'team' && (
              <Route
                path="deplacements/:id"
                element={<Area page="trip" role={role} />}
              />
            )}
            <Route path="profil" element={<Area page="profil" role={role} />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        ))}
      </Routes>
    </>
  )
}
