'use server';

import { adminDb } from '@/lib/firebaseAdmin';

export type SupportTicketData = {
  name: string;
  email: string;
  location: string;
  subject: string;
  message: string;
};

export async function createSupportTicket(data: SupportTicketData) {
  // Basic validation
  if (!data.name || !data.email || !data.message) {
    return { success: false, error: 'Campos obrigatórios faltando.' };
  }

  try {
    const ticket = {
      ...data,
      createdAt: Date.now(),
      status: 'new', // new, in_progress, resolved, closed
      priority: 'normal',
      source: 'web_form'
    };

    const docRef = await adminDb.collection('valle_scrapers_support_tickets').add(ticket);

    return { success: true, ticketId: docRef.id, message: 'Ticket criado com sucesso!' };
  } catch (error) {
    console.error('Support ticket creation error:', error);
    return { success: false, error: 'Erro ao enviar ticket. Tente novamente mais tarde.' };
  }
}