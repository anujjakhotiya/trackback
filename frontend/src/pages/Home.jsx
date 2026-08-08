import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import ReportCard from '../components/ReportCard'
import { useAuth } from '../context/AuthContext'

const CATEGORIES = ['Bag', 'Phone', 'Wallet', 'Electronics', 'Documents', 'Keys', 'Clothing', 'Jewelry', 'Other']

export default function Home() {
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [type, setType] = useState('found')
  const [category, setCategory] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [claimingId, setClaimingId] = useState(null)
  const [notice, setNotice] = useState('')

  async function runSearch(e) {
    e?.preventDefault()
    setLoading(true)
    try {
      const params = { type }
      if (q) params.q = q
      if (category) params.category = category
      const res = await api.get('/reports/search', { params })
      setResults(res.data)
    } catch {
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runSearch()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type])

  async function claim(reportId) {
    setNotice('')
    setClaimingId(reportId)
    try {
      await api.post('/claims', { reportId, message: 'I believe this item belongs to me.' })
      setNotice('Claim submitted. An admin will review it and you\'ll be notified from your dashboard.')
    } catch (err) {
      setNotice(err.response?.data?.error || 'Could not submit claim.')
    } finally {
      setClaimingId(null)
    }
  }

  return (
    <div className="page">
      <section className="hero">
        <p className="hero__eyebrow">Public transport lost &amp; found</p>
        <h1>Left it on the 8:15? <span>We'll help you get it back.</span></h1>
        <p className="hero__lede">
          Search reports filed by riders and station staff across buses, trains and metro lines.
          File a report in under a minute, and TrackBack quietly suggests matches in the background.
        </p>
        {!user && (
          <div className="hero__actions">
            <Link to="/register" className="btn btn--primary">Create an account</Link>
            <Link to="/login" className="btn btn--ghost">Log in</Link>
          </div>
        )}
      </section>

      <section className="search-panel">
        <form onSubmit={runSearch} className="search-panel__form">
          <div className="search-panel__tabs" role="tablist">
            <button type="button" role="tab" aria-selected={type === 'found'} className={type === 'found' ? 'is-active' : ''} onClick={() => setType('found')}>Found items</button>
            <button type="button" role="tab" aria-selected={type === 'lost'} className={type === 'lost' ? 'is-active' : ''} onClick={() => setType('lost')}>Lost reports</button>
          </div>
          <div className="search-panel__row">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by keyword — “blue backpack”, “iPhone”, “platform 3”…"
              className="input"
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="input input--select">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button type="submit" className="btn btn--primary">Search</button>
          </div>
        </form>
      </section>

      {notice && <div className="notice">{notice}</div>}

      <section className="results">
        {loading ? (
          <div className="empty-state">Loading reports…</div>
        ) : results.length === 0 ? (
          <div className="empty-state">
            <strong>No reports match yet.</strong>
            <span>Try a broader keyword, or check back — new reports come in daily.</span>
          </div>
        ) : (
          <div className="ticket-grid">
            {results.map((r) => (
              <ReportCard
                key={r._id}
                report={r}
                footer={
                  user && type === 'found' && r.status !== 'claimed' ? (
                    <button className="btn btn--outline btn--sm" disabled={claimingId === r._id} onClick={() => claim(r._id)}>
                      {claimingId === r._id ? 'Submitting…' : 'This is mine'}
                    </button>
                  ) : null
                }
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
