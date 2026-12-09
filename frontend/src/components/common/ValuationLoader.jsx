import React, { useState, useEffect } from 'react';
import { Check } from 'lucide-react';

const CHAT_STAGES = [
  {
    shortLabel: 'Details',
    headline: 'Reading your property brief...',
    subtext: 'Extracting location, configuration, and area specifications.',
    atMs: 0,
    targetPct: 26
  },
  {
    shortLabel: 'Micro-Market',
    headline: 'Scanning Hyderabad micro-market benchmarks...',
    subtext: 'Comparing your property against recent locality listings.',
    atMs: 1200,
    targetPct: 56
  },
  {
    shortLabel: 'Valuation & Map',
    headline: 'Pinpointing 3 km hospitals, transit, schools & parks...',
    subtext: 'Computing your valuation alongside nearby neighborhood essentials.',
    atMs: 2800,
    targetPct: 82
  },
  {
    shortLabel: 'Summary',
    headline: 'Crafting your valuation & area brief...',
    subtext: 'Putting together price insights and interactive map highlights.',
    atMs: 5200,
    targetPct: 95
  }
];

const CALCULATOR_STAGES = [
  {
    shortLabel: 'Inputs',
    headline: 'Locking in floor plan & locality parameters...',
    subtext: 'Validating area, configuration, and structural attributes.',
    atMs: 0,
    targetPct: 38
  },
  {
    shortLabel: 'Model',
    headline: 'Benchmarking against Hyderabad pricing models...',
    subtext: 'Evaluating comparable transactions for this corridor.',
    atMs: 650,
    targetPct: 80
  },
  {
    shortLabel: 'Estimate',
    headline: 'Finalizing fair market value & sq.ft rate...',
    subtext: 'Formatting your valuation breakdown.',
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
  const prevPct = activeIndex === 0 ? 10 : stages[activeIndex - 1].targetPct;
  const spanRatio = Math.min(1, Math.max(0, (elapsedMs - stageStart) / Math.max(1, stageEnd - stageStart)));
  const progressPct = Math.min(96, Math.round(prevPct + (activeStage.targetPct - prevPct) * spanRatio));

  // SVG Circular Ring Geometry
  const size = 58;
  const strokeWidth = 3.5;
  const radius = 21;
  const orbitRadius = 26.5;
  const circumference = 2 * Math.PI * radius;
  const orbitCircumference = 2 * Math.PI * orbitRadius;
  const dashOffset = circumference - (progressPct / 100) * circumference;

  const gradId = `propgpt-ring-${mode}`;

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
        maxWidth: mode === 'calculator' ? '100%' : '540px'
      }}
    >
      {/* Main Row: Animated Circular Ring + Attention-Catching Statement */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        marginBottom: '14px'
      }}>
        {/* Dual-Layer Circular Progress Ring */}
        <div style={{
          position: 'relative',
          width: `${size}px`,
          height: `${size}px`,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {/* Outer Rotating Crimson Orbital Arc */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
              position: 'absolute',
              inset: 0,
              animation: 'ringOrbit 1.3s linear infinite'
            }}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={orbitRadius}
              fill="none"
              stroke="rgba(255, 23, 68, 0.45)"
              strokeWidth={1.5}
              strokeDasharray={`${orbitCircumference * 0.25} ${orbitCircumference * 0.75}`}
              strokeLinecap="round"
            />
          </svg>

          {/* Primary Smooth Circular Progress Arc */}
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            style={{
              transform: 'rotate(-90deg)'
            }}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#6A003F" />
                <stop offset="50%" stopColor="#B00035" />
                <stop offset="100%" stopColor="#FF1744" />
              </linearGradient>
            </defs>

            {/* Track Circle */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="#111111"
              stroke="#292929"
              strokeWidth={strokeWidth}
            />

            {/* Dynamic Fill Arc */}
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              style={{
                transition: 'stroke-dashoffset 0.25s ease-out'
              }}
            />
          </svg>

          {/* Center Percentage Readout */}
          <span
            style={{
              position: 'absolute',
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: 600,
              color: '#F5F5F5',
              letterSpacing: '-0.02em'
            }}
          >
            {progressPct}%
          </span>
        </div>

        {/* Engaging Animated Loading Statement */}
        <div
          key={activeIndex}
          style={{
            flex: 1,
            minWidth: 0,
            animation: 'statementSlideIn 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}
        >
          <div style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '14px',
            fontWeight: 700,
            color: '#F5F5F5',
            lineHeight: 1.3,
            marginBottom: '3px'
          }}>
            {activeStage.headline}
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
