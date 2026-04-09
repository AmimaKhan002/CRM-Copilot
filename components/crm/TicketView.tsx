'use client';

import { useState, useRef, useEffect } from 'react';
import { Ticket, TicketStatus } from '@/lib/types';
import { formatTimestamp } from '@/lib/utils';
import { getAllowedTransitions, getTicketSlaSnapshot } from '@/lib/ticket-rules';
import { ChevronRight, Mail, Clock, Hash, Paperclip, Send, MoreHorizontal, Phone, Star, Shield, AlertTriangle } from 'lucide-react';

interface TicketViewProps {
  ticket: Ticket;
  onStatusChange: (nextStatus: TicketStatus) => void;
  ticketError: string | null;
  replyDraft: string;
  onReplyDraftChange: (value: string) => void;
  onSendReply: (content: string) => void;
}

const priorityStyle: Record<string, { color: string; bg: string; border: string; label: string }> = {
  critical: { color: '#fb7185', bg: 'rgba(244,63,94,0.08)',  border: 'rgba(244,63,94,0.25)',  label: 'Critical' },
  high:     { color: '#fb923c', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.25)', label: 'High' },
  medium:   { color: '#fbbf24', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.25)', label: 'Medium' },
  low:      { color: '#64748b', bg: 'rgba(100,116,139,0.08)',border: 'rgba(100,116,139,0.2)', label: 'Low' },
};
const statusStyle: Record<string, { color: string; bg: string; border: string; label: string }> = {
  open:        { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.28)', label: 'Open' },
  in_progress: { color: '#38bdf8', bg: 'rgba(14,165,233,0.08)',border: 'rgba(14,165,233,0.28)', label: 'In Progress' },
  resolved:    { color: '#34d399', bg: 'rgba(16,185,129,0.08)',border: 'rgba(16,185,129,0.28)', label: 'Resolved' },
  escalated:   { color: '#fb7185', bg: 'rgba(244,63,94,0.08)', border: 'rgba(244,63,94,0.28)',  label: 'Escalated' },
};

export default function TicketView({
  ticket,
  onStatusChange,
  ticketError,
  replyDraft,
  onReplyDraftChange,
  onSendReply,
}: TicketViewProps) {
  const [composerNotice, setComposerNotice] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prio = priorityStyle[ticket.priority];
  const stat = statusStyle[ticket.status];
  const transitions = getAllowedTransitions(ticket.status);
  const sla = getTicketSlaSnapshot(ticket);
  const tierColors: Record<string, string> = { enterprise: '#fbbf24', pro: '#a78bfa', free: '#64748b' };
  const tierBg: Record<string, string> = { enterprise: 'rgba(245,158,11,0.10)', pro: 'rgba(139,92,246,0.10)', free: 'var(--bg-elevated)' };

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [ticket.id]);

  function setNotice(message: string) {
    setComposerNotice(message);
    setTimeout(() => setComposerNotice(null), 1800);
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', minWidth: 0, background: 'var(--bg-base)' }}>

      {/* ── Ticket header ──────────────────────────────────── */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-dim)', background: 'var(--bg-surface)', flexShrink: 0 }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
          <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>{ticket.id}</span>
          <ChevronRight size={11} color="var(--text-ghost)" />
          <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ticket.category}</span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
            <button
              onClick={() => {
                navigator.clipboard.writeText(ticket.customer.email);
                setNotice(`Copied ${ticket.customer.email}`);
              }}
              style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', color: 'var(--text-muted)', fontSize: 11, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
            >
              <Phone size={10} /> Call
            </button>
            <button
              onClick={() => {
                const next = ticket.status === 'resolved' ? 'open' : 'resolved';
                onStatusChange(next);
              }}
              style={{ padding: '4px', borderRadius: 6, background: 'transparent', border: '1px solid var(--border-soft)', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <MoreHorizontal size={14} />
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.35, marginBottom: 8, letterSpacing: '-0.01em' }}>
              {ticket.subject}
            </h1>
            {ticketError && (
              <div style={{ marginBottom: 8, fontSize: 11, color: '#fb7185' }}>{ticketError}</div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {/* Status */}
              <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 99, background: stat.bg, border: `1px solid ${stat.border}`, color: stat.color }}>
                {stat.label}
              </span>
              {/* Priority */}
              <span style={{ fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 99, background: prio.bg, border: `1px solid ${prio.border}`, color: prio.color }}>
                {prio.label} Priority
              </span>
              {/* Tags */}
              {ticket.tags.slice(0, 3).map(tag => (
                <span key={tag} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 10, padding: '2px 7px', borderRadius: 99, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', color: 'var(--text-muted)' }}>
                  <Hash size={9} /> {tag}
                </span>
              ))}
            </div>
            {composerNotice && (
              <div style={{ marginTop: 8, fontSize: 11, color: '#38bdf8' }}>{composerNotice}</div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 99,
                color: sla.firstResponseBreached ? '#fb7185' : '#34d399',
                border: `1px solid ${sla.firstResponseBreached ? 'rgba(244,63,94,0.35)' : 'rgba(16,185,129,0.35)'}`,
                background: sla.firstResponseBreached ? 'rgba(244,63,94,0.08)' : 'rgba(16,185,129,0.08)',
              }}>
                1st Response: {sla.firstResponseElapsedMinutes === null ? 'Pending' : `${sla.firstResponseElapsedMinutes}m`} / {sla.firstResponseTargetMinutes}m
              </span>
              <span style={{
                fontSize: 10,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 99,
                color: sla.resolutionBreached ? '#fb7185' : '#38bdf8',
                border: `1px solid ${sla.resolutionBreached ? 'rgba(244,63,94,0.35)' : 'rgba(56,189,248,0.35)'}`,
                background: sla.resolutionBreached ? 'rgba(244,63,94,0.08)' : 'rgba(14,165,233,0.08)',
              }}>
                Resolution: {sla.resolutionElapsedHours.toFixed(1)}h / {sla.resolutionTargetHours}h
              </span>
              {(sla.firstResponseBreached || sla.resolutionBreached) && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 10, color: '#fb7185' }}>
                  <AlertTriangle size={11} /> SLA breached
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              {transitions.map((next) => (
                <button
                  key={next}
                  onClick={() => onStatusChange(next)}
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    padding: '4px 8px',
                    borderRadius: 6,
                    background: 'var(--bg-elevated)',
                    color: '#38bdf8',
                    border: '1px solid rgba(56,189,248,0.35)',
                    cursor: 'pointer',
                  }}
                >
                  Move to {statusStyle[next].label}
                </button>
              ))}
            </div>
          </div>

          {/* Customer card */}
          <div style={{ minWidth: 190, flexShrink: 0, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: '12px 14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: tierBg[ticket.customer.tier], border: `1px solid ${tierColors[ticket.customer.tier]}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: tierColors[ticket.customer.tier], flexShrink: 0 }}>
                {ticket.customer.avatar}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.2 }}>{ticket.customer.name}</div>
                <span style={{ fontSize: 9, fontWeight: 600, padding: '2px 6px', borderRadius: 4, letterSpacing: '0.05em', textTransform: 'uppercase', background: tierBg[ticket.customer.tier], border: `1px solid ${tierColors[ticket.customer.tier]}33`, color: tierColors[ticket.customer.tier] }}>
                  {ticket.customer.tier}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {[
                { icon: Mail,   text: ticket.customer.email },
                { icon: Clock,  text: `${ticket.customer.totalTickets} tickets total` },
                { icon: Star,   text: `Customer since ${new Date(ticket.customer.joinedDate).getFullYear()}` },
                { icon: Shield, text: 'Verified Account' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: 'var(--text-muted)' }}>
                  <Icon size={11} color="var(--text-ghost)" style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Messages ─────────────────────────────────────── */}
      <div className="msg-scroll" style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 12px' }}>
        {/* Date divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
          <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            {new Date(ticket.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </span>
          <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {ticket.messages.map((msg) => {
            const isCustomer = msg.role === 'customer';
            return (
              <div key={msg.id} style={{ display: 'flex', gap: 10, flexDirection: isCustomer ? 'row' : 'row-reverse', alignItems: 'flex-start' }}>
                {/* Avatar */}
                <div style={{
                  width: 30, height: 30, borderRadius: 9, flexShrink: 0,
                  background: isCustomer ? tierBg[ticket.customer.tier] : 'linear-gradient(135deg, #6366f1, #0ea5e9)',
                  border: `1px solid ${isCustomer ? tierColors[ticket.customer.tier] + '33' : 'transparent'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 10, fontWeight: 700,
                  color: isCustomer ? tierColors[ticket.customer.tier] : '#fff',
                }}>
                  {isCustomer ? ticket.customer.avatar : 'AJ'}
                </div>

                <div style={{ maxWidth: '72%', display: 'flex', flexDirection: 'column', gap: 4, alignItems: isCustomer ? 'flex-start' : 'flex-end' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {isCustomer ? ticket.customer.name : 'You'}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                      {formatTimestamp(msg.timestamp)}
                    </span>
                  </div>
                  <div className={isCustomer ? 'bubble-customer' : 'bubble-agent'} style={{ padding: '10px 14px', borderRadius: isCustomer ? '4px 12px 12px 12px' : '12px 4px 12px 12px', fontSize: 13, lineHeight: 1.55, color: 'var(--text-primary)' }}>
                    {msg.content}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div ref={bottomRef} />
      </div>

      {/* ── Reply composer ────────────────────────────────── */}
      <div style={{ padding: '12px 16px 14px', borderTop: '1px solid var(--border-dim)', background: 'var(--bg-surface)', flexShrink: 0 }}>
        <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 12, overflow: 'hidden', transition: 'border-color 0.15s ease' }}
          onFocusCapture={e => (e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)')}
          onBlurCapture={e => (e.currentTarget.style.borderColor = 'var(--border-soft)')}>
          <textarea
            value={replyDraft}
            onChange={e => onReplyDraftChange(e.target.value)}
            placeholder="Type a reply… or use AI Copilot → to generate one"
            rows={3}
            style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', padding: '12px 16px 6px', fontSize: 13, color: 'var(--text-primary)', resize: 'none', fontFamily: 'inherit', lineHeight: 1.5 }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderTop: '1px solid var(--border-dim)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button onClick={() => setNotice('Attachment flow triggered')} style={{ padding: 5, borderRadius: 6, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                <Paperclip size={14} />
              </button>
              <span style={{ fontSize: 10, color: 'var(--text-ghost)', fontFamily: 'monospace' }}>{replyDraft.length} chars</span>
            </div>
            <button
              onClick={() => onSendReply(replyDraft)}
              disabled={!replyDraft.trim()}
              className="btn-primary"
              style={{ fontSize: 12, padding: '6px 14px' }}
            >
              <Send size={12} /> Send Reply
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
