import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { findMatches, formatDate } from '../lib/utils'
import { grid, inputClass, btnDanger, btnPrimary, page } from '../lib/ui'
import ItemImage from '../components/ItemImage'
import ItemCard from '../components/ItemCard'
import StatusTag from '../components/StatusTag'
import ClaimRow from '../components/ClaimRow'

const STEPS = ['Reported', 'Claim pending', 'Returned']

export default function ItemDetail() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const say = useToast()
  const navigate = useNavigate()
  const [item, setItem] = useState(undefined) // undefined = loading, null = not found
  const [claims, setClaims] = useState([])
  const [matches, setMatches] = useState([])
  const [form, setForm] = useState({ details: '', contact: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    const { data: it } = await supabase.from('items').select('*').eq('id', id).maybeSingle()
    setItem(it)
    if (!it) return
    // RLS decides what we get: the reporter and admin see all claims, others only their own
    const { data: cl } = await supabase
      .from('claims')
      .select('*')
      .eq('item_id', id)
      .order('created_at', { ascending: false })
    setClaims(cl || [])
    const { data: others } = await supabase
      .from('items')
      .select('*')
      .eq('type', it.type === 'lost' ? 'found' : 'lost')
      .neq('status', 'Returned')
    setMatches(findMatches(it, others || []))
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  if (item === undefined) return <p className="p-10 text-center text-muted">Loading…</p>
  if (item === null) {
    return (
      <section className={page}>
        <p className="text-muted">This report no longer exists.</p>
        <Link to="/search" className="text-link underline">Back to listings</Link>
      </section>
    )
  }

  const isOwner = item.user_id === user.id
  const canManage = isOwner || isAdmin
  const myClaim = claims.find((c) => c.claimant_id === user.id)
  const step = item.status === 'Returned' ? 2 : item.status === 'Claim Pending' ? 1 : 0

  const sendClaim = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { error } = await supabase.from('claims').insert({
      item_id: item.id,
      claimant_id: user.id,
      details: form.details,
      contact: form.contact,
    })
    setBusy(false)
    if (error) return say(error.message)
    say('Claim sent')
    setForm({ details: '', contact: '' })
    load()
  }

  const decide = async (claimId, accepted) => {
    const { error } = await supabase.rpc('decide_claim', { p_claim: claimId, p_accept: accepted })
    if (error) return say(error.message)
    say(accepted ? 'Marked as returned' : 'Claim rejected')
    load()
  }

  const remove = async () => {
    if (!window.confirm('Delete this report?')) return
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) return say(error.message)
    if (item.image_path) await supabase.storage.from('item-images').remove([item.image_path])
    say('Report deleted')
    navigate('/dashboard')
  }

  return (
    <section className={page}>
      <Link to="/search" className="text-link underline">Back to listings</Link>

      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <ItemImage item={item} className="aspect-[4/3] rounded-xl" />

        <div>
          <StatusTag status={item.status} />
          <h1 className="mt-1 font-display text-3xl font-extrabold">{item.title}</h1>

          <ol className="my-4 flex gap-2">
            {STEPS.map((s, i) => (
              <li
                key={s}
                className={`flex-1 rounded-lg p-2 text-center text-sm ${i <= step ? 'bg-brand text-white' : 'bg-tint text-muted'}`}
              >
                {s}
              </li>
            ))}
          </ol>

          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">Category</dt><dd>{item.category}</dd>
            <dt className="text-muted">Location</dt><dd>{item.location}</dd>
            <dt className="text-muted">Date</dt><dd>{formatDate(item.date)}</dd>
            <dt className="text-muted">Reported by</dt><dd>{item.reporter_name}</dd>
          </dl>
          <p className="my-4">{item.description}</p>

          {!isOwner && item.status !== 'Returned' && (
            myClaim ? (
              <div className="rounded-xl border border-line bg-card p-4">
                <h2 className="font-display text-lg font-semibold">Your claim</h2>
                <StatusTag status={myClaim.status} />
              </div>
            ) : (
              <form onSubmit={sendClaim} className="grid gap-3 rounded-xl border border-line bg-card p-5">
                <h2 className="font-display text-lg font-semibold">
                  {item.type === 'found' ? 'This is mine' : 'I found this'}
                </h2>
                <label className="grid gap-1 font-semibold">
                  {item.type === 'found' ? 'Details only the owner would know' : 'Where it is now and how to collect it'}
                  <textarea required rows={3} value={form.details} onChange={(e) => setForm({ ...form, details: e.target.value })} className={inputClass} />
                </label>
                <label className="grid gap-1 font-semibold">
                  Contact for the reporter
                  <input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="Phone or IIUC email" className={inputClass} />
                </label>
                <button disabled={busy} className={btnPrimary}>Send claim request</button>
              </form>
            )
          )}

          {canManage && (
            <div className="mt-5 rounded-xl border border-line bg-card p-5">
              <h2 className="font-display text-lg font-semibold">Claim requests</h2>
              {claims.length ? (
                claims.map((c) => <ClaimRow key={c.id} claim={c} onDecide={decide} />)
              ) : (
                <p className="text-muted">No claims yet.</p>
              )}
              <button onClick={remove} className={`${btnDanger} mt-4`}>Delete report</button>
            </div>
          )}
        </div>
      </div>

      {matches.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-2xl font-extrabold">Possible matches</h2>
          <p className="mb-4 text-muted">Based on category, place and keywords.</p>
          <div className={grid}>{matches.map((m) => <ItemCard key={m.id} item={m} />)}</div>
        </div>
      )}
    </section>
  )
}
