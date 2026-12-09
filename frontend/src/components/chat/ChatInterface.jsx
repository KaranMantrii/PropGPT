import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Trash2, Building2, Menu, Plus, Check, X
} from 'lucide-react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import ChatHomeEmptyState from './ChatHomeEmptyState';
import { sendChatMessage } from '../../services/plumberApi';
import { updateSessionMessages } from '../../services/chatStorage';

export default function ChatInterface({
  session,
  onUpdateSession,
  onNewChat,
  onOpenMobileMenu,
  pendingPrompt,
  onConsumePrompt
}) {
  const [messages, setMessages] = useState(() => session?.messages || []);
  const [isLoading, setIsLoading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);
  const sendingRef = useRef(false);
  const consumedPromptRef = useRef(null);
  const backendSessionRef = useRef(session.backendSessionId || session.id);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(async (text) => {
    if (!text || !text.trim() || sendingRef.current) return;
    sendingRef.current = true;
    const backendSessionId = backendSessionRef.current;

    const userMessage = {
      id: 'user_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    updateSessionMessages(session.id, newMessages);
    setIsLoading(true);

    try {
      const response = await sendChatMessage(backendSessionId, text);

      const predictionData = response.prediction ? {
        predicted_price: response.prediction,
        prediction_type: response.intent || response.prediction_type || (response.property?.intent) || 'flat_price'
      } : null;

      const aiMessage = {
        id: 'ai_' + Date.now(),
        role: 'assistant',
        content: response.reply || response.message || "I have analyzed your property request against Hyderabad micro-market datasets.",
        prediction: predictionData,
        property_details: response.property || response.property_details || (response.conversation_state?.required_fields) || null,
        suggestions: response.suggested_replies || response.suggestions || null,
        map: response.map || null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...newMessages, aiMessage];
      if (mountedRef.current) setMessages(finalMessages);
      updateSessionMessages(session.id, finalMessages);
      if (onUpdateSession) onUpdateSession();
    } catch (err) {
      console.warn("Plumber chat API error:", err);

      const errorMessage = {
        id: 'ai_' + Date.now(),
        role: 'assistant',
        content: `Unable to complete that request: ${err.message || 'Please check that the valuation server is running and try again.'}`,
        prediction: null,
        property_details: null,
        suggestions: [
          text,
          "Estimate price of a 2 BHK in Kukatpally 1200 sqft",
          "What is the average rate in Kokapet?"
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      const finalMessages = [...newMessages, errorMessage];
      if (mountedRef.current) setMessages(finalMessages);
      updateSessionMessages(session.id, finalMessages);
      if (onUpdateSession) onUpdateSession();
    } finally {
      sendingRef.current = false;
      if (mountedRef.current) setIsLoading(false);
    }
  }, [messages, onUpdateSession, session.id]);

  useEffect(() => {
    if (pendingPrompt && consumedPromptRef.current !== pendingPrompt.id) {
      consumedPromptRef.current = pendingPrompt.id;
      handleSendMessage(pendingPrompt.text);
      onConsumePrompt?.();
    }
  }, [pendingPrompt, onConsumePrompt, handleSendMessage]);

  const handleConfirmClearChat = () => {
    if (sendingRef.current) return;
    const resetMessages = [
      {
        id: 'welcome_reset',
        role: 'assistant',
        content: "Conversation cleared. Describe a property in Hyderabad whenever you're ready.",
        suggestions: [
          "3 BHK Flat in Kokapet 1800 sqft",
          "2 BHK Flat in Kukatpally Resale 1200 sqft",
          "4 BHK Villa in Jubilee Hills 3200 sqft",
          "2 BHK Rental in Gachibowli Furnished 1350 sqft"
        ],
        timestamp: 'Just now'
      }
    ];
    setMessages(resetMessages);
    backendSessionRef.current = `session_${crypto.randomUUID()}`;
    updateSessionMessages(session.id, resetMessages, backendSessionRef.current);
    setConfirmClear(false);
    if (onUpdateSession) onUpdateSession();
  };

  const userMessagesCount = messages.filter(m => m.role === 'user').length;
  const isHomeEmptyState = userMessagesCount === 0;

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      width: '100%',
      position: 'relative',
      background: '#111111',
      overflow: 'hidden'
    }}>
      {/* Subtle architectural burgundy top horizon */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '240px',
        background: 'radial-gradient(ellipse 65% 100% at 50% 0%, rgba(106, 0, 63, 0.14) 0%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* Workspace Header */}
      <header className="chat-header" style={{
        height: '56px',
        padding: '0 20px',
        borderBottom: '1px solid #292929',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: '#0D0D0D',
        flexShrink: 0,
        zIndex: 20
      }}>
        <div className="chat-header-left" style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          {onOpenMobileMenu && (
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="mobile-hamburger-btn"
              aria-label="Open navigation"
              style={{
                display: 'none',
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

          <div className="chat-header-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <span style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '14px',
              fontWeight: 600,
              color: '#F5F5F5',
              maxWidth: '340px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
              {session?.title || "Property Valuation"}
            </span>
            <span className="chat-property-tag" style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '6px',
              background: '#171717',
              color: '#B3B3B3',
              border: '1px solid #292929',
              fontWeight: 500
            }}>
              {session?.propertyType || "Valuation"}
            </span>
          </div>
        </div>

        <div className="chat-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={onNewChat}
            className="chat-new-button btn-secondary"
            style={{
              padding: '6px 11px',
              fontSize: '12px',
              borderRadius: '7px'
            }}
          >
            <Plus size={13} color="#FF1744" />
            <span>New</span>
          </button>

          {!isHomeEmptyState && (
            confirmClear ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  onClick={handleConfirmClearChat}
                  title="Confirm clear"
                  style={{
                    padding: '6px 9px',
                    borderRadius: '7px',
                    background: '#EF4444',
                    border: 'none',
                    color: '#FFFFFF',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <Check size={12} />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  title="Cancel"
                  className="btn-secondary"
                  style={{ padding: '6px', borderRadius: '7px' }}
                >
                  <X size={13} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                title="Clear conversation"
                className="btn-secondary"
                style={{
                  padding: '6px 8px',
                  borderRadius: '7px',
                  color: '#777777'
                }}
              >
                <Trash2 size={14} />
              </button>
            )
          )}
        </div>
      </header>

      {/* Scrollable Conversation Area */}
      <div
        ref={containerRef}
        className="chat-scroll"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px 20px 150px',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 10
        }}
      >
        {isHomeEmptyState ? (
          <div style={{ margin: 'auto 0', width: '100%' }}>
            <ChatHomeEmptyState onSelectPrompt={handleSendMessage} />
          </div>
        ) : (
          <div style={{ maxWidth: '780px', width: '100%', margin: '0 auto' }}>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onSelectSuggestion={handleSendMessage}
                onAskAiAboutValuation={handleSendMessage}
              />
            ))}

            {isLoading && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                marginBottom: '20px'
              }}>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: '#171717',
                  border: '1px solid rgba(255, 23, 68, 0.38)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Building2 size={15} color="#FF1744" />
                </div>
                <div style={{
                  background: '#171717',
                  border: '1px solid #292929',
                  padding: '12px 16px',
                  borderRadius: '4px 12px 12px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  color: '#B3B3B3',
                  fontSize: '13px'
                }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#FF1744', animation: 'pulseGlow 1.1s infinite 0s' }} />
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#B00035', animation: 'pulseGlow 1.1s infinite 0.2s' }} />
                    <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#6A003F', animation: 'pulseGlow 1.1s infinite 0.4s' }} />
                  </div>
                  <span>Evaluating property details...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Floating Composer */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: '12px 20px 14px',
        background: 'linear-gradient(to top, #111111 72%, rgba(17, 17, 17, 0) 100%)',
        zIndex: 30
      }}>
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </div>
    </div>
  );
}
