import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../lib/supabase'
import Head from 'next/head'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push('/login')
      } else {
        setUser(session.user)
        setLoading(false)
      }
    })
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) return (
    <div style={{
      minHeight: '100vh', background: 'var(--black)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--cream)', fontFamily: 'var(--font-body)'
    }}>
      <link rel="stylesheet" href="/style.css" />
      Loading...
    </div>
  )

  return (
    <>
      <Head>
        <title>Dashboard — Fairway for Good</title>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@400&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/style.css" />
      </Head>

      <nav>
        <a className="nav-logo" href="/">Fairway<span>.</span>for<span>.</span>Good</a>
        <button onClick={handleLogout} className="nav-cta" style={{cursor:'pointer', border:'1px solid var(--gold)'}}>
          Logout
        </button>
      </nav>

      <div style={{
        minHeight: '100vh',
        background: 'var(--black)',
        padding: '8rem 5rem 5rem',
      }}>
        {/* Welcome */}
        <div style={{marginBottom: '3rem'}}>
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '0.8rem'
          }}>Welcome back</p>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '3rem',
            fontWeight: 300,
            color: 'var(--cream)',
            lineHeight: 1.1
          }}>
            {user?.user_metadata?.full_name || user?.email}
          </h1>
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1.5rem',
          marginBottom: '3rem'
        }}>
          {[
            ['Subscription', 'Active', 'Monthly Plan'],
            ['Draw Entries', '0', 'This month'],
            ['Total Won', '£0', 'All time'],
          ].map(([label, value, sub]) => (
            <div key={label} style={{
              background: 'var(--forest)',
              border: '1px solid rgba(201,168,76,0.2)',
              padding: '2rem'
            }}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.62rem',
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                marginBottom: '0.8rem'
              }}>{label}</div>
              <div style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.4rem',
                fontWeight: 300,
                color: 'var(--cream)',
                lineHeight: 1
              }}>{value}</div>
              <div style={{fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.4rem'}}>{sub}</div>
            </div>
          ))}
        </div>

        {/* Scores Section */}
        <div style={{
          background: 'var(--forest)',
          border: '1px solid rgba(201,168,76,0.2)',
          padding: '2.5rem',
          marginBottom: '2rem'
        }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.65rem',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '1.5rem'
          }}>Your Scores</div>

          <div style={{
            color: 'var(--muted)',
            fontSize: '0.9rem',
            textAlign: 'center',
            padding: '2rem'
          }}>
            Abhi koi score nahi hai — score entry coming soon!
          </div>
        </div>

        {/* Account Info */}
        <div style={{
          background: 'var(--obsidian)',
          border: '1px solid rgba(255,255,255,0.05)',
          padding: '1.5rem 2rem'
        }}>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.6rem',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            marginBottom: '0.5rem'
          }}>Account</div>
          <div style={{color: 'var(--cream-dim)', fontSize: '0.9rem'}}>{user?.email}</div>
        </div>
      </div>
    </>
  )
}