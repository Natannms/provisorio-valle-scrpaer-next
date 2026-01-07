'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, PaperPlaneRight, Spinner } from '@phosphor-icons/react';
import { createSupportTicket, SupportTicketData } from '@/actions/support';
import { toast } from 'sonner';
import SuccessModal from '@/components/ui/SuccessModal';

export default function SupportPage() {
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', subMessage: '' });

  const [formData, setFormData] = useState<SupportTicketData>({
    name: '',
    email: '',
    location: '',
    subject: '',
    message: ''
  });

  const getSuccessMessage = (subject: string) => {
    switch (subject) {
      case 'technical_issue':
        return {
          title: 'Suporte Técnico Acionado',
          message: 'Recebemos seu relato técnico. Nossa equipe de engenharia já foi notificada e está analisando o problema.',
          subMessage: 'Tempo médio de resposta: 24 horas.'
        };
      case 'billing':
        return {
          title: 'Solicitação Financeira Recebida',
          message: 'Sua dúvida sobre cobrança está com nosso time financeiro. Vamos resolver isso o mais rápido possível.',
          subMessage: 'Fique de olho no seu e-mail para atualizações.'
        };
      case 'partnership':
        return {
          title: 'Parceria Registrada!',
          message: 'Adoramos novas oportunidades! Nosso time de parcerias analisará sua proposta com carinho.',
          subMessage: 'Entraremos em contato em até 3 dias úteis.'
        };
      default:
        return {
          title: 'Mensagem Recebida!',
          message: 'Obrigado por entrar em contato. Você entrou na nossa fila de atendimento prioritário.',
          subMessage: 'Em breve um de nossos especialistas falará com você.'
        };
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await createSupportTicket(formData);

    setLoading(false);

    if (result.success) {
      const messages = getSuccessMessage(formData.subject);
      setModalContent(messages);
      setShowModal(true);
      
      setFormData({
        name: '',
        email: '',
        location: '',
        subject: '',
        message: ''
      });
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <SuccessModal 
        isOpen={showModal} 
        onClose={() => setShowModal(false)}
        title={modalContent.title}
        message={modalContent.message}
        subMessage={modalContent.subMessage}
      />
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-10">
        <div className="mx-auto max-w-4xl px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-zinc-600 hover:text-purple-600 transition font-medium">
            <ArrowLeft weight="bold" />
            Back to Home
          </Link>
          <span className="font-bold text-xl text-purple-600">Curely Support</span>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-12">
        <div className="text-center mb-10">
            <h1 className="text-3xl font-bold mb-2 text-zinc-900">Como podemos ajudar?</h1>
            <p className="text-zinc-500">Preencha o formulário abaixo e nossa equipe entrará em contato em breve.</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 mb-1">Nome Completo</label>
                        <input 
                            type="text" 
                            id="name" 
                            name="name" 
                            required
                            value={formData.name}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                            placeholder="Seu nome"
                        />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-zinc-700 mb-1">Email</label>
                        <input 
                            type="email" 
                            id="email" 
                            name="email" 
                            required
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                            placeholder="seu@email.com"
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="location" className="block text-sm font-medium text-zinc-700 mb-1">Localização (Opcional)</label>
                    <input 
                        type="text" 
                        id="location" 
                        name="location" 
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition"
                        placeholder="Cidade, País"
                    />
                </div>

                <div>
                    <label htmlFor="subject" className="block text-sm font-medium text-zinc-700 mb-1">Assunto / Necessidade</label>
                    <select 
                        id="subject" 
                        name="subject" 
                        required
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition bg-white"
                    >
                        <option value="" disabled>Selecione uma opção</option>
                        <option value="technical_issue">Problema Técnico</option>
                        <option value="billing">Cobrança e Planos</option>
                        <option value="feature_request">Sugestão de Funcionalidade</option>
                        <option value="partnership">Parceria / Comercial</option>
                        <option value="other">Outro</option>
                    </select>
                </div>

                <div>
                    <label htmlFor="message" className="block text-sm font-medium text-zinc-700 mb-1">Mensagem Detalhada</label>
                    <textarea 
                        id="message" 
                        name="message" 
                        rows={5}
                        required
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition resize-none"
                        placeholder="Descreva seu problema ou necessidade em detalhes..."
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 px-6 rounded-lg transition flex items-center justify-center gap-2"
                >
                    {loading ? <Spinner className="animate-spin" size={20} /> : <>Enviar Ticket <PaperPlaneRight weight="bold" size={18} /></>}
                </button>
            </form>
        </div>
      </main>
    </div>
  );
}