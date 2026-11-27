import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../lib/constants'
import { Features, Hero, HowItWorks } from '../components/Sections'
import ItemCard from '../components/ItemCard'
import { btnGold, btnLight, grid } from '../lib/ui'

export default function Home() {
  const [items, setItems] = useState([])
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    supabase
      .from('items')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setItems(data || []))
  }, [])

  const returned = items.filter((i) => i.status === 'Returned').length

  return (
    <>
      <Hero>
        <h1 className="max-w-[15ch] font-display text-5xl font-extrabold leading-tight md:text-6xl">
          Lost something on campus? Find it here.
        </h1>
        <p className="mt-4 max-w-[42ch] text-xl">One searchable place for every lost and found item at IIUC.</p>
        <form
          className="my-6 flex max-w-xl flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault()
            navigate(`/search?q=${encodeURIComponent(q)}`)
          }}
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search wallet, calculator, keys…"
            aria-label="Search items"
            className="flex-1 rounded-lg bg-white px-4 py-3 text-[#14211b]"
          />
          <button className={btnGold}>Search</button>
        </form>
        <div className="flex flex-wrap gap-3">
          <Link to="/report/lost" className={btnLight}>Report lost item</Link>
          <Link to="/report/found" className={btnLight}>Report found item</Link>
        </div>
        <p className="mt-6 text-emerald-100">
          {returned} returned · {items.length - returned} still open
        </p>
      </Hero>

      <section className="mx-auto w-[min(1100px,92%)] py-10">
        <h2 className="font-display text-3xl font-extrabold">Browse by category</h2>
        <div className="my-4 flex flex-wrap gap-2">
          {Object.entries(CATEGORIES).map(([name, icon]) => (
            <Link
              key={name}
              to={`/search?cat=${encodeURIComponent(name)}`}
              className="rounded-full border border-line bg-card px-4 py-1.5 hover:border-brand"
            >
              {icon} {name}
            </Link>
          ))}
        </div>

        <div className="mb-4 mt-8 flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-extrabold">Recent reports</h2>
          <Link to="/search" className="text-link underline">View all</Link>
        </div>
        {items.length ? (
          <div className={grid}>
            {items.slice(0, 6).map((i) => <ItemCard key={i.id} item={i} />)}
          </div>
        ) : (
          <p className="text-muted">No reports yet. Be the first to report an item.</p>
        )}
      </section>

      <HowItWorks />
      <Features
        items={[
          ['🔒', 'Privacy first', 'Phone numbers and personal details are never public. Only the reporter sees them in a claim.'],
          ['✅', 'Verified claims', 'Owners describe details only they would know. The reporter decides.'],
          ['🧠', 'Smart matches', 'Each report shows possible matches by category, place and keywords.'],
          ['🔔', 'Notifications', 'Get told when someone claims your item or answers your claim.'],
        ]}
      />
    </>
  )
}
