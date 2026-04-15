import React from 'react'
import { MetricCard, SectionTitle } from './MetricCard.jsx'

export default function EnvironmentalPanel({ data }) {
  if (!data) return null

  const { airQuality, waterQuality, land, ejIndex, source, isEstimate } = data

  return (
    <div>
      <SectionTitle>Environmental Burden</SectionTitle>

      {isEstimate && (
        <div style={styles.notice}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4m0 4h.01"/>
          </svg>
          <span>Live EPA data unavailable — showing estimated percentile scores. <a href="https://ejscreen.epa.gov/" target="_blank" rel="noreferrer" style={{ color: 'var(--green)' }}>View EJScreen directly</a></span>
        </div>
      )}

      <div style={styles.ejBanner}>
        <div>
          <div style={styles.ejLabel}>Overall EJ Index</div>
          <div style={styles.ejSub}>Environmental Justice Score • National Percentile</div>
        </div>
        <div style={styles.ejScore}>
          <span style={{ ...styles.ejNum, color: ejIndex > 66 ? 'var(--red)' : ejIndex > 33 ? 'var(--amber)' : 'var(--green)' }}>
            {Math.round(ejIndex)}
          </span>
          <span style={styles.ejUnit}>/ 100</span>
        </div>
      </div>

      <div style={styles.subhead}>Air Quality</div>
      <div style={styles.grid}>
        <MetricCard
          label="PM2.5 Particulates"
          value={airQuality.pm25}
          description="Fine particulate matter linked to respiratory disease"
        />
        <MetricCard
          label="Ozone"
          value={airQuality.ozone}
          description="Ground-level ozone causing lung inflammation"
        />
        <MetricCard
          label="Diesel Particulates"
          value={airQuality.dieselPM}
          description="Diesel exhaust exposure from traffic & freight"
        />
        <MetricCard
          label="Air Toxics Cancer Risk"
          value={airQuality.toxicAir}
          description="Lifetime cancer risk from air toxics inhalation"
        />
      </div>

      <div style={styles.subhead}>Water</div>
      <div style={styles.grid}>
        <MetricCard
          label="Drinking Water Violations"
          value={waterQuality.drinkingWaterViolations}
          description="Health-based violations in drinking water systems"
        />
        <MetricCard
          label="Underground Storage Tanks"
          value={waterQuality.wastewater}
          description="Leaking USTs threatening groundwater quality"
        />
      </div>

      <div style={styles.subhead}>Land & Proximity</div>
      <div style={styles.grid}>
        <MetricCard
          label="Superfund Proximity"
          value={land.superfundProximity}
          description="Proximity to National Priority List hazardous sites"
        />
        <MetricCard
          label="Hazardous Waste"
          value={land.hazardousWaste}
          description="RCRA facilities treating or disposing hazardous waste"
        />
        <MetricCard
          label="Risk Management Sites"
          value={land.brownfields}
          description="RMP facilities with accident risk to communities"
        />
      </div>

      <div style={styles.sourceRow}>
        <span style={styles.sourceLabel}>Data source: {source}</span>
        <a href="https://ejscreen.epa.gov/" target="_blank" rel="noreferrer" style={styles.sourceLink}>
          View on EJScreen ↗
        </a>
      </div>
    </div>
  )
}

const styles = {
  notice: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    background: 'var(--amber-muted)',
    border: '1px solid rgba(251,191,36,0.2)',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 12,
    color: 'var(--amber)',
    marginBottom: 16,
    lineHeight: 1.5,
  },
  ejBanner: {
    background: 'var(--bg-card2)',
    border: '1px solid var(--border-strong)',
    borderRadius: 10,
    padding: '16px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  ejLabel: {
    fontSize: 13,
    fontWeight: 500,
    color: 'var(--text)',
    marginBottom: 3,
  },
  ejSub: {
    fontSize: 11,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  ejScore: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 4,
  },
  ejNum: {
    fontFamily: 'var(--font-display)',
    fontSize: 48,
    fontWeight: 400,
    lineHeight: 1,
  },
  ejUnit: {
    fontSize: 14,
    color: 'var(--text-dim)',
  },
  subhead: {
    fontSize: 11,
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: 10,
    marginTop: 20,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: 10,
  },
  sourceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    padding: '10px 0',
    borderTop: '1px solid var(--border)',
  },
  sourceLabel: {
    fontSize: 11,
    color: 'var(--text-dim)',
    fontFamily: 'var(--font-mono)',
  },
  sourceLink: {
    fontSize: 11,
    color: 'var(--green)',
    textDecoration: 'none',
  },
}
