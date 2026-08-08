import React, { useEffect, useState } from 'react'
import api from '../api'
import ReportCard from '../components/ReportCard'

const TABS = ['Pending claims', 'All reports', 'Stats']
const STATUS_OPTIONS = ['pending', 'matched', 'claimed', 'returned', 'unclaimed']

export default function AdminDashboard() {
  const [tab, setTab] = useState('Pending claims')
  const [claims, setClaims] = useState([])
  const [reports, setReports] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadAll() {
    setLoading(true)
    const [c, r, s] = await Promise.all([api.get('/claims'), api.get('/reports'), api.get('/stats')])
    setClaims(c.data)
    setReports(r.data)
    setStats(s.data)
    setLoading(false)
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function resolveClaim(id, action) {
    await api.put(`/claims/${id}/${action}`)
    loadAll()
  }

  async function updateStatus(id, status) {
    await api.put(`/reports/${id}/status`, { status })
    setReports((rs) => rs.map((r) => (r._id === id ? { ...r, status } : r)))
  }

  const pendingClaims = claims.filter((c) => c.status === 'pending')

  return (
    <div className="page">
      <div className="page-title">
        <h1>Admin console</h1>
        <p>Verify claims, keep report statuses current, and watch overall volume.</p>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? 'is-active' : ''} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">Loading admin data…</div>
      ) : tab === 'Pending claims' ? (
        pendingClaims.length === 0 ? (
          <div className="empty-state"><strong>No pending claims.</strong><span>Approved and rejected claims will disappear from this list.</span></div>
        ) : (
          <ul className="list">
            {pendingClaims.map((c) => (
              <li key={c._id} className="list-row list-row--admin">
                <div>
                  <strong>{c.report?.title || 'Report removed'}</strong>
                  <p className="muted">Claimed by {c.claimant?.name} ({c.claimant?.email})</p>
                  <p className="muted small">"{c.message}"</p>
                </div>
                <div className="list-row__actions">
                  <button className="btn btn--primary btn--sm" onClick={() => resolveClaim(c._id, 'approve')}>Approve</button>
                  <button className="btn btn--outline btn--sm" onClick={() => resolveClaim(c._id, 'reject')}>Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )
      ) : tab === 'All reports' ? (
        <div className="ticket-grid">
          {reports.map((r) => (
            <ReportCard
              key={r._id}
              report={r}
              footer={
                <select
                  className="input input--select input--sm"
                  value={r.status}
                  onChange={(e) => updateStatus(r._id, e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              }
            />
          ))}
        </div>
      ) : (
        stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-card__value">{stats.totalReports}</span>
              <span className="stat-card__label">Total reports</span>
            </div>
            <div className="stat-card">
              <span className="stat-card__value">{stats.pendingClaims}</span>
              <span className="stat-card__label">Pending claims</span>
            </div>
            {Object.entries(stats.byStatus).map(([status, count]) => (
              <div className="stat-card" key={status}>
                <span className="stat-card__value">{count}</span>
                <span className="stat-card__label">{status}</span>
              </div>
            ))}
            <div className="stat-card stat-card--wide">
              <span className="stat-card__label">Most common item types</span>
              <ul className="bar-list">
                {stats.byCategory.map((c) => (
                  <li key={c.category}>
                    <span>{c.category}</span>
                    <div className="bar"><div style={{ width: `${Math.min(100, c.count * 12)}%` }} /></div>
                    <span className="muted">{c.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )
      )}
    </div>
  )
}
