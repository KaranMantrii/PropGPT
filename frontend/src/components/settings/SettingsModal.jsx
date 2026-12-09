import React, { useState } from 'react';
import {
  X, SlidersHorizontal, Mic, IndianRupee, Trash2, Check
} from 'lucide-react';
import { getPreferences, savePreferences, clearAllSessions } from '../../services/chatStorage';

export default function SettingsModal({
  onClose,
  onClearHistory,
  totalSessions = 1
}) {
  const [prefs, setPrefs] = useState(() => getPreferences());
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = () => {
    savePreferences(prefs);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 600);
  };

  const handleConfirmClearAll = () => {
    clearAllSessions();
    if (onClearHistory) onClearHistory();
    setConfirmClear(false);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(8, 8, 8, 0.82)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '500px',
          background: '#171717',
          border: '1px solid #292929',
          borderRadius: '16px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.85)',
          overflow: 'hidden',
          animation: 'fadeIn 0.2s ease-out forwards'
        }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '18px 22px',
          borderBottom: '1px solid #292929',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#0D0D0D'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(255, 23, 68, 0.12)',
              border: '1px solid rgba(255, 23, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FF1744'
            }}>
              <SlidersHorizontal size={16} />
            </div>
            <div>
              <h2 style={{ fontSize: '15px', fontWeight: 700, color: '#F5F5F5', margin: 0 }}>
                Preferences
              </h2>
              <span style={{ fontSize: '12px', color: '#777777' }}>
                Display units, voice input, and stored history
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preferences"
            style={{
              background: '#1C1C1C',
              border: '1px solid #292929',
              borderRadius: '8px',
              color: '#B3B3B3',
              padding: '6px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '22px', display: 'flex', flexDirection: 'column', gap: '20px', maxHeight: '70vh', overflowY: 'auto' }}>
          {/* Currency Format */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <IndianRupee size={14} color="#B3B3B3" />
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#F5F5F5' }}>
                Currency Display Format
              </label>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, currencyDisplay: 'inr_crores_lakhs' })}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: prefs.currencyDisplay === 'inr_crores_lakhs' ? '1px solid #FF1744' : '1px solid #292929',
                  background: prefs.currencyDisplay === 'inr_crores_lakhs' ? 'rgba(255, 23, 68, 0.12)' : '#1C1C1C',
                  color: prefs.currencyDisplay === 'inr_crores_lakhs' ? '#F5F5F5' : '#B3B3B3',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                ₹ Crores &amp; Lakhs
              </button>
              <button
                type="button"
                onClick={() => setPrefs({ ...prefs, currencyDisplay: 'standard' })}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: prefs.currencyDisplay === 'standard' ? '1px solid #FF1744' : '1px solid #292929',
                  background: prefs.currencyDisplay === 'standard' ? 'rgba(255, 23, 68, 0.12)' : '#1C1C1C',
                  color: prefs.currencyDisplay === 'standard' ? '#F5F5F5' : '#B3B3B3',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                Full Rupee Amount
              </button>
            </div>
          </div>

          {/* Speech Recognition */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Mic size={14} color="#B3B3B3" />
              <label htmlFor="speech-lang-select" style={{ fontSize: '13px', fontWeight: 600, color: '#F5F5F5' }}>
                Voice Input Language
              </label>
            </div>
            <select
              id="speech-lang-select"
              value={prefs.speechLang}
              onChange={(e) => setPrefs({ ...prefs, speechLang: e.target.value })}
              style={{
                width: '100%',
                background: '#1C1C1C',
                border: '1px solid #292929',
                borderRadius: '8px',
                padding: '10px 12px',
                color: '#F5F5F5',
                fontSize: '13px',
                outline: 'none'
              }}
            >
              <option value="en-IN">Indian English (en-IN) — Recommended</option>
              <option value="en-US">US English (en-US)</option>
            </select>
          </div>

          {/* Conversation History Storage */}
          <div style={{
            padding: '14px 16px',
            borderRadius: '10px',
            background: '#111111',
            border: '1px solid #292929'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 600, color: '#F5F5F5' }}>
                  Saved Valuations
                </div>
                <div style={{ fontSize: '12px', color: '#777777', marginTop: '2px' }}>
                  {totalSessions} conversation{totalSessions === 1 ? '' : 's'} stored locally in your browser
                </div>
              </div>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '7px 12px',
                    borderRadius: '8px',
                    background: 'rgba(239, 68, 68, 0.1)',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    color: '#EF4444',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  <Trash2 size={13} />
                  <span>Clear History</span>
                </button>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="btn-secondary"
                    style={{ padding: '6px 10px', fontSize: '12px' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmClearAll}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '8px',
                      background: '#EF4444',
                      border: 'none',
                      color: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    Confirm Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div style={{
          padding: '14px 22px',
          borderTop: '1px solid #292929',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '10px',
          background: '#0D0D0D'
        }}>
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary"
            style={{ padding: '8px 16px', fontSize: '13px' }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="btn-primary"
            style={{ padding: '8px 18px', fontSize: '13px' }}
          >
            {savedSuccess ? (
              <>
                <Check size={14} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save Preferences</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
