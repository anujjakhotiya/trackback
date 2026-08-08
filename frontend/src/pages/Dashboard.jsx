import React, { useEffect, useState } from 'react'
import api from '../api'
import ReportCard from '../components/ReportCard'

const TABS = ['My reports', 'Claims', 'Notifications']

export default function Dashboard() {
  const [tab, setTab] = useState('My reports')
  const [reports, setReports] = useState([])
  const [claims, setClaims] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    setLoading(true)
    const [r, c, n] = await Promise.all([
      api.get('/reports'),
      api.get('/claims'),
      api.get('/notifications'),
    ])
    setReports(r.data)
    setClaims(c.data)
    setNotifications(n.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function deleteReport(id) {
    if (!confirm('Delete this report? This cannot be undone.')) return
    await api.delete(`/reports/${id}`)
    setReports((r) => r.filter((x) => x._id !== id))
  }

  async function markRead(id) {
    await api.put(`/notifications/${id}/read`)
    setNotifications((n) => n.map((x) => (x._id === id ? { ...x, readStatus: true } : x)))
  }

  return (
    <div className="page">
      <div className="page-title">
        <h1>Your dashboard</h1>
        <p>Track everything you've reported, claimed, and been notified about.</p>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>
            {t}
            {t === 'Notifications' && notifications.some((n) => !n.readStatus) && <span className="dot" />}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Loading your data…</div>
      ) : tab === 'My reports' ? (
        reports.length === 0 ? (
          <div className="empty-state"><strong>No reports yet.</strong><span>File a lost or found report from the top nav.</span></div>
        ) : (
          <div className="ticket-grid">
            {reports.map((r) => (
              <ReportCard
                key={r._id}
                report={r}
                footer={<button className="btn btn--outline btn--sm" onClick={() => deleteReport(r._id)}>Delete</button>}
              />
            ))}
          </div>
        )
      ) : tab === 'Claims' ? (
        claims.length === 0 ? (
          <div className="empty-state"><strong>No claims yet.</strong><span>Claim a found item from the Browse page when you spot yours.</span></div>
        ) : (
          <ul className="list">
            {claims.map((c) => (
              <li key={c._id} className="list-row">
                <div>
                  <strong>{c.report?.title || 'Report removed'}</strong>
                  <p className="muted">{c.message}</p>
                </div>
                <span className={`stamp stamp--${c.status === 'approved' ? 'claimed' : c.status === 'rejected' ? 'unclaimed' : 'pending'}`}>
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        )
      ) : notifications.length === 0 ? (
        <div className="empty-state"><strong>You're all caught up.</strong><span>We'll let you know here when a match or claim update comes in.</span></div>
      ) : (
        <ul className="list">
          {notifications.map((n) => (
            <li key={n._id} className={`list-row ${n.readStatus ? '' : 'list-row--unread'}`}>
              <div>
                <p>{n.message}</p>
                <span className="muted small">{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              {!n.readStatus && (
                <button className="btn btn--ghost btn--sm" onClick={() => markRead(n._id)}>Mark read</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
