import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { CATEGORIES } from '../lib/constants'

// Photos live in a private bucket, so we ask Supabase for a short-lived signed URL
export default function ItemImage({ item, className = '' }) {
  const [url, setUrl] = useState(null)

  useEffect(() => {
    let alive = true
    setUrl(null)
    if (item.image_path) {
      supabase.storage
        .from('item-images')
        .createSignedUrl(item.image_path, 3600)
        .then(({ data }) => alive && setUrl(data?.signedUrl ?? null))
    }
    return () => {
      alive = false
    }
  }, [item.image_path])

  return (
    <div className={`grid place-items-center overflow-hidden bg-tint text-5xl ${className}`}>
      {url ? (
        <img src={url} alt={item.title} className="h-full w-full object-cover" />
      ) : (
        <span aria-hidden="true">{CATEGORIES[item.category] ?? '📦'}</span>
      )}
    </div>
  )
}
