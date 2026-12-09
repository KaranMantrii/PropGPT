import React from 'react';
import {
  Building, Building2, Home, Key, ArrowUpRight, MapPin
} from 'lucide-react';

const SUGGESTION_CARDS = [
  {
    title: "3 BHK Flat in Kokapet, 1,800 sq.ft",
    tag: "Flat Purchase",
    description: "Estimate purchase fair value with surrounding micro-market amenities.",
    corridor: "Kokapet",
    icon: Building,
    prompt: "I want to evaluate a 3 BHK flat in Kokapet around 1800 sq ft, resale property"
  },
  {
    title: "2 BHK Resale Flat in Kukatpally, 1,200 sq.ft",
    tag: "Resale Flat",
    description: "Value a semi-furnished resale apartment with comparable listing metrics.",
    corridor: "Kukatpally",
    icon: Building2,
    prompt: "Estimate price of a 2 BHK flat in Kukatpally resale 1200 sq ft semi-furnished"
  },
  {
    title: "4 BHK Villa in Jubilee Hills, 3,200 sq.ft",
    tag: "Independent House",
    description: "Run the independent house valuation model across luxury west Hyderabad.",
    corridor: "Jubilee Hills",
    icon: Home,
    prompt: "What is the valuation of a 4 BHK independent house in Jubilee Hills 3200 sq ft?"
  },
  {
    title: "2 BHK Furnished Rental in Gachibowli, 1,350 sq.ft",
    tag: "Monthly Rental",
    description: "Predict expected monthly rent and inspect nearby transit and offices.",
    corridor: "Gachibowli",
    icon: Key,
    prompt: "Looking for 2 BHK rental in Gachibowli furnished 1350 sq ft monthly rent estimate"
  }
];

export default function ChatHomeEmptyState({ onSelectPrompt }) {
  return (
    <div style={{
      maxWidth: '760px',
      margin: '0 auto',
      padding: '16px 8px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      textAlign: 'left',
      userSelect: 'none'
    }}>
      {/* Editorial Eyebrow */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '12px'
      }}>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#FF1744'
        }} />
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          fontWeight: 500,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#B3B3B3'
        }}>
          Hyderabad Residential Intelligence
        </span>
      </div>

      {/* Main Headline */}
      <h1 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'clamp(24px, 3.2vw, 32px)',
        fontWeight: 700,
        letterSpacing: '-0.03em',
        lineHeight: 1.2,
        color: '#F5F5F5',
        maxWidth: '620px',
        marginBottom: '10px'
      }}>
        Fair-market valuations for <span className="accent-headline">Hyderabad real estate</span>.
      </h1>

      {/* Concise Subtext */}
      <p style={{
        fontSize: '14px',
        color: '#B3B3B3',
        maxWidth: '560px',
        lineHeight: 1.55,
        marginBottom: '26px'
      }}>
        Describe a flat, independent villa, or rental by text or voice. Estimates are computed by trained pricing models paired with comparable listing evidence and a 3 km amenity map.
      </p>

      {/* 2x2 Prompt Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '12px',
        width: '100%'
      }}>
        {SUGGESTION_CARDS.map((card, idx) => {
          const Icon = card.icon;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectPrompt(card.prompt)}
              className="surface-card-interactive"
              style={{
                padding: '16px 18px',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px'
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icon size={15} color="#FF1744" />
                    <span style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10.5px',
                      fontWeight: 500,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: '#B3B3B3'
                    }}>
                      {card.tag}
                    </span>
                  </div>
                  <ArrowUpRight size={14} color="#777777" />
                </div>

                <div style={{
                  fontFamily: 'var(--font-heading)',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#F5F5F5',
                  marginBottom: '4px'
                }}>
                  {card.title}
                </div>

                <p style={{
                  fontSize: '12.5px',
                  color: '#777777',
                  lineHeight: 1.45,
                  margin: 0
                }}>
                  {card.description}
                </p>
              </div>

              <div style={{
                paddingTop: '10px',
                borderTop: '1px solid #292929',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '11px'
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#B3B3B3', fontFamily: 'var(--font-mono)' }}>
                  <MapPin size={11} color="#777777" />
                  {card.corridor}
                </span>
                <span style={{ color: '#FF1744', fontWeight: 600 }}>
                  Run valuation
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
