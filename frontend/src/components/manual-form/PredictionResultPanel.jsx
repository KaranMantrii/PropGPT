import React, { useState } from 'react';
import {
  MapPin, ShieldCheck, Check, Copy, MessageSquare, ArrowLeft, RefreshCw, TrendingUp
} from 'lucide-react';
import { formatINR, formatPricePerSqFt } from '../../utils/formatters';

export default function PredictionResultPanel({
  result,
  formData,
  activeTab, // 'flat' | 'house' | 'rent'
  onModifyInputs,
  onAskAiAboutResult
}) {
  const [copied, setCopied] = useState(false);

  const price = (typeof result === 'object' && result !== null
    ? (result.predicted_price || result.price || result.prediction || 0)
    : result) || 0;

  const isRent = activeTab === 'rent' || result?.prediction_type === 'rent';
  const isHouse = activeTab === 'house' || result?.prediction_type === 'house_price';
  const area = formData.area || 0;
  const formattedPrice = formatINR(price, isRent);
  const formattedRate = formatPricePerSqFt(price, area);

  const handleCopy = () => {
    const summary = `PropGPT Valuation: ${formattedPrice} (${formattedRate}) for ${formData.bhk} BHK property in ${formData.locality}, Hyderabad.`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskAi = () => {
    if (onAskAiAboutResult) {
      const prompt = result.session_id
        ? 'Please explain the previous manual valuation using its saved property details and available listing evidence. Keep the same estimate and do not change any property details.'
        : `Estimate and explain a ${formData.bhk} BHK ${isRent ? 'rental' : isHouse ? 'house' : 'flat'} in ${formData.locality}, ${area} sq ft, ${formData.furnishing}, ${formData.area_source} area, ${formData.transaction}, ${formData.bathrooms} bathrooms, ${formData.balconies} balconies. Please use the model and available listing evidence.`;
      onAskAiAboutResult(prompt, { backendSessionId: result.session_id });
    }
  };

  const specs = [
    { label: 'Locality', value: formData.locality, icon: MapPin },
    { label: 'Configuration', value: `${formData.bhk} BHK` },
    { label: 'Built-up Area', value: `${area} sq.ft` },
    { label: 'Furnishing', value: formData.furnishing },
    !isRent && formData.transaction ? { label: 'Transaction', value: formData.transaction } : null,
    (isHouse || isRent) && formData.property_floor != null ? { label: 'Floor Level', value: `${formData.property_floor}${formData.total_floors ? ` of ${formData.total_floors}` : ''}` } : null,
    isHouse && formData.facing ? { label: 'Facing', value: formData.facing } : null
  ].filter(Boolean);

  return (
    <div style={{ animation: 'fadeIn 0.25s ease-out forwards' }}>
      {/* Breadcrumb Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <button
          type="button"
          onClick={onModifyInputs}
          className="btn-secondary"
          style={{ padding: '6px 12px', fontSize: '12px' }}
        >
          <ArrowLeft size={14} />
          <span>Modify Parameters</span>
        </button>

        <span style={{ fontSize: '11.5px', color: '#777777', fontFamily: 'var(--font-mono)' }}>
          Model: {isRent || isHouse ? 'Ranger RF' : 'XGBoost'}
        </span>
      </div>

      {/* Result Card */}
      <div style={{
        background: '#171717',
        border: '1px solid #292929',
        borderRadius: '14px',
        overflow: 'hidden'
      }}>
        <div style={{
          height: '2px',
          background: 'linear-gradient(90deg, #FF1744 0%, #B00035 60%, #6A003F 100%)'
        }} />

        <div style={{ padding: '26px' }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              padding: '4px 10px',
              borderRadius: '5px',
              background: isRent ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 23, 68, 0.12)',
              color: isRent ? '#22C55E' : '#FF1744',
              border: `1px solid ${isRent ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 23, 68, 0.3)'}`
            }}>
              {isRent ? 'Monthly Rental Estimate' : isHouse ? 'Villa / House Valuation' : 'Flat Purchase Valuation'}
            </span>

            <button
              type="button"
              onClick={handleCopy}
              className="btn-secondary"
              style={{
                padding: '5px 12px',
                fontSize: '12px',
                color: copied ? '#22C55E' : '#B3B3B3'
              }}
            >
              {copied ? <Check size={13} /> : <Copy size={13} />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
          </div>

          {/* Hero Figure */}
          <div style={{ marginBottom: '22px' }}>
            <div style={{ fontSize: '12px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>
              Estimated Fair Market Value
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', flexWrap: 'wrap' }}>
              <span
                className="numeric-display"
                style={{
                  fontSize: '40px',
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  color: '#F5F5F5',
                  lineHeight: 1.1
                }}
              >
                {formattedPrice}
              </span>

              {area > 0 && (
                <span
                  className="numeric-display"
                  style={{
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#B3B3B3',
                    background: '#1C1C1C',
                    padding: '5px 12px',
                    borderRadius: '8px',
                    border: '1px solid #292929'
                  }}
                >
                  {formattedRate}
                </span>
              )}
            </div>
          </div>

          {/* Specification Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '8px',
            marginBottom: '20px'
          }}>
            {specs.map((spec) => (
              <div
                key={spec.label}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: '#111111',
                  border: '1px solid #292929'
                }}
              >
                <div style={{ fontSize: '10.5px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {spec.label}
                </div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5F5F5', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  {spec.icon && <spec.icon size={12} color="#FF1744" />}
                  <span>{spec.value}</span>
                </div>
              </div>
            ))}
            <div style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: '#111111',
              border: '1px solid #292929'
            }}>
              <div style={{ fontSize: '10.5px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Computation
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#22C55E', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <ShieldCheck size={13} />
                <span>Trained Model</span>
              </div>
            </div>
            <div style={{
              padding: '10px 12px',
              borderRadius: '8px',
              background: '#111111',
              border: '1px solid #292929'
            }}>
              <div style={{ fontSize: '10.5px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Comparisons
              </div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#3B82F6', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <TrendingUp size={13} />
                <span>Available in AI Chat</span>
              </div>
            </div>
          </div>

          <p style={{ color: '#777777', fontSize: '12px', marginBottom: '18px' }}>
            Model estimates provide market guidance and are not a certified appraisal or guaranteed sale price.
          </p>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleAskAi}
              className="btn-primary"
              style={{
                flex: 1,
                minWidth: '220px',
                padding: '11px 20px',
                fontSize: '13px'
              }}
            >
              <MessageSquare size={15} />
              <span>Discuss Valuation &amp; Comps in AI Chat</span>
            </button>

            <button
              type="button"
              onClick={onModifyInputs}
              className="btn-secondary"
              style={{
                padding: '11px 18px',
                fontSize: '13px'
              }}
            >
              <RefreshCw size={14} />
              <span>Edit Inputs</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
