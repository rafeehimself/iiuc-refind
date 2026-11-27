import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [blockedMessage, setBlockedMessage] = useState('')

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser) return setProfile(null)
    const { data } = await supabase.from('profiles').select('*').eq('id', authUser.id).single()
    if (data?.blocked) {
      await supabase.auth.signOut()
      setBlockedMessage('Your account has been blocked by the admin.')
      return setProfile(null)
    }
    setProfile(data)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      setUser(data.session?.user ?? null)
      await loadProfile(data.session?.user)
      setLoading(false)
    })
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      // Do not await Supabase calls directly inside this callback
      setTimeout(() => loadProfile(session?.user), 0)
    })
    return () => subscription.unsubscribe()
  }, [loadProfile])

  const value = {
    user,
    profile,
    loading,
    blockedMessage,
    isAdmin: profile?.role === 'admin',
    signUp: (email, password, fullName) =>
      supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } }),
    signIn: (email, password) => {
      setBlockedMessage('')
      return supabase.auth.signInWithPassword({ email, password })
    },
    signOut: () => supabase.auth.signOut(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
