'use client';

import { useState } from 'react';
import { Ticket } from '@/lib/types';
import Sidebar from '@/components/crm/Sidebar';
import TicketView from '@/components/crm/TicketView';
import AICopilot from '@/components/ai/AICopilot';
import EmptyState from '@/components/crm/EmptyState';
import { MOCK_TICKETS } from '@/lib/mock-data';
import { updateTicketStatus, validateTicketCollection } from '@/lib/ticket-rules';

export default function Home() {
  const [tickets, setTickets] = useState<Ticket[]>(() => {
    const result = validateTicketCollection(MOCK_TICKETS);
    if (result.errors.length > 0) {
      console.error('Ticket validation failed:', result.errors);
      return [];
    }
    return result.validTickets;
  });
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [draftReply, setDraftReply] = useState('');

  const selectedTicket = selectedTicketId
    ? tickets.find((ticket) => ticket.id === selectedTicketId) ?? null
    : null;

  function handleStatusChange(nextStatus: Ticket['status']) {
    if (!selectedTicketId) return;
    setTickets((previous) => {
      const result = updateTicketStatus(previous, selectedTicketId, nextStatus);
      if (!result.ok) {
        setTicketError(result.error);
        return previous;
      }
      setTicketError(null);
      return result.tickets;
    });
  }

  function handleSendReply(content: string) {
    if (!selectedTicketId || !content.trim()) return;
    setTickets((previous) => previous.map((ticket) => {
      if (ticket.id !== selectedTicketId) return ticket;
      return {
        ...ticket,
        status: ticket.status === 'open' ? 'in_progress' : ticket.status,
        updatedAt: new Date().toISOString(),
        messages: [
          ...ticket.messages,
          {
            id: `m${ticket.messages.length + 1}`,
            role: 'agent',
            content: content.trim(),
            timestamp: new Date().toISOString(),
          },
        ],
      };
    }));
    setDraftReply('');
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-base)' }}>
      <Sidebar
        tickets={tickets}
        selectedTicketId={selectedTicketId}
        onSelectTicket={setSelectedTicketId}
      />
      {selectedTicket ? (
        <>
          <TicketView
            ticket={selectedTicket}
            onStatusChange={handleStatusChange}
            ticketError={ticketError}
            replyDraft={draftReply}
            onReplyDraftChange={setDraftReply}
            onSendReply={handleSendReply}
          />
          <AICopilot ticket={selectedTicket} onUseReply={setDraftReply} />
        </>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
