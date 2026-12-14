import { useState, useEffect, useRef, createContext } from 'react'
import { useNavigate } from 'react-router-dom'
import Locations from '../Data/NigeriaLocations'
import axios from 'axios'

const DataContext = createContext()

// How early (in milliseconds so *1000) before the access token expires the site asks for a new one
const refreshEarly = 30 * 1000

const emailKey = 'afriPulseLoginEmail'
const emailKeepMs = 3 * 24 * 60 * 60 * 1000

// Returns the saved email, or '' when there is none, it is older than 3 days, or storage cannot be read
const readSavedEmail = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(emailKey))
    if (!saved || typeof saved.email !== 'string' || typeof saved.savedAt !== 'number') return ''
    if (Date.now() - saved.savedAt > emailKeepMs) {
      localStorage.removeItem(emailKey)
      return ''
    }
    return saved.email
  } catch (err) {
    return ''
  }
}

// The expiry time is read from the token itself, so the server never has to send it separately.
// Nothing secret is read here: anyone can read a token's payload, only the server can sign one.
// Returns the expiry in milliseconds, or 0 when the token cannot be read.
const readExpiry = (token) => {
  try {
    if (!token || typeof token !== 'string') return 0

    // 1. Take the payload and turn the Base64URL characters into normal Base64
    let base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')

    // 2. Add the missing '=' padding
    while (base64.length % 4 !== 0) {
      base64 += '='
    }

    // 3. Decode safely, including any non-English characters
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    const { exp } = JSON.parse(jsonPayload)

    // 4. Make sure exp is a real number before using it
    return typeof exp === 'number' ? exp * 1000 : 0
  } catch (err) {
    return 0
  }
}

// These routes answer 401 for their own reasons (a wrong password, for example), so a 401 from them never means "the access token expired" and is never refreshed or retried
const noRefreshPaths = ['/login', '/register', '/password/forgot', '/password/reset', '/refresh', '/logout']

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const DataProvider = ({ children }) => {

  // Set VITE_API_URL in the .env file of the frontend to point at another server
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:1002'

  const [accessToken, setaccessToken] = useState('')
  const [user, setuser] = useState(null)
  const [authChecked, setauthChecked] = useState(false)
  const [loggedIn, setloggedIn] = useState(false)
  const [savedEmail, setsavedEmail] = useState(readSavedEmail)
  const navigate = useNavigate()

  const role = user ? user.role : ''

  // The access token lives in memory only (never in localStorage), so page scripts cannot steal it.
  // The functions below are used by the interceptors, which are made once, so they read the newest values from refs and not from state.
  const tokenRef = useRef('')
  const timerRef = useRef(null)
  const refreshingRef = useRef(null)
  const apiRef = useRef(null)

  // One axios instance for the whole site. withCredentials sends the refresh cookie.
  if (!apiRef.current) {
    apiRef.current = axios.create({ baseURL: baseUrl, withCredentials: true, timeout: 15000 })
  }
  const api = apiRef.current

  const saveSession = (token, account) => {
    tokenRef.current = token
    setaccessToken(token)
    setuser(account)
    scheduleRefresh(token)
    setloggedIn(true)
  }

  const clearSession = () => {
    clearTimeout(timerRef.current)
    tokenRef.current = ''
    setaccessToken('')
    setuser(null)
    setloggedIn(false)
  }

  // Refresh 30 seconds before the token expires, whatever its lifetime is
  const scheduleRefresh = (token) => {
    clearTimeout(timerRef.current)
    const expiry = readExpiry(token)
    // an unreadable token should never cause a tight loop of refresh calls
    const wait = expiry ? Math.max(expiry - Date.now() - refreshEarly, 1000) : 10 * 60 * 1000
    timerRef.current = setTimeout(refreshAccess, wait)
  }

  // Asks the server for a new access token. The browser sends the refresh cookie by itself.
  // Plain axios is used here (not api) so this call can never trigger its own interceptors.
  // Callers at the same moment share one request, so the cookie is only swapped once.
  // Returns the new access token, or null when there is no session.
  const refreshAccess = () => {
    if (refreshingRef.current) return refreshingRef.current
    refreshingRef.current = axios.post(`${baseUrl}/refresh`, {}, { withCredentials: true, timeout: 15000 })
      .then((response) => {
        saveSession(response.data.accessToken, response.data.user)
        return response.data.accessToken
      })
      .catch((err) => {
        if (err.response && err.response.status === 401) {
          // not logged in, or the session ended
          clearSession()
        } else if (tokenRef.current) {
          // the server could not be reached: stay logged in and try again shortly
          clearTimeout(timerRef.current)
          timerRef.current = setTimeout(refreshAccess, 10 * 1000)
        }
        return null
      })
      .finally(() => {
        refreshingRef.current = null
      })
    return refreshingRef.current
  }

  // Called by the Login page with what POST /login returned
  const startSession = (token, account) => {
    saveSession(token, account)
  }

  // Called by the Login page only after a successful login (a 200 reply)
  const saveEmail = (email) => {
    const clean = String(email).trim().toLowerCase()
    try {
      localStorage.setItem(emailKey, JSON.stringify({ email: clean, savedAt: Date.now() }))
    } catch (err) {
      // storage can be blocked, so the email is just not remembered
    }
    setsavedEmail(clean)
  }
  const logout = async () => {
    try {
      await api.post('/logout')
    } catch (err) {
      // the session is cleared here either way
    }
    clearSession()
    navigate('/')
  }

  useEffect(() => {
    const addToken = api.interceptors.request.use((config) => {
      if (tokenRef.current && !config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${tokenRef.current}`
      }
      return config
    })

    const handleError = api.interceptors.response.use((response) => response, async (err) => {
      const config = err.config
      if (!config) return Promise.reject(err)
      const status = err.response ? err.response.status : 0

      // 1. The access token expired: get a new one and send the same request once more.
      // Only requests that carried a token count, and the sign-in routes above are left out, so a wrong password at login is never sent twice.
      const skip = noRefreshPaths.some((path) => (config.url || '').startsWith(path))
      if (status === 401 && config.headers.Authorization && !config._retried && !skip) {
        config._retried = true
        const newToken = await refreshAccess()
        if (newToken) {
          config.headers.Authorization = `Bearer ${newToken}`
          return api(config)
        }
        return Promise.reject(err)
      }

      // 2. Reads (GET) are tried again, up to 2 times, when the network or the server hiccups.
      // Writes (POST, PATCH, DELETE) are never repeated by themselves, because repeating a
      // booking after a dropped connection could make it twice.
      const isRead = config.method === 'get'
      const hiccup = !err.response || [502, 503, 504].includes(status)
      if (isRead && hiccup && (config._tries || 0) < 2) {
        config._tries = (config._tries || 0) + 1
        await pause(500 * config._tries)
        return api(config)
      }

      return Promise.reject(err)
    })

    return () => {
      api.interceptors.request.eject(addToken)
      api.interceptors.response.eject(handleError)
    }
  }, [api])

  // On the first load: is there still a session? (the refresh cookie decides)
  useEffect(() => {
    refreshAccess().finally(() => setauthChecked(true))
    return () => clearTimeout(timerRef.current)
  }, [])

  // A sleeping laptop or a background tab can miss the timer, so check again when the tab is back
  useEffect(() => {
    const checkToken = () => {
      if (document.visibilityState !== 'visible' || !tokenRef.current) return
      if (readExpiry(tokenRef.current) - Date.now() < refreshEarly) refreshAccess()
    }
    document.addEventListener('visibilitychange', checkToken)
    return () => document.removeEventListener('visibilitychange', checkToken)
  }, [])

  return (
    <DataContext.Provider value={{
      baseUrl, api, accessToken, user, setuser, loggedIn, role, authChecked, startSession, clearSession, refreshAccess, logout, savedEmail, saveEmail, locations: Locations
    }}>
      {children}
    </DataContext.Provider>
  )
}

export default DataContext