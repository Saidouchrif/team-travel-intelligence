import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  defaultServicePhoto,
  seed,
  type Account,
  type Database,
} from './data'

const dbKey = 'tti.database.v1'
const sessionKey = 'tti.session'
function readDB(): Database {
  try {
    const value = localStorage.getItem(dbKey)
    if (value) {
      const parsed = JSON.parse(value) as Database
      const seeded = new Map(seed().services.map((s) => [s.id, s.image]))
      let changed = false
      parsed.services = parsed.services.map((s) => {
        if (s.image) return s
        changed = true
        return {
          ...s,
          image: seeded.get(s.id) || defaultServicePhoto(s.category, s.type),
        }
      })
      if (changed) localStorage.setItem(dbKey, JSON.stringify(parsed))
      return parsed
    }
  } catch {
    /* Recreate the demo if stored JSON is damaged. */
  }
  const db = seed()
  localStorage.setItem(dbKey, JSON.stringify(db))
  return db
}
type StoreValue = {
  db: Database
  account: Account | undefined
  mutate: (change: (db: Database) => Database) => void
  session: (id?: string) => void
  reset: () => void
}
const Context = createContext<StoreValue | null>(null)
export function Store({ children }: { children: ReactNode }) {
  const [db, setDB] = useState(readDB)
  const [id, setId] = useState(() => localStorage.getItem(sessionKey))
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === dbKey || event.key === null) setDB(readDB())
      if (event.key === sessionKey || event.key === null)
        setId(localStorage.getItem(sessionKey))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  function mutate(change: (current: Database) => Database) {
    const next = change(readDB())
    localStorage.setItem(dbKey, JSON.stringify(next))
    setDB(next)
  }
  function session(id?: string) {
    if (id) localStorage.setItem(sessionKey, id)
    else localStorage.removeItem(sessionKey)
    setId(id ?? null)
  }
  function reset() {
    mutate(seed)
    session()
  }
  return (
    <Context.Provider
      value={{
        db,
        account: db.users.find((user) => user.id === id),
        mutate,
        session,
        reset,
      }}
    >
      {children}
    </Context.Provider>
  )
}
export function useStore() {
  const store = useContext(Context)
  if (!store) throw new Error('TTI store is missing')
  return store
}
