'use client';

import { useState } from 'react';
import { Ticket, TicketStatus } from '@/lib/types';
import { STATUS_CONFIG, PRIORITY_CONFIG, formatTimestamp, cn } from '@/lib/utils';
import { Search, SlidersHorizontal, Zap, Bell, Settings, TrendingUp, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { getTicketSlaSnapshot } from '@/lib/ticket-rules';

interface SidebarProps {
  tickets: Ticket[];
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
}

type SlaFilter = 'all' | 'breached' | 'at_risk';
type SortMode = 'updated_desc' | 'sla_risk_desc';

const FILTERS: { label: string; value: TicketStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Escalated', value: 'escalated' },
  { label: 'Resolved', value: 'resolved' },
];

export default function Sidebar({ tickets, selectedTicketId, onSelectTicket }: SidebarProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<TicketStatus | 'all'>('all');
  const [slaFilter, setSlaFilter] = useState<SlaFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('sla_risk_desc');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [desktopAlerts, setDesktopAlerts] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(false);
  const [compactList, setCompactList] = useState(false);

  const ticketRows = tickets.map((ticket) => {
    const sla = getTicketSlaSnapshot(ticket);
    const firstResponseRatio = sla.firstResponseElapsedMinutes === null
      ? 0
      : sla.firstResponseElapsedMinutes / sla.firstResponseTargetMinutes;
    const resolutionRatio = sla.resolutionElapsedHours / sla.resolutionTargetHours;
    const riskScore = Math.max(firstResponseRatio, resolutionRatio);
    const breached = sla.firstResponseBreached || sla.resolutionBreached;
    const atRisk = !breached && riskScore >= 0.8 && ticket.status !== 'resolved';
    return { ticket, sla, riskScore, breached, atRisk };
  });

  const filteredTickets = ticketRows.filter(({ ticket, breached, atRisk }) => {
    const q = search.toLowerCase();
    const matchQ = !q
      || ticket.subject.toLowerCase().includes(q)
      || ticket.customer.name.toLowerCase().includes(q)
      || ticket.id.toLowerCase().includes(q);
    const matchF = filter === 'all' || ticket.status === filter;
    const matchSla = slaFilter === 'all'
      || (slaFilter === 'breached' && breached)
      || (slaFilter === 'at_risk' && atRisk);
    return matchQ && matchF && matchSla;
  }).sort((a, b) => {
    if (sortMode === 'updated_desc') {
      return Date.parse(b.ticket.updatedAt) - Date.parse(a.ticket.updatedAt);
    }
    if (a.breached !== b.breached) return a.breached ? -1 : 1;
    if (a.atRisk !== b.atRisk) return a.atRisk ? -1 : 1;
    if (a.riskScore !== b.riskScore) return b.riskScore - a.riskScore;
    return Date.parse(b.ticket.updatedAt) - Date.parse(a.ticket.updatedAt);
  });

  const openCount = tickets.filter((ticket) => ticket.status !== 'resolved').length;
  const slaBreachedCount = tickets.filter((ticket) => {
    if (ticket.status === 'resolved') return false;
    const sla = getTicketSlaSnapshot(ticket);
    return sla.firstResponseBreached || sla.resolutionBreached;
  }).length;
  const resolvedTickets = tickets.filter((ticket) => ticket.status === 'resolved');
  const avgResolveHours = resolvedTickets.length === 0
    ? 0
    : resolvedTickets.reduce((sum, ticket) => sum + getTicketSlaSnapshot(ticket).resolutionElapsedHours, 0) / resolvedTickets.length;
  const avgResolveLabel = resolvedTickets.length === 0
    ? 'n/a'
    : `${avgResolveHours < 24 ? `${avgResolveHours.toFixed(1)}h` : `${(avgResolveHours / 24).toFixed(1)}d`}`;

  const stats = [
    { icon: AlertTriangle, label: 'Open', value: String(openCount), color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
    { icon: TrendingUp, label: 'SLA Risk', value: String(slaBreachedCount), color: '#f43f5e', bg: 'rgba(244,63,94,0.08)' },
    { icon: CheckCircle2, label: 'Avg Resolve', value: avgResolveLabel, color: '#10b981', bg: 'rgba(16,185,129,0.08)' },
  ];

  return (
    <aside style={{ width: 288, background: 'var(--bg-surface)', borderRight: '1px solid var(--border-dim)', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0, position: 'relative' }}>

      {/* ── Logo bar ─────────────────────────────────────── */}
      <div style={{ padding: '16px 16px 14px', borderBottom: '1px solid var(--border-dim)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 0 16px rgba(99,102,241,0.30)' }}>
            <Zap size={14} color="#fff" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>CopilotCRM</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: 1 }}>AI Support · v2.1</div>
          </div>
          <button style={{ padding: 6, borderRadius: 7, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.12s ease' }}
            onClick={() => setShowNotifications((v) => !v)}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
            <Bell size={14} />
          </button>
          <button style={{ padding: 6, borderRadius: 7, background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', transition: 'all 0.12s ease' }}
            onClick={() => setShowSettings((v) => !v)}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-secondary)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-muted)')}>
            <Settings size={14} />
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
          {stats.map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} style={{ background: bg, border: `1px solid ${color}22`, borderRadius: 8, padding: '8px 6px', textAlign: 'center' }}>
              <Icon size={12} color={color} style={{ margin: '0 auto 3px' }} />
              <div style={{ fontSize: 16, fontWeight: 700, color, lineHeight: 1 }}>{value}</div>
              <div style={{ fontSize: 9, color: 'var(--text-muted)', marginTop: 2, fontWeight: 500, letterSpacing: '0.03em' }}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Search ───────────────────────────────────────── */}
      <div style={{ padding: '12px 12px 10px', borderBottom: '1px solid var(--border-dim)' }}>
        <div style={{ position: 'relative' }}>
          <Search size={13} color="var(--text-muted)" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search tickets, customers…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="field"
            style={{ paddingLeft: 32, fontSize: 12 }}
          />
        </div>

        {/* Filter pills */}
        <div style={{ display: 'flex', gap: 4, marginTop: 8, flexWrap: 'wrap' }}>
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              style={{
                fontSize: 10, fontWeight: 500, padding: '3px 8px', borderRadius: 99,
                border: `1px solid ${filter === f.value ? 'rgba(99,102,241,0.4)' : 'var(--border-soft)'}`,
                background: filter === f.value ? 'var(--indigo-dim)' : 'transparent',
                color: filter === f.value ? 'var(--indigo-light)' : 'var(--text-muted)',
                cursor: 'pointer', transition: 'all 0.12s ease',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
          {[
            { id: 'all', label: 'SLA: All' },
            { id: 'breached', label: 'Breached' },
            { id: 'at_risk', label: 'At Risk' },
          ].map((option) => (
            <button
              key={option.id}
              onClick={() => setSlaFilter(option.id as SlaFilter)}
              style={{
                fontSize: 10,
                fontWeight: 500,
                padding: '3px 8px',
                borderRadius: 99,
                border: `1px solid ${slaFilter === option.id ? 'rgba(244,63,94,0.42)' : 'var(--border-soft)'}`,
                background: slaFilter === option.id ? 'rgba(244,63,94,0.10)' : 'transparent',
                color: slaFilter === option.id ? '#fb7185' : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.12s ease',
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Ticket list ──────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '6px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 4px 4px' }}>
          <span style={{ fontSize: 10, color: 'var(--text-ghost)', fontFamily: 'monospace', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            {filteredTickets.length} ticket{filteredTickets.length !== 1 ? 's' : ''}
          </span>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, color: 'var(--text-muted)' }}>
            <SlidersHorizontal size={11} />
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              style={{
                background: 'transparent',
                border: '1px solid var(--border-soft)',
                borderRadius: 6,
                color: 'var(--text-secondary)',
                fontSize: 10,
                padding: '2px 4px',
              }}
            >
              <option value="sla_risk_desc">SLA Risk</option>
              <option value="updated_desc">Latest Update</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredTickets.map(({ ticket, breached, atRisk }) => {
            const isSelected = selectedTicketId === ticket.id;
            const priority = PRIORITY_CONFIG[ticket.priority];
            const status = STATUS_CONFIG[ticket.status];
            const tierColors: Record<string, string> = { enterprise: '#fbbf24', pro: '#a78bfa', free: 'var(--text-muted)' };
            const tierBg: Record<string, string> = { enterprise: 'rgba(245,158,11,0.12)', pro: 'rgba(139,92,246,0.12)', free: 'var(--bg-elevated)' };

            return (
              <button
                key={ticket.id}
                onClick={() => onSelectTicket(ticket.id)}
                className={cn('ticket-row', isSelected && 'active')}
                style={{
                  width: '100%', textAlign: 'left', borderRadius: 10,
                  padding: '10px 10px 10px 14px',
                  border: `1px solid ${isSelected ? 'var(--border-accent)' : 'transparent'}`,
                  background: isSelected ? 'var(--indigo-dim)' : 'transparent',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', gap: 9, alignItems: 'flex-start' }}>
                  {/* Avatar */}
                  <div style={{
                    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                    background: tierBg[ticket.customer.tier],
                    border: `1px solid ${tierColors[ticket.customer.tier]}33`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 10, fontWeight: 700, color: tierColors[ticket.customer.tier],
                    letterSpacing: '0.02em',
                  }}>
                    {ticket.customer.avatar}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Top row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 3 }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', flexShrink: 0, background: priority.dot === 'bg-slate-400' ? '#475569' : priority.dot === 'bg-amber-400' ? '#f59e0b' : priority.dot === 'bg-orange-400' ? '#f97316' : priority.dot.includes('pulse') ? '#f43f5e' : '#f43f5e' }} />
                      <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>{ticket.id}</span>
                      {breached && (
                        <span style={{ fontSize: 8, fontWeight: 700, color: '#fb7185', marginLeft: 'auto' }}>SLA!</span>
                      )}
                      {!breached && atRisk && (
                        <span style={{ fontSize: 8, fontWeight: 700, color: '#f59e0b', marginLeft: 'auto' }}>RISK</span>
                      )}
                <span style={{ marginLeft: breached || atRisk ? 4 : 'auto', fontSize: 9, fontWeight: 500, padding: compactList ? '1px 6px' : '2px 6px', borderRadius: 99, border: `1px solid`, ...badgeStyle(ticket.status) }}>
                        {status.label}
                      </span>
                    </div>

                    {/* Subject */}
                    <div style={{ fontSize: compactList ? 11 : 12, fontWeight: 500, color: 'var(--text-primary)', lineHeight: 1.35, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {ticket.subject}
                    </div>

                    {/* Meta */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={10} color="var(--text-muted)" />
                      <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{ticket.customer.name}</span>
                      <span style={{ color: 'var(--text-ghost)', fontSize: 10 }}>·</span>
                      <span style={{ fontSize: 10, color: 'var(--text-ghost)' }}>{formatTimestamp(ticket.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Agent footer ─────────────────────────────────── */}
      <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-dim)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #6366f1, #0ea5e9)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
            AJ
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>Alex Johnson</div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              Support Agent · Online
            </div>
          </div>
        </div>
      </div>

      {showNotifications && (
        <div style={{ position: 'absolute', top: 58, right: 8, width: 250, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 10, boxShadow: '0 8px 30px rgba(0,0,0,0.35)', zIndex: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 10px 8px', borderBottom: '1px solid var(--border-dim)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>Notifications</span>
            <button onClick={() => setShowNotifications(false)} style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>x</button>
          </div>
          <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: 11, color: '#fb7185' }}>2 tickets breached SLA</div>
            <div style={{ fontSize: 11, color: '#f59e0b' }}>1 ticket is nearing breach</div>
            <button
              onClick={() => { setSlaFilter('breached'); setSortMode('sla_risk_desc'); setShowNotifications(false); }}
              style={{ fontSize: 10, padding: '6px 8px', borderRadius: 7, border: '1px solid rgba(244,63,94,0.35)', background: 'rgba(244,63,94,0.08)', color: '#fb7185', cursor: 'pointer' }}
            >
              View breached tickets
            </button>
          </div>
        </div>
      )}

      {showSettings && (
        <div style={{ position: 'absolute', top: 58, right: 8, width: 250, background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 10, boxShadow: '0 8px 30px rgba(0,0,0,0.35)', zIndex: 30 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 10px 8px', borderBottom: '1px solid var(--border-dim)' }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-primary)' }}>Quick Settings</span>
            <button onClick={() => setShowSettings(false)} style={{ border: 'none', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 12 }}>x</button>
          </div>
          <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--text-secondary)' }}>
              Desktop alerts
              <input type="checkbox" checked={desktopAlerts} onChange={(e) => setDesktopAlerts(e.target.checked)} />
            </label>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--text-secondary)' }}>
              Sound alerts
              <input type="checkbox" checked={soundAlerts} onChange={(e) => setSoundAlerts(e.target.checked)} />
            </label>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: 'var(--text-secondary)' }}>
              Compact ticket list
              <input type="checkbox" checked={compactList} onChange={(e) => setCompactList(e.target.checked)} />
            </label>
          </div>
        </div>
      )}
    </aside>
  );
}

function badgeStyle(status: string): React.CSSProperties {
  const map: Record<string, { borderColor: string; color: string; background: string }> = {
    open:        { borderColor: 'rgba(245,158,11,0.30)', color: '#f59e0b', background: 'rgba(245,158,11,0.08)' },
    in_progress: { borderColor: 'rgba(14,165,233,0.30)', color: '#38bdf8', background: 'rgba(14,165,233,0.08)' },
    resolved:    { borderColor: 'rgba(16,185,129,0.30)', color: '#34d399', background: 'rgba(16,185,129,0.08)' },
    escalated:   { borderColor: 'rgba(244,63,94,0.30)',  color: '#fb7185', background: 'rgba(244,63,94,0.08)'  },
  };
  return map[status] ?? {};
}
