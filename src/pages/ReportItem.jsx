import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { CATEGORIES, LOCATIONS } from '../lib/constants'
import { compressImage, todayISO } from '../lib/utils'
import { btnPrimary, inputClass } from '../lib/ui'

export default function ReportItem() {
  const { type } = useParams()
  const { user } = useAuth()
  const say = useToast()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [photo, setPhoto] = useState(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: Object.keys(CATEGORIES)[0],
    location: LOCATIONS[0],
    date: todayISO(),
  })

  if (type !== 'lost' && type !== 'found') return <Navigate to="/" replace />

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)

    // 1) Upload the photo (if any) into the folder named after the user id
    let image_path = null
    if (photo) {
      const blob = await compressImage(photo)
      image_path = `${user.id}/${crypto.randomUUID()}.jpg`
      const { error } = await supabase.storage.from('item-images').upload(image_path, blob, {
        contentType: 'image/jpeg',
      })
      if (error) {
        setBusy(false)
        return say(`Photo upload failed: ${error.message}`)
      }
    }

    // 2) Save the report
    const { error } = await supabase.from('items').insert({
      ...form,
      type,
      user_id: user.id,
      image_path,
      status: type === 'lost' ? 'Lost' : 'Found',
    })
    setBusy(false)
    if (error) return say(error.message)
    say('Report published')
    navigate('/dashboard')
  }

  return (
    <section className="mx-auto w-[min(560px,92%)] py-10">
      <h1 className="font-display text-3xl font-extrabold">Report a {type} item</h1>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="grid gap-1 font-semibold">
          Item name
          <input required value={form.title} onChange={set('title')} placeholder="e.g. Black wallet" className={inputClass} />
        </label>
        <label className="grid gap-1 font-semibold">
          Description
          <textarea
            required
            rows={4}
            value={form.description}
            onChange={set('description')}
            placeholder={
              type === 'lost'
                ? 'Colour, brand, marks. Keep private details out.'
                : 'Where exactly you found it. Do not describe hidden details; the owner must prove them.'
            }
            className={inputClass}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 font-semibold">
            Category
            <select value={form.category} onChange={set('category')} className={inputClass}>
              {Object.keys(CATEGORIES).map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="grid gap-1 font-semibold">
            Campus location
            <select value={form.location} onChange={set('location')} className={inputClass}>
              {LOCATIONS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-1 font-semibold">
          Date {type}
          <input type="date" required max={todayISO()} value={form.date} onChange={set('date')} className={inputClass} />
        </label>
        <label className="grid gap-1 font-semibold">
          Photo (optional)
          <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files[0] || null)} className={inputClass} />
        </label>
        <button disabled={busy} className={btnPrimary}>{busy ? 'Publishing…' : 'Publish report'}</button>
      </form>
    </section>
  )
}
