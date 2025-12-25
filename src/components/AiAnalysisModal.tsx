"use client";
import { X, Robot, Copy } from "@phosphor-icons/react";
import { useState } from "react";

type AiAnalysisModalProps = {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  jobTitle?: string;
};

export default function AiAnalysisModal({ isOpen, onClose, content, jobTitle }: AiAnalysisModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Robot size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Análise Estratégica AI</h2>
              <p className="text-xs text-white/80">
                {jobTitle || "Análise de Perfil"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/90 hover:text-white flex items-center gap-2 text-sm"
              title="Copiar Markdown"
            >
              <Copy size={18} />
              {copied ? "Copiado!" : "Copiar"}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-8 bg-zinc-50">
          <div className="prose prose-zinc max-w-none bg-white p-8 rounded-xl shadow-sm border border-zinc-200">
            <pre className="whitespace-pre-wrap font-sans text-zinc-700 text-base leading-relaxed">
              {content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
