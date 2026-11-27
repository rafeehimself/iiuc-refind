import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useToast } from '../context/ToastContext'
import { CATEGORIES } from '../lib/constants'
import { formatDate } from '../lib/utils'
import { btnDanger, btnGhost, page } from '../lib/ui'
import StatusTag from '../components/StatusTag'
import ClaimRow from '../components/ClaimRow'

export default function Admin() {
  const say = useToast()
  const [users, setUsers] = useState([])
  const [items, setItems] = useState([])
  const [claims, setClaims] = useState([])

  const load = useCallback(async () => {
    const [u, i, c] = await Promise.all([
      supabase.from('profiles').select('*').eq('role', 'user').order('created_at', { ascending: false }),
      supabase.from('items').select('*').order('created_at', { ascending: false }),
      supabase.from('claims').select('*, item:items(id, title)').eq('status', 'pending'),
    ])
    setUsers(u.data || [])
    setItems(i.data || [])
    setClaims(c.data || [])
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const toggleBlock = async (u) => {
    const { error } = await supabase.from('profiles').update({ blocked: !u.blocked }).eq('id', u.id)
    if (error) return say(error.message)
    say(u.blocked ? 'User unblocked' : 'User blocked')
    load()
  }

  const decide = async (claimId, accepted) => {
    const { error } = await supabase.rpc('decide_claim', { p_claim: claimId, p_accept: accepted })
    if (error) return say(error.message)
    say(accepted ? 'Marked as returned' : 'Claim rejected')
    load()
  }

  const removeItem = async (item) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    const { error } = await supabase.from('items').delete().eq('id', item.id)
    if (error) return say(error.message)
    if (item.image_path) await supabase.storage.from('item-images').remove([item.image_path])
    say('Report deleted')
    load()
  }

  const returned = items.filter((i) => i.status === 'Returned').length
  const perCategory = Object.keys(CATEGORIES).map((c) => [c, items.filter((i) => i.category === c).length])
  const max = Math.max(1, ...perCategory.map(([, n]) => n))
  const kpis = [
    [users.length, 'Users'],
    [items.length, 'Reports'],
    [claims.length, 'Pending claims'],
    [`${items.length ? Math.round((returned / items.length) * 100) : 0}%`, 'Return rate'],
  ]

  return (
    <section className={page}>
      <h1 className="font-display text-3xl font-extrabold">Admin panel</h1>

      <div className="my-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(([n, label]) => (
          <div key={label} className="rounded-xl border border-line bg-card p-4 text-muted">
            <b className="block font-display text-3xl font-extrabold text-link">{n}</b>
            {label}
          </div>
        ))}
      </div>

      <h2 className="font-display text-xl font-semibold">Reports by category</h2>
      <div className="mt-2 max-w-xl">
        {perCategory.map(([name, n]) => (
          <div key={name} className="my-1 grid grid-cols-[140px_1fr_30px] items-center gap-3">
            <span>{CATEGORIES[name]} {name}</span>
            <i className="block h-3 rounded bg-brand" style={{ width: `${(n / max) * 100}%` }} />
            <b>{n}</b>
          </div>
        ))}
      </div>

      <h2 className="mb-2 mt-8 font-display text-xl font-semibold">Users</h2>
      {users.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-muted">
                <th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Joined</th>
                <th className="p-2">Status</th><th className="p-2" />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-line">
                  <td className="p-2">{u.full_name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{formatDate(u.created_at)}</td>
                  <td className="p-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${u.blocked ? 'bg-red-100 text-red-900' : 'bg-emerald-100 text-emerald-900'}`}>
                      {u.blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="p-2">
                    <button className={btnGhost} onClick={() => toggleBlock(u)}>
                      {u.blocked ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-muted">No registered users yet.</p>
      )}

      <h2 className="mt-8 font-display text-xl font-semibold">Pending claims</h2>
      {claims.length ? (
        claims.map((c) => <ClaimRow key={c.id} claim={c} onDecide={decide} />)
      ) : (
        <p className="text-muted">No pending claims.</p>
      )}

      <h2 className="mb-2 mt-8 font-display text-xl font-semibold">All reports</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="p-2">Item</th><th className="p-2">Type</th><th className="p-2">Status</th>
              <th className="p-2">Date</th><th className="p-2" />
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-b border-line">
                <td className="p-2"><Link to={`/items/${i.id}`} className="text-link underline">{i.title}</Link></td>
                <td className="p-2 capitalize">{i.type}</td>
                <td className="p-2"><StatusTag status={i.status} /></td>
                <td className="p-2">{formatDate(i.date)}</td>
                <td className="p-2"><button className={btnDanger} onClick={() => removeItem(i)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
