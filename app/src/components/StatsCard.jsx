import React from 'react';

export default function StatsCard({ icon: Icon, label, value, trend }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ padding: '0.75rem', background: '#f8f9fa', borderRadius: '12px', color: '#000' }}>
          <Icon size={24} />
        </div>
        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--success)', background: '#ebfbee', padding: '0.25rem 0.6rem', borderRadius: '6px' }}>
          {trend}
        </span>
      </div>
      
      <div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', fontWeight: 500, marginBottom: '0.25rem' }}>{label}</p>
        <div style={{ fontSize: '2rem', fontWeight: 700, letter-spacing: '-0.02em', color: 'var(--accent)' }}>{value}</div>
      </div>
    </div>
  );
}
