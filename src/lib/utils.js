export const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
    : ''

export const todayISO = () => new Date().toISOString().slice(0, 10)

const words = (s) => s.toLowerCase().match(/[a-z0-9]{3,}/g) || []

// Possible matches: same category, same place, shared keywords
export function findMatches(item, candidates) {
  const mine = new Set(words(`${item.title} ${item.description}`))
  return candidates
    .map((o) => {
      let score = 0
      if (o.category === item.category) score += 2
      if (o.location === item.location) score += 1
      words(`${o.title} ${o.description}`).forEach((w) => mine.has(w) && (score += 2))
      return { o, score }
    })
    .filter((x) => x.score >= 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.o)
}

// Shrink photos in the browser before upload (max 1000px, JPEG)
export function compressImage(file, max = 1000) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => resolve(b || file), 'image/jpeg', 0.75)
    }
    img.onerror = () => resolve(file)
    img.src = URL.createObjectURL(file)
  })
}
