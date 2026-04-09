'use client';

import { Zap, Brain, MessageSquare, BookOpen } from 'lucide-react';

const features = [
  { icon: Brain,        color: '#6366f1', label: 'Smart Summarization',  desc: 'Instant AI analysis of sentiment, key issues, and recommended priority.' },
  { icon: MessageSquare,color: '#0ea5e9', label: 'Reply Generation',     desc: 'Professional, empathetic, technical, or concise — pick your tone.' },
  { icon: BookOpen,     color: '#10b981', label: 'Knowledge Lookup',     desc: 'Auto-surface the most relevant KB articles from ticket context.' },
];

export default function EmptyState() {
  return (
    <div className="dot-grid" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-base)', position: 'relative', overflow: 'hidden' }}>
      {/* Ambient glow */}
      <div style={{ position: 'absolute', width: 480, height: 480, borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }} />

      <div style={{ maxWidth: 480, width: '100%', padding: '0 32px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        {/* Logo mark */}
        <div style={{ width: 56, height: 56, borderRadius: 16, background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.08))', border: '1px solid rgba(99,102,241,0.20)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 0 40px rgba(99,102,241,0.12)' }}>
          <Zap size={26} color="#818cf8" />
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 10, letterSpacing: '-0.025em' }}>
          AI Support Copilot
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, marginBottom: 32, maxWidth: 340, margin: '0 auto 32px' }}>
          Select a ticket from the sidebar to start. Your AI copilot will help you analyze, reply, and resolve faster than ever.
        </p>

        {/* Feature grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 32 }}>
          {features.map(({ icon: Icon, color, label, desc }) => (
            <div key={label} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: '14px 14px 12px', textAlign: 'left', transition: 'border-color 0.15s ease', cursor: 'default' }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = `${color}44`)}
              onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-soft)')}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `${color}15`, border: `1px solid ${color}25`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
                <Icon size={13} color={color} />
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 5, lineHeight: 1.25 }}>{label}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.55 }}>{desc}</div>
            </div>
          ))}
        </div>

        {/* Powered by */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 10, fontFamily: 'monospace', color: 'var(--text-ghost)' }}>Powered by</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: '#38bdf8' }}>Gemini</span>
          </div>
          <div style={{ flex: 1, height: 1, background: 'var(--border-dim)' }} />
        </div>
      </div>
    </div>
  );
}
