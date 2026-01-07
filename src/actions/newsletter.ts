'use server';

import { adminDb } from '@/lib/firebaseAdmin';

export async function subscribeToNewsletter(email: string) {
  if (!email || !email.includes('@')) {
    return { success: false, error: 'Email inválido' };
  }

  try {
    // Check if already subscribed
    const snapshot = await adminDb
      .collection('valle_scrapers_newsletter_subscribers')
      .where('email', '==', email)
      .limit(1)
      .get();

    if (!snapshot.empty) {
      return { success: true, message: 'Você já está inscrito!' };
    }

    await adminDb.collection('valle_scrapers_newsletter_subscribers').add({
      email,
      subscribedAt: Date.now(),
      source: 'landing_page_footer',
      active: true
    });

    return { success: true, message: 'Inscrito com sucesso!' };
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    return { success: false, error: 'Erro ao processar inscrição. Tente novamente.' };
  }
}