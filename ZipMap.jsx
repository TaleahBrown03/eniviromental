import React from 'react'
import { StatCard, SectionTitle } from './MetricCard.jsx'

function RaceBar({ label, pct, color }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</span>
        <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text)' }}>{pct}%</span>
      </div>
      <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${Math.min(100, parseFloat(pct))}%`,
          background: color,
          borderRadius: 2,
          transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
        }} />
      </div>
    </div>
  )
}

export default function Demographics({ data, zip }) {
  if (!data) return (
    <div style={styles.unavailable}>
      <span>Census data unavailable for ZIP {zip}</span>
    </div>
  )

  const { totalPopulation, medianIncome, povertyRate, medianAge,
          raceBreakdown, homeownershipRate, longCommuteRate } = data

  const formatPop = (n) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : n.toString()
  const formatIncome = (n) => n ? `$${n.toLocaleString()}` : 'N/A'

  return (
    <div>
      <SectionTitle>Demographics</SectionTitle>
      <div style={styles.statsGrid}>
        <StatCard label="Population" value={formatPop(totalPopulation)} />
        <StatCard label="Median Income" value={formatIncome(medianIncome)} />
        <StatCard label="Poverty Rate" value={`${povertyRate}%`} />
        <StatCard label="Median Age" value={`${medianAge}`} sub="years" />
        <StatCard label="Homeownership" value={`${homeownershipRate}%`} />
        <StatCard label="Long Commute" value={`${longCommuteRate}%`} sub="60+ min" />
      </div>

      <div style={styles.raceCard}>
        <div style={styles.raceHeader}>
          <span style={styles.raceTitle}>Racial & Ethnic Composition</span>
          <span style={styles.raceSub}>ACS 5-Year Estimates</span>
        </div>
        <div style={styles.raceBars}>
          <RaceBar label="White (non-Hispanic)" pct={raceBreakdown.white} color="#a78bfa" />
          <RaceBar label="Black or African American" pct={raceBreakdown.black} color="#4ade80" />
          <RaceBar label="Hispanic or Latino" pct={raceBreakdown.hispanic} color="#fbbf24" />
          <RaceBar label="Asian" pct={raceBreakdown.asian} color="#38bdf8" />
        </div>
      </div>
    </div>
  )
}

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: 10,
    marginBottom: 16,
  },
  raceCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '16px 18px',
  },
  raceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  raceTitle: {
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  raceSub: {
    fontSize: 10,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  raceBars: {},
  unavailable: {
    padding: '20px',
    textAlign: 'center',
    color: 'var(--text-dim)',
    fontSize: 14,
    border: '1px dashed var(--border)',
    borderRadius: 10,
  },
}
