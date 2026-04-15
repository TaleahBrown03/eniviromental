import React from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const greenIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="40" viewBox="0 0 28 40">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 9.333 14 26 14 26S28 23.333 28 14C28 6.268 21.732 0 14 0z" fill="#4ade80"/>
      <circle cx="14" cy="14" r="6" fill="#0a1a0d"/>
    </svg>
  `),
  iconSize: [28, 40],
  iconAnchor: [14, 40],
  popupAnchor: [0, -40],
})

export default function ZipMap({ lat, lon, zip, ejIndex }) {
  const riskColor = ejIndex > 66 ? '#f87171' : ejIndex > 33 ? '#fbbf24' : '#4ade80'

  return (
    <div style={styles.wrapper}>
      <MapContainer
        center={[lat, lon]}
        zoom={13}
        style={styles.map}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Circle
          center={[lat, lon]}
          radius={1500}
          pathOptions={{
            color: riskColor,
            fillColor: riskColor,
            fillOpacity: 0.08,
            weight: 1.5,
            dashArray: '6 4',
          }}
        />
        <Marker position={[lat, lon]} icon={greenIcon}>
          <Popup>
            <div style={{ fontFamily: 'var(--font-body)', minWidth: 140 }}>
              <strong style={{ fontSize: 16, color: 'var(--green)' }}>ZIP {zip}</strong>
              <div style={{ fontSize: 13, marginTop: 4, color: 'var(--text-muted)' }}>
                EJ Score: <span style={{ color: riskColor, fontWeight: 600 }}>{ejIndex}th percentile</span>
              </div>
            </div>
          </Popup>
        </Marker>
      </MapContainer>
      <div style={styles.overlay}>
        <span style={styles.zipLabel}>ZIP {zip}</span>
        <span style={{ ...styles.badge, background: riskColor + '22', color: riskColor }}>
          {ejIndex > 66 ? 'High burden' : ejIndex > 33 ? 'Moderate' : 'Lower burden'}
        </span>
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    border: '1px solid var(--border)',
    height: 340,
  },
  map: { height: '100%', width: '100%' },
  overlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 1000,
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  zipLabel: {
    background: 'rgba(10,15,13,0.85)',
    color: 'var(--green)',
    fontFamily: 'var(--font-mono)',
    fontSize: 13,
    fontWeight: 500,
    padding: '4px 10px',
    borderRadius: 6,
    border: '1px solid var(--border-strong)',
    backdropFilter: 'blur(8px)',
  },
  badge: {
    fontSize: 11,
    fontWeight: 600,
    padding: '4px 10px',
    borderRadius: 6,
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
}
