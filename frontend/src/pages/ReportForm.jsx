import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api'

const CATEGORIES = ['Bag', 'Phone', 'Wallet', 'Electronics', 'Documents', 'Keys', 'Clothing', 'Jewelry', 'Other']

export default function ReportForm() {
  const { type } = useParams() // "lost" | "found"
  const navigate = useNavigate()
  const isLost = type === 'lost'

  const [form, setForm] = useState({
    title: '',
    category: '',
    description: '',
    location: '',
    date: new Date().toISOString().slice(0, 10),
  })
  const [image, setImage] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [success, setSuccess] = useState(null)

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    setSuccess(null)
    try {
      const data = new FormData()
      Object.entries(form).forEach(([k, v]) => data.append(k, v))
      if (image) data.append('image', image)

      const res = await api.post(`/reports/${type}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setSuccess(res.data.autoMatched)
      setTimeout(() => navigate('/dashboard'), 1400)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not submit report')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page page--narrow">
      <div className={`form-header form-header--${type}`}>
        <span className={`tag tag--${type}`}>{isLost ? 'Lost item' : 'Found item'}</span>
        <h1>{isLost ? 'Report something you lost' : 'Report something you found'}</h1>
        <p>
          {isLost
            ? 'The more specific the description, the better TrackBack can match it against found reports.'
            : 'Thanks for looking out for a fellow rider. Staff will hold the item until an owner is verified.'}
        </p>
      </div>

      {success !== null && (
        <div className="notice notice--success">
          Report filed{success ? ' — a possible match was found automatically! Check your dashboard.' : '. We\'ll notify you if a match turns up.'}
        </div>
      )}
      {error && <div className="notice notice--error">{error}</div>}

      <form className="report-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Item title</span>
          <input required placeholder="e.g. Black leather wallet" value={form.title} onChange={(e) => update('title', e.target.value)} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Category</span>
            <select required value={form.category} onChange={(e) => update('category', e.target.value)}>
              <option value="" disabled>Select one</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>

          <label className="field">
            <span>{isLost ? 'Date lost' : 'Date found'}</span>
            <input type="date" required value={form.date} onChange={(e) => update('date', e.target.value)} />
          </label>
        </div>

        <label className="field">
          <span>Location</span>
          <input required placeholder="e.g. City Bus Depot, Route 12" value={form.location} onChange={(e) => update('location', e.target.value)} />
        </label>

        <label className="field">
          <span>Description</span>
          <textarea required rows={4} placeholder="Color, brand, distinguishing marks, contents…" value={form.description} onChange={(e) => update('description', e.target.value)} />
        </label>

        <label className="field">
          <span>Photo (optional)</span>
          <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
        </label>

        <button className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Submitting…' : `Submit ${isLost ? 'lost' : 'found'} report`}
        </button>
      </form>
    </div>
  )
}
