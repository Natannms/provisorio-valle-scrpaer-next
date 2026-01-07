import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CaretDown } from '@phosphor-icons/react/dist/ssr';

export default function FAQ() {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900">
      <header className="border-b border-zinc-100 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-zinc-600 hover:text-purple-600 transition font-medium">
            <ArrowLeft weight="bold" />
            Back to Home
          </Link>
          <span className="font-bold text-xl text-purple-600">Curely</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16">
        <div className="text-center mb-16">
            <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-zinc-500">Everything you need to know about Curely and how it works.</p>
        </div>

        <div className="space-y-6">
          <FAQItem 
            question="É legal fazer scraping desses dados?" 
            answer="Sim. A Curely coleta apenas dados que são publicamente acessíveis na web. Não acessamos contas privadas nem dados protegidos por login. Atuamos como um 'navegador automatizado de alta velocidade', respeitando as diretrizes éticas de coleta de dados públicos."
          />
          <FAQItem 
            question="Preciso saber programar para usar a plataforma?" 
            answer="Não! Nossa plataforma é 'No-Code'. Se você sabe usar o Google, sabe usar o Curely. Basta colar um link e clicar em 'Analisar'. Toda a complexidade técnica é gerenciada por nós."
          />
          <FAQItem 
            question="Os dados de e-mail do Google Maps são garantidos?" 
            answer="Nós extraímos o que está público. Se a empresa disponibilizou o e-mail no perfil do Google Maps ou no site vinculado, nós o capturamos com alta precisão. Não geramos nem adivinhamos e-mails privados."
          />
          <FAQItem 
            question="Como funciona a análise de IA do YouTube?" 
            answer="Utilizamos modelos avançados (como GPT-4) para ler cada comentário, classificar o tom (feliz, bravo, neutro) e agrupar tópicos semelhantes. Entregamos um relatório executivo pronto com insights acionáveis, economizando horas de leitura manual."
          />
          <FAQItem 
            question="Posso cancelar minha assinatura a qualquer momento?" 
            answer="Sim, absolutamente. Você pode cancelar sua assinatura diretamente no painel de controle a qualquer momento. O acesso continuará ativo até o final do período de cobrança atual."
          />
           <FAQItem 
            question="Oferecem suporte técnico?" 
            answer="Sim. Todos os planos incluem acesso à nossa base de conhecimento. Planos Pro e Business têm acesso a suporte prioritário por e-mail para ajudar com quaisquer dúvidas ou problemas."
          />
        </div>
      </main>

      <footer className="bg-zinc-50 border-t border-zinc-200 py-12 text-center mt-20">
        <p className="text-zinc-500 text-sm">Still have questions? <a href="mailto:help@curely.ai" className="text-purple-600 font-medium">Contact Support</a></p>
      </footer>
    </div>
  );
}

function FAQItem({ question, answer }: { question: string, answer: string }) {
    return (
        <div className="border border-zinc-200 rounded-2xl p-6 hover:border-purple-200 transition-colors bg-white">
            <h3 className="font-bold text-lg text-zinc-900 mb-2 flex justify-between items-center">
                {question}
            </h3>
            <p className="text-zinc-600 leading-relaxed text-sm">
                {answer}
            </p>
        </div>
    );
}