'use client';

import { useState } from 'react';
import { Ticket, AISummary, SuggestedReply } from '@/lib/types';
import { KNOWLEDGE_BASE } from '@/lib/mock-data';
import {
  Sparkles, Brain, MessageSquare, BookOpen,
  AlertCircle, TrendingUp, Clock, Copy, Check, RefreshCw,
  Zap, ThumbsUp, ThumbsDown, ArrowRight, ExternalLink,
  Search,
} from 'lucide-react';

interface AICopilotProps {
  ticket: Ticket;
  onUseReply: (content: string) => void;
}
type Tab = 'summary' | 'reply' | 'knowledge';
type ReplyTone = 'professional' | 'empathetic' | 'technical' | 'concise';

const TABS = [
  { id: 'summary',  label: 'Summary',   icon: Brain },
  { id: 'reply',    label: 'Reply',      icon: MessageSquare },
  { id: 'knowledge',label: 'Knowledge',  icon: BookOpen },
] as const;

const TONES: { value: ReplyTone; label: string; color: string }[] = [
  { value: 'professional', label: 'Professional', color: '#6366f1' },
  { value: 'empathetic',   label: 'Empathetic',   color: '#0ea5e9' },
  { value: 'technical',    label: 'Technical',    color: '#10b981' },
  { value: 'concise',      label: 'Concise',      color: '#f97316' },
];

const GEMINI = {
  name: 'Gemini',
  color: '#38bdf8',
  bg: 'rgba(56,189,248,0.08)',
  border: 'rgba(56,189,248,0.20)',
};

const sentimentStyle: Record<string, { color: string; bg: string; border: string }> = {
  positive:  { color: '#34d399', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.20)'  },
  neutral:   { color: '#94a3b8', bg: 'rgba(148,163,184,0.08)', border: 'rgba(148,163,184,0.20)' },
  negative:  { color: '#fb923c', bg: 'rgba(249,115,22,0.08)',  border: 'rgba(249,115,22,0.20)'  },
  frustrated:{ color: '#fb7185', bg: 'rgba(244,63,94,0.08)',   border: 'rgba(244,63,94,0.20)'   },
};

function ShimmerBlock({ lines = 4 }: { lines?: number }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: '14px 0' }}>
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="shimmer-line" style={{ height: 10, width: i === lines - 1 ? '60%' : i % 2 === 0 ? '100%' : '85%' }} />
      ))}
    </div>
  );
}

export default function AICopilot({ ticket, onUseReply }: AICopilotProps) {
  const [tab, setTab] = useState<Tab>('summary');
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [summary, setSummary] = useState<AISummary | null>(null);
  const [reply, setReply] = useState<SuggestedReply | null>(null);
  const [knowledge, setKnowledge] = useState<{ quickAnswer: string; searchQuery: string } | null>(null);
  const [tone, setTone] = useState<ReplyTone>('professional');
  const [copied, setCopied] = useState<string | null>(null);
  const [replyFeedback, setReplyFeedback] = useState<'up' | 'down' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isLoading = (k: string) => loading[k] === true;
  const setLoad = (k: string, v: boolean) => setLoading(p => ({ ...p, [k]: v }));

  async function callAI(action: string, extra?: object) {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ticket, action, ...extra }),
    });
    if (!res.ok) throw new Error('Failed');
    return res.json();
  }

  async function generateSummary() {
    setLoad('sum_gemini', true);
    try { const data = await callAI('summarize'); setSummary(data); }
    catch {} finally { setLoad('sum_gemini', false); }
  }

  async function generateReply() {
    setLoad('rep_gemini', true);
    try { const data = await callAI('reply', { tone }); setReply(data); }
    catch {} finally { setLoad('rep_gemini', false); }
  }

  async function fetchKnowledge() {
    setLoad('kb', true);
    try { const data = await callAI('knowledge'); setKnowledge(data); }
    catch {} finally { setLoad('kb', false); }
  }

  async function copyText(text: string, key: string) {
    await navigator.clipboard.writeText(text);
    setCopied(key); setTimeout(() => setCopied(null), 2000);
  }

  function showNotice(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(null), 1800);
  }

  const CopyBtn = ({ text, id }: { text: string; id: string }) => (
    <button onClick={() => copyText(text, id)} style={{ padding: '4px 8px', borderRadius: 6, background: 'var(--bg-overlay)', border: '1px solid var(--border-soft)', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, fontSize: 10, fontWeight: 500, transition: 'all 0.12s ease' }}>
      {copied === id ? <><Check size={10} color="#34d399" /> Copied</> : <><Copy size={10} /> Copy</>}
    </button>
  );

  return (
    <aside style={{ width: 360, background: 'var(--bg-surface)', borderLeft: '1px solid var(--border-dim)', display: 'flex', flexDirection: 'column', height: '100vh', flexShrink: 0 }}>

      {/* ── Header ─────────────────────────────────────────── */}
      <div style={{ padding: '14px 16px 12px', borderBottom: '1px solid var(--border-dim)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 2 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={13} color="#818cf8" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>AI Copilot</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5, padding: '3px 8px', borderRadius: 99, background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.20)' }}>
            <span className="pulse-dot" style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: 10, color: '#34d399', fontWeight: 600 }}>Live</span>
          </div>
        </div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 37 }}>Analyzing {ticket.id}</div>
        {notice && <div style={{ marginLeft: 37, marginTop: 4, fontSize: 10, color: '#38bdf8' }}>{notice}</div>}
      </div>

      {/* ── Tabs ───────────────────────────────────────────── */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border-dim)', padding: '0 8px', gap: 2 }}>
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={tab === id ? 'tab-active' : 'tab-inactive'}
            style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '10px 10px 9px', fontSize: 11, fontWeight: 500, background: 'none', border: 'none', cursor: 'pointer', transition: 'all 0.12s ease', whiteSpace: 'nowrap' }}
          >
            <Icon size={12} /> {label}
          </button>
        ))}
      </div>

      {/* ── Content ────────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '14px 14px' }}>

        {/* ═══ SUMMARY ═══════════════════════════════════════ */}
        {tab === 'summary' && (
          <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Generate buttons */}
            <button onClick={generateSummary} disabled={isLoading('sum_gemini')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 10px', borderRadius: 9, background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, color: GEMINI.color, fontSize: 11, fontWeight: 600, cursor: isLoading('sum_gemini') ? 'not-allowed' : 'pointer', opacity: isLoading('sum_gemini') ? 0.7 : 1, transition: 'all 0.12s ease' }}>
              {isLoading('sum_gemini') ? <RefreshCw size={11} className="spin" /> : <Zap size={11} />}
              {isLoading('sum_gemini') ? 'Analyzing…' : `${GEMINI.name}`}
            </button>

            {/* Summary cards */}
            {isLoading('sum_gemini') && (
              <div style={{ background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, borderRadius: 12, padding: '12px 14px' }}>
                <ShimmerBlock lines={5} />
              </div>
            )}
            {summary && !isLoading('sum_gemini') && (() => {
              const sent = sentimentStyle[summary.sentiment] ?? sentimentStyle.neutral;
              return (
                <div className="fade-up" style={{ background: 'var(--bg-elevated)', border: `1px solid var(--border-soft)`, borderRadius: 12, overflow: 'hidden' }}>
                  {/* Card header */}
                  <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px 8px', borderBottom: '1px solid var(--border-dim)', gap: 7 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, color: GEMINI.color, letterSpacing: '0.03em' }}>◆ {GEMINI.name}</span>
                    <span style={{ fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 99, background: sent.bg, border: `1px solid ${sent.border}`, color: sent.color }}>{summary.sentiment}</span>
                    <CopyBtn text={summary.summary} id="sum_gemini" />
                  </div>

                  <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {/* Summary text */}
                    <p style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>{summary.summary}</p>

                    {/* Key issues */}
                    <div>
                      <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 7 }}>Key Issues</div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {summary.keyIssues.map((issue, i) => (
                          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 7, fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                            <AlertCircle size={11} color="#f59e0b" style={{ flexShrink: 0, marginTop: 1 }} />
                            {issue}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Meta row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                      <div style={{ background: 'var(--bg-overlay)', borderRadius: 8, padding: '7px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <TrendingUp size={11} color="#fb923c" />
                        <div>
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 1 }}>Suggested</div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: '#fb923c', textTransform: 'capitalize' }}>{summary.suggestedPriority}</div>
                        </div>
                      </div>
                      <div style={{ background: 'var(--bg-overlay)', borderRadius: 8, padding: '7px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Clock size={11} color="#38bdf8" />
                        <div>
                          <div style={{ fontSize: 9, color: 'var(--text-muted)', marginBottom: 1 }}>ETA</div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: '#38bdf8' }}>{summary.estimatedResolutionTime}</div>
                        </div>
                      </div>
                    </div>

                    {/* Agent notes */}
                    {summary.agentNotes && (
                      <div style={{ background: 'var(--bg-overlay)', borderRadius: 8, padding: '9px 11px', borderLeft: '2px solid rgba(99,102,241,0.4)' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.07em', textTransform: 'uppercase', marginBottom: 5 }}>Internal Notes</div>
                        <p style={{ fontSize: 11, color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>{summary.agentNotes}</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {!summary && !isLoading('sum_gemini') && (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
                <Brain size={32} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                <p style={{ fontSize: 12, margin: 0 }}>Generate an AI summary to analyze this ticket</p>
              </div>
            )}
          </div>
        )}

        {/* ═══ REPLY ═════════════════════════════════════════ */}
        {tab === 'reply' && (
          <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Tone selector */}
            <div>
              <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 7 }}>Reply Tone</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5 }}>
                {TONES.map(t => (
                  <button key={t.value} onClick={() => setTone(t.value)}
                    style={{ padding: '7px 10px', borderRadius: 8, fontSize: 11, fontWeight: 500, cursor: 'pointer', border: `1px solid ${tone === t.value ? t.color + '44' : 'var(--border-soft)'}`, background: tone === t.value ? `${t.color}12` : 'transparent', color: tone === t.value ? t.color : 'var(--text-muted)', transition: 'all 0.12s ease' }}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Generate buttons */}
            <button onClick={generateReply} disabled={isLoading('rep_gemini')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 10px', borderRadius: 9, background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, color: GEMINI.color, fontSize: 11, fontWeight: 600, cursor: isLoading('rep_gemini') ? 'not-allowed' : 'pointer', opacity: isLoading('rep_gemini') ? 0.7 : 1 }}>
              {isLoading('rep_gemini') ? <RefreshCw size={11} className="spin" /> : <MessageSquare size={11} />}
              {isLoading('rep_gemini') ? 'Writing…' : `${GEMINI.name} Reply`}
            </button>

            {/* Reply cards */}
            {isLoading('rep_gemini') && (
              <div style={{ background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, borderRadius: 12, padding: '12px 14px' }}>
                <ShimmerBlock lines={6} />
              </div>
            )}
            {reply && !isLoading('rep_gemini') && (
              <div className="fade-up" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ display: 'flex', alignItems: 'center', padding: '9px 12px', borderBottom: '1px solid var(--border-dim)', gap: 6 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 99, background: GEMINI.bg, border: `1px solid ${GEMINI.border}`, color: GEMINI.color }}>◆ {GEMINI.name}</span>
                    <span style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{reply.tone}</span>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 5, alignItems: 'center' }}>
                      <button
                        onClick={() => { setReplyFeedback('up'); showNotice('Marked helpful'); }}
                        style={{ padding: 4, borderRadius: 5, background: replyFeedback === 'up' ? 'rgba(16,185,129,0.15)' : 'none', border: 'none', cursor: 'pointer', color: replyFeedback === 'up' ? '#34d399' : 'var(--text-muted)', display: 'flex' }}
                      ><ThumbsUp size={11} /></button>
                      <button
                        onClick={() => { setReplyFeedback('down'); showNotice('Marked not helpful'); }}
                        style={{ padding: 4, borderRadius: 5, background: replyFeedback === 'down' ? 'rgba(244,63,94,0.15)' : 'none', border: 'none', cursor: 'pointer', color: replyFeedback === 'down' ? '#fb7185' : 'var(--text-muted)', display: 'flex' }}
                      ><ThumbsDown size={11} /></button>
                      <CopyBtn text={reply.content} id="rep_gemini" />
                    </div>
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <pre style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.6, whiteSpace: 'pre-wrap', fontFamily: 'inherit', margin: 0 }}>{reply.content}</pre>
                    {reply.reasoning && (
                      <div style={{ marginTop: 10, padding: '8px 10px', background: 'var(--bg-overlay)', borderRadius: 7, borderLeft: '2px solid rgba(99,102,241,0.35)' }}>
                        <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>Reasoning</div>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>{reply.reasoning}</p>
                      </div>
                    )}
                    <button style={{ marginTop: 10, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5, padding: '7px', borderRadius: 8, background: 'transparent', border: '1px solid var(--border-soft)', color: 'var(--text-muted)', fontSize: 11, fontWeight: 500, cursor: 'pointer', transition: 'all 0.12s ease' }}
                      onClick={() => { onUseReply(reply.content); showNotice('Inserted into reply composer'); }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)'; e.currentTarget.style.color = '#818cf8'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-soft)'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                      <ArrowRight size={11} /> Use this reply
                    </button>
                  </div>
              </div>
            )}

            {!reply && !isLoading('rep_gemini') && (
              <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)' }}>
                <MessageSquare size={32} style={{ margin: '0 auto 12px', opacity: 0.2 }} />
                <p style={{ fontSize: 12, margin: 0 }}>Select a tone and generate a suggested reply</p>
              </div>
            )}
          </div>
        )}

        {/* ═══ KNOWLEDGE ═════════════════════════════════════ */}
        {tab === 'knowledge' && (
          <div className="fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button onClick={fetchKnowledge} disabled={isLoading('kb')}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px', borderRadius: 9, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.22)', color: '#818cf8', fontSize: 11, fontWeight: 600, cursor: isLoading('kb') ? 'not-allowed' : 'pointer', opacity: isLoading('kb') ? 0.7 : 1 }}>
              {isLoading('kb') ? <RefreshCw size={11} className="spin" /> : <Search size={11} />}
              {isLoading('kb') ? 'Searching knowledge base…' : 'Find Relevant Articles'}
            </button>

            {/* AI quick answer */}
            {isLoading('kb') ? (
              <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 12, padding: '12px 14px' }}><ShimmerBlock lines={3} /></div>
            ) : knowledge ? (
              <div className="fade-up" style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.18)', borderRadius: 12, padding: '12px 14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Sparkles size={12} color="#818cf8" />
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>AI Quick Answer</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text-primary)', lineHeight: 1.6, margin: 0 }}>{knowledge.quickAnswer}</p>
                {knowledge.searchQuery && (
                  <div style={{ marginTop: 8, fontSize: 10, color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                    Query: &quot;{knowledge.searchQuery}&quot;
                  </div>
                )}
              </div>
            ) : null}

            {/* KB articles */}
            <div>
              <div style={{ fontSize: 9, fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Suggested Articles</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {KNOWLEDGE_BASE.map(article => (
                  <div key={article.id} style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-soft)', borderRadius: 10, padding: '11px 13px', cursor: 'pointer', transition: 'border-color 0.12s ease' }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--border-mid)')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border-soft)')}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }}>
                      <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, background: 'var(--bg-overlay)', border: '1px solid var(--border-soft)', color: 'var(--text-muted)', fontWeight: 500 }}>{article.category}</span>
                      <span style={{ fontSize: 9, fontFamily: 'monospace', color: 'var(--text-muted)', marginLeft: 'auto' }}>{Math.round(article.relevanceScore * 100)}% match</span>
                    </div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4, lineHeight: 1.3 }}>{article.title}</div>
                    <p style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 8px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                      {article.excerpt}
                    </p>
                    <div className="relevance-bar">
                      <div className="relevance-fill" style={{ width: `${article.relevanceScore * 100}%` }} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 7, fontSize: 10, color: '#6366f1', fontWeight: 500 }}>
                      <ExternalLink size={10} /> View article
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>
    </aside>
  );
}
