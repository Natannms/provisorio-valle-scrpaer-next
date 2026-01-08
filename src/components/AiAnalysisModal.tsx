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
         <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
           <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-w-sm w-full">
             <p className="text-red-600 dark:text-red-400 font-medium text-center">Erro ao renderizar análise: {data.error}</p>
             <button onClick={onClose} className="mt-6 w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-xl font-semibold transition-colors">Fechar</button>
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
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all">
              <div className="w-full max-w-6xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col border border-gray-200 dark:border-gray-700">
                 {/* Header */}
                 <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                      <Robot size={24} className="text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-900 dark:text-gray-100">Análise Estratégica de Perfil</h2>
                      <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">
                        {jobTitle || "SWOT & Growth"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="px-3 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                    >
                      <Copy size={16} />
                      {copied ? "Copiado!" : "Copiar JSON"}
                    </button>
                    <button
                      onClick={onClose}
                      className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400"
                    >
                      <X size={20} weight="bold" />
                    </button>
                  </div>
                </div>
      
                <div className="flex-1 overflow-auto p-6 space-y-8 bg-gray-50/30 dark:bg-gray-900/30">
                  
                  {/* Key Insights */}
                  {key_insights && (
                      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
                          <h3 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-3 flex items-center gap-2">
                              <Lightning size={20} /> Insights Chave
                          </h3>
                          <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {key_insights.map((insight: string, idx: number) => (
                                  <li key={idx} className="flex gap-2 text-sm text-indigo-800 dark:text-indigo-200 bg-white/60 dark:bg-gray-800/60 p-2 rounded-md">
                                      <span className="text-indigo-400">•</span> {insight}
                                  </li>
                              ))}
                          </ul>
                      </div>
                  )}

                  {/* SWOT Matrix */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-gray-100 mb-4">Matriz SWOT</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Strengths */}
                          <div className="bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/30 p-5 rounded-xl">
                              <h4 className="font-bold text-green-800 dark:text-green-300 mb-3 flex items-center gap-2">FORÇAS (Strengths)</h4>
                              <ul className="space-y-2">
                                  {swot?.strengths?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-green-700 dark:text-green-400 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Weaknesses */}
                          <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 p-5 rounded-xl">
                              <h4 className="font-bold text-red-800 dark:text-red-300 mb-3 flex items-center gap-2">FRAQUEZAS (Weaknesses)</h4>
                              <ul className="space-y-2">
                                  {swot?.weaknesses?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-red-700 dark:text-red-400 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Opportunities */}
                          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 p-5 rounded-xl">
                              <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-3 flex items-center gap-2">OPORTUNIDADES (Opportunities)</h4>
                              <ul className="space-y-2">
                                  {swot?.opportunities?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-blue-700 dark:text-blue-400 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                          {/* Threats */}
                          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-100 dark:border-yellow-800/30 p-5 rounded-xl">
                              <h4 className="font-bold text-yellow-800 dark:text-yellow-300 mb-3 flex items-center gap-2">AMEAÇAS (Threats)</h4>
                              <ul className="space-y-2">
                                  {swot?.threats?.map((item: string, idx: number) => (
                                      <li key={idx} className="text-sm text-yellow-800 dark:text-yellow-400 flex gap-2">
                                          <span className="font-bold">•</span> {item}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      </div>
                  </div>

                  {/* Growth Opportunities */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-gray-100 mb-4">Oportunidades de Crescimento</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {growth_opportunities?.map((op: any, idx: number) => (
                              <div key={idx} className="bg-white dark:bg-gray-800 border border-zinc-200 dark:border-gray-700 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                                  <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-bold text-zinc-900 dark:text-gray-100">{op.title}</h4>
                                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                          op.impact === 'High' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                      }`}>{op.impact || 'Medium'} Impact</span>
                                  </div>
                                  <p className="text-sm text-zinc-600 dark:text-gray-400">{op.description}</p>
                              </div>
                          ))}
                      </div>
                  </div>

                  {/* Content Strategy */}
                  <div>
                      <h3 className="text-xl font-bold text-zinc-900 dark:text-gray-100 mb-4">Estratégia de Conteúdo (30 Dias)</h3>
                      <div className="space-y-4">
                          {content_strategy?.map((week: any, idx: number) => (
                              <div key={idx} className="flex gap-4 bg-white dark:bg-gray-800 border border-zinc-100 dark:border-gray-700 p-4 rounded-xl">
                                  <div className="flex-shrink-0 w-16 h-16 bg-zinc-100 dark:bg-gray-700 rounded-lg flex flex-col items-center justify-center text-zinc-500 dark:text-gray-400">
                                      <span className="text-xs uppercase font-bold">Semana</span>
                                      <span className="text-2xl font-bold">{week.week}</span>
                                  </div>
                                  <div>
                                      <h4 className="font-bold text-zinc-900 dark:text-gray-100 mb-1">{week.focus}</h4>
                                      <div className="flex flex-wrap gap-2">
                                          {week.ideas?.map((idea: string, i: number) => (
                                              <span key={i} className="text-sm bg-zinc-50 dark:bg-gray-700 text-zinc-700 dark:text-gray-300 px-3 py-1 rounded-full border border-zinc-200 dark:border-gray-600">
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
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all">
            <div className="w-full max-w-6xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col border border-gray-200 dark:border-gray-700">
               {/* Header */}
               <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                    <Robot size={24} className="text-pink-600 dark:text-pink-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-zinc-900 dark:text-gray-100">Análise de Sentimento de Comentários</h2>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                      {jobTitle || "Análise Detalhada"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="px-3 py-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all text-gray-600 dark:text-gray-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                  >
                    <Copy size={16} />
                    {copied ? "Copiado!" : "Copiar JSON"}
                  </button>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400"
                  >
                    <X size={20} weight="bold" />
                  </button>
                </div>
              </div>
    
              <div className="flex-1 overflow-auto p-6 space-y-6 bg-gray-50/30 dark:bg-gray-900/30">
                
                {/* Overview Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
                    <div>
                      <p className="text-sm text-zinc-500 dark:text-gray-400 mb-1">Sentimento Dominante</p>
                      <p className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{overview?.dominant_sentiment || "—"}</p>
                    </div>
                    <div className={`p-3 rounded-full ${
                      overview?.dominant_sentiment?.toLowerCase().includes("positivo") ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400" :
                      overview?.dominant_sentiment?.toLowerCase().includes("negativo") ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                    }`}>
                      {overview?.dominant_sentiment?.toLowerCase().includes("positivo") ? <Smiley size={32} /> :
                       overview?.dominant_sentiment?.toLowerCase().includes("negativo") ? <SmileySad size={32} /> : <SmileyMeh size={32} />}
                    </div>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
                     <p className="text-sm text-zinc-500 dark:text-gray-400 mb-1">Score de Sentimento</p>
                     <div className="flex items-end gap-2">
                        <p className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{overview?.sentiment_score}</p>
                        <p className="text-sm text-zinc-400 dark:text-gray-500 mb-1">/ 1.0</p>
                     </div>
                     <div className="w-full bg-zinc-100 dark:bg-gray-700 h-2 rounded-full mt-2 overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${(overview?.sentiment_score || 0) * 100}%` }}
                        />
                     </div>
                  </div>
    
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
                     <p className="text-sm text-zinc-500 dark:text-gray-400 mb-1">Total de Comentários</p>
                     <p className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{overview?.total_comments}</p>
                     <p className="text-xs text-zinc-400 dark:text-gray-500 mt-1">Amostra analisada</p>
                  </div>
                </div>
    
                {/* Statistics & Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Sentiment Distribution */}
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm lg:col-span-1">
                    <h3 className="font-semibold text-zinc-900 dark:text-gray-100 mb-4">Distribuição</h3>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-green-700 dark:text-green-400 font-medium">Positivo</span>
                          <span className="text-zinc-600 dark:text-gray-400">{statistics?.positive_pct}%</span>
                        </div>
                        <div className="w-full bg-green-50 dark:bg-green-900/20 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-green-500 rounded-full" style={{ width: `${statistics?.positive_pct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700 dark:text-gray-400 font-medium">Neutro</span>
                          <span className="text-zinc-600 dark:text-gray-400">{statistics?.neutral_pct}%</span>
                        </div>
                        <div className="w-full bg-gray-50 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-gray-400 dark:bg-gray-500 rounded-full" style={{ width: `${statistics?.neutral_pct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-red-700 dark:text-red-400 font-medium">Negativo</span>
                          <span className="text-zinc-600 dark:text-gray-400">{statistics?.negative_pct}%</span>
                        </div>
                        <div className="w-full bg-red-50 dark:bg-red-900/20 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500 rounded-full" style={{ width: `${statistics?.negative_pct}%` }} />
                        </div>
                      </div>
                    </div>
    
                    <div className="mt-8">
                      <h3 className="font-semibold text-zinc-900 dark:text-gray-100 mb-4">Insights Culturais</h3>
                      <ul className="space-y-2">
                        {cultural_insights?.map((insight: string, idx: number) => (
                          <li key={idx} className="flex gap-2 text-sm text-zinc-600 dark:text-gray-300 bg-purple-50 dark:bg-purple-900/20 p-2 rounded-md">
                            <Lightning size={16} className="text-purple-600 dark:text-purple-400 flex-shrink-0 mt-0.5" />
                            {insight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
    
                  {/* Clusters & Top Comments */}
                  <div className="lg:col-span-2 space-y-6">
                    
                    {/* Clusters */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
                      <h3 className="font-semibold text-zinc-900 dark:text-gray-100 mb-4">Clusters Temáticos</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {clusters?.map((cluster: any, idx: number) => (
                          <div key={idx} className="p-4 rounded-lg border border-zinc-100 dark:border-gray-700 bg-zinc-50 dark:bg-gray-900/50 hover:bg-zinc-100 dark:hover:bg-gray-700 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium text-zinc-900 dark:text-gray-100 flex items-center gap-2">
                                <Tag size={16} className="text-blue-500 dark:text-blue-400" />
                                {cluster.theme}
                              </span>
                              <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                cluster.relevance === 'high' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' : 
                                cluster.relevance === 'medium' ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300' : 'bg-zinc-100 dark:bg-gray-800 text-zinc-500 dark:text-gray-400'
                              }`}>
                                {cluster.relevance}
                              </span>
                            </div>
                            <p className="text-sm text-zinc-600 dark:text-gray-400">{cluster.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
    
                    {/* Top Comments */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
                      <h3 className="font-semibold text-zinc-900 dark:text-gray-100 mb-4">Comentários Influentes</h3>
                      <div className="space-y-4">
                        {top_influential_comments?.map((comment: any, idx: number) => (
                          <div key={idx} className="flex gap-4 p-4 rounded-lg border border-zinc-100 dark:border-gray-700 bg-gradient-to-r from-zinc-50 to-white dark:from-gray-900/50 dark:to-gray-800">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-zinc-200 dark:bg-gray-700 flex items-center justify-center">
                              <User size={20} className="text-zinc-400 dark:text-gray-500" />
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <span className="font-medium text-zinc-900 dark:text-gray-100 text-sm">{comment.username}</span>
                                <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 px-2 py-0.5 rounded-full font-medium">Impacto: {comment.impact}</span>
                              </div>
                              <p className="text-sm text-zinc-600 dark:text-gray-400 mt-1 italic">"{comment.text}"</p>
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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all">
      <div className="w-full max-w-4xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-gray-700 bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
              <Robot size={24} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Análise Estratégica AI</h2>
              <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest">
                {jobTitle || "Análise de Perfil"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-full hover:bg-white/10 transition-all text-white/90 hover:text-white flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
              title="Copiar Markdown"
            >
              <Copy size={16} />
              {copied ? "Copiado!" : "Copiar"}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 transition-colors text-white"
            >
              <X size={20} weight="bold" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-8 bg-gray-50/30 dark:bg-gray-900/30">
          <div className="prose prose-zinc dark:prose-invert max-w-none bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-sm border border-zinc-200 dark:border-gray-700">
            <pre className="whitespace-pre-wrap font-sans text-zinc-700 dark:text-gray-300 text-base leading-relaxed">
              {content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
