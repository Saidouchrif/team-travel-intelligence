import { useState, type ReactNode } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useLocale } from './i18n'
import { Dialog, Empty, Form, Title, type Field } from './ui'

type Entity = { id: string }
type Column<T> = { label: string; render: (item: T) => ReactNode }
export function Records<T extends Entity>({
  title,
  rows,
  columns,
  fields,
  save,
  remove,
  actions,
  initialCreate = false,
  description,
  embedded = false,
}: {
  title: string
  rows: T[]
  columns: Column<T>[]
  fields?: (item?: T) => Field[]
  save?: (data: FormData, item?: T) => string | void
  remove?: (item: T) => string | void
  actions?: (item: T) => ReactNode
  initialCreate?: boolean
  description?: string
  embedded?: boolean
}) {
  const { t, tr } = useLocale()
  const [editor, setEditor] = useState<T | 'add' | null>(
    initialCreate ? 'add' : null,
  )
  const [query, setQuery] = useState('')
  const [descending, setDescending] = useState(false)
  const [feedback, setFeedback] = useState<{ text: string; error?: boolean }>()
  const search = query.trim().toLocaleLowerCase()
  const filtered = rows.filter((row) =>
    Object.entries(row).some(
      ([key, value]) =>
        key !== 'password' &&
        ['string', 'number'].includes(typeof value) &&
        String(value).toLocaleLowerCase().includes(search),
    ),
  )
  if (descending) filtered.reverse()
  const add = fields && save && (
    <button className="button primary" onClick={() => setEditor('add')}>
      <Plus size={17} />
      {t('add')}
    </button>
  )
  return (
    <section className={embedded ? 'embedded-records' : ''}>
      {embedded ? (
        <div className="section-heading">
          <h2>{title}</h2>
          {add}
        </div>
      ) : (
        <Title title={title} description={description} action={add} />
      )}
      <div className="table-panel">
        <div className="table-toolbar">
          <label className="field">
            {t('search')}
            <input value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button
            className="button secondary"
            onClick={() => setDescending(!descending)}
          >
            {descending
              ? tr('Ordre initial', 'Original order')
              : tr('Ordre inverse', 'Reverse order')}
          </button>
        </div>
        {feedback && (
          <p
            className={feedback.error ? 'message form-error' : 'message good'}
            role={feedback.error ? 'alert' : 'status'}
          >
            {feedback.text}
          </p>
        )}
        {filtered.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.label}>{c.label}</th>
                  ))}
                  {(actions || fields || remove) && (
                    <th>{tr('Actions', 'Actions')}</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => (
                  <tr key={row.id}>
                    {columns.map((c) => (
                      <td key={c.label}>{c.render(row)}</td>
                    ))}
                    {(actions || fields || remove) && (
                      <td>
                        <div className="row-actions">
                          {actions?.(row)}
                          {fields && (
                            <button
                              className="icon-button"
                              aria-label={t('edit')}
                              onClick={() => setEditor(row)}
                            >
                              <Pencil size={17} />
                            </button>
                          )}
                          {remove && (
                            <button
                              className="icon-button danger"
                              aria-label={t('remove')}
                              onClick={() => {
                                if (
                                  !window.confirm(
                                    tr(
                                      'Supprimer cet élément ?',
                                      'Delete this item?',
                                    ),
                                  )
                                )
                                  return
                                const error = remove(row)
                                setFeedback({
                                  text: error || t('deleted'),
                                  error: Boolean(error),
                                })
                              }}
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty />
        )}
      </div>
      {editor && fields && save && (
        <Dialog
          title={t(editor === 'add' ? 'add' : 'edit') + ' · ' + title}
          close={() => setEditor(null)}
        >
          <Form
            key={editor === 'add' ? 'add' : editor.id}
            fields={fields(editor === 'add' ? undefined : editor)}
            cancel={() => setEditor(null)}
            submit={(data) => {
              const error = save(data, editor === 'add' ? undefined : editor)
              if (error) return error
              setFeedback({ text: t('saved') })
              setEditor(null)
            }}
          />
        </Dialog>
      )}
    </section>
  )
}
export function upsert<T extends Entity>(rows: T[], row: T) {
  return rows.some((old) => old.id === row.id)
    ? rows.map((old) => (old.id === row.id ? row : old))
    : [row, ...rows]
}
