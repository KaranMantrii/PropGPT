import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

const CHAT_STAGES = [
  {
    shortLabel: 'Property Specs',
    headline: 'Inspecting floor plan & property specs...',
    subtext: 'Extracting BHK configuration, area dimensions, and locality.',
    atMs: 0,
    targetPct: 26
  },
  {
    shortLabel: 'Market Pulse',
    headline: 'Surveying Hyderabad residential price bands...',
    subtext: 'Cross-referencing comparable listings across the micro-market.',
    atMs: 1200,
    targetPct: 56
  },
  {
    shortLabel: '3 km Radius',
    headline: 'Scouting nearby hospitals, transit, schools & parks...',
    subtext: 'Pinpointing neighborhood essentials around your property center.',
    atMs: 2800,
    targetPct: 82
  },
  {
    shortLabel: 'Appraisal',
    headline: 'Appraising fair market value & area brief...',
    subtext: 'Preparing your property estimate and interactive locality map.',
    atMs: 5200,
    targetPct: 95
  }
];

const CALCULATOR_STAGES = [
  {
    shortLabel: 'Dimensions',
    headline: 'Locking property dimensions & finishes...',
    subtext: 'Validating locality, configuration, and built-up area inputs.',
    atMs: 0,
    targetPct: 38
  },
  {
    shortLabel: 'Corridor Model',
    headline: 'Benchmarking Hyderabad property corridors...',
    subtext: 'Evaluating trained pricing curves for this residential segment.',
    atMs: 650,
    targetPct: 80
  },
  {
    shortLabel: 'Appraisal',
    headline: 'Drafting your fair market valuation...',
    subtext: 'Computing total estimate and per-sq.ft rate.',
    atMs: 1500,
    targetPct: 95
  }
];

export default function ValuationLoader({ mode = 'chat' }) {
  const stages = mode === 'calculator' ? CALCULATOR_STAGES : CHAT_STAGES;
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => clearInterval(timer);
  }, []);

  let activeIndex = 0;
  for (let i = stages.length - 1; i >= 0; i--) {
    if (elapsedMs >= stages[i].atMs) {
      activeIndex = i;
      break;
    }
  }

  const activeStage = stages[activeIndex];
  const nextStage = stages[activeIndex + 1];
  const stageStart = activeStage.atMs;
  const stageEnd = nextStage ? nextStage.atMs : stageStart + 6500;
  const prevPct = activeIndex === 0 ? 12 : stages[activeIndex - 1].targetPct;
  const spanRatio = Math.min(1, Math.max(0, (elapsedMs - stageStart) / Math.max(1, stageEnd - stageStart)));
  const progressPct = Math.min(96, Math.round(prevPct + (activeStage.targetPct - prevPct) * spanRatio));

  // Property Compass & Architectural Circular Gauge (64x64)
  const size = 64;
  const center = size / 2;
  const radius = 23;
  const orbitRadius = 29;
  const circumference = 2 * Math.PI * radius;
  const orbitCircumference = 2 * Math.PI * orbitRadius;
  const dashOffset = circumference - (progressPct / 100) * circumference;

  const gradId = `propgpt-property-ring-${mode}`;

  // 12 radial architectural compass ticks
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const angle = (i * 30 - 90) * (Math.PI / 180);
    const inner = 26.5;
    const outer = 29;
    const lit = (i / 12) * 100 <= progressPct;
    return {
      x1: center + Math.cos(angle) * inner,
      y1: center + Math.sin(angle) * inner,
      x2: center + Math.cos(angle) * outer,
      y2: center + Math.sin(angle) * outer,
      lit
    };
  });

  return (
    <div
      className="animate-fade-in"
      role="status"
      aria-live="polite"
      style={{
        background: '#171717',
        border: '1px solid #292929',
        borderRadius: mode === 'calculator' ? '10px' : '4px 12px 12px 12px',
        padding: '16px 18px',
        width: '100%',
        maxWidth: mode === 'calculator' ? '100%' : '560px'
      }}
    >
      {/* Main Row: Property-Themed Circular Gauge + Dynamic Loading Statement */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '14px'
      }}>
        {/* Property Architectural Circular Progress Indicator */}
        <div style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {/* Rotating Outer Survey Sweep */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
              position: 'absolute',
              inset: 0,
              animation: 'ringOrbit 1.6s linear infinite'
            }}
          >
            <circle
              cx={center}
              cy={center}
              r={orbitRadius}
              fill="none"
              stroke="rgba(255, 23, 68, 0.5)"
              strokeWidth={1.5}
              strokeDasharray={`${orbitCircumference * 0.22} ${orbitCircumference * 0.78}`}
              strokeLinecap="round"
            />
          </svg>

          {/* Architectural Compass Ticks + Radial Progress Ring */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6A003F" />
                <stop offset="50%" stopColor="#B00035" />
                <stop offset="100%" stopColor="#FF1744" />
              </linearGradient>
            </defs>

            {ticks.map((t, idx) => (
              <line
                key={idx}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.lit ? '#FF1744' : '#292929'}
                strokeWidth={1.4}
                strokeLinecap="round"
                style={{ transition: 'stroke 0.25s ease' }}
              />
            ))}

            {/* Background Track */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="#111111"
              stroke="#292929"
              strokeWidth={3.5}
            />

            {/* Dynamic Crimson Progress Arc */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={3.5}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
              style={{
                transition: 'stroke-dashoffset 0.25s ease-out'
              }}
            />
          </svg>

          {/* Centerpiece: Property Architectural Home/Tower Silhouette */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            style={{ position: 'absolute', pointerEvents: 'none' }}
          >
            {/* Pitched House Roof + Tower Outline */}
            <path
              d="M3 11.5L11.5 4.5L20 11.5"
              stroke="#FF1744"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M5.5 10V19.5H17.5V10"
              stroke="#F5F5F5"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Pulsing Crimson Doorway Beacon */}
            <rect
              x="10"
              y="13.5"
              width="3"
              height="6"
              rx="0.8"
              fill="#FF1744"
              style={{ animation: 'pulseGlow 1.3s ease-in-out infinite', transformOrigin: '11.5px 16.5px' }}
            />
          </svg>
        </div>

        {/* Engaging Animated Property Statement + Progress Badge */}
        <div
          key={activeIndex}
          style={{
            flex: 1,
            minWidth: 0,
            animation: 'statementSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '3px'
          }}>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '14px',
              fontWeight: 700,
              color: '#F5F5F5',
              lineHeight: 1.3
            }}>
              {activeStage.headline}
            </span>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              color: '#FF1744',
              background: 'rgba(255, 23, 68, 0.1)',
              border: '1px solid rgba(255, 23, 68, 0.25)',
              borderRadius: '5px',
              padding: '1px 6px',
              flexShrink: 0
            }}>
              {progressPct}%
            </span>
          </div>
          <div style={{
            fontSize: '12px',
            color: '#B3B3B3',
            lineHeight: 1.4
          }}>
            {activeStage.subtext}
          </div>
        </div>
      </div>

      {/* Stage Milestone Pills (no timer) */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '6px 14px',
        paddingTop: '11px',
        borderTop: '1px solid #292929'
      }}>
        {stages.map((stage, idx) => {
          const isDone = idx < activeIndex;
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={stage.shortLabel}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '11.5px',
                color: isDone ? '#22C55E' : isCurrent ? '#F5F5F5' : '#525252',
                fontWeight: isCurrent ? 600 : 400,
                transition: 'color 0.2s ease'
              }}
            >
              {isDone ? (
                <Check size={12} color="#22C55E" strokeWidth={2.5} />
              ) : (
                <span style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: isCurrent ? '#FF1744' : '#525252',
                  flexShrink: 0,
                  animation: isCurrent ? 'pulseGlow 1.1s ease-in-out infinite' : 'none'
                }} />
              )}
              <span>{stage.shortLabel}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
