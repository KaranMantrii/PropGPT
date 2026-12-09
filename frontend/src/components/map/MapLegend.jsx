import React from 'react';
import { CATEGORY_CONFIG } from './mapConfig';

export default function MapLegend({
  summary = {},
  activeCategory = 'all',
  onSelectCategory
}) {
  const categories = ['all', 'healthcare', 'education', 'transportation', 'shopping', 'recreation'];

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '6px',
        padding: '10px 14px',
        background: '#171717',
        borderTop: '1px solid #292929',
        borderBottomLeftRadius: '12px',
        borderBottomRightRadius: '12px'
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '10.5px',
          fontWeight: 600,
          color: '#777777',
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          marginRight: '4px'
        }}
      >
        Amenities:
      </span>

      {categories.map((catKey) => {
        const config = CATEGORY_CONFIG[catKey];
        const IconComponent = config.icon;
        const count = catKey === 'all' ? summary.total || 0 : summary[catKey] || 0;
        const isActive = activeCategory === catKey;

        return (
          <button
            key={catKey}
            type="button"
            onClick={() => onSelectCategory && onSelectCategory(catKey)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 9px',
              borderRadius: '6px',
              border: isActive ? `1px solid ${config.color}` : '1px solid #292929',
              background: isActive ? config.bg : '#1C1C1C',
              color: isActive ? config.color : '#B3B3B3',
              fontSize: '11.5px',
              fontWeight: isActive ? 600 : 500,
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: config.color,
                display: 'inline-block'
              }}
            />
            <IconComponent size={12} />
            <span>{config.label}</span>
            {count > 0 && (
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  opacity: 0.9,
                  padding: '0 4px',
                  borderRadius: '4px',
                  background: 'rgba(0, 0, 0, 0.35)'
                }}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
