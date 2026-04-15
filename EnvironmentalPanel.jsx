import React, { useState } from 'react'
import SearchBar from './components/SearchBar.jsx'
import ZipMap from './components/ZipMap.jsx'
import Demographics from './components/Demographics.jsx'
import EnvironmentalPanel from './components/EnvironmentalPanel.jsx'
import { geocodeZip, fetchDemographics, fetchEnvironmental } from './services/api.js'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)

  const handleSearch = async (zip) => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const [geo, demographics, environmental] = await Promise.allSettled([
        geocodeZip(zip),
        fetchDemographics(zip),
        null, // placeholder — we need geo first for env
      ])

      if (geo.status === 'rejected') throw new Error('ZIP code not found. Please check and try again.')

      const { lat, lon, displayName } = geo.value
      const envData = await fetchEnvironmental(lat, lon)

      setResult({
        zip,
        lat,
        lon,
        displayName,
        demographics: demographics.status === 'fulfilled' ? demographics.value : null,
        environmental: envData,
      })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const cityName = result?.displayName?.split(',').slice(0, 2).join(', ') || ''

  return (
    <div style={styles.page}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logoRow}>
          <div style={styles.logoMark}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <span style={styles.logoText}>EcoEquity</span>
        </div>
        <p style={styles.tagline}>Environmental disparities & demographics by ZIP code</p>
      </header>

      {/* Search */}
      <section style={styles.searchSection}>
        <SearchBar onSearch={handleSearch} loading={loading} />
        {error && (
          <div style={styles.error}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
            </svg>
            {error}
          </div>
        )}
      </section>

      {/* Loading state */}
      {loading && (
        <div style={styles.loadingArea}>
          <div style={styles.loadingDots}>
            {[0, 1, 2].map(i => (
              <div key={i} style={{ ...styles.dot, animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <p style={styles.loadingText}>Fetching environmental & census data…</p>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <main style={styles.results}>
          {/* Location header */}
          <div style={styles.locationHeader}>
            <div>
              <h2 style={styles.locationName}>{cityName}</h2>
              <div style={styles.locationMeta}>
                <span style={styles.zipChip}>ZIP {result.zip}</span>
                <span style={styles.coordText}>{result.lat.toFixed(4)}°N, {Math.abs(result.lon).toFixed(4)}°W</span>
              </div>
            </div>
            <button style={styles.shareBtn} onClick={() => {
              navigator.clipboard?.writeText(window.location.href + '?zip=' + result.zip)
            }}>
              Share
            </button>
          </div>

          {/* Two-column layout on wide screens */}
          <div style={styles.twoCol}>
            {/* Left: Map */}
            <div style={styles.mapCol}>
              <ZipMap
                lat={result.lat}
                lon={result.lon}
                zip={result.zip}
                ejIndex={result.environmental?.ejIndex || 50}
              />
              <div style={styles.mapCaption}>
                1.5km radius around ZIP centroid · Dashed circle indicates analysis zone
              </div>
            </div>

            {/* Right: EJ summary */}
            <div style={styles.summaryCol}>
              <div style={styles.summaryCard}>
                <div style={styles.summaryTitle}>EJ Burden Summary</div>
                {result.environmental && (() => {
                  const env = result.environmental
                  const scores = [
                    { name: 'Air Quality', val: Math.round((parseFloat(env.airQuality.pm25) + parseFloat(env.airQuality.ozone)) / 2) },
                    { name: 'Air Toxics', val: Math.round(parseFloat(env.airQuality.toxicAir)) },
                    { name: 'Water', val: Math.round(parseFloat(env.waterQuality.drinkingWaterViolations)) },
                    { name: 'Land Hazards', val: Math.round((parseFloat(env.land.superfundProximity) + parseFloat(env.land.hazardousWaste)) / 2) },
                  ]
                  return scores.map(s => {
                    const color = s.val >= 75 ? 'var(--red)' : s.val >= 50 ? 'var(--amber)' : 'var(--green)'
                    return (
                      <div key={s.name} style={styles.summaryRow}>
                        <span style={styles.summaryName}>{s.name}</span>
                        <div style={styles.summaryBarWrap}>
                          <div style={{ ...styles.summaryBar, width: `${s.val}%`, background: color }} />
                        </div>
                        <span style={{ ...styles.summaryVal, color }}>{s.val}</span>
                      </div>
                    )
                  })
                })()}
              </div>
            </div>
          </div>

          {/* Environmental section */}
          <EnvironmentalPanel data={result.environmental} />

          {/* Demographics section */}
          <Demographics data={result.demographics} zip={result.zip} />

          {/* Footer note */}
          <div style={styles.footerNote}>
            <span>Data from EPA EJScreen, US Census ACS 5-Year Estimates, and OpenStreetMap.</span>
            <span>Percentile scores indicate burden relative to national distribution.</span>
          </div>
        </main>
      )}

      {/* Empty state */}
      {!result && !loading && !error && (
        <div style={styles.emptyState}>
          <div style={styles.emptyGrid}>
            {['Air Quality', 'Water Quality', 'Toxic Sites', 'Demographics', 'Income Levels', 'Pollution Burden'].map(t => (
              <div key={t} style={styles.emptyChip}>{t}</div>
            ))}
          </div>
          <p style={styles.emptyText}>Enter any US ZIP code to see its environmental health profile</p>
        </div>
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-8px); opacity: 1; }
        }
      `}</style>
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    maxWidth: 900,
    margin: '0 auto',
    padding: '0 24px 80px',
  },
  header: {
    padding: '48px 0 32px',
    textAlign: 'center',
  },
  logoRow: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  logoMark: {
    width: 36,
    height: 36,
    background: 'var(--green-muted)',
    border: '1px solid var(--border-strong)',
    borderRadius: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--green)',
  },
  logoText: {
    fontFamily: 'var(--font-display)',
    fontSize: 26,
    color: 'var(--text)',
    letterSpacing: '-0.01em',
  },
  tagline: {
    fontSize: 14,
    color: 'var(--text-muted)',
    fontWeight: 300,
  },
  searchSection: {
    marginBottom: 40,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
  },
  error: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    background: 'var(--red-muted)',
    border: '1px solid rgba(248,113,113,0.2)',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 13,
    color: 'var(--red)',
  },
  loadingArea: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 16,
    padding: '60px 0',
  },
  loadingDots: {
    display: 'flex',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--green)',
    animation: 'bounce 1.2s ease-in-out infinite',
  },
  loadingText: {
    fontSize: 13,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  results: {},
  locationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 20,
    borderBottom: '1px solid var(--border)',
  },
  locationName: {
    fontFamily: 'var(--font-display)',
    fontSize: 32,
    fontWeight: 400,
    color: 'var(--text)',
    marginBottom: 8,
  },
  locationMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  zipChip: {
    background: 'var(--green-muted)',
    color: 'var(--green)',
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 500,
    padding: '3px 10px',
    borderRadius: 5,
    border: '1px solid var(--border-strong)',
  },
  coordText: {
    fontSize: 12,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  shareBtn: {
    background: 'transparent',
    border: '1px solid var(--border-strong)',
    color: 'var(--text-muted)',
    borderRadius: 7,
    padding: '6px 14px',
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: 'var(--font-body)',
  },
  twoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 300px',
    gap: 16,
    marginBottom: 8,
  },
  mapCol: {},
  mapCaption: {
    fontSize: 10,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
    marginTop: 6,
    textAlign: 'center',
  },
  summaryCol: {},
  summaryCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '16px 18px',
    height: '100%',
  },
  summaryTitle: {
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 16,
  },
  summaryRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  summaryName: {
    fontSize: 12,
    color: 'var(--text-muted)',
    width: 80,
    flexShrink: 0,
  },
  summaryBarWrap: {
    flex: 1,
    height: 4,
    background: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  summaryBar: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
  },
  summaryVal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 12,
    fontWeight: 500,
    width: 24,
    textAlign: 'right',
    flexShrink: 0,
  },
  footerNote: {
    marginTop: 40,
    paddingTop: 20,
    borderTop: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    fontSize: 11,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  emptyState: {
    padding: '60px 0',
    textAlign: 'center',
  },
  emptyGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyChip: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 20,
    padding: '6px 14px',
    fontSize: 12,
    color: 'var(--text-muted)',
  },
  emptyText: {
    fontSize: 14,
    color: 'var(--text-dim)',
  },
}
