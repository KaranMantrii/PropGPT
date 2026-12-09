import React from 'react';
import { MapPin, Loader2 } from 'lucide-react';

export default function MapLoading({ locality = 'Property Locality' }) {
  return (
    <div
      style={{
        width: '100%',
        height: '360px',
        borderRadius: '12px',
        background: '#171717',
        border: '1px solid #292929',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        color: '#F5F5F5',
        padding: '20px',
        textAlign: 'center'
      }}
    >
      <div
        style={{
          width: '46px',
          height: '46px',
          borderRadius: '50%',
          background: 'rgba(255, 23, 68, 0.12)',
          border: '1px solid rgba(255, 23, 68, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#FF1744'
        }}
      >
        <MapPin size={22} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Loader2 size={15} className="animate-spin" color="#FF1744" />
        <span style={{ fontFamily: 'var(--font-heading)', fontSize: '14px', fontWeight: 600 }}>
          Locating {locality}...
        </span>
      </div>
      <p style={{ fontSize: '12px', color: '#B3B3B3', maxWidth: '300px' }}>
        Fetching coordinates and nearby healthcare, education, transit, and retail amenities.
      </p>
    </div>
  );
}
