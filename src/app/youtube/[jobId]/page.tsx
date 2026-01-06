"use client";
import Sidebar from "@/components/Sidebar";
import NotificationsBell from "@/components/NotificationsBell";
import { useScraperResults } from "@/stores/scraperResults";
import { useEffect, use, useState } from "react";
import { ArrowLeft, ChartBar, ChatCircleText } from "@phosphor-icons/react";
import Link from "next/link";
import { analyzeVideoCommentsAction } from "@/actions/scrapers/comments";
import { generateAnalysisAction } from "@/actions/analysis/generate";
import { AnalysisReport } from "@/components/AnalysisReport";
import { CommentsAnalysisReport } from "@/components/CommentsAnalysisReport";
import { useAnalyses } from "@/stores/analyses";
import { useCommentsAnalyses } from "@/stores/commentsAnalyses";

// Helper to format large numbers
function kFormat(n?: number) {
  const v = typeof n === "number" ? n : 0;
  if (v >= 1000000) return (v / 1000000).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return String(v);
}

export default function JobDetailsPage({ params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = use(params);
  const { currentResult, loading, error, subscribeToResult } = useScraperResults();
  const { hasAnalysis, subscribeToAnalysis } = useAnalyses();
  const { analysesMap, subscribeToCommentsAnalyses } = useCommentsAnalyses();
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCommentsAnalyzing, setIsCommentsAnalyzing] = useState<string | null>(null);
  const [analysisReport, setAnalysisReport] = useState<string | null>(null);
  const [commentsReport, setCommentsReport] = useState<any | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleAnalyzeComments = async (videoUrl: string, videoId: string) => {
    // If already analyzed, open modal
    // Prefer lookup by URL since it's the current map key, but in future could use videoId
    const existingAnalysis = analysesMap[videoUrl];
    if (existingAnalysis) {
      setCommentsReport(existingAnalysis);
      return;
    }

    if (isCommentsAnalyzing) return;
    setIsCommentsAnalyzing(videoId);
    
    try {
      // Use the videoUrl as the ID if internalVideoId is not reliable or consistent with backend expectations
      // However, check if backend expects the actual YouTube Video ID (e.g., "Ks-_Mh1QhMc") or internal ID
      // Based on typical Apify/Youtube logic, we usually need the actual Video ID or URL.
      // If videoId passed here is internal index (0, 1, 2...), it might fail.
      // Let's try to extract actual ID from URL if possible, or pass URL as ID if backend supports it.
      
      const result = await analyzeVideoCommentsAction(jobId, videoId, videoUrl);
      if (result.success) {
        // No job ID created, just success
      } else {
        alert(`Erro ao iniciar análise: ${result.error}`);
      }
    } catch (e: any) {
      alert(`Erro inesperado: ${e.message}`);
    } finally {
      setIsCommentsAnalyzing(null);
    }
  };

  const handleGenerateAnalysis = async () => {
    if (!currentResult?.result || currentResult.result.length === 0) {
      setAnalysisError("No videos to analyze.");
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisReport(null);

    try {
      const response = await generateAnalysisAction(jobId, currentResult.result);
      if (response.success && response.report) {
        setAnalysisReport(response.report);
      } else {
        setAnalysisError(response.error || "Unknown error generating analysis.");
      }
    } catch (err: any) {
      setAnalysisError(err.message || "Failed to communicate with server.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  useEffect(() => {
    // Subscribe to comments analyses for this job
    if (jobId) {
      const unsubComments = subscribeToCommentsAnalyses(jobId);
      return () => unsubComments();
    }
  }, [jobId, subscribeToCommentsAnalyses]);

  useEffect(() => {
    if (jobId) {
      const unsub = subscribeToResult(jobId);
      const unsubAnalysis = subscribeToAnalysis(jobId);
      return () => {
        unsub();
        unsubAnalysis();
      };
    }
  }, [jobId, subscribeToResult, subscribeToAnalysis]);

  const rawResult = currentResult?.result;
  const items = Array.isArray(rawResult) 
    ? rawResult.filter((video: any) => video && video.title && video.url)
    : [];

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="grid grid-cols-1 md:grid-cols-[256px_minmax(0,1fr)]">
        <Sidebar />
        <div className="px-6 py-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link href="/youtube" className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                  <ArrowLeft size={24} className="text-gray-600" />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-zinc-900">Job Details</h1>
                  <p className="text-sm text-zinc-500">ID: {jobId}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <NotificationsBell />
                <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                  <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">MA</div>
                </div>
              </div>
            </div>

            {/* Actions Toolbar */}
            <div className="bg-white border-b border-gray-200 px-6 py-4 mb-6 flex items-center justify-between rounded-2xl shadow-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={handleGenerateAnalysis}
                  disabled={isAnalyzing || !items.length}
                  className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChartBar size={20} />
                  <span>{isAnalyzing ? "Gerando Análise..." : "Gerar Análise"}</span>
                </button>
              </div>
              <div>
                 {/* Metadata or extra actions can go here */}
                 <span className="text-sm text-gray-500">
                   {items.length} videos found
                 </span>
              </div>
            </div>

            {/* Analysis Error Message */}
            {analysisError && (
              <div className="mb-6 rounded-md border border-red-200 bg-red-50 p-4 text-red-700">
                {analysisError}
              </div>
            )}

            {/* Analysis Report Modal/Overlay */}
            {analysisReport && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
                  <div className="mb-4 flex items-center justify-between border-b border-gray-100 pb-4">
                    <h2 className="text-xl font-bold text-gray-900">Relatório de Análise</h2>
                    <button 
                      onClick={() => setAnalysisReport(null)}
                      className="rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-200"
                    >
                      Fechar
                    </button>
                  </div>
                  <div className="prose prose-sm max-w-none text-gray-800 whitespace-pre-wrap">
                    {analysisReport}
                  </div>
                </div>
              </div>
            )}

            {/* Comments Analysis Modal */}
            {commentsReport && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <div className="w-full max-w-5xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col">
                  {/* Header Roxo com Gradiente */}
                  <div className="bg-linear-to-r from-purple-600 to-blue-600 px-6 py-4 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3 text-white">
                      <div className="bg-white/20 p-2 rounded-lg backdrop-blur-md">
                        <ChatCircleText size={24} weight="fill" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold">Análise de Comentários IA</h2>
                        <p className="text-xs text-white/80">Insights estratégicos baseados em dados</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setCommentsReport(null)}
                      className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                    >
                      <span className="sr-only">Fechar</span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                  
                  {/* Conteúdo com Scroll */}
                  <div className="flex-1 overflow-y-auto bg-gray-50 p-6">
                    <CommentsAnalysisReport data={commentsReport} />
                  </div>
                </div>
              </div>
            )}

            {/* Content */}
            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-zinc-900 mb-4">Results</h2>
              
              {loading && <p className="text-gray-500">Loading results...</p>}
              {error && <p className="text-red-500">Error: {error}</p>}
              
              {!loading && !error && items.length === 0 && (
                <p className="text-gray-500">No results found for this job.</p>
              )}

              {!loading && items.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold text-gray-600 w-16">Image</th>
                        <th className="py-3 px-4 font-semibold text-gray-600">Title</th>
                        <th className="py-3 px-4 font-semibold text-gray-600">Type</th>
                        <th className="py-3 px-4 font-semibold text-gray-600">Views</th>
                        <th className="py-3 px-4 font-semibold text-gray-600">Likes</th>
                        <th className="py-3 px-4 font-semibold text-gray-600">Date</th>
                        <th className="py-3 px-4 font-semibold text-gray-600 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.map((video: any, idx: number) => (
                        <tr key={video.id || idx} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            {video.thumbnailUrl ? (
                              <img 
                                src={video.thumbnailUrl} 
                                alt="thumb" 
                                className="w-12 h-8 object-cover rounded shadow-sm"
                              />
                            ) : (
                              <div className="w-12 h-8 bg-gray-200 rounded"></div>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <a 
                              href={video.url} 
                              target="_blank" 
                              rel="noreferrer"
                              className="font-medium text-blue-600 hover:underline line-clamp-2"
                              title={video.title}
                            >
                              {video.title}
                            </a>
                            <div className="text-xs text-gray-500 mt-1">{video.duration}</div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200">
                              {video.type}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-gray-700">{kFormat(video.viewCount)}</td>
                          <td className="py-3 px-4 text-gray-700">{kFormat(video.likes)}</td>
                          <td className="py-3 px-4 text-gray-700">
                            {video.date ? new Date(video.date).toLocaleDateString() : "-"}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button 
                              onClick={() => {
                                // Extract video ID from URL if internalVideoId is missing or looks like an index
                                // URL format: https://www.youtube.com/watch?v=VIDEO_ID
                                let effectiveId = video.internalVideoId || video.id;
                                if (!effectiveId || effectiveId.length < 5) {
                                   try {
                                     const urlObj = new URL(video.url);
                                     effectiveId = urlObj.searchParams.get("v") || video.url;
                                   } catch (e) {
                                     effectiveId = idx.toString();
                                   }
                                }
                                handleAnalyzeComments(video.url, effectiveId);
                              }}
                              disabled={isCommentsAnalyzing === (video.internalVideoId || video.id || idx.toString())}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition-colors text-xs font-medium border ${
                                analysesMap[video.url] 
                                  ? "bg-green-50 text-green-700 hover:bg-green-100 border-green-200"
                                  : isCommentsAnalyzing === (video.internalVideoId || video.id || idx.toString()) 
                                    ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed" 
                                    : "bg-orange-50 text-orange-600 hover:bg-orange-100 border-orange-200"
                              }`}
                              title={analysesMap[video.url] ? "Ver Análise" : "Analisar Comentários"}
                            >
                              {analysesMap[video.url] ? <ChartBar size={16} /> : <ChatCircleText size={16} />}
                              <span>
                                {isCommentsAnalyzing === (video.internalVideoId || video.id || idx.toString()) 
                                  ? "..." 
                                  : analysesMap[video.url] 
                                    ? "Ver Análise" 
                                    : "Comments"
                                }
                              </span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
