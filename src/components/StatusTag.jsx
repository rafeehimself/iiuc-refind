import { STATUS_STYLES } from '../lib/constants'

export default function StatusTag({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLES[status] || ''}`}>
      {status}
    </span>
  )
}
