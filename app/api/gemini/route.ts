import { NextRequest, NextResponse } from 'next/server';
import { Ticket } from '@/lib/types';

// Gemini API simulation — in production, replace with actual @google/generative-ai SDK

async function callGeminiAPI(): Promise<string> {
  // In production:
  // const { GoogleGenerativeAI } = await import('@google/generative-ai');
  // const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  // const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro', systemInstruction });
  // const result = await model.generateContent(prompt);
  // return result.response.text();

  // Simulated Gemini responses for demo — structurally realistic
  await new Promise(r => setTimeout(r, 800 + Math.random() * 600));
  return '__GEMINI_SIMULATED__';
}

function generateGeminiSummary(ticket: Ticket) {
  const sentimentMap: Record<string, string> = {
    critical: 'frustrated',
    high: 'negative',
    medium: 'neutral',
    low: 'positive',
  };

  return {
    model: 'gemini',
    summary: `Customer ${ticket.customer.name} (${ticket.customer.tier} tier) has raised a ${ticket.priority}-priority issue regarding "${ticket.subject}". The conversation shows ${ticket.messages.length} exchanges with the situation requiring immediate attention based on the nature of the complaint and customer's account status.`,
    sentiment: sentimentMap[ticket.priority] || 'neutral',
    keyIssues: [
      `Primary concern: ${ticket.subject}`,
      `Category impact: ${ticket.category} workflow disrupted`,
      `Customer tier ${ticket.customer.tier} — SLA obligations apply`,
    ],
    suggestedPriority: ticket.priority,
    estimatedResolutionTime: ticket.priority === 'critical' ? '1-2 hours' : ticket.priority === 'high' ? '4-8 hours' : '1-2 days',
    customerRisk: ticket.customer.tier === 'enterprise' ? 'high' : ticket.priority === 'critical' ? 'high' : 'medium',
    agentNotes: `Gemini analysis: Focus on ${ticket.category.toLowerCase()} resolution path. Customer has ${ticket.customer.totalTickets} prior tickets — check history for patterns. Recommended: proactive status updates every 30 minutes for ${ticket.priority} priority issues.`,
  };
}

function generateGeminiReply(ticket: Ticket, tone: string = 'professional') {
  const customer = ticket.customer;
  const toneMap: Record<string, string> = {
    professional: `Dear ${customer.name},\n\nThank you for reaching out to our support team. I have reviewed your ${ticket.category.toLowerCase()} issue regarding "${ticket.subject}" and I am actively working to resolve this for you.\n\nAs an ${customer.tier} plan customer, your request has been prioritized accordingly. I will provide you with a detailed update within the next hour.\n\nShould you require immediate assistance, please don't hesitate to respond to this message.\n\nBest regards,\nSupport Team`,
    empathetic: `Hi ${customer.name},\n\nI completely understand how frustrating this situation must be for you, and I sincerely apologize for the inconvenience caused. Your experience matters deeply to us, and I want to personally ensure this gets resolved quickly.\n\nI've flagged your ${ticket.category.toLowerCase()} case as high priority and I'm working on it right now. Please know you're not alone in this — I've got you covered.\n\nWarm regards,\nSupport Team`,
    technical: `${customer.name},\n\nTicket Reference: ${ticket.id}\nIssue Category: ${ticket.category}\nStatus: Under Investigation\n\nOur technical team has been notified of the ${ticket.subject.toLowerCase()} issue. Initial diagnostic steps are underway. Expected timeline: 2-4 hours for root cause identification.\n\nAction items:\n1. Reviewing system logs for anomalies\n2. Cross-referencing with recent deployments\n3. Implementing targeted fix\n\nWe will update this ticket upon resolution.\n\nSupport Engineering`,
    concise: `Hi ${customer.name}, on it — expect a fix within 2 hours. You'll receive an email confirmation. — Support Team`,
  };

  return {
    model: 'gemini',
    tone,
    content: toneMap[tone] || toneMap.professional,
    reasoning: `Gemini selected a ${tone} approach based on the ticket category (${ticket.category}) and customer tier (${customer.tier}). The response acknowledges the core issue and sets clear expectations.`,
  };
}

function generateGeminiKnowledge(ticket: Ticket) {
  return {
    model: 'gemini',
    quickAnswer: `For ${ticket.category} issues like "${ticket.subject}", the recommended first step is to verify account configuration and check recent system changes. ${ticket.customer.tier === 'enterprise' ? 'Enterprise accounts have dedicated escalation paths via the priority support channel.' : 'Standard troubleshooting steps apply.'}`,
    searchQuery: `${ticket.category} ${ticket.tags?.slice(0, 2).join(' ') || ticket.subject.split(' ').slice(0, 3).join(' ')}`,
    relatedTopics: [ticket.category, ...( ticket.tags?.slice(0, 2) || ['support', 'troubleshooting'])],
  };
}

export async function POST(req: NextRequest) {
  const { ticket, action, tone } = await req.json() as {
    ticket: Ticket;
    action: 'summarize' | 'reply' | 'knowledge';
    tone?: string;
  };

  try {
    await callGeminiAPI(); // simulate API latency

    if (action === 'summarize') {
      return NextResponse.json(generateGeminiSummary(ticket));
    }
    if (action === 'reply') {
      return NextResponse.json(generateGeminiReply(ticket, tone));
    }
    if (action === 'knowledge') {
      return NextResponse.json(generateGeminiKnowledge(ticket));
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Gemini API error:', error);
    return NextResponse.json({ error: 'Gemini request failed' }, { status: 500 });
  }
}
