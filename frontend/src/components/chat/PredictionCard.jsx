import React, { useState } from 'react';
import {
  Check, Copy, MapPin, ShieldCheck, ArrowRight
} from 'lucide-react';
import { formatINR, formatPricePerSqFt } from '../../utils/formatters';

export default function PredictionCard({
  prediction,
  propertyDetails,
  predictionType = 'flat_price',
  onAskAiAboutValuation
}) {
  const [copied, setCopied] = useState(false);

  const price = (typeof prediction === 'object' && prediction !== null
    ? (prediction.predicted_price || prediction.price || prediction.prediction || 0)
    : prediction) || 0;

  const isRent = predictionType === 'rent' || predictionType === 'rental' || predictionType === 'rent_price' || prediction?.prediction_type === 'rent';
  const isHouse = predictionType === 'house_purchase' || predictionType === 'house_price' || predictionType === 'house' || prediction?.prediction_type === 'house_price' || prediction?.prediction_type === 'house_purchase';

  const area = propertyDetails?.area || propertyDetails?.query_area || 0;
  const bhk = propertyDetails?.bhk || propertyDetails?.query_bhk;
  const locality = propertyDetails?.locality || propertyDetails?.query_locality || 'Hyderabad';
  const furnishing = propertyDetails?.furnishing || propertyDetails?.query_Furnishing || propertyDetails?.query_furnishing || 'Semi-Furnished';
  const transaction = propertyDetails?.transaction || propertyDetails?.query_Transaction || propertyDetails?.query_transaction || 'Resale';
  const floor = propertyDetails?.property_floor ?? propertyDetails?.buy_floor ?? propertyDetails?.query_buy_floor;
  const totalFloors = propertyDetails?.total_floors || propertyDetails?.query_total_floors;

  const formattedPrice = formatINR(price, isRent);
  const formattedRate = formatPricePerSqFt(price, area);

  const handleCopy = () => {
    const text = `PropGPT estimate: ${formattedPrice} (${formattedRate}) for ${bhk ? `${bhk} BHK ` : ''}property in ${locality}. Not a certified appraisal.`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAskAi = () => {
    if (onAskAiAboutValuation) {
      onAskAiAboutValuation(`Can you explain the previous estimate for this ${bhk ? `${bhk} BHK ` : ''}${locality} property valued at ${formattedPrice}, using the saved details and available listing evidence?`);
    }
  };

  const specs = [
    { label: 'Locality', value: locality, icon: MapPin },
    bhk ? { label: 'Configuration', value: `${bhk} BHK` } : null,
    area > 0 ? { label: 'Built-up Area', value: `${area} sq.ft` } : null,
    furnishing ? { label: 'Furnishing', value: furnishing } : null,
    !isRent && transaction ? { label: 'Transaction', value: transaction } : null,
    (isHouse || isRent) && floor != null ? { label: 'Floor Level', value: `${floor}${totalFloors ? ` of ${totalFloors}` : ''}` } : null
  ].filter(Boolean);

  return (
    <div style={{
      background: '#171717',
      border: '1px solid #292929',
      borderRadius: '12px',
      marginTop: '12px',
      width: '100%',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Top Crimson Accent Hairline */}
      <div style={{
        height: '2px',
        background: 'linear-gradient(90deg, #FF1744 0%, #B00035 60%, #6A003F 100%)'
      }} />

      <div style={{ padding: '18px 20px' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10.5px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              padding: '3px 8px',
              borderRadius: '5px',
              background: isRent ? 'rgba(34, 197, 94, 0.12)' : 'rgba(255, 23, 68, 0.12)',
              color: isRent ? '#22C55E' : '#FF1744',
              border: `1px solid ${isRent ? 'rgba(34, 197, 94, 0.3)' : 'rgba(255, 23, 68, 0.3)'}`
            }}>
              {isRent ? 'Monthly Rental Estimate' : isHouse ? 'Villa / House Valuation' : 'Flat Purchase Valuation'}
            </span>
            <span style={{
              fontSize: '11px',
              color: '#777777',
              fontFamily: 'var(--font-mono)'
            }}>
              {isRent || isHouse ? 'Ranger RF' : 'XGBoost'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="btn-secondary"
            style={{
              padding: '4px 10px',
              fontSize: '11.5px',
              color: copied ? '#22C55E' : '#B3B3B3'
            }}
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Hero Valuation Figure */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{
            fontSize: '11.5px',
            color: '#777777',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '4px'
          }}>
            Estimated Fair Market Value
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
            <span
              className="numeric-display"
              style={{
                fontSize: '34px',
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
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#B3B3B3',
                  background: '#1C1C1C',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid #292929'
                }}
              >
                {formattedRate}
              </span>
            )}
          </div>
        </div>

        {/* Appraisal Spec Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: '8px',
          marginBottom: '14px'
        }}>
          {specs.map((spec) => (
            <div
              key={spec.label}
              style={{
                padding: '9px 11px',
                borderRadius: '8px',
                background: '#111111',
                border: '1px solid #292929'
              }}
            >
              <div style={{ fontSize: '10.5px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {spec.label}
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#F5F5F5', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                {spec.icon && <spec.icon size={12} color="#FF1744" />}
                <span>{spec.value}</span>
              </div>
            </div>
          ))}
          <div style={{
            padding: '9px 11px',
            borderRadius: '8px',
            background: '#111111',
            border: '1px solid #292929'
          }}>
            <div style={{ fontSize: '10.5px', color: '#777777', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Basis
            </div>
            <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#22C55E', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={12} />
              <span>Trained Model</span>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
          paddingTop: '12px',
          borderTop: '1px solid #292929'
        }}>
          <span style={{ fontSize: '11px', color: '#777777', flex: 1, minWidth: '200px' }}>
            Model estimate based on historical listings; actual sale prices vary with condition and negotiation.
          </span>

          {onAskAiAboutValuation && (
            <button
              type="button"
              onClick={handleAskAi}
              className="btn-secondary"
              style={{
                padding: '6px 12px',
                fontSize: '12px',
                color: '#F5F5F5',
                borderColor: 'rgba(255, 23, 68, 0.35)'
              }}
            >
              <span>Analyze comps</span>
              <ArrowRight size={13} color="#FF1744" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
