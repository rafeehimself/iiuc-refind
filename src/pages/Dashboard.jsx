import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { formatDate } from '../lib/utils'
import { grid, page } from '../lib/ui'
import { Hero } from '../components/Sections'
import ItemCard from '../components/ItemCard'
import ClaimRow from '../components/ClaimRow'
import StatusTag from '../components/StatusTag'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const say = useToast()
  const [mine, setMine] = useState([])
  const [claims, setClaims] = useState([])
  const [notes, setNotes] = useState([])

  const load = useCallback(async () => {
    const [i, c, n] = await Promise.all([
      supabase.from('items').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
      supabase.from('claims').select('*, item:items(id, title, user_id)').order('created_at', { ascending: false }),
      supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(8),
    ])
    setMine(i.data || [])
    setClaims(c.data || [])
    setNotes(n.data || [])
    // Opening the dashboard marks notifications as read
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false)
  }, [user.id])

  useEffect(() => {
    load()
  }, [load])

  const decide = async (claimId, accepted) => {
    const { error } = await supabase.rpc('decide_claim', { p_claim: claimId, p_accept: accepted })
    if (error) return say(error.message)
    say(accepted ? 'Marked as returned' : 'Claim rejected')
    load()
  }

  const incoming = claims.filter((c) => c.item?.user_id === user.id && c.status === 'pending')
  const sent = claims.filter((c) => c.claimant_id === user.id)
  const kpis = [
    [mine.length, 'My reports'],
    [incoming.length, 'Incoming claims'],
    [mine.filter((i) => i.status === 'Returned').length, 'Returned'],
  ]

  return (
    <>
      <Hero className="min-h-[32vh]">
        <h1 className="font-display text-4xl font-extrabold md:text-5xl">Hello, {profile?.full_name}</h1>
        <p className="mt-2 text-xl text-emerald-50">Your reports, claims and notifications.</p>
      </Hero>
      <section className={page}>

      <div className="my-5 grid gap-4 sm:grid-cols-3">
        {kpis.map(([n, label]) => (
          <div key={label} className="rounded-xl border border-line bg-card p-4 text-muted">
            <b className="block font-display text-3xl font-extrabold text-link">{n}</b>
            {label}
          </div>
        ))}
      </div>

      <h2 className="font-display text-xl font-semibold">Notifications</h2>
      {notes.length ? (
        notes.map((n) => (
          <p key={n.id} className="border-b border-line py-2">
            {n.text} <small className="text-muted">{formatDate(n.created_at)}</small>
          </p>
        ))
      ) : (
        <p className="text-muted">Nothing new.</p>
      )}

      <h2 className="mb-3 mt-8 font-display text-xl font-semibold">My reports</h2>
      {mine.length ? (
        <div className={grid}>{mine.map((i) => <ItemCard key={i.id} item={i} />)}</div>
      ) : (
        <p className="text-muted">
          You have not posted anything yet.{' '}
          <Link to="/report/lost" className="text-link underline">Report a lost item</Link> or{' '}
          <Link to="/report/found" className="text-link underline">a found item</Link>.
        </p>
      )}

      <h2 className="mt-8 font-display text-xl font-semibold">Claims waiting for your review</h2>
      {incoming.length ? (
        incoming.map((c) => <ClaimRow key={c.id} claim={c} onDecide={decide} />)
      ) : (
        <p className="text-muted">Nothing to review.</p>
      )}

      <h2 className="mt-8 font-display text-xl font-semibold">Claims I sent</h2>
      {sent.length ? (
        sent.map((c) => (
          <p key={c.id} className="flex items-center gap-2 border-t border-line py-2">
            <Link to={`/items/${c.item?.id}`} className="text-link underline">{c.item?.title}</Link>
            <StatusTag status={c.status} />
          </p>
        ))
      ) : (
        <p className="text-muted">No claims sent.</p>
      )}
      </section>
    </>
  )
}
