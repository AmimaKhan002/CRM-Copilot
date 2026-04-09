import { Ticket, TicketStatus } from './types';

const VALID_STATUSES: TicketStatus[] = ['open', 'in_progress', 'resolved', 'escalated'];
const VALID_PRIORITIES = ['low', 'medium', 'high', 'critical'];
const VALID_TIERS = ['free', 'pro', 'enterprise'];
const VALID_MESSAGE_ROLES = ['customer', 'agent'];

const STATUS_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  open: ['in_progress', 'escalated'],
  in_progress: ['resolved', 'escalated'],
  escalated: ['in_progress', 'resolved'],
  resolved: ['open'],
};

const FIRST_RESPONSE_TARGET_MINUTES: Record<Ticket['priority'], number> = {
  critical: 15,
  high: 30,
  medium: 120,
  low: 240,
};

const RESOLUTION_TARGET_HOURS: Record<Ticket['priority'], number> = {
  critical: 4,
  high: 8,
  medium: 24,
  low: 72,
};

function isIsoDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

export function validateTicket(ticket: Ticket): string[] {
  const errors: string[] = [];

  if (!ticket.id?.trim()) errors.push('Ticket id is required');
  if (!ticket.subject?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: subject is required`);
  if (!ticket.category?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: category is required`);
  if (!VALID_STATUSES.includes(ticket.status)) errors.push(`Ticket ${ticket.id || '<unknown>'}: invalid status "${ticket.status}"`);
  if (!VALID_PRIORITIES.includes(ticket.priority)) errors.push(`Ticket ${ticket.id || '<unknown>'}: invalid priority "${ticket.priority}"`);
  if (!isIsoDate(ticket.createdAt) || !isIsoDate(ticket.updatedAt)) {
    errors.push(`Ticket ${ticket.id || '<unknown>'}: createdAt/updatedAt must be valid ISO timestamps`);
  }

  if (!ticket.customer?.name?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: customer name is required`);
  if (!ticket.customer?.email?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: customer email is required`);
  if (!VALID_TIERS.includes(ticket.customer?.tier)) errors.push(`Ticket ${ticket.id || '<unknown>'}: invalid customer tier`);

  if (!Array.isArray(ticket.tags) || ticket.tags.length === 0) {
    errors.push(`Ticket ${ticket.id || '<unknown>'}: at least one tag is required`);
  }

  if (!Array.isArray(ticket.messages) || ticket.messages.length === 0) {
    errors.push(`Ticket ${ticket.id || '<unknown>'}: at least one message is required`);
  } else {
    ticket.messages.forEach((message, idx) => {
      if (!message.id?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: message #${idx + 1} missing id`);
      if (!VALID_MESSAGE_ROLES.includes(message.role)) errors.push(`Ticket ${ticket.id || '<unknown>'}: message #${idx + 1} has invalid role`);
      if (!message.content?.trim()) errors.push(`Ticket ${ticket.id || '<unknown>'}: message #${idx + 1} has empty content`);
      if (!isIsoDate(message.timestamp)) errors.push(`Ticket ${ticket.id || '<unknown>'}: message #${idx + 1} has invalid timestamp`);
    });
  }

  return errors;
}

export function validateTicketCollection(tickets: Ticket[]): { validTickets: Ticket[]; errors: string[] } {
  const errors = tickets.flatMap(validateTicket);
  const seen = new Set<string>();

  for (const t of tickets) {
    if (seen.has(t.id)) errors.push(`Duplicate ticket id detected: ${t.id}`);
    seen.add(t.id);
  }

  return { validTickets: errors.length === 0 ? tickets : [], errors };
}

export function getAllowedTransitions(status: TicketStatus): TicketStatus[] {
  return STATUS_TRANSITIONS[status];
}

export function canTransitionStatus(from: TicketStatus, to: TicketStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}

export function updateTicketStatus(
  tickets: Ticket[],
  ticketId: string,
  nextStatus: TicketStatus,
): { ok: true; tickets: Ticket[] } | { ok: false; error: string } {
  const idx = tickets.findIndex((ticket) => ticket.id === ticketId);
  if (idx === -1) return { ok: false, error: `Ticket ${ticketId} not found` };

  const current = tickets[idx];
  if (!canTransitionStatus(current.status, nextStatus)) {
    return { ok: false, error: `Invalid transition from ${current.status} to ${nextStatus}` };
  }

  const updated: Ticket = {
    ...current,
    status: nextStatus,
    updatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    tickets: [...tickets.slice(0, idx), updated, ...tickets.slice(idx + 1)],
  };
}

export interface TicketSlaSnapshot {
  firstResponseTargetMinutes: number;
  firstResponseAt: string | null;
  firstResponseElapsedMinutes: number | null;
  firstResponseBreached: boolean;
  resolutionTargetHours: number;
  resolutionElapsedHours: number;
  resolutionBreached: boolean;
}

export function getTicketSlaSnapshot(ticket: Ticket): TicketSlaSnapshot {
  const createdAtMs = Date.parse(ticket.createdAt);
  const nowMs = Date.now();
  const firstAgentMessage = ticket.messages.find((message) => message.role === 'agent');
  const firstResponseAtMs = firstAgentMessage ? Date.parse(firstAgentMessage.timestamp) : null;
  const firstResponseTargetMinutes = FIRST_RESPONSE_TARGET_MINUTES[ticket.priority];
  const resolutionTargetHours = RESOLUTION_TARGET_HOURS[ticket.priority];
  const resolutionEndMs = ticket.status === 'resolved' ? Date.parse(ticket.updatedAt) : nowMs;

  const firstResponseElapsedMinutes =
    firstResponseAtMs !== null && !Number.isNaN(firstResponseAtMs)
      ? Math.max(0, Math.floor((firstResponseAtMs - createdAtMs) / 60000))
      : null;

  const firstResponseBreached =
    firstResponseElapsedMinutes !== null
      ? firstResponseElapsedMinutes > firstResponseTargetMinutes
      : Math.floor((nowMs - createdAtMs) / 60000) > firstResponseTargetMinutes;

  const resolutionElapsedHours = Math.max(0, (resolutionEndMs - createdAtMs) / 3600000);
  const resolutionBreached = resolutionElapsedHours > resolutionTargetHours;

  return {
    firstResponseTargetMinutes,
    firstResponseAt: firstAgentMessage?.timestamp ?? null,
    firstResponseElapsedMinutes,
    firstResponseBreached,
    resolutionTargetHours,
    resolutionElapsedHours,
    resolutionBreached,
  };
}
