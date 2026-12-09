import React from 'react';
import { User, Building2, Copy, Check } from 'lucide-react';
import PredictionCard from './PredictionCard';
import PropertyMap from '../map/PropertyMap';

function FormattedContent({ content }) {
  if (!content) return null;

  const lines = String(content).split('\n');
  const elements = [];
  let inList = false;
  let listItems = [];
  let tableRows = [];
  let inTable = false;

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul_${elements.length}`} style={{ paddingLeft: '18px', margin: '8px 0', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {listItems.map((item, idx) => (
            <li key={idx} style={{ color: '#F5F5F5', lineHeight: 1.55 }}>
              {renderFormattedInline(item)}
            </li>
          ))}
        </ul>
      );
      listItems = [];
      inList = false;
    }
  };

  const flushTable = () => {
    if (tableRows.length > 0) {
      elements.push(
        <div key={`table_${elements.length}`} style={{ overflowX: 'auto', margin: '12px 0' }}>
          <table style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12.5px',
            background: '#111111',
            borderRadius: '8px',
            overflow: 'hidden',
            border: '1px solid #292929'
          }}>
            <tbody>
              {tableRows.map((row, rIdx) => {
                const cells = row.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
                const isHeader = rIdx === 0;
                return (
                  <tr key={rIdx} style={{
                    background: isHeader ? '#1C1C1C' : (rIdx % 2 === 0 ? 'rgba(255, 255, 255, 0.015)' : 'transparent'),
                    borderBottom: '1px solid #292929'
                  }}>
                    {cells.map((cell, cIdx) => (
                      <td key={cIdx} style={{
                        padding: '8px 10px',
                        fontWeight: isHeader ? 600 : 400,
                        color: isHeader ? '#F5F5F5' : '#B3B3B3'
                      }}>
                        {renderFormattedInline(cell.trim())}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
      tableRows = [];
      inTable = false;
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (trimmed.includes('---')) return;
      flushList();
      inTable = true;
      tableRows.push(trimmed);
      return;
    } else if (inTable) {
      flushTable();
    }

    if (trimmed.startsWith('* ') || trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
      inList = true;
      listItems.push(trimmed.replace(/^(\* |- |• )/, ''));
      return;
    } else if (inList) {
      flushList();
    }

    if (!trimmed) {
      elements.push(<div key={`br_${index}`} style={{ height: '6px' }} />);
      return;
    }

    elements.push(
      <p key={`p_${index}`} style={{ margin: '4px 0', color: '#F5F5F5' }}>
        {renderFormattedInline(trimmed)}
      </p>
    );
  });

  flushList();
  flushTable();

  return <>{elements}</>;
}

function renderFormattedInline(text) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx} style={{ color: '#FFFFFF', fontWeight: 600 }}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function MessageBubble({
  message,
  onSelectSuggestion,
  onAskAiAboutValuation
}) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="animate-fade-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: '20px',
        width: '100%'
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
        maxWidth: isUser ? '82%' : '100%',
        width: isUser ? 'auto' : '100%',
        flexDirection: isUser ? 'row-reverse' : 'row'
      }}>
        {/* Minimal Avatar */}
        <div style={{
          width: '30px',
          height: '30px',
          borderRadius: '8px',
          background: isUser ? '#1C1C1C' : '#171717',
          border: isUser ? '1px solid #292929' : '1px solid rgba(255, 23, 68, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: '2px'
        }}>
          {isUser ? <User size={14} color="#B3B3B3" /> : <Building2 size={14} color="#FF1744" />}
        </div>

        {/* Message Body & Attachments */}
        <div style={{ flex: isUser ? 'initial' : 1, minWidth: 0 }}>
          <div style={{
            background: isUser ? '#1C1C1C' : '#171717',
            border: '1px solid #292929',
            color: '#F5F5F5',
            padding: isUser ? '11px 15px' : '14px 36px 14px 16px',
            borderRadius: isUser ? '12px 12px 4px 12px' : '4px 12px 12px 12px',
            fontSize: '14px',
            lineHeight: 1.6,
            position: 'relative'
          }}>
            <FormattedContent content={message.content} />

            {!isUser && (
              <button
                type="button"
                onClick={handleCopy}
                title="Copy response"
                aria-label="Copy response"
                style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  background: 'transparent',
                  border: 'none',
                  color: copied ? '#22C55E' : '#777777',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px',
                  display: 'flex'
                }}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
              </button>
            )}
          </div>

          {/* Embedded Valuation Card */}
          {message.prediction && (
            <PredictionCard
              prediction={message.prediction}
              propertyDetails={message.property_details || message.prediction}
              predictionType={message.prediction?.prediction_type}
              onAskAiAboutValuation={onAskAiAboutValuation}
            />
          )}

          {/* Interactive Property & Nearby Amenities Map - appears together with the price card */}
          {Boolean(message.prediction && message.map && message.map.center) && (
            <div style={{ marginTop: '12px', width: '100%' }}>
              <PropertyMap mapData={message.map} />
            </div>
          )}

          {/* Suggestion Chips */}
          {message.suggestions && message.suggestions.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '7px', marginTop: '10px' }}>
              {message.suggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectSuggestion && onSelectSuggestion(suggestion)}
                  style={{
                    background: '#171717',
                    color: '#B3B3B3',
                    border: '1px solid #292929',
                    borderRadius: '8px',
                    padding: '6px 11px',
                    fontSize: '12px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#1C1C1C';
                    e.currentTarget.style.borderColor = 'rgba(255, 23, 68, 0.45)';
                    e.currentTarget.style.color = '#F5F5F5';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#171717';
                    e.currentTarget.style.borderColor = '#292929';
                    e.currentTarget.style.color = '#B3B3B3';
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <div style={{
            fontSize: '11px',
            color: '#777777',
            marginTop: '5px',
            textAlign: isUser ? 'right' : 'left'
          }}>
            {message.timestamp || 'Just now'}
          </div>
        </div>
      </div>
    </div>
  );
}
