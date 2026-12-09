import React from 'react';
import { MapPinOff } from 'lucide-react';

export default function MapError({ message = 'Unable to load geographical map.', locality }) {
  return (
    <div
      style={{
        width: '100%',
        padding: '14px 18px',
        borderRadius: '12px',
        background: '#171717',
        border: '1px solid #292929',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
        color: '#F5F5F5'
      }}
    >
      <div
        style={{
          width: '36px',
          height: '36px',
          borderRadius: '8px',
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: '#EF4444'
        }}
      >
        <MapPinOff size={18} />
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#EF4444' }}>
          Map lookup unavailable {locality ? `for ${locality}` : ''}
        </div>
        <div style={{ fontSize: '12px', color: '#B3B3B3', marginTop: '2px' }}>
          {message} Property price predictions remain unaffected.
        </div>
      </div>
    </div>
  );
}
