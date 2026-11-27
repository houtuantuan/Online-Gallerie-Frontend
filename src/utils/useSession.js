import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { deleteAccount, getUser } from './authUtils'

const TOKEN_KEY = 'token'

export function useSession () {
  const [session, setSession] = useState(() => ({
    token: localStorage.getItem(TOKEN_KEY),
    user: null,
    version: 0
  }))
  const version = useRef(0)
  const { token, user, version: sessionVersion } = session

  const startSession = useCallback(token => {
    if (typeof token !== 'string' || !token.trim()) {
      throw new Error('The server did not return a session token')
    }
    localStorage.setItem(TOKEN_KEY, token)
    setSession({ token, user: null, version: ++version.current })
  }, [])

  const logOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setSession({ token: null, user: null, version: ++version.current })
  }, [])

  useEffect(() => {
    if (!token) return

    const controller = new AbortController()
    const isCurrent = () =>
      !controller.signal.aborted && sessionVersion === version.current

    async function validate () {
      try {
        const user = await getUser(token, controller.signal)
        if (!user) throw new Error('The server did not return a user')
        if (isCurrent()) {
          setSession({ token, user, version: sessionVersion })
        }
      } catch (error) {
        if (isCurrent()) {
          logOut()
          toast.error(error.message)
        }
      }
    }

    validate()
    return () => controller.abort()
  }, [token, sessionVersion, logOut])

  const removeAccount = async () => {
    if (!token || !user || sessionVersion !== version.current) {
      throw new Error('Sign in to delete your account')
    }
    await deleteAccount(token)
    if (sessionVersion !== version.current) return false
    logOut()
    return true
  }

  return {
    token,
    user,
    isAuthenticated: Boolean(user),
    loadingAuthRequest: Boolean(token && !user),
    startSession,
    logOut,
    removeAccount
  }
}
