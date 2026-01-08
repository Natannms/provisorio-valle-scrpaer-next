import React from 'react';
import { 
  YoutubeLogo, 
  TrendUp, 
  Eye, 
  ThumbsUp, 
  VideoCamera, 
  FilmStrip, 
  Broadcast,
  Lightbulb,
  CheckCircle,
  X,
  Copy
} from '@phosphor-icons/react';

interface YoutubeAnalysisDashboardProps {
  content: string;
  onClose: () => void;
}

export function YoutubeAnalysisDashboard({ content, onClose }: YoutubeAnalysisDashboardProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // 1. Try to parse JSON
  let data: any = null;
  let isJson = false;

  try {
    if (content.trim().startsWith('{')) {
      data = JSON.parse(content);
      isJson = true;
    }
  } catch (e) {
    console.error("Failed to parse YouTube analysis JSON", e);
    isJson = false;
  }

  // 2. Fallback to Markdown Text if not JSON
  if (!isJson || !data) {
    return (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
        <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-2xl border border-gray-200 dark:border-gray-700">
          <div className="mb-8 flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Relatório de Análise</h2>
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">Visão Geral Detalhada</p>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400"
            >
              <X size={20} weight="bold" />
            </button>
          </div>
          <div className="prose prose-sm dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
            {content}
          </div>
        </div>
      </div>
    );
  }

  // 3. Render JSON Dashboard
  const { summary, channel_diagnosis, content_performance, best_topics, improvement_opportunities, strategic_recommendations } = data;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
      <div className="w-full max-w-6xl rounded-2xl bg-zinc-50 dark:bg-gray-900 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-gray-800 bg-white dark:bg-gray-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <YoutubeLogo size={24} className="text-red-600 dark:text-red-400" weight="fill" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-gray-100">Análise de Canal YouTube</h2>
              <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Diagnóstico & Estratégia</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-gray-700 transition-all text-zinc-600 dark:text-gray-400 flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
            >
              <Copy size={16} />
              {copied ? "Copiado!" : "Copiar JSON"}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-gray-700 transition-colors text-zinc-600 dark:text-gray-400"
            >
              <X size={20} weight="bold" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          
          {/* KPI Cards */}
          {summary && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-2 text-zinc-500 mb-1">
                  <VideoCamera size={18} />
                  <span className="text-xs font-medium uppercase">Total Vídeos</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900">{summary.total_videos}</p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-2 text-zinc-500 mb-1">
                  <Eye size={18} />
                  <span className="text-xs font-medium uppercase">Total Views</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900">
                  {new Intl.NumberFormat('pt-BR', { notation: "compact" }).format(summary.total_views)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-2 text-zinc-500 mb-1">
                  <TrendUp size={18} />
                  <span className="text-xs font-medium uppercase">Média Views</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900">
                  {new Intl.NumberFormat('pt-BR', { notation: "compact" }).format(summary.avg_views)}
                </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
                <div className="flex items-center gap-2 text-zinc-500 mb-1">
                  <ThumbsUp size={18} />
                  <span className="text-xs font-medium uppercase">Taxa Engajamento</span>
                </div>
                <p className="text-2xl font-bold text-zinc-900">{summary.engagement_rate}</p>
              </div>
            </div>
          )}

          {/* Channel Diagnosis */}
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h3 className="font-semibold text-zinc-900 mb-3 flex items-center gap-2">
              <Lightbulb size={20} className="text-yellow-500" />
              Diagnóstico do Canal
            </h3>
            <p className="text-sm text-zinc-700 leading-relaxed">
              {channel_diagnosis}
            </p>
          </div>

          {/* Content Performance Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Shorts */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                  <FilmStrip size={20} className="text-red-500" /> Shorts
                </h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  content_performance?.shorts?.engagement?.includes('High') ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {content_performance?.shorts?.engagement || 'N/A'} Eng.
                </span>
              </div>
              <div className="flex gap-4 mb-3 text-sm">
                <div>
                  <span className="block text-zinc-400 text-xs">Vídeos</span>
                  <span className="font-bold">{content_performance?.shorts?.count || 0}</span>
                </div>
                <div>
                  <span className="block text-zinc-400 text-xs">Views</span>
                  <span className="font-bold">{new Intl.NumberFormat('pt-BR', { notation: "compact" }).format(content_performance?.shorts?.views || 0)}</span>
                </div>
              </div>
              <p className="text-xs text-zinc-600 border-t pt-2 border-zinc-100">
                {content_performance?.shorts?.analysis}
              </p>
            </div>

            {/* Videos */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                  <VideoCamera size={20} className="text-blue-500" /> Vídeos Longos
                </h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  content_performance?.videos?.engagement?.includes('High') ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {content_performance?.videos?.engagement || 'N/A'} Eng.
                </span>
              </div>
              <div className="flex gap-4 mb-3 text-sm">
                <div>
                  <span className="block text-zinc-400 text-xs">Vídeos</span>
                  <span className="font-bold">{content_performance?.videos?.count || 0}</span>
                </div>
                <div>
                  <span className="block text-zinc-400 text-xs">Views</span>
                  <span className="font-bold">{new Intl.NumberFormat('pt-BR', { notation: "compact" }).format(content_performance?.videos?.views || 0)}</span>
                </div>
              </div>
              <p className="text-xs text-zinc-600 border-t pt-2 border-zinc-100">
                {content_performance?.videos?.analysis}
              </p>
            </div>

            {/* Lives */}
            <div className="bg-white p-5 rounded-xl border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-zinc-900 flex items-center gap-2">
                  <Broadcast size={20} className="text-purple-500" /> Lives
                </h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                  content_performance?.lives?.engagement?.includes('High') ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                }`}>
                  {content_performance?.lives?.engagement || 'N/A'} Eng.
                </span>
              </div>
              <div className="flex gap-4 mb-3 text-sm">
                <div>
                  <span className="block text-zinc-400 text-xs">Vídeos</span>
                  <span className="font-bold">{content_performance?.lives?.count || 0}</span>
                </div>
                <div>
                  <span className="block text-zinc-400 text-xs">Views</span>
                  <span className="font-bold">{new Intl.NumberFormat('pt-BR', { notation: "compact" }).format(content_performance?.lives?.views || 0)}</span>
                </div>
              </div>
              <p className="text-xs text-zinc-600 border-t pt-2 border-zinc-100">
                {content_performance?.lives?.analysis}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             {/* Best Topics */}
             <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
                <h3 className="font-semibold text-zinc-900 mb-4">Top Tópicos & Temas</h3>
                <div className="flex flex-wrap gap-2">
                  {best_topics?.map((topic: string, idx: number) => (
                    <span key={idx} className="px-3 py-1 bg-zinc-100 text-zinc-700 rounded-full text-sm font-medium border border-zinc-200">
                      {topic}
                    </span>
                  ))}
                </div>
             </div>

             {/* Strategic Recommendations */}
             <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl border border-indigo-100 shadow-sm">
                <h3 className="font-semibold text-indigo-900 mb-4">Recomendações Estratégicas</h3>
                <ul className="space-y-3">
                  {strategic_recommendations?.map((rec: string, idx: number) => (
                    <li key={idx} className="flex gap-3 text-sm text-indigo-800">
                      <CheckCircle size={18} className="text-indigo-500 flex-shrink-0 mt-0.5" weight="fill" />
                      {rec}
                    </li>
                  ))}
                </ul>
             </div>
          </div>

          {/* Improvement Opportunities */}
          <div>
            <h3 className="text-xl font-bold text-zinc-900 mb-4">Oportunidades de Melhoria</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {improvement_opportunities?.map((op: any, idx: number) => (
                <div key={idx} className="bg-white border border-zinc-200 p-5 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-zinc-900">{op.title}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      op.impact === 'High' ? 'bg-red-100 text-red-700' : 
                      op.impact === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'
                    }`}>{op.impact} Impact</span>
                  </div>
                  <p className="text-sm text-zinc-600">{op.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}