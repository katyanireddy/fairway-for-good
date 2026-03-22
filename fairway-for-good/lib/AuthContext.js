// lib/AuthContext.js
// ─────────────────────────────────────────────────────────
// Global Auth Context — _app.js mein wrap karo
// Poore app mein useAuth() hook se access karo
// ─────────────────────────────────────────────────────────
'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, getProfile, onAuthChange } from './supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser]           = useState(null)   // Supabase auth user
  const [profile, setProfile]     = useState(null)   // Our profiles table row
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user)
        fetchProfile(session.user.id)
      } else {
        setLoading(false)
      }
    })

    // Auth state changes suno
    const { data: { subscription } } = onAuthChange(async (authUser) => {
      setUser(authUser)
      if (authUser) {
        await fetchProfile(authUser.id)
      } else {
        setProfile(null)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    try {
      const profileData = await getProfile(userId)
      setProfile(profileData)
    } catch (err) {
      console.error('Profile fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  // Profile refresh (after update)
  async function refreshProfile() {
    if (user) await fetchProfile(user.id)
  }

  const isAdmin = profile?.role === 'admin'
  const isSubscribed = profile !== null  // will update after Stripe integration

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      isAdmin,
      isSubscribed,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  )
}

// ─── Hook ───
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}


// ─────────────────────────────────────────────────────────
// PROTECTED ROUTE COMPONENT
// Pages jo sirf logged-in users dekh sakte hain
// Usage: <ProtectedRoute> ke andar page content wrap karo
// ─────────────────────────────────────────────────────────
import { useRouter } from 'next/navigation'

export function ProtectedRoute({ children, adminOnly = false }) {
  const { user, profile, loading, isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/login')
      } else if (adminOnly && !isAdmin) {
        router.push('/dashboard')
      }
    }
  }, [user, loading, isAdmin, adminOnly, router])

  if (loading) return <div className="loading-screen">Loading...</div>
  if (!user) return null
  if (adminOnly && !isAdmin) return null

  return children
}


// ─────────────────────────────────────────────────────────
// SUBSCRIPTION GUARD
// Sirf active subscribers ke liye pages
// ─────────────────────────────────────────────────────────
export function SubscriberRoute({ children }) {
  const { user, isSubscribed, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) router.push('/login')
      else if (!isSubscribed) router.push('/subscribe')
    }
  }, [user, isSubscribed, loading, router])

  if (loading) return <div className="loading-screen">Loading...</div>
  if (!user || !isSubscribed) return null

  return children
}