import React from 'react'
import { imageUrl } from '../api'
import StatusBadge from './StatusBadge'

function shortId(id) {
  return id ? id.slice(-6).toUpperCase() : '------'
}

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function ReportCard({ report, footer }) {
  const img = imageUrl(report.imagePath)

  return (
    <article className={`ticket ticket--${report.type}`}>
      <div className="ticket__main">
        <div className="ticket__media">
          {img ? <img src={img} alt={report.title} /> : <div className="ticket__media-placeholder">{report.category[0]}</div>}
        </div>
        <div className="ticket__body">
          <div className="ticket__eyebrow">
            <span className={`tag tag--${report.type}`}>{report.type === 'lost' ? 'Lost' : 'Found'}</span>
            <span className="ticket__category">{report.category}</span>
          </div>
          <h3 className="ticket__title">{report.title}</h3>
          <p className="ticket__desc">{report.description}</p>
          <div className="ticket__meta">
            <span>{report.location}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDate(report.date)}</span>
          </div>
        </div>
      </div>

      <div className="ticket__perforation" aria-hidden="true" />

      <div className="ticket__stub">
        <div className="ticket__stub-id">#{shortId(report._id)}</div>
        <StatusBadge status={report.status} />
        {footer && <div className="ticket__stub-footer">{footer}</div>}
      </div>
    </article>
  )
}
