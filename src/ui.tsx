import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import {
  Activity,
  ArrowUpRight,
  BedDouble,
  BusFront,
  CircleHelp,
  Compass,
  ImageOff,
  MapPin,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useLocale } from './i18n'
import { useStore } from './store'
import type { Category, City } from './data'

export const serviceIcons = {
  lodging: BedDouble,
  transport: BusFront,
  venues: Activity,
  extras: CircleHelp,
}
export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Team Travel Intelligence">
      <span className="brand-symbol">
        <Compass size={24} strokeWidth={2.5} />
      </span>
      <span>
        TTI<span className="brand-dot">.</span>
        <small>TEAM TRAVEL INTELLIGENCE</small>
      </span>
    </Link>
  )
}
export function Language() {
  const { language, en } = useLocale()
  return (
    <div className="language" aria-label="Language">
      <button type="button" onClick={() => language('fr')} aria-pressed={!en}>
        FR
      </button>
      <button type="button" onClick={() => language('en')} aria-pressed={en}>
        EN
      </button>
    </div>
  )
}
export function Photo({
  src,
  alt = '',
  eager = false,
}: {
  src: string
  alt?: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState('')
  return src && src !== failed ? (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(src)}
    />
  ) : (
    <div className="photo-fallback" aria-hidden="true">
      <ImageOff />
    </div>
  )
}
export function CityCard({ city }: { city: City }) {
  const { en, tr } = useLocale()
  const name = en ? city.english : city.name
  return (
    <Link
      className="city-card"
      to={'/destinations/' + city.id}
      aria-label={tr('Découvrir ', 'Explore ') + name}
    >
      <Photo src={city.image} />
      <span className="city-overlay">
        <span className="city-region">
          <MapPin size={12} />
          {city.region}
        </span>
        <strong>{name}</strong>
      </span>
      <span className="city-arrow">
        <ArrowUpRight size={19} />
      </span>
    </Link>
  )
}
export function useCities() {
  const { db } = useStore()
  const { en } = useLocale()
  return db.destinations.map((c) => ({
    value: c.id,
    label: en ? c.english : c.name,
  }))
}
export function Empty() {
  const { t } = useLocale()
  return <p className="empty">{t('empty')}</p>
}
export function Status({ value }: { value: string }) {
  const { t } = useLocale()
  return <span className={'status status-' + value}>{t(value)}</span>
}
export function Title({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  )
}
export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const { t } = useLocale()
  const node = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = node.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={node}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      aria-label={title}
    >
      <div className="dialog-header">
        <h2>{title}</h2>
        <button
          type="button"
          className="icon-button"
          aria-label={t('close')}
          onClick={close}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  )
}
export type Option = { value: string; label: string }
export type Field = {
  name: string
  label: string
  value?: string | number | boolean
  type?:
    | 'text'
    | 'email'
    | 'number'
    | 'date'
    | 'time'
    | 'password'
    | 'url'
    | 'textarea'
    | 'checkbox'
  options?: Option[]
  optional?: boolean
  min?: number | string
  max?: number | string
}
export function Form({
  fields,
  submit,
  label,
  cancel,
}: {
  fields: Field[]
  submit: (data: FormData) => string | void
  label?: string
  cancel?: () => void
}) {
  const { t } = useLocale()
  const formId = useId()
  const [error, changeError] = useState('')
  function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    changeError(submit(new FormData(event.currentTarget)) ?? '')
  }
  return (
    <form onSubmit={handle} className="form">
      <div className="form-grid">
        {fields.map((field) => {
          const id = formId + '-' + field.name
          return (
            <div
              key={field.name}
              className={field.type === 'textarea' ? 'field full' : 'field'}
            >
              <label htmlFor={id}>{field.label}</label>
              {field.options ? (
                <select
                  id={id}
                  name={field.name}
                  required={!field.optional}
                  defaultValue={String(field.value ?? '')}
                >
                  <option value="">{field.optional ? '—' : '…'}</option>
                  {field.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : field.type === 'textarea' ? (
                <textarea
                  id={id}
                  name={field.name}
                  required={!field.optional}
                  defaultValue={String(field.value ?? '')}
                  rows={3}
                  maxLength={1200}
                />
              ) : field.type === 'checkbox' ? (
                <input
                  id={id}
                  type="checkbox"
                  name={field.name}
                  defaultChecked={Boolean(field.value)}
                />
              ) : (
                <input
                  id={id}
                  name={field.name}
                  type={field.type ?? 'text'}
                  required={!field.optional}
                  maxLength={180}
                  minLength={field.type === 'password' ? 8 : undefined}
                  min={field.min}
                  max={field.max}
                  defaultValue={String(field.value ?? '')}
                />
              )}
            </div>
          )
        })}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="form-actions">
        {cancel && (
          <button type="button" className="button secondary" onClick={cancel}>
            {t('cancel')}
          </button>
        )}
        <button className="button primary">{label ?? t('save')}</button>
      </div>
    </form>
  )
}
export const val = (data: FormData, key: string) =>
  String(data.get(key) ?? '').trim()
export const num = (data: FormData, key: string) => Number(val(data, key))
export function CategoryIcon({ category }: { category: Category }) {
  const Icon = serviceIcons[category]
  return <Icon size={22} />
}
