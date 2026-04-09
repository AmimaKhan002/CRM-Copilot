import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { TicketStatus, TicketPriority } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const STATUS_CONFIG: Record<TicketStatus, { label: string; color: string; bg: string }> = {
  open: { label: 'Open', color: 'text-amber-400', bg: 'bg-amber-400/10 border-amber-400/20' },
  in_progress: { label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/20' },
  resolved: { label: 'Resolved', color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/20' },
  escalated: { label: 'Escalated', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/20' },
};

export const PRIORITY_CONFIG: Record<TicketPriority, { label: string; color: string; dot: string }> = {
  low: { label: 'Low', color: 'text-slate-400', dot: 'bg-slate-400' },
  medium: { label: 'Medium', color: 'text-amber-400', dot: 'bg-amber-400' },
  high: { label: 'High', color: 'text-orange-400', dot: 'bg-orange-400' },
  critical: { label: 'Critical', color: 'text-red-400', dot: 'bg-red-400 animate-pulse' },
};

export const TIER_CONFIG = {
  free: { label: 'Free', color: 'text-slate-400', bg: 'bg-slate-700' },
  pro: { label: 'Pro', color: 'text-violet-300', bg: 'bg-violet-900/50' },
  enterprise: { label: 'Enterprise', color: 'text-amber-300', bg: 'bg-amber-900/40' },
};
