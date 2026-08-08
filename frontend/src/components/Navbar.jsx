import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__brand" onClick={() => setOpen(false)}>
          <span className="nav__brand-mark">TB</span>
          TrackBack
        </Link>

        <button className="nav__toggle" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav__links ${open ? 'is-open' : ''}`}>
          <NavLink to="/" end onClick={() => setOpen(false)}>Browse</NavLink>
          {user && (
            <>
              <NavLink to="/report/lost" onClick={() => setOpen(false)}>Report lost</NavLink>
              <NavLink to="/report/found" onClick={() => setOpen(false)}>Report found</NavLink>
              <NavLink to="/dashboard" onClick={() => setOpen(false)}>Dashboard</NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>
          )}

          {user ? (
            <button className="btn btn--ghost nav__cta" onClick={handleLogout}>Log out</button>
          ) : (
            <Link className="btn btn--primary nav__cta" to="/login" onClick={() => setOpen(false)}>Log in</Link>
          )}
        </nav>
      </div>
    </header>
  )
}
