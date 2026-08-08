import React from 'react'

const LABELS = {
  pending: 'Pending',
  matched: 'Matched',
  claimed: 'Claimed',
  returned: 'Returned',
  unclaimed: 'Unclaimed',
}

export default function StatusBadge({ status }) {
  return <span className={`stamp stamp--${status}`}>{LABELS[status] || status}</span>
}
