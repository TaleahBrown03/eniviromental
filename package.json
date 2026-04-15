import React from 'react'

function getRiskLevel(value) {
  const v = parseFloat(value)
  if (v >= 75) return { label: 'High', color: 'var(--red)', bg: 'var(--red-muted)' }
  if (v >= 50) return { label: 'Elevated', color: 'var(--amber)', bg: 'var(--amber-muted)' }
  return { label: 'Lower', color: 'var(--green)', bg: 'var(--green-muted)' }
}

export function MetricCard({ label, value, unit = 'percentile', description }) {
  const risk = getRiskLevel(value)
  const pct = Math.min(100, Math.max(0, parseFloat(value)))

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <span style={styles.label}>{label}</span>
        <span style={{ ...styles.badge, background: risk.bg, color: risk.color }}>
          {risk.label}
        </span>
      </div>
      <div style={styles.valueRow}>
        <span style={{ ...styles.value, color: risk.color }}>{Math.round(pct)}</span>
        <span style={styles.unit}>{unit}</span>
      </div>
      <div style={styles.barTrack}>
        <div style={{ ...styles.barFill, width: `${pct}%`, background: risk.color }} />
      </div>
      {description && <p style={styles.desc}>{description}</p>}
    </div>
  )
}

export function StatCard({ label, value, sub }) {
  return (
    <div style={styles.statCard}>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
      {sub && <div style={styles.statSub}>{sub}</div>}
    </div>
  )
}

export function SectionTitle({ children }) {
  return (
    <div style={styles.sectionTitle}>
      <div style={styles.sectionLine} />
      <span>{children}</span>
      <div style={styles.sectionLine} />
    </div>
  )
}

const styles = {
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '14px 16px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  badge: {
    fontSize: 10,
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: 4,
    textTransform: 'uppercase',
    letterSpacing: '0.08em',
  },
  valueRow: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 10,
  },
  value: {
    fontFamily: 'var(--font-display)',
    fontSize: 32,
    fontWeight: 400,
    lineHeight: 1,
  },
  unit: {
    fontSize: 11,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  barTrack: {
    height: 3,
    background: 'rgba(255,255,255,0.06)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 2,
    transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
  },
  desc: {
    marginTop: 8,
    fontSize: 11,
    color: 'var(--text-dim)',
    lineHeight: 1.5,
  },
  statCard: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 10,
    padding: '14px 16px',
    textAlign: 'center',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: 500,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 6,
  },
  statValue: {
    fontFamily: 'var(--font-display)',
    fontSize: 24,
    color: 'var(--text)',
    lineHeight: 1.2,
  },
  statSub: {
    fontSize: 11,
    color: 'var(--text-dim)',
    marginTop: 2,
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    margin: '32px 0 16px',
  },
  sectionLine: {
    flex: 1,
    height: 1,
    background: 'var(--border)',
  },
}
