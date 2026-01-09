"use client";

import React, { useEffect, useState, useRef } from "react";
import { X, Users, Flame, Warning, Cpu, Globe, LinkedinLogo, CheckCircle, SpinnerGap, DownloadSimple, FilePdf } from "@phosphor-icons/react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface Decisor {
  nome: string;
  cargo: string;
  linkedin_ou_fonte: string;
}

interface DeepSearchData {
  decisores: Decisor[];
  contexto_recente: string;
  analise_dor: {
    reputacao_online: string;
    ponto_fraco_digital: string;
  };
  perfil: {
    tom_de_voz: string;
    publico_alvo: string;
  };
  stack_tecnologico: string[];
}

interface DeepSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: {
    companyName: string;
    website?: string;
    sector?: string;
  };
}

const DeepSearchModal: React.FC<DeepSearchModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [data, setData] = useState<DeepSearchData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const dossierRef = useRef<HTMLDivElement>(null);

  const loadingMessages = [
    "Analisando site...",
    "Buscando decisores...",
    "Verificando reputação...",
    "Mapeando stack tecnológica...",
    "Gerando dossiê estratégico...",
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % loadingMessages.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (isOpen && initialData.companyName) {
      handleSearch();
    }
  }, [isOpen, initialData.companyName]);

  const handleSearch = async () => {
    setLoading(true);
    setError(null);
    setData(null);
    setLoadingStep(0);

    try {
      const response = await fetch("/api/deep-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(initialData),
      });

      if (!response.ok) {
        throw new Error("Falha ao buscar dados da Perplexity");
      }

      const result = await response.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || "Ocorreu um erro inesperado");
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = async () => {
    if (!data) return;
    
    setExporting(true);
    try {
      // 1. Create a hidden iframe to isolate the rendering process
      // This prevents visual flickering and CSS conflicts (like 'lab' color issues)
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.left = '-9999px';
      iframe.style.top = '0';
      iframe.style.width = '850px'; // Fixed width for A4 consistency
      iframe.style.height = '1200px';
      document.body.appendChild(iframe);

      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
      if (!iframeDoc) throw new Error("Could not access iframe document");

      // 2. Inject clean, HEX-only styled HTML for export
      const contentHtml = `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body { 
                margin: 0; 
                padding: 40px; 
                background-color: #0f172a; 
                color: #ffffff; 
                font-family: sans-serif; 
              }
              .header {
                margin-bottom: 40px;
                border-bottom: 1px solid #334155;
                padding-bottom: 20px;
              }
              .grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 25px;
              }
              .card {
                background-color: #1e293b;
                border: 1px solid #334155;
                border-radius: 20px;
                padding: 24px;
              }
              .card-title {
                font-size: 14px;
                font-weight: bold;
                text-transform: uppercase;
                margin-bottom: 20px;
                display: flex;
                align-items: center;
                gap: 8px;
              }
              .item-box {
                background-color: #0f172a;
                border-radius: 12px;
                padding: 14px;
                margin-bottom: 12px;
                border: 1px solid #1e293b;
              }
              .badge-box {
                background-color: rgba(249, 115, 22, 0.1);
                border: 1px solid rgba(249, 115, 22, 0.2);
                border-radius: 14px;
                padding: 18px;
                font-style: italic;
                color: #fed7aa;
                font-size: 15px;
                line-height: 1.6;
              }
              .tech-tag {
                background-color: #0f172a;
                border: 1px solid #334155;
                padding: 6px 12px;
                border-radius: 8px;
                font-size: 11px;
                color: #cbd5e1;
                display: inline-block;
                margin: 0 4px 4px 0;
              }
              .label {
                color: #64748b;
                font-size: 11px;
                text-transform: uppercase;
                margin-bottom: 6px;
                font-weight: bold;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 style="margin: 0; font-size: 32px; color: #ffffff;">Dossiê Estratégico: ${initialData.companyName}</h1>
              <p style="margin: 10px 0 0 0; color: #60a5fa; font-size: 16px; font-weight: bold; text-transform: uppercase; letter-spacing: 3px;">Sonar Intelligence Report</p>
            </div>

            <div class="grid">
              <div class="card">
                <div class="card-title" style="color: #60a5fa;">🎯 Decisores Estratégicos</div>
                ${(data.decisores || []).map(d => `
                  <div class="item-box">
                    <div style="font-weight: bold; font-size: 15px; color: #ffffff;">${d.nome || 'N/A'}</div>
                    <div style="color: #94a3b8; font-size: 13px; margin-top: 4px;">${d.cargo || 'Cargo não identificado'}</div>
                  </div>
                `).join('')}
                ${(!data.decisores || data.decisores.length === 0) ? '<p style="color: #64748b; font-size: 13px; font-style: italic;">Nenhum decisor identificado.</p>' : ''}
              </div>

              <div class="card">
                <div class="card-title" style="color: #fb923c;">🔥 Contexto Quebra-Gelo</div>
                <div class="badge-box">
                  "${data.contexto_recente || 'Sem informações recentes disponíveis.'}"
                </div>
              </div>

              <div class="card">
                <div class="card-title" style="color: #f87171;">⚠️ Dores & Oportunidades</div>
                <div style="margin-bottom: 20px;">
                  <div class="label">Reputação Online</div>
                  <div class="item-box" style="color: #e2e8f0; font-size: 14px; line-height: 1.5;">${data.analise_dor?.reputacao_online || 'N/A'}</div>
                </div>
                <div>
                  <div class="label">Ponto Fraco Digital</div>
                  <div class="item-box" style="background-color: rgba(239, 68, 68, 0.05); border-color: rgba(239, 68, 68, 0.1); color: #fecaca; font-size: 14px; line-height: 1.5;">${data.analise_dor?.ponto_fraco_digital || 'N/A'}</div>
                </div>
              </div>

              <div class="card">
                <div class="card-title" style="color: #34d399;">🛠️ Tech Stack & Perfil</div>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px;">
                  <div>
                    <div class="label">Tom de Voz</div>
                    <div style="color: #ffffff; font-size: 15px; font-weight: bold;">${data.perfil?.tom_de_voz || 'N/A'}</div>
                  </div>
                  <div>
                    <div class="label">Público-Alvo</div>
                    <div style="color: #ffffff; font-size: 15px; font-weight: bold;">${data.perfil?.publico_alvo || 'N/A'}</div>
                  </div>
                </div>
                <div class="label" style="margin-bottom: 12px;">Tecnologias Identificadas</div>
                <div>
                  ${(data.stack_tecnologico || []).map(t => `
                    <span class="tech-tag">${t}</span>
                  `).join('')}
                  ${(!data.stack_tecnologico || data.stack_tecnologico.length === 0) ? '<p style="color: #64748b; font-size: 11px; font-style: italic;">Nenhuma tecnologia identificada.</p>' : ''}
                </div>
              </div>
            </div>
          </body>
        </html>
      `;

      iframeDoc.open();
      iframeDoc.write(contentHtml);
      iframeDoc.close();

      // 3. Give it a tiny bit of time to render internal elements
      await new Promise(resolve => setTimeout(resolve, 150));

      const canvas = await html2canvas(iframeDoc.body, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#0f172a",
        logging: false,
      });

      // 4. Remove iframe and process download
      document.body.removeChild(iframe);
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, (pdfHeight - 20) / imgHeight);
      
      const finalWidth = imgWidth * ratio;
      const finalHeight = imgHeight * ratio;
      
      pdf.addImage(imgData, "PNG", (pdfWidth - finalWidth) / 2, 10, finalWidth, finalHeight);
      pdf.save(`Dossie_${initialData.companyName.replace(/\s+/g, "_")}.pdf`);
    } catch (err) {
      console.error("Erro ao exportar PDF:", err);
    } finally {
      setExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 transition-all animate-in fade-in duration-300">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-white">
              DeepSearch: {initialData.companyName}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
              <Cpu size={14} weight="fill" />
              SONAR IA
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 transition-colors text-slate-400"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* Content */}
        <div 
          className="flex-1 overflow-auto p-6 space-y-6" 
          ref={dossierRef} 
          id="dossier-content"
          style={{ backgroundColor: '#0f172a' }}
        >
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-6">
              <div className="relative">
                <SpinnerGap size={64} className="text-blue-500 animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Cpu size={24} className="text-blue-400 animate-pulse" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-xl font-medium text-white">
                  {loadingMessages[loadingStep]}
                </p>
                <p className="text-slate-400 text-sm">
                  Isso pode levar cerca de 10-15 segundos...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="p-8 text-center space-y-4">
              <div className="inline-flex p-4 rounded-full bg-red-500/10 text-red-500">
                <Warning size={32} />
              </div>
              <p className="text-white font-medium">{error}</p>
              <button
                onClick={handleSearch}
                className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
              >
                Tentar novamente
              </button>
            </div>
          ) : data ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-bottom-4 duration-500" style={{ backgroundColor: '#0f172a' }}>
              {/* Card 1: Decisores */}
              <div 
                className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4 shadow-lg"
                style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
              >
                <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-wider text-xs">
                  <Users size={18} weight="fill" />
                  🎯 Decisores Estratégicos
                </div>
                <div className="space-y-3">
                  {(data.decisores || []).map((decisor, idx) => (
                    <div 
                      key={idx} 
                      className="bg-slate-900/50 rounded-xl p-3 border border-slate-700/50"
                      style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-white font-semibold text-sm">{decisor.nome || 'N/A'}</p>
                          <p className="text-slate-400 text-xs">{decisor.cargo || 'Cargo não identificado'}</p>
                        </div>
                        {decisor.linkedin_ou_fonte && (
                          <a
                            href={decisor.linkedin_ou_fonte.startsWith('http') ? decisor.linkedin_ou_fonte : `https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(decisor.nome)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-slate-500 hover:text-blue-400 transition-colors"
                          >
                            <LinkedinLogo size={18} weight="fill" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!data.decisores || data.decisores.length === 0) && (
                    <p className="text-slate-500 text-sm italic">Nenhum decisor encontrado.</p>
                  )}
                </div>
              </div>

              {/* Card 2: Quebra-Gelo */}
              <div 
                className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4 shadow-lg"
                style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
              >
                <div className="flex items-center gap-2 text-orange-400 font-bold uppercase tracking-wider text-xs">
                  <Flame size={18} weight="fill" />
                  🔥 Contexto Quebra-Gelo
                </div>
                <div 
                  className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4"
                  style={{ backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'rgba(249, 115, 22, 0.2)' }}
                >
                  <p className="text-orange-200 text-sm leading-relaxed italic">
                    "{data.contexto_recente || 'Sem informações recentes disponíveis.'}"
                  </p>
                </div>
                <p className="text-slate-400 text-xs flex items-start gap-1">
                  <CheckCircle size={14} className="text-green-500 flex-shrink-0 mt-0.5" />
                  Use este contexto para iniciar uma conversa personalizada.
                </p>
              </div>

              {/* Card 3: Dores & Oportunidades */}
              <div 
                className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4 shadow-lg"
                style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
              >
                <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-wider text-xs">
                  <Warning size={18} weight="fill" />
                  ⚠️ Dores & Oportunidades
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Reputação Online</p>
                    <p 
                      className="text-slate-200 text-sm bg-slate-900/50 p-3 rounded-lg border border-slate-700/50"
                      style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
                    >
                      {data.analise_dor?.reputacao_online || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Ponto Fraco Digital</p>
                    <p 
                      className="text-slate-200 text-sm bg-red-500/5 p-3 rounded-lg border border-red-500/20"
                      style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)', borderColor: 'rgba(239, 68, 68, 0.2)' }}
                    >
                      {data.analise_dor?.ponto_fraco_digital || 'N/A'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 4: Tech Stack & Perfil */}
              <div 
                className="bg-slate-800/50 border border-slate-700 rounded-2xl p-5 space-y-4 shadow-lg"
                style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
              >
                <div className="flex items-center gap-2 text-emerald-400 font-bold uppercase tracking-wider text-xs">
                  <Cpu size={18} weight="fill" />
                  🛠️ Tech Stack & Perfil
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Tom de Voz</p>
                    <p className="text-white text-sm font-medium">{data.perfil?.tom_de_voz || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">Público-Alvo</p>
                    <p className="text-white text-sm font-medium line-clamp-2">{data.perfil?.publico_alvo || 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">Tecnologias Identificadas</p>
                  <div className="flex flex-wrap gap-2">
                    {(data.stack_tecnologico || []).map((tech, idx) => (
                      <span 
                        key={idx} 
                        className="px-2 py-1 rounded-md bg-slate-900 text-slate-300 text-[10px] font-medium border border-slate-700"
                        style={{ backgroundColor: '#0f172a', borderColor: '#334155' }}
                      >
                        {tech}
                      </span>
                    ))}
                    {(!data.stack_tecnologico || data.stack_tecnologico.length === 0) && (
                      <p className="text-slate-500 text-xs italic">Nenhuma ferramenta detectada.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3">
          {data && !loading && (
            <button
              onClick={handleExportPDF}
              disabled={exporting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <SpinnerGap size={18} className="animate-spin" />
                  Exportando...
                </>
              ) : (
                <>
                  <FilePdf size={18} weight="fill" />
                  Exportar PDF
                </>
              )}
            </button>
          )}
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-semibold transition-colors"
          >
            Fechar Dossiê
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeepSearchModal;
