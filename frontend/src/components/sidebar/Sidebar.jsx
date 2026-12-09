import React, { useState, useMemo } from 'react';
import {
  Building2, Plus, MessageSquare, Calculator, Search,
  Trash2, Edit2, Check, X, SlidersHorizontal, ChevronRight, PanelLeftClose, Network
} from 'lucide-react';

export default function Sidebar({
  activeView, // 'chat' | 'predictor'
  onSelectView,
  sessions,
  currentSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onRenameSession,
  onOpenSettings,
  backendStatus = 'online',
  isMobileOpen = false,
  onCloseMobile,
  isDesktopCollapsed = false,
  onToggleDesktopCollapse
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingSessionId, setEditingSessionId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const q = searchQuery.toLowerCase();
    return sessions.filter(session => session.title.toLowerCase().includes(q));
  }, [sessions, searchQuery]);

  // Compute date buckets stably without impure calls during render
  const grouped = useMemo(() => {
    const oneDay = 24 * 60 * 60 * 1000;
    const sevenDays = 7 * oneDay;
    const latestTs = sessions.reduce((max, s) => Math.max(max, s.updatedAt || s.createdAt || 0), 0);
    const refTime = latestTs || 0;

    const buckets = { today: [], previous7Days: [], older: [] };
    filteredSessions.forEach(session => {
      const time = session.updatedAt || session.createdAt || refTime;
      const diff = Math.max(0, refTime - time);
      if (diff < oneDay) {
        buckets.today.push(session);
      } else if (diff < sevenDays) {
        buckets.previous7Days.push(session);
      } else {
        buckets.older.push(session);
      }
    });
    return buckets;
  }, [filteredSessions, sessions]);

  const handleStartRename = (e, session) => {
    e.stopPropagation();
    setConfirmDeleteId(null);
    setEditingSessionId(session.id);
    setEditTitle(session.title);
  };

  const handleSaveRename = (e, sessionId) => {
    e.stopPropagation();
    if (editTitle.trim()) {
      onRenameSession(sessionId, editTitle.trim());
    }
    setEditingSessionId(null);
  };

  const handleCancelRename = (e) => {
    e.stopPropagation();
    setEditingSessionId(null);
  };

  const statusMeta = backendStatus === 'online'
    ? { dot: '#22C55E', text: 'Online', bg: 'rgba(34, 197, 94, 0.12)', border: 'rgba(34, 197, 94, 0.28)' }
    : backendStatus === 'checking'
      ? { dot: '#3B82F6', text: 'Connecting', bg: 'rgba(59, 130, 246, 0.12)', border: 'rgba(59, 130, 246, 0.28)' }
      : { dot: '#F59E0B', text: 'Offline', bg: 'rgba(245, 158, 11, 0.12)', border: 'rgba(245, 158, 11, 0.28)' };

  return (
    <>
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(8, 8, 8, 0.78)',
            backdropFilter: 'blur(6px)',
            zIndex: 45
          }}
        />
      )}

      <aside
        className={`app-sidebar${isMobileOpen ? ' is-mobile-open' : ''}${isDesktopCollapsed ? ' is-desktop-collapsed' : ''}`}
      >
        {/* Brand Header */}
        <div style={{
          padding: '16px 14px 14px 16px',
          borderBottom: '1px solid #292929',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: '#FF1744',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <Building2 size={17} color="#FFFFFF" strokeWidth={2.2} />
            </div>

            <div>
              <div style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontSize: '16px',
                letterSpacing: '-0.02em',
                color: '#F5F5F5',
                lineHeight: 1.15
              }}>
                PropGPT
              </div>
              <div style={{ fontSize: '11px', color: '#777777', lineHeight: 1.2 }}>
                Hyderabad Valuation
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            {onToggleDesktopCollapse && (
              <button
                type="button"
                onClick={onToggleDesktopCollapse}
                title="Collapse sidebar (Ctrl+B)"
                aria-label="Collapse sidebar"
                className="desktop-collapse-btn"
                style={{
                  background: 'transparent',
                  border: '1px solid transparent',
                  borderRadius: '6px',
                  color: '#777777',
                  cursor: 'pointer',
                  padding: '5px',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#171717';
                  e.currentTarget.style.borderColor = '#292929';
                  e.currentTarget.style.color = '#F5F5F5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.borderColor = 'transparent';
                  e.currentTarget.style.color = '#777777';
                }}
              >
                <PanelLeftClose size={16} />
              </button>
            )}

            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
                className="mobile-close-btn"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#B3B3B3',
                  cursor: 'pointer',
                  padding: '4px'
                }}
              >
                <X size={18} />
              </button>
            )}
          </div>
        </div>

        {/* New Chat Action + Workspace Switcher */}
        <div style={{ padding: '12px 12px 10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            type="button"
            onClick={() => {
              onNewChat();
              if (onCloseMobile) onCloseMobile();
            }}
            className="btn-primary"
            style={{
              width: '100%',
              padding: '9px 14px',
              fontSize: '13px',
              borderRadius: '8px'
            }}
          >
            <Plus size={15} />
            <span>New Valuation</span>
          </button>

          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '4px',
            background: '#171717',
            border: '1px solid #292929',
            borderRadius: '8px',
            padding: '3px'
          }}>
            <button
              type="button"
              onClick={() => {
                onSelectView('chat');
                if (onCloseMobile) onCloseMobile();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '6px 8px',
                borderRadius: '6px',
                border: 'none',
                background: activeView === 'chat' ? '#242424' : 'transparent',
                color: activeView === 'chat' ? '#F5F5F5' : '#777777',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: activeView === 'chat' ? 600 : 500,
                transition: 'all 0.15s ease'
              }}
            >
              <MessageSquare size={13} color={activeView === 'chat' ? '#FF1744' : '#777777'} />
              <span>AI Chat</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSelectView('predictor');
                if (onCloseMobile) onCloseMobile();
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                padding: '6px 8px',
                borderRadius: '6px',
                border: 'none',
                background: activeView === 'predictor' ? '#242424' : 'transparent',
                color: activeView === 'predictor' ? '#F5F5F5' : '#777777',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: activeView === 'predictor' ? 600 : 500,
                transition: 'all 0.15s ease'
              }}
            >
              <Calculator size={13} color={activeView === 'predictor' ? '#FF1744' : '#777777'} />
              <span>Calculator</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div style={{ padding: '0 12px 10px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: '#1C1C1C',
            border: '1px solid #292929',
            borderRadius: '8px',
            padding: '7px 10px'
          }}>
            <Search size={13} color="#777777" />
            <input
              type="text"
              placeholder="Filter history..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#F5F5F5',
                fontSize: '12px',
                outline: 'none',
                width: '100%'
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ background: 'transparent', border: 'none', color: '#777777', cursor: 'pointer', padding: 0, display: 'flex' }}
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* History List */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '2px 8px 10px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 6px',
            fontSize: '10.5px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: '#777777'
          }}>
            <span>History</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>{filteredSessions.length}</span>
          </div>

          {grouped.today.length > 0 && (
            <div>
              <div style={{ fontSize: '10px', color: '#525252', fontWeight: 600, padding: '0 8px 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Today
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {grouped.today.map(session => renderSessionItem(session))}
              </div>
            </div>
          )}

          {grouped.previous7Days.length > 0 && (
            <div>
              <div style={{ fontSize: '10px', color: '#525252', fontWeight: 600, padding: '0 8px 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Previous 7 Days
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {grouped.previous7Days.map(session => renderSessionItem(session))}
              </div>
            </div>
          )}

          {grouped.older.length > 0 && (
            <div>
              <div style={{ fontSize: '10px', color: '#525252', fontWeight: 600, padding: '0 8px 4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Older
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {grouped.older.map(session => renderSessionItem(session))}
              </div>
            </div>
          )}

          {filteredSessions.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '24px 12px',
              color: '#777777',
              fontSize: '12px'
            }}>
              No matching valuations.
            </div>
          )}
        </div>

        {/* Footer: Engine Status & Preferences */}
        <div style={{
          padding: '10px 12px 12px',
          borderTop: '1px solid #292929',
          background: '#0D0D0D',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 10px',
            borderRadius: '8px',
            background: '#141414',
            border: '1px solid #292929'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: statusMeta.dot,
                flexShrink: 0
              }} />
              <span style={{ fontSize: '11.5px', fontWeight: 500, color: '#B3B3B3' }}>
                Valuation Engine
              </span>
            </div>

            <span style={{
              fontSize: '10.5px',
              padding: '2px 7px',
              borderRadius: '4px',
              background: statusMeta.bg,
              color: statusMeta.dot,
              border: `1px solid ${statusMeta.border}`,
              fontWeight: 600
            }}>
              {statusMeta.text}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              if (onCloseMobile) onCloseMobile();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '8px 10px',
              borderRadius: '8px',
              background: 'transparent',
              border: '1px solid transparent',
              color: '#B3B3B3',
              cursor: 'pointer',
              fontSize: '12.5px',
              fontWeight: 500,
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#171717';
              e.currentTarget.style.color = '#F5F5F5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#B3B3B3';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <SlidersHorizontal size={14} color="#777777" />
              <span>Preferences</span>
            </div>
            <ChevronRight size={14} color="#777777" />
          </button>

          <a
            href="/sitemap.html"
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 10px',
              borderRadius: '8px',
              color: '#777777',
              textDecoration: 'none',
              fontSize: '12px',
              fontWeight: 500,
              transition: 'all 0.15s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#171717';
              e.currentTarget.style.color = '#F5F5F5';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = '#777777';
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Network size={13} />
              <span>Site Map</span>
            </div>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px' }}>/sitemap</span>
          </a>
        </div>
      </aside>
    </>
  );

  function renderSessionItem(session) {
    const isActive = session.id === currentSessionId && activeView === 'chat';
    const isEditing = editingSessionId === session.id;
    const isConfirmingDelete = confirmDeleteId === session.id;

    return (
      <div
        key={session.id}
        className={`session-row ${isActive ? 'is-active' : ''}`}
        onClick={() => {
          if (!isEditing && !isConfirmingDelete) {
            onSelectSession(session.id);
            if (onCloseMobile) onCloseMobile();
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '6px',
          padding: '8px 10px',
          borderRadius: '8px',
          background: isActive ? '#171717' : 'transparent',
          border: isActive ? '1px solid #292929' : '1px solid transparent',
          borderLeft: isActive ? '2px solid #FF1744' : '2px solid transparent',
          cursor: 'pointer',
          transition: 'background-color 0.15s ease'
        }}
        onMouseEnter={(e) => {
          if (!isActive) e.currentTarget.style.background = '#141414';
        }}
        onMouseLeave={(e) => {
          if (!isActive) e.currentTarget.style.background = 'transparent';
          if (isConfirmingDelete) setConfirmDeleteId(null);
        }}
      >
        {isEditing ? (
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '4px', width: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveRename(e, session.id);
                if (e.key === 'Escape') handleCancelRename(e);
              }}
              style={{
                flex: 1,
                background: '#1C1C1C',
                border: '1px solid #FF1744',
                borderRadius: '4px',
                padding: '3px 6px',
                color: '#F5F5F5',
                fontSize: '12px',
                outline: 'none'
              }}
            />
            <button
              type="button"
              onClick={(e) => handleSaveRename(e, session.id)}
              style={{ background: '#22C55E', border: 'none', color: '#FFFFFF', borderRadius: '4px', padding: '4px', cursor: 'pointer', display: 'flex' }}
            >
              <Check size={12} />
            </button>
            <button
              type="button"
              onClick={handleCancelRename}
              style={{ background: 'transparent', border: 'none', color: '#777777', padding: '4px', cursor: 'pointer', display: 'flex' }}
            >
              <X size={12} />
            </button>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', flex: 1 }}>
              <span style={{
                fontSize: '12.5px',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? '#F5F5F5' : '#B3B3B3',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}>
                {session.title}
              </span>
              {session.propertyType && (
                <span style={{ fontSize: '10px', color: '#777777' }}>
                  {session.propertyType}
                </span>
              )}
            </div>

            <div className="session-row-actions" style={{ display: 'flex', alignItems: 'center', gap: '2px', flexShrink: 0 }}>
              {isConfirmingDelete ? (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(null);
                      onDeleteSession(session.id);
                    }}
                    title="Confirm delete"
                    style={{
                      background: '#EF4444',
                      border: 'none',
                      color: '#FFFFFF',
                      padding: '3px 6px',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      fontSize: '10px',
                      fontWeight: 600
                    }}
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(null);
                    }}
                    title="Cancel"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#777777',
                      padding: '3px',
                      cursor: 'pointer',
                      display: 'flex'
                    }}
                  >
                    <X size={11} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => handleStartRename(e, session)}
                    title="Rename"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#777777',
                      padding: '4px',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      display: 'flex'
                    }}
                  >
                    <Edit2 size={11} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmDeleteId(session.id);
                    }}
                    title="Delete"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#777777',
                      padding: '4px',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      display: 'flex'
                    }}
                  >
                    <Trash2 size={11} />
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    );
  }
}
