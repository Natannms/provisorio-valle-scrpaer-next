"use client";
import { X, Robot, Copy, Smiley, SmileyMeh, SmileySad, Tag, Lightning, User } from "@phosphor-icons/react";
import { useState } from "react";

type AiAnalysisModalProps = {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  jobTitle?: string;
  analysisType?: "PROFILE_SWOT" | "COMMENTS_SENTIMENT";
};

export default function AiAnalysisModal({ isOpen, onClose, content, jobTitle, analysisType }: AiAnalysisModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render Dashboard for Comments Sentiment OR Profile SWOT (if JSON)
  const isJson = content.trim().startsWith("{");
  if (analysisType === "COMMENTS_SENTIMENT" || isJson) {
    let data: any = {};
    try {
      data = JSON.parse(content);
    } catch (e) {
      // Fallback if content is not valid JSON
      data = { error: "Formato de análise inválido", raw: content };
    }

    if (data.error) {
      // ... existing error UI ...
       return (
         <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
           <div className="bg-white p-6 rounded-lg">
             <p className="text-red-600">Erro ao renderizar análise: {data.error}</p>
             <button onClick={onClose} className="mt-4 px-4 py-2 bg-gray-200 rounded">Fechar</button>
           </div>
         </div>
       );
    }

    // Determine layout based on data structure
    const isComments = !!data.overview;
    const isProfile = !!data.swot;

    if (isProfile) {
        const { swot, growth_opportunities, content_strategy, key_insights } = data;
        return (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
              <div className="w-full max-w-6xl rounded-2xl bg-zinc-50 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
                 {/* Header */}
                 <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-white">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <Robot size={24} className="text-indigo-600" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-900">Análise Estratégica de Perfil</h2>
                      <p className="text-xs text-zinc-500">
                        {jobTitle || "SWOT & Growth"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="p-2 rounded-lg hover:bg-zinc-100 transition-colors text-zinc-600 flex items-center gap-2 text-sm"
                    >
                      <Copy size={18} />
                      {copied ? "Copiado!" : "Copiar JSON"}
                    </button>
                    <button
                      onClick={onClose}
                      className="p-2 rounded-lg hover:bg-zinc-100 transition-colors text-zinc-600"
                    >
                      <X size={20} />
                    </button>
                  </div>
                </div>
      
                <div className="flex-1 overflow-auto p-6 space-y-8 custom-scrollbar">
                  
                  {/* Key Insights */}
                  {key_insights && (
                      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100">
                          <h3 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                              <Lightning size={20} /> Insights Chave
                          </h3>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {key_insights.map((insight: string, idx: number) => (
                                  <li key={idx} className="flex gap-2 text-sm text-indigo-800 bg-white/60 p-2 rounded-md">
                                      <span className="text-indigo-400">•</span> {insight}
                                  </li>
                              ))}
                          </ul>
                      </div>
                  )}

                  {/* SWOT Matrix */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 mb-4">Matriz SWOT</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Strengths */}
                          <div className="bg-green-50 border border-green-100 p-5 rounded-xl">
                              <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">FORÇAS (Strengths)</h4>
                              <ul className="space-y-2">
                                  {swot?.strengths?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-green-700 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Weaknesses */}
                          <div className="bg-red-50 border border-red-100 p-5 rounded-xl">
                              <h4 className="font-bold text-red-800 mb-3 flex items-center gap-2">FRAQUEZAS (Weaknesses)</h4>
                              <ul className="space-y-2">
                                  {swot?.weaknesses?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-red-700 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Opportunities */}
                          <div className="bg-blue-50 border border-blue-100 p-5 rounded-xl">
                              <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">OPORTUNIDADES (Opportunities)</h4>
                              <ul className="space-y-2">
                                  {swot?.opportunities?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-blue-700 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Threats */}
                          <div className="bg-yellow-50 border border-yellow-100 p-5 rounded-xl">
                              <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">AMEAÇAS (Threats)</h4>
                              <ul className="space-y-2">
                                  {swot?.threats?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-yellow-800 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      </div>
                  </div>

                  {/* Growth Opportunities */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 mb-4">Oportunidades de Crescimento</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {growth_opportunities?.map((op: any, idx: number) => (
                              <div key={idx} className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-bold text-zinc-900">{op.title}</h4>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                          op.impact === 'High' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                      }`}>{op.impact || 'Medium'} Impact</span>
                                  </div>
                                  <p className="text-sm text-zinc-600">{op.description}</p>
                              </div>
                          ))}
                      </div>
                  </div>

                  {/* Content Strategy */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 mb-4">Estratégia de Conteúdo (30 Dias)</h3>
                      <div className="space-y-4">
                          {content_strategy?.map((week: any, idx: number) => (
                              <div key={idx} className="flex gap-4 bg-white border border-zinc-100 p-4 rounded-xl">
                                  <div className="flex-shrink-0 w-16 h-16 bg-zinc-100 rounded-lg flex flex-col items-center justify-center text-zinc-500">
                                      <span className="text-xs uppercase font-bold">Semana</span>
                                      <span className="text-2xl font-bold">{week.week}</span>
                                  </div>
                                  <div>
                                      <h4 className="font-bold text-zinc-900 mb-1">{week.focus}</h4>
                                      <div className="flex flex-wrap gap-2">
                                          {week.ideas?.map((idea: string, i: number) => (
                                              <span key={i} className="text-sm bg-zinc-50 text-zinc-700 px-3 py-1 rounded-full border border-zinc-200">
                                                  {idea}
                                              </span>
                                          ))}
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  </div>

                </div>
              </div>
            </div>
          );
    }
    
    // Fallback for Comments Sentiment (uses existing code structure if needed, or reuses the logic below)
    if (isComments) {
        const { overview, statistics, clusters, cultural_insights, top_influential_comments } = data;
        return (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="w-full max-w-6xl rounded-2xl bg-zinc-50 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
               {/* Header */}
               <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-white">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-pink-100 rounded-lg">
                    <Robot size={24} className="text-pink-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-zinc-900">Análise de Sentimento de Comentários</h2>
                    <p className="text-xs text-zinc-500">
                      {jobTitle || "Análise Detalhada"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="p-2 rounded-lg hover:bg-zinc-100 transition-colors text-zinc-600 flex items-center gap-2 text-sm"
                  >
                    <Copy size={18} />
                    {copied ? "Copiado!" : "Copiar JSON"}
                  </button>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-zinc-100 transition-colors text-zinc-600"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>
    
              <div className="flex-1 overflow-auto p-6 space-y-6 custom-scrollbar">
                
                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-sm text-zinc-500 mb-1">Sentimento Dominante</p>
                      <p className="text-2xl font-bold text-zinc-900">{overview?.dominant_sentiment || "—"}</p>
                    </div>
                    <div className={`p-3 rounded-full ${
                      overview?.dominant_sentiment?.toLowerCase().includes("positivo") ? "bg-green-100 text-green-600" :
                      overview?.dominant_sentiment?.toLowerCase().includes("negativo") ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-600"
                    }`}>
                      {overview?.dominant_sentiment?.toLowerCase().includes("positivo") ? <Smiley size={32} /> :
                       overview?.dominant_sentiment?.toLowerCase().includes("negativo") ? <SmileySad size={32} /> : <SmileyMeh size={32} />}
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                     <p className="text-sm text-zinc-500 mb-1">Score de Sentimento</p>
                     <div className="flex items-end gap-2">
                        <p className="text-2xl font-bold text-zinc-900">{overview?.sentiment_score}</p>
                        <p className="text-sm text-zinc-400 mb-1">/ 1.0</p>
                     </div>
                     <div className="w-full bg-zinc-100 h-2 rounded-full mt-2 overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${(overview?.sentiment_score || 0) * 100}%` }}
                        />
                     </div>
                  </div>
    
                  <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                     <p className="text-sm text-zinc-500 mb-1">Total de Comentários</p>
                     <p className="text-2xl font-bold text-zinc-900">{overview?.total_comments}</p>
                     <p className="text-xs text-zinc-400 mt-1">Amostra analisada</p>
                  </div>
                </div>
    
                {/* Statistics & Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Sentiment Distribution */}
                  <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm lg:col-span-1">
                    <h3 className="font-semibold text-zinc-900 mb-4">Distribuição</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-green-700 font-medium">Positivo</span>
                          <span className="text-zinc-600">{statistics?.positive_pct}%</span>
                        </div>
                        <div className="w-full bg-green-50 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${statistics?.positive_pct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700 font-medium">Neutro</span>
                          <span className="text-zinc-600">{statistics?.neutral_pct}%</span>
                        </div>
                        <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-gray-400 rounded-full" style={{ width: `${statistics?.neutral_pct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-red-700 font-medium">Negativo</span>
                          <span className="text-zinc-600">{statistics?.negative_pct}%</span>
                        </div>
                        <div className="w-full bg-red-50 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${statistics?.negative_pct}%` }} />
                        </div>
                      </div>
                    </div>
    
                    <div className="mt-8">
                      <h3 className="font-semibold text-zinc-900 mb-4">Insights Culturais</h3>
                      <ul className="space-y-2">
                        {cultural_insights?.map((insight: string, idx: number) => (
                          <li key={idx} className="flex gap-2 text-sm text-zinc-600 bg-purple-50 p-2 rounded-md">
                            <Lightning size={16} className="text-purple-600 flex-shrink-0 mt-0.5" />
                            {insight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
    
                  {/* Clusters & Top Comments */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Clusters */}
                    <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                      <h3 className="font-semibold text-zinc-900 mb-4">Clusters Temáticos</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {clusters?.map((cluster: any, idx: number) => (
                          <div key={idx} className="p-4 rounded-lg border border-zinc-100 bg-zinc-50 hover:bg-zinc-100 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-zinc-900 flex items-center gap-2">
                                <Tag size={16} className="text-blue-500" />
                                {cluster.theme}
                              </span>
                              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                cluster.relevance === 'high' ? 'bg-blue-100 text-blue-700' : 
                                cluster.relevance === 'medium' ? 'bg-gray-200 text-gray-700' : 'bg-zinc-100 text-zinc-500'
                              }`}>
                                {cluster.relevance}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-600">{cluster.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
    
                    {/* Top Comments */}
                    <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                      <h3 className="font-semibold text-zinc-900 mb-4">Comentários Influentes</h3>
                      <div className="space-y-4">
                        {top_influential_comments?.map((comment: any, idx: number) => (
                          <div key={idx} className="flex gap-4 p-4 rounded-lg border border-zinc-100 bg-gradient-to-r from-zinc-50 to-white">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-200 flex items-center justify-center">
                              <User size={20} className="text-zinc-400" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="font-medium text-zinc-900 text-sm">{comment.username}</span>
                                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full font-medium">Impacto: {comment.impact}</span>
                              </div>
                              <p className="text-sm text-zinc-600 mt-1 italic">"{comment.text}"</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
    
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  }

  // Default / Profile SWOT (Markdown Fallback)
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
        <div className="flex-1 overflow-auto p-8 bg-zinc-50 custom-scrollbar">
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
