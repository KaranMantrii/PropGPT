import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

const CHAT_STAGES = [
  { label: 'Parsing property details', atMs: 0, targetPct: 24 },
  { label: 'Checking market & locality records', atMs: 1100, targetPct: 54 },
  { label: 'Running valuation & amenity lookup', atMs: 2600, targetPct: 80 },
  { label: 'Synthesizing market summary', atMs: 5200, targetPct: 94 }
];

const CALCULATOR_STAGES = [
  { label: 'Validating specifications', atMs: 0, targetPct: 35 },
  { label: 'Running trained pricing model', atMs: 500, targetPct: 78 },
  { label: 'Preparing valuation summary', atMs: 1400, targetPct: 94 }
];

export default function ValuationLoader({ mode = 'chat' }) {
  const stages = mode === 'calculator' ? CALCULATOR_STAGES : CHAT_STAGES;
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 120);
    return () => clearInterval(timer);
  }, []);

  let activeIndex = 0;
  for (let i = stages.length - 1; i >= 0; i--) {
    if (elapsedMs >= stages[i].atMs) {
      activeIndex = i;
      break;
    }
  }

  // Smooth asymptotic progress between stages (starts around 12%, caps at 96% until response arrives)
  const activeStage = stages[activeIndex];
  const nextStage = stages[activeIndex + 1];
  const stageStart = activeStage.atMs;
  const stageEnd = nextStage ? nextStage.atMs : stageStart + 6500;
  const prevPct = activeIndex === 0 ? 12 : stages[activeIndex - 1].targetPct;
  const spanRatio = Math.min(1, Math.max(0, (elapsedMs - stageStart) / Math.max(1, stageEnd - stageStart)));
  const progressPct = Math.min(96, Math.round(prevPct + (activeStage.targetPct - prevPct) * spanRatio));
  const elapsedSec = (elapsedMs / 1000).toFixed(1);

  return (
    <div
      className="animate-fade-in"
      role="status"
      aria-live="polite"
      style={{
        background: '#171717',
        border: '1px solid #292929',
        borderRadius: mode === 'calculator' ? '10px' : '4px 12px 12px 12px',
        padding: '14px 16px',
        width: '100%',
        maxWidth: mode === 'calculator' ? '100%' : '520px'
      }}
    >
      {/* Top Status Line */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        marginBottom: '10px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          <span style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            background: '#FF1744',
            flexShrink: 0,
            animation: 'pulseGlow 1.1s ease-in-out infinite'
          }} />
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '13px',
            fontWeight: 600,
            color: '#F5F5F5',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}>
            {activeStage.label}...
          </span>
        </div>

        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          color: '#B3B3B3',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          flexShrink: 0
        }}>
          <span>{elapsedSec}s</span>
          <span style={{ color: '#FF1744', fontWeight: 600 }}>{progressPct}%</span>
        </div>
      </div>

      {/* Dynamic Crimson Progress Track */}
      <div style={{
        height: '4px',
        width: '100%',
        borderRadius: '9999px',
        background: '#111111',
        border: '1px solid #292929',
        overflow: 'hidden',
        marginBottom: '12px',
        position: 'relative'
      }}>
        <div style={{
          height: '100%',
          width: `${progressPct}%`,
          borderRadius: '9999px',
          background: 'linear-gradient(90deg, #6A003F 0%, #B00035 55%, #FF1744 100%)',
          transition: 'width 0.25s ease-out',
          position: 'relative',
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            width: '60%',
            background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent)',
            animation: 'progressShimmer 1.4s ease-in-out infinite'
          }} />
        </div>
      </div>

      {/* Step Milestones */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '8px 14px'
      }}>
        {stages.map((stage, idx) => {
          const isDone = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={stage.label}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11px',
                color: isDone ? '#22C55E' : isCurrent ? '#F5F5F5' : '#525252',
                fontWeight: isCurrent ? 500 : 400,
                transition: 'color 0.2s ease'
              }}
            >
              {isDone ? (
                <Check size={11} color="#22C55E" strokeWidth={2.5} />
              ) : (
                <span style={{
                  width: '5px',
                  height: '5px',
                  borderRadius: '50%',
                  background: isCurrent ? '#FF1744' : '#525252',
                  flexShrink: 0
                }} />
              )}
              <span>{stage.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

