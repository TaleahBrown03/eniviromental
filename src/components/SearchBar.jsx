import React, { useState } from 'react'

export default function SearchBar({ onSearch, loading }) {
  const [zip, setZip] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const clean = zip.trim().replace(/\D/g, '')
    if (clean.length === 5) onSearch(clean)
  }

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <div style={styles.inputWrap}>
        <span style={styles.icon}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
        </span>
        <input
          type="text"
          value={zip}
          onChange={e => setZip(e.target.value.replace(/\D/g, '').slice(0, 5))}
          placeholder="Enter ZIP code (e.g. 90011)"
          maxLength={5}
          style={styles.input}
          disabled={loading}
        />
        <button type="submit" disabled={loading || zip.length !== 5} style={styles.btn}>
          {loading ? (
            <span style={styles.spinner} />
          ) : (
            'Analyze'
          )}
        </button>
      </div>
    </form>
  )
}

const styles = {
  form: { width: '100%', maxWidth: 560, margin: '0 auto' },
  inputWrap: {
    display: 'flex',
    alignItems: 'center',
    background: 'var(--bg-card)',
    border: '1px solid var(--border-strong)',
    borderRadius: 12,
    overflow: 'hidden',
    transition: 'border-color 0.2s',
  },
  icon: {
    padding: '0 14px',
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text)',
    fontFamily: 'var(--font-mono)',
    fontSize: 18,
    fontWeight: 500,
    padding: '14px 0',
    letterSpacing: '0.1em',
  },
  btn: {
    background: 'var(--green)',
    color: '#0a1a0d',
    border: 'none',
    padding: '14px 28px',
    fontFamily: 'var(--font-body)',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    letterSpacing: '0.05em',
    transition: 'background 0.2s',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
  },
  spinner: {
    display: 'inline-block',
    width: 16,
    height: 16,
    border: '2px solid rgba(10,26,13,0.3)',
    borderTopColor: '#0a1a0d',
    borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
}
