import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES, LOCATIONS } from '../lib/constants'
import ItemCard from '../components/ItemCard'
import { grid, inputClass, page } from '../lib/ui'

export default function Items({ fixedType }) {
  const [params, setParams] = useSearchParams()
  const [items, setItems] = useState(null)

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setItems(data || []))
  }, [])

  const f = {
    q: params.get('q') || '',
    type: fixedType || params.get('type') || 'all',
    cat: params.get('cat') || '',
    loc: params.get('loc') || '',
    from: params.get('from') || '',
  }

  // Filters live in the URL, so a filtered search can be shared as a link
  const set = (key) => (e) => {
    const next = new URLSearchParams(params)
    if (e.target.value) next.set(key, e.target.value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const shown = (items || []).filter(
    (i) =>
      (f.type === 'all' || i.type === f.type) &&
      (!f.cat || i.category === f.cat) &&
      (!f.loc || i.location === f.loc) &&
      (!f.from || i.date >= f.from) &&
      (!f.q || `${i.title} ${i.description} ${i.category}`.toLowerCase().includes(f.q.toLowerCase())),
  )

  const title = fixedType === 'lost' ? 'Lost items' : fixedType === 'found' ? 'Found items' : 'Search all items'

  return (
    <section className={page}>
      <h1 className="font-display text-3xl font-extrabold">{title}</h1>
      <div className="my-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input placeholder="Keyword" aria-label="Keyword" value={f.q} onChange={set('q')} className={inputClass} />
        {!fixedType && (
          <select aria-label="Type" value={f.type} onChange={set('type')} className={inputClass}>
            <option value="all">Lost &amp; found</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        )}
        <select aria-label="Category" value={f.cat} onChange={set('cat')} className={inputClass}>
          <option value="">All categories</option>
          {Object.keys(CATEGORIES).map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Location" value={f.loc} onChange={set('loc')} className={inputClass}>
          <option value="">All locations</option>
          {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <input type="date" aria-label="From date" value={f.from} onChange={set('from')} className={inputClass} />
      </div>

      {items === null ? (
        <p className="text-muted">Loading…</p>
      ) : shown.length ? (
        <div className={grid}>{shown.map((i) => <ItemCard key={i.id} item={i} />)}</div>
      ) : (
        <p className="text-muted">No matching items. Try fewer filters, or report the item yourself.</p>
      )}
    </section>
  )
}
