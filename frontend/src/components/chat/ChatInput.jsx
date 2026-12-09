import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowUp, Mic, MicOff, MapPin, ChevronDown, AlertCircle
} from 'lucide-react';
import { FEATURED_LOCALITIES } from '../../constants/localities';
import { createSpeechSession } from '../../services/speechRecognition';

export default function ChatInput({
  onSendMessage,
  isLoading,
  placeholder = "Describe a property (e.g. 3 BHK flat in Gachibowli, 1650 sqft)..."
}) {
  const [input, setInput] = useState('');
  const [interimText, setInterimText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState(null);
  const [selectedLocality, setSelectedLocality] = useState('');
  const [showLocalityMenu, setShowLocalityMenu] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const localityWrapperRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input, interimText]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.dispose();
        recognitionRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!showLocalityMenu) return;
    const handleOutside = (e) => {
      if (localityWrapperRef.current && !localityWrapperRef.current.contains(e.target)) {
        setShowLocalityMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [showLocalityMenu]);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    let textToSend = (input + (interimText ? ' ' + interimText : '')).trim();
    if (!textToSend) return;
    if (isLoading) return;

    if (selectedLocality && !textToSend.toLowerCase().includes(selectedLocality.toLowerCase())) {
      textToSend = `[Locality: ${selectedLocality}] ${textToSend}`;
    }

    if (recognitionRef.current) {
      recognitionRef.current.dispose();
      recognitionRef.current = null;
      setIsListening(false);
    }

    onSendMessage(textToSend);
    setInput('');
    setInterimText('');
    setSpeechError(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError("Voice input is not supported in this browser. Try Chrome or Edge.");
      setTimeout(() => setSpeechError(null), 5000);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      setSpeechError(null);
      const session = createSpeechSession({
        onInterim: (text) => setInterimText(text),
        onFinal: (text) => {
          setInput((prev) => (prev ? prev + ' ' + text : text));
          setInterimText('');
        },
        onError: (err) => {
          setSpeechError(err);
          setIsListening(false);
          setTimeout(() => setSpeechError(null), 6000);
        },
        onEnd: () => {
          setIsListening(false);
        }
      });
      recognitionRef.current = session;
      session.start();
      setIsListening(true);
    } catch {
      setSpeechError("Unable to start microphone. Please check browser permissions.");
      setIsListening(false);
      setTimeout(() => setSpeechError(null), 5000);
    }
  };

  const displayValue = input + (interimText ? (input ? ' ' : '') + interimText : '');
  const canSend = Boolean((input.trim() || interimText.trim()) && !isLoading);

  return (
    <div style={{ maxWidth: '780px', margin: '0 auto', width: '100%' }}>
      {speechError && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(239, 68, 68, 0.12)',
          border: '1px solid rgba(239, 68, 68, 0.35)',
          borderRadius: '8px',
          padding: '8px 12px',
          marginBottom: '8px',
          color: '#F5F5F5',
          fontSize: '12px'
        }}>
          <AlertCircle size={14} color="#EF4444" />
          <span>{speechError}</span>
        </div>
      )}

      {/* Composer Surface */}
      <div style={{
        background: '#1C1C1C',
        border: `1px solid ${isFocused ? 'rgba(255, 23, 68, 0.55)' : '#292929'}`,
        borderRadius: '14px',
        padding: '10px 12px 10px 14px',
        boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
        transition: 'border-color 0.16s ease',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        {/* Prompt Input */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={displayValue}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onChange={(e) => {
            recognitionRef.current?.dispose();
            recognitionRef.current = null;
            setIsListening(false);
            setInterimText('');
            setInput(e.target.value);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={{
            width: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#F5F5F5',
            fontSize: '14px',
            lineHeight: 1.5,
            resize: 'none',
            maxHeight: '120px',
            padding: '2px 0'
          }}
        />

        {/* Bottom Controls Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          {/* Locality Context Selector */}
          <div ref={localityWrapperRef} style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowLocalityMenu(!showLocalityMenu)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 9px',
                borderRadius: '6px',
                background: selectedLocality ? 'rgba(255, 23, 68, 0.12)' : '#171717',
                border: selectedLocality ? '1px solid rgba(255, 23, 68, 0.35)' : '1px solid #292929',
                color: selectedLocality ? '#FF1744' : '#B3B3B3',
                fontSize: '11.5px',
                fontWeight: 500,
                cursor: 'pointer'
              }}
            >
              <MapPin size={12} color={selectedLocality ? '#FF1744' : '#777777'} />
              <span>{selectedLocality || 'Hyderabad'}</span>
              <ChevronDown size={11} color="#777777" />
            </button>

            {showLocalityMenu && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 'calc(100% + 6px)',
                  left: 0,
                  background: '#171717',
                  border: '1px solid #292929',
                  borderRadius: '10px',
                  boxShadow: '0 12px 32px rgba(0, 0, 0, 0.85)',
                  padding: '6px',
                  zIndex: 100,
                  width: '230px',
                  maxHeight: '220px',
                  overflowY: 'auto'
                }}
              >
                <div
                  onClick={() => { setSelectedLocality(''); setShowLocalityMenu(false); }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: !selectedLocality ? '#FF1744' : '#B3B3B3',
                    cursor: 'pointer',
                    background: !selectedLocality ? 'rgba(255, 23, 68, 0.1)' : 'transparent'
                  }}
                >
                  All Hyderabad Localities
                </div>
                {FEATURED_LOCALITIES.map(loc => (
                  <div
                    key={loc}
                    onClick={() => { setSelectedLocality(loc); setShowLocalityMenu(false); }}
                    style={{
                      padding: '6px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      color: selectedLocality === loc ? '#FF1744' : '#F5F5F5',
                      cursor: 'pointer',
                      background: selectedLocality === loc ? 'rgba(255, 23, 68, 0.1)' : 'transparent'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = '#1C1C1C'}
                    onMouseLeave={(e) => {
                      if (selectedLocality !== loc) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    {loc}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Buttons: Voice + Send */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <button
              type="button"
              onClick={toggleListening}
              title={isListening ? "Stop listening" : "Voice input (en-IN)"}
              aria-label={isListening ? "Stop listening" : "Start voice input"}
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: isListening ? 'rgba(239, 68, 68, 0.18)' : '#171717',
                border: isListening ? '1px solid #EF4444' : '1px solid #292929',
                color: isListening ? '#EF4444' : '#B3B3B3',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                position: 'relative',
                transition: 'all 0.15s'
              }}
            >
              {isListening ? (
                <>
                  <MicOff size={15} />
                  <span style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#EF4444',
                    animation: 'pulseGlow 1s infinite'
                  }} />
                </>
              ) : (
                <Mic size={15} />
              )}
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSend}
              aria-label="Send message"
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: canSend ? '#FF1744' : '#171717',
                border: canSend ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid #292929',
                color: canSend ? '#FFFFFF' : '#525252',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: canSend ? 'pointer' : 'not-allowed',
                transition: 'all 0.15s'
              }}
            >
              <ArrowUp size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Discreet Valuation Disclaimer */}
      <div style={{
        textAlign: 'center',
        fontSize: '11px',
        color: '#777777',
        marginTop: '7px'
      }}>
        Model-based estimates using Hyderabad market listings. Not a certified appraisal.
      </div>
    </div>
  );
}
