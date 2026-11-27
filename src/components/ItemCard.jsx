import { Link } from 'react-router-dom'
import ItemImage from './ItemImage'
import StatusTag from './StatusTag'
import { formatDate } from '../lib/utils'

export default function ItemCard({ item }) {
  return (
    <Link
      to={`/items/${item.id}`}
      className="block overflow-hidden rounded-xl border border-line bg-card transition hover:border-brand hover:shadow-md"
    >
      <ItemImage item={item} className="aspect-[16/10]" />
      <div className="p-4">
        <StatusTag status={item.status} />
        <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{item.title}</h3>
        <p className="text-sm text-muted">
          📍 {item.location} · {formatDate(item.date)}
        </p>
      </div>
    </Link>
  )
}
