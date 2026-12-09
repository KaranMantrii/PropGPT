import React, { useState } from 'react';
import {
  Building, Home, Key, AlertTriangle, RefreshCw, MessageSquare, ArrowRight, Menu, PanelLeftOpen
} from 'lucide-react';
import { FEATURED_LOCALITIES, LOCALITIES } from '../../constants/localities';
import { predictFlat, predictHouse, predictRent } from '../../services/plumberApi';
import PredictionResultPanel from './PredictionResultPanel';
import ValuationLoader from '../common/ValuationLoader';

const inputControlStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '8px',
  background: '#1C1C1C',
  border: '1px solid #292929',
  color: '#F5F5F5',
  fontSize: '13px',
  outline: 'none'
};

const fieldLabelStyle = {
  display: 'block',
  fontSize: '12px',
  fontWeight: 600,
  color: '#B3B3B3',
  marginBottom: '6px'
};

export default function ManualPredictionForm({
  onAskAiInstead,
  onOpenMobileMenu,
  isDesktopSidebarCollapsed = false,
  onExpandDesktopSidebar,
  onSwitchToChat
}) {
  const [activeTab, setActiveTab] = useState('flat'); // 'flat' | 'house' | 'rent'

  const [formData, setFormData] = useState({
    locality: 'Kokapet',
    area: 1650,
    bhk: 3,
    bathrooms: 3,
    balconies: 2,
    furnishing: 'Semi-Furnished',
    area_source: 'Super',
    transaction: 'Resale',
    ownership: 'Freehold',
    facing: 'East',
    property_floor: 5,
    total_floors: 14
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setResult(null);
    setError(null);
    if (tab === 'house') {
      setFormData((prev) => ({
        ...prev,
        area: 2800,
        bhk: 4,
        property_floor: 1,
        total_floors: 2
      }));
    } else if (tab === 'rent') {
      setFormData((prev) => ({
        ...prev,
        area: 1350,
        bhk: 2,
        property_floor: 4,
        total_floors: 10
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        area: 1650,
        bhk: 3
      }));
    }
  };

  const handleClear = () => {
    setError(null);
    setResult(null);
    if (activeTab === 'house') {
      setFormData({
        locality: 'Kokapet',
        area: 2400,
        bhk: 3,
        bathrooms: 3,
        balconies: 1,
        furnishing: 'Semi-Furnished',
        area_source: 'Super',
        transaction: 'Resale',
        ownership: 'Freehold',
        facing: 'East',
        property_floor: 1,
        total_floors: 2
      });
    } else if (activeTab === 'rent') {
      setFormData({
        locality: 'Gachibowli',
        area: 1200,
        bhk: 2,
        bathrooms: 2,
        balconies: 1,
        furnishing: 'Semi-Furnished',
        area_source: 'Super',
        transaction: 'Resale',
        ownership: 'Freehold',
        facing: 'East',
        property_floor: 3,
        total_floors: 8
      });
    } else {
      setFormData({
        locality: 'Kokapet',
        area: 1650,
        bhk: 3,
        bathrooms: 3,
        balconies: 2,
        furnishing: 'Semi-Furnished',
        area_source: 'Super',
        transaction: 'Resale',
        ownership: 'Freehold',
        facing: 'East',
        property_floor: 5,
        total_floors: 14
      });
    }
  };

  const handleAskAi = () => {
    if (onAskAiInstead) {
      const typeLabel = activeTab === 'house' ? 'Independent House' : activeTab === 'rent' ? 'Rental Apartment' : 'Flat Purchase';
      const prompt = `Estimate the price of a ${formData.bhk} BHK ${typeLabel} in ${formData.locality}, ${formData.area} sq.ft, ${formData.furnishing}.`;
      onAskAiInstead(prompt);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (!formData.locality) {
      setError("Please select a valid Hyderabad locality.");
      setLoading(false);
      return;
    }

    if (!formData.area || formData.area <= 100) {
      setError("Area must be greater than 100 sq.ft.");
      setLoading(false);
      return;
    }

    try {
      let response;
      const payload = { ...formData, session_id: `manual_${crypto.randomUUID()}` };
      if (activeTab === 'flat') {
        response = await predictFlat(payload);
      } else if (activeTab === 'house') {
        response = await predictHouse(payload);
      } else {
        response = await predictRent(payload);
      }
      setResult(response);
    } catch (err) {
      console.warn("Manual prediction failed:", err);
      setResult(null);
      setError(err.message || 'Unable to generate an estimate. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Unified Top Workspace Header */}
      <header className="chat-header" style={{
        height: '56px',
        padding: '0 20px',
        borderBottom: '1px solid #292929',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#0D0D0D',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="mobile-hamburger-btn"
              aria-label="Open navigation"
              style={{
                background: '#1C1C1C',
                border: '1px solid #292929',
                borderRadius: '8px',
                padding: '6px',
                color: '#F5F5F5',
                cursor: 'pointer'
              }}
            >
              <Menu size={17} />
            </button>
          )}
          {isDesktopSidebarCollapsed && onExpandDesktopSidebar && (
            <button
              type="button"
              onClick={onExpandDesktopSidebar}
              className="desktop-expand-btn btn-secondary"
              title="Expand sidebar (Ctrl+B)"
              aria-label="Expand sidebar"
              style={{
                padding: '6px',
                borderRadius: '8px',
                color: '#B3B3B3'
              }}
            >
              <PanelLeftOpen size={16} />
            </button>
          )}
          <span style={{
            fontFamily: 'var(--font-heading)',
            fontSize: '14px',
            fontWeight: 600,
            color: '#F5F5F5'
          }}>
            Property Price Calculator
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={handleAskAi}
            className="btn-secondary"
            style={{ padding: '6px 12px', fontSize: '12px' }}
          >
            <MessageSquare size={13} color="#FF1744" />
            <span>Ask AI Instead</span>
          </button>
          {onSwitchToChat && (
            <button
              type="button"
              onClick={onSwitchToChat}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12px' }}
            >
              <span>Back to Chat</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div style={{
        maxWidth: '820px',
        width: '100%',
        margin: '0 auto',
        padding: '28px 20px 64px',
        flex: 1
      }}>
        {result ? (
          <PredictionResultPanel
            result={result}
            formData={formData}
            activeTab={activeTab}
            onModifyInputs={() => setResult(null)}
            onAskAiAboutResult={onAskAiInstead}
          />
        ) : (
          <>
            {/* Concise Page Title */}
            <div style={{ marginBottom: '20px' }}>
              <h1 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '22px',
                fontWeight: 700,
                color: '#F5F5F5',
                marginBottom: '4px'
              }}>
                Structured Property Valuation
              </h1>
              <p style={{ fontSize: '13.5px', color: '#B3B3B3' }}>
                Select a property category and enter specifications to compute a trained model valuation.
              </p>
            </div>

            {/* Form Card */}
            <div style={{
              background: '#171717',
              border: '1px solid #292929',
              borderRadius: '14px',
              padding: '24px'
            }}>
              {/* 3-Tab Segmented Switcher */}
              <div className="manual-type-tabs" style={{
                display: 'flex',
                background: '#111111',
                padding: '4px',
                borderRadius: '10px',
                border: '1px solid #292929',
                marginBottom: '24px',
                gap: '4px'
              }}>
                {[
                  { id: 'flat', label: 'Flat Purchase', icon: Building },
                  { id: 'house', label: 'Independent House', icon: Home },
                  { id: 'rent', label: 'Monthly Rental', icon: Key }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabChange(tab.id)}
                      style={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '7px',
                        padding: '10px 12px',
                        borderRadius: '7px',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: active ? '#FF1744' : 'transparent',
                        color: active ? '#FFFFFF' : '#B3B3B3',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <Icon size={15} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Error Notification */}
              {error && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '11px 14px',
                  borderRadius: '8px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.35)',
                  color: '#F5F5F5',
                  fontSize: '13px',
                  marginBottom: '20px'
                }}>
                  <AlertTriangle size={15} color="#EF4444" />
                  <span>{error}</span>
                </div>
              )}

              {/* 2-Column Form */}
              <form onSubmit={handleSubmit}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                  gap: '20px',
                  marginBottom: '24px'
                }}>
                  {/* Column 1 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label htmlFor="manual-locality" style={fieldLabelStyle}>
                        Hyderabad Locality <span style={{ color: '#FF1744' }}>*</span>
                      </label>
                      <select
                        id="manual-locality"
                        value={formData.locality}
                        onChange={(e) => handleInputChange('locality', e.target.value)}
                        style={{ ...inputControlStyle, cursor: 'pointer' }}
                      >
                        <optgroup label="Featured Corridors">
                          {FEATURED_LOCALITIES.map((loc) => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </optgroup>
                        <optgroup label="All Registered Localities">
                          {LOCALITIES.map((loc) => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label htmlFor="manual-area" style={{ fontSize: '12px', fontWeight: 600, color: '#B3B3B3' }}>
                          Built-up Area (sq.ft) <span style={{ color: '#FF1744' }}>*</span>
                        </label>
                        <span style={{ fontSize: '12px', color: '#F5F5F5', fontFamily: 'var(--font-mono)' }}>
                          {formData.area} sq.ft
                        </span>
                      </div>
                      <input
                        id="manual-area"
                        type="number"
                        min="200"
                        max="15000"
                        step="50"
                        value={formData.area}
                        onChange={(e) => handleInputChange('area', Number(e.target.value))}
                        style={inputControlStyle}
                      />
                    </div>

                    <div>
                      <label style={fieldLabelStyle}>
                        Bedrooms (BHK) <span style={{ color: '#FF1744' }}>*</span>
                      </label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {[1, 2, 3, 4, 5].map((bhkNum) => (
                          <button
                            key={bhkNum}
                            type="button"
                            onClick={() => handleInputChange('bhk', bhkNum)}
                            style={{
                              flex: 1,
                              padding: '9px 0',
                              borderRadius: '8px',
                              border: formData.bhk === bhkNum ? '1px solid #FF1744' : '1px solid #292929',
                              background: formData.bhk === bhkNum ? 'rgba(255, 23, 68, 0.14)' : '#1C1C1C',
                              color: formData.bhk === bhkNum ? '#FFFFFF' : '#B3B3B3',
                              fontWeight: formData.bhk === bhkNum ? 600 : 500,
                              fontSize: '13px',
                              cursor: 'pointer',
                              transition: 'all 0.15s'
                            }}
                          >
                            {bhkNum}{bhkNum >= 5 ? '+' : ''}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label htmlFor="manual-bath" style={fieldLabelStyle}>
                          Bathrooms
                        </label>
                        <select
                          id="manual-bath"
                          value={formData.bathrooms}
                          onChange={(e) => handleInputChange('bathrooms', Number(e.target.value))}
                          style={inputControlStyle}
                        >
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <option key={num} value={num}>{num} Bathroom{num > 1 ? 's' : ''}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="manual-balc" style={fieldLabelStyle}>
                          Balconies
                        </label>
                        <select
                          id="manual-balc"
                          value={formData.balconies}
                          onChange={(e) => handleInputChange('balconies', Number(e.target.value))}
                          style={inputControlStyle}
                        >
                          {[0, 1, 2, 3, 4].map((num) => (
                            <option key={num} value={num}>{num} Balcon{num === 1 ? 'y' : 'ies'}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Column 2 */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={fieldLabelStyle}>
                        Furnishing Status
                      </label>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        {['Unfurnished', 'Semi-Furnished', 'Furnished'].map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => handleInputChange('furnishing', f)}
                            style={{
                              flex: 1,
                              padding: '9px 6px',
                              borderRadius: '8px',
                              border: formData.furnishing === f ? '1px solid #FF1744' : '1px solid #292929',
                              background: formData.furnishing === f ? 'rgba(255, 23, 68, 0.14)' : '#1C1C1C',
                              color: formData.furnishing === f ? '#FFFFFF' : '#B3B3B3',
                              fontWeight: formData.furnishing === f ? 600 : 500,
                              fontSize: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.15s'
                            }}
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label htmlFor="manual-tx" style={fieldLabelStyle}>
                          Transaction Type
                        </label>
                        <select
                          id="manual-tx"
                          value={formData.transaction}
                          onChange={(e) => handleInputChange('transaction', e.target.value)}
                          style={inputControlStyle}
                        >
                          <option value="Resale">Resale</option>
                          <option value="New Property">New Property</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="manual-area-src" style={fieldLabelStyle}>
                          Area Basis
                        </label>
                        <select
                          id="manual-area-src"
                          value={formData.area_source}
                          onChange={(e) => handleInputChange('area_source', e.target.value)}
                          style={inputControlStyle}
                        >
                          <option value="Super">Super Built-up</option>
                          <option value="Carpet">Carpet Area</option>
                        </select>
                      </div>
                    </div>

                    {activeTab === 'house' && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label htmlFor="manual-facing" style={fieldLabelStyle}>
                            Facing Direction
                          </label>
                          <select
                            id="manual-facing"
                            value={formData.facing}
                            onChange={(e) => handleInputChange('facing', e.target.value)}
                            style={inputControlStyle}
                          >
                            {['East', 'North', 'West', 'South', 'North-East', 'North-West'].map(dir => (
                              <option key={dir} value={dir}>{dir}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label htmlFor="manual-ownership" style={fieldLabelStyle}>
                            Ownership
                          </label>
                          <select
                            id="manual-ownership"
                            value={formData.ownership}
                            onChange={(e) => handleInputChange('ownership', e.target.value)}
                            style={inputControlStyle}
                          >
                            <option value="Freehold">Freehold</option>
                            <option value="Leasehold">Leasehold</option>
                            <option value="Power of Attorney">Power of Attorney</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {(activeTab === 'house' || activeTab === 'rent') && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        <div>
                          <label htmlFor="manual-floor" style={fieldLabelStyle}>
                            Property Floor
                          </label>
                          <input
                            id="manual-floor"
                            type="number"
                            min="0"
                            max="60"
                            value={formData.property_floor}
                            onChange={(e) => handleInputChange('property_floor', Number(e.target.value))}
                            style={inputControlStyle}
                          />
                        </div>

                        <div>
                          <label htmlFor="manual-total-floors" style={fieldLabelStyle}>
                            Total Floors
                          </label>
                          <input
                            id="manual-total-floors"
                            type="number"
                            min="1"
                            max="60"
                            value={formData.total_floors}
                            onChange={(e) => handleInputChange('total_floors', Number(e.target.value))}
                            style={inputControlStyle}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {loading && (
                  <div style={{ marginBottom: '18px' }}>
                    <ValuationLoader mode="calculator" />
                  </div>
                )}

                {/* Actions Footer */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  borderTop: '1px solid #292929',
                  paddingTop: '18px',
                  flexWrap: 'wrap'
                }}>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="btn-secondary"
                    style={{ padding: '10px 18px', fontSize: '13px' }}
                  >
                    Reset
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary"
                    style={{
                      flex: 1,
                      minWidth: '220px',
                      padding: '11px 24px',
                      fontSize: '13.5px',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      opacity: loading ? 0.7 : 1
                    }}
                  >
                    {loading ? (
                      <>
                        <RefreshCw size={15} className="animate-spin" />
                        <span>Calculating Valuation...</span>
                      </>
                    ) : (
                      <>
                        <span>Calculate Valuation</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
