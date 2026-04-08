const STORAGE_KEYS = {
  users: 'greenquest_eco_users_v1',
  session: 'greenquest_eco_session_v1',
  theme: 'greenquest_eco_theme_v1',
}

const canUseStorage = typeof window !== 'undefined' && typeof localStorage !== 'undefined'

const safeRead = (key, fallback) => {
  if (!canUseStorage) {
    return fallback
  }

  try {
    const raw = localStorage.getItem(key)
    if (!raw) {
      return fallback
    }

    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

const safeWrite = (key, value) => {
  if (!canUseStorage) {
    return
  }

  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore write errors to keep UI responsive even in storage-restricted contexts.
  }
}

export const loadUsers = () => {
  const users = safeRead(STORAGE_KEYS.users, [])
  return Array.isArray(users) ? users : []
}

export const saveUsers = (users) => {
  safeWrite(STORAGE_KEYS.users, users)
}

export const loadSessionId = () => {
  const session = safeRead(STORAGE_KEYS.session, null)
  return typeof session === 'string' ? session : null
}

export const saveSessionId = (id) => {
  safeWrite(STORAGE_KEYS.session, id)
}

export const clearSessionId = () => {
  if (!canUseStorage) {
    return
  }

  try {
    localStorage.removeItem(STORAGE_KEYS.session)
  } catch {
    // No-op for unavailable storage.
  }
}

export const loadTheme = () => {
  const theme = safeRead(STORAGE_KEYS.theme, 'light')
  return theme === 'dark' ? 'dark' : 'light'
}

export const saveTheme = (theme) => {
  safeWrite(STORAGE_KEYS.theme, theme)
}

export const getTodayKey = () => new Date().toLocaleDateString('en-CA')

export const getDayDifference = (startDateKey, endDateKey) => {
  if (!startDateKey || !endDateKey) {
    return 0
  }

  const start = new Date(`${startDateKey}T00:00:00`)
  const end = new Date(`${endDateKey}T00:00:00`)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 0
  }

  return Math.floor((end.getTime() - start.getTime()) / 86400000)
}
