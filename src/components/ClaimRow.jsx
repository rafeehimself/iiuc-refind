import { Link } from 'react-router-dom'
import StatusTag from './StatusTag'
import { btnDanger, btnPrimary } from '../lib/ui'

// onDecide(claimId, accepted) is only passed where the user may accept or reject
export default function ClaimRow({ claim, onDecide }) {
  return (
    <div className="border-t border-line py-3">
      <b>{claim.claimant_name || 'Member'}</b>{' '}
      <small className="text-muted">{claim.contact}</small>
      {claim.item && (
        <>
          {' '}
          on{' '}
          <Link to={`/items/${claim.item.id}`} className="text-link underline">
            {claim.item.title}
          </Link>
        </>
      )}
      <p className="my-1 text-ink">{claim.details}</p>
      {claim.status === 'pending' && onDecide ? (
        <div className="flex gap-2">
          <button className={`${btnPrimary} !px-4 !py-1.5 text-sm`} onClick={() => onDecide(claim.id, true)}>
            Accept
          </button>
          <button className={`${btnDanger} !py-1.5`} onClick={() => onDecide(claim.id, false)}>
            Reject
          </button>
        </div>
      ) : (
        <StatusTag status={claim.status} />
      )}
    </div>
  )
}
