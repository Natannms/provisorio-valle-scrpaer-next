"use client";
import { formatDate } from "@/utils/dateFormatter";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, PlusCircle, Trash, Eye, Robot, Sun, Moon } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import JobResultsModal from "@/components/JobResultsModal";
import LoadingOverlay from "@/components/LoadingOverlay";
import AiAnalysisModal from "@/components/AiAnalysisModal";
import { useAuth } from "@/stores/auth";
import { useJobs, JobItem } from "@/stores/jobs";
import { createInstagramJob } from "@/actions/scrapers/instagram";
import { checkInstagramAnalysis, getInstagramAnalysis } from "@/actions/ai/instagram";
import { toast } from "react-toastify";
import { useTheme } from "@/hooks/useTheme";

export default function InstagramPage() {
  const userId = useAuth((s) => s.user_id);
  const instaJobs = useJobs((s) => s.items);
  const subscribeJobsByScraper = useJobs((s) => s.subscribeByScraper);
  const jobsLoading = useJobs((s) => s.loading);
  const jobsError = useJobs((s) => s.error);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeJobsByScraper(userId, "INSTAGRAM");
    return () => { if (unsub) unsub(); };
  }, [userId, subscribeJobsByScraper]);

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  // Payload state for Instagram
  const [resultsType, setResultsType] = useState<"details" | "comments">("details");
  const [payload, setPayload] = useState({
    usernames: [""],      // Para profile (details)
    directUrls: [""],     // Para comments
    resultsLimit: 200
  });
  
  const [jobTitle, setJobTitle] = useState("");
  const [jobError, setJobError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isLoadingTask, setIsLoadingTask] = useState(false);
  const [monitoringJobId, setMonitoringJobId] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<string | null>(null);
  
  // AI Analysis State
  const [analysesMap, setAnalysesMap] = useState<Record<string, boolean>>({});
  const [viewAnalysisJob, setViewAnalysisJob] = useState<{ id: string; title: string; type?: string } | null>(null);
  const [analysisContent, setAnalysisContent] = useState<string>("");

  // Results Modal State
  const [selectedJob, setSelectedJob] = useState<{ id: string; title: string } | null>(null);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return instaJobs;
    return instaJobs.filter((j) => {
      const title = String(j.title || "").toLowerCase();
      const type = String(j.type || "").toLowerCase();
      const status = String(j.status || "").toLowerCase();
      return title.includes(q) || type.includes(q) || status.includes(q);
    });
  }, [instaJobs, query]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const pageItems = useMemo(() => filteredJobs.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize), [filteredJobs, page, pageSize]);

  useEffect(() => { setPage(1); }, [instaJobs.length]);

  // Monitora o status da tarefa em tempo real
  useEffect(() => {
    if (!monitoringJobId) return;
    
    console.log("useEffect monitorando tarefa:", monitoringJobId);
    const currentJob = instaJobs.find(j => j.id === monitoringJobId);
    console.log("Status atual:", currentJob?.status || "não encontrado");
    
    if (currentJob && (currentJob.status === "SUCCEEDED" || currentJob.status === "FAILED")) {
      console.log("Tarefa concluída! Desativando loading...");
      setIsLoadingTask(false);
      setMonitoringJobId(null);
      
      if (currentJob.status === "SUCCEEDED") {
        toast.success(`Tarefa concluída com sucesso!`);
      } else {
        toast.error(`Tarefa falhou: ${currentJob.status}`);
      }
    }
  }, [instaJobs, monitoringJobId]);

  // Check for analyses
  useEffect(() => {
    const checkAnalyses = async () => {
      const ids = pageItems
        .filter(j => j.status === "SUCCEEDED" && (j.type === "PROFILE" || j.type === "COMMENTS"))
        .map(j => j.id);
      
      if (ids.length === 0) return;

      const results = await Promise.all(ids.map(id => checkInstagramAnalysis(id).then(r => ({ id, exists: r.success && r.exists }))));
      
      setAnalysesMap(prev => {
        const next = { ...prev };
        results.forEach(r => { next[r.id] = r.exists || false; });
        return next;
      });
    };
    
    checkAnalyses();
  }, [pageItems]);

  const handleViewAnalysis = async (id: string, title?: string, type?: string) => {
    try {
      const res = await getInstagramAnalysis(id);
      if (res.success && res.analysis) {
        setAnalysisContent(res.analysis.content);
        setViewAnalysisJob({ id, title: title || "Análise", type: type || "PROFILE" });
      } else {
        toast.error("Análise não encontrada.");
      }
    } catch (e: any) {
      toast.error(`Erro ao abrir análise: ${e.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)]">
      <Sidebar />
      <div>
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Instagram Scraper</h1>
            <span className="rounded-lg border-0 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 px-3 py-1 text-xs text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700">
              User: {userId || ""}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              title={theme === "light" ? "Modo escuro" : "Modo claro"}
            >
              {theme === "light" ? (
                <Moon size={24} className="text-gray-600 dark:text-gray-300" />
              ) : (
                <Sun size={24} className="text-gray-600 dark:text-gray-300" />
              )}
            </button>
            <NotificationsBell />
            <UserAvatar />
          </div>
        </div>

        <div className="p-8">
          <div>
            <div className="flex items-center gap-4">
              <div className="relative flex-1 min-w-0">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" size={18} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar tarefas..."
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="p-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex-shrink-0">
                <MagnifyingGlass size={18} />
              </button>
              <button onClick={() => setShowForm(true)} className="p-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex-shrink-0">
                <PlusCircle size={18} />
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Tarefas Solicitadas</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Histórico de tarefas do Instagram.</div>
              </div>
            </div>
            {jobsError && (
              <div className="mt-4 rounded-lg border-0 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400 shadow-sm">{jobsError}</div>
            )}
            <div className="mt-4 overflow-x-auto -mx-6 px-6 custom-scrollbar">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Título</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Alvos</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Tipo</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Criado em</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsLoading && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={6}>Carregando...</td></tr>
                  )}
                  {!jobsLoading && filteredJobs.length === 0 && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={6}>Nenhuma tarefa encontrada.</td></tr>
                  )}
                  {!jobsLoading && pageItems.map((j) => {
                    const usernames = j.payload?.usernames ? (j.payload.usernames as string[]).join(", ") : "";
                    const directUrls = j.payload?.directUrls ? (j.payload.directUrls as string[]).join(", ") : "";
                    const targets = usernames || directUrls;
                    const canViewResults = j.status === "SUCCEEDED";
                    return (
                      <tr key={j.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{j.title ? String(j.title) : "—"}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300 truncate max-w-xs" title={targets}>
                          {targets || "—"}
                        </td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{j.type === "PROFILE" ? "PERFIL" : j.type === "COMMENTS" ? "COMENTÁRIOS" : j.type}</td>
                        <td className="py-3 px-4"><span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${j.status === 'SUCCEEDED' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : j.status === 'FAILED' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'}`}>{j.status}</span></td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{formatDate(j.createdAt)}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedJob({ id: j.id, title: j.title || "Resultados" })}
                              disabled={!canViewResults}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors shadow-sm ${
                                canViewResults
                                  ? "bg-blue-600 text-white hover:bg-blue-700"
                                  : "bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed"
                              }`}
                            >
                              <Eye size={14} />
                              Ver mais
                            </button>
                            {analysesMap[j.id] && (
                              <button
                                onClick={() => handleViewAnalysis(j.id, j.title, j.type)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors text-white ${
                                  j.type === "COMMENTS" ? "bg-pink-600 hover:bg-pink-700" : "bg-purple-600 hover:bg-purple-700"
                                }`}
                                title={j.type === "COMMENTS" ? "Ver Análise de Sentimento" : "Ver Análise Estratégica"}
                              >
                                <Robot size={14} />
                                Análise
                              </button>
                            )}
                          </div>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-zinc-600">Page {page} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-md border text-sm disabled:opacity-50">Prev</button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-md border text-sm disabled:opacity-50">Next</button>
              </div>
            </div>
          </div>

          {showForm && (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-200 dark:border-gray-700 custom-scrollbar">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nova Tarefa Instagram</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {resultsType === "details" ? "Configure os perfis para extração" : "Configure os posts para extrair comentários"}
              </div>
            </div>
            <button 
              onClick={() => setShowForm(false)} 
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              Fechar
            </button>
          </div>
          <div className="space-y-6">
            {/* Seletor de Tipo */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Tipo de Extração</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setResultsType("details")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    resultsType === "details"
                      ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-700/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      resultsType === "details" ? "border-purple-500" : "border-gray-300 dark:border-gray-600"
                    }`}>
                      {resultsType === "details" && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-100">Perfis</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 ml-6">Extrai dados de perfis do Instagram</p>
                </button>
                <button
                  onClick={() => setResultsType("comments")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    resultsType === "comments"
                      ? "border-pink-500 bg-pink-50 dark:bg-pink-900/20"
                      : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-700/50"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      resultsType === "comments" ? "border-pink-500" : "border-gray-300 dark:border-gray-600"
                    }`}>
                      {resultsType === "comments" && <div className="w-2 h-2 rounded-full bg-pink-500" />}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-100">Comentários</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 ml-6">Extrai comentários de posts/reels</p>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Título da Tarefa</label>
              <input
                value={jobTitle}
                onChange={(e) => { setJobTitle(e.target.value); if (jobError) setJobError(""); }}
                placeholder={resultsType === "details" ? "Ex.: Coleta Influencers Fitness" : "Ex.: Comentários Reel Viral"}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Identificação interna para esta tarefa</p>
              {jobError && <p className="mt-2 text-xs text-red-600 dark:text-red-400 font-medium">{jobError}</p>}
            </div>
            
            {/* Campos para Profile (details) */}
            {resultsType === "details" && (
              <div>
                <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Usernames (Perfis)</div>
                <div className="space-y-3">
                  {payload.usernames.map((username, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={username}
                        onChange={(e) => setPayload((p) => {
                          const next = [...p.usernames];
                          next[idx] = e.target.value;
                          return { ...p, usernames: next };
                        })}
                        placeholder={`@usuario_${idx + 1}`}
                        className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                      />
                      <button
                        onClick={() => setPayload((p) => ({ ...p, usernames: p.usernames.filter((_, i) => i !== idx) }))}
                        className="rounded-lg px-3 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={payload.usernames.length === 1}
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setPayload((p) => ({ ...p, usernames: [...p.usernames, ""] }))}
                  className="mt-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 w-full transition-all"
                >
                  + Adicionar outro perfil
                </button>
              </div>
            )}

            {/* Campos para Comments */}
            {resultsType === "comments" && (
              <div>
                <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">URLs dos Posts/Reels</div>
                <div className="space-y-3">
                  {payload.directUrls.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        value={url}
                        onChange={(e) => setPayload((p) => {
                          const next = [...p.directUrls];
                          next[idx] = e.target.value;
                          return { ...p, directUrls: next };
                        })}
                        placeholder="https://www.instagram.com/reel/ABC123..."
                        className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                      />
                      <button
                        onClick={() => setPayload((p) => ({ ...p, directUrls: p.directUrls.filter((_, i) => i !== idx) }))}
                        className="rounded-lg px-3 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={payload.directUrls.length === 1}
                      >
                        <Trash size={18} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setPayload((p) => ({ ...p, directUrls: [...p.directUrls, ""] }))}
                  className="mt-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 w-full transition-all"
                >
                  + Adicionar outro post/reel
                </button>
                <div className="mt-4">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Limite de Comentários</label>
                  <input
                    type="number"
                    value={payload.resultsLimit}
                    onChange={(e) => setPayload((p) => ({ ...p, resultsLimit: Number(e.target.value) || 200 }))}
                    placeholder="200"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
                    min={1}
                    max={1000}
                  />
                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Quantidade máxima de comentários por post</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-6 mt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">A ação será enviada para processamento.</div>
              <button
                disabled={submitting || !jobTitle || (resultsType === "details" ? payload.usernames.some(u => !u.trim()) : payload.directUrls.some(u => !u.trim()))}
                className="rounded-lg px-6 py-3 text-sm font-semibold bg-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 active:bg-blue-800 transition-all shadow-lg hover:shadow-xl"
                onClick={async () => {
                  if (!jobTitle) { setJobError("Título é obrigatório"); return; }
                  
                  if (resultsType === "details") {
                    const validUsernames = payload.usernames.filter(u => u.trim());
                    if (validUsernames.length === 0) { setJobError("Adicione pelo menos um username válido"); return; }
                  } else {
                    const validUrls = payload.directUrls.filter(u => u.trim());
                    if (validUrls.length === 0) { setJobError("Adicione pelo menos uma URL de post/reel"); return; }
                  }
                  
                  // ATIVA O LOADING IMEDIATAMENTE
                  setIsLoadingTask(true);
                  console.log("Loading ativado ANTES da requisição");
                  
                  setSubmitting(true);
                  setSubmitResult(null);
                  
                  try {
                    const auth = (typeof window !== "undefined" && localStorage.getItem("auth")) ? JSON.parse(String(localStorage.getItem("auth"))) : { state: {} };
                    const tenantId = auth.state?.tenant_id ?? "";
                    const uid = auth.state?.user_id ?? "";
                    const rand = Math.random().toString(36).slice(2);
                    const jobId = `${Date.now().toString(36)}_${rand}`;
                    
                    // Monta o payload baseado no tipo
                    const jobPayload = resultsType === "details"
                      ? {
                          usernames: payload.usernames.filter(u => u.trim()),
                          resultsType: "details",
                          resultsLimit: payload.resultsLimit
                        }
                      : {
                          directUrls: payload.directUrls.filter(u => u.trim()),
                          resultsType: "comments",
                          resultsLimit: payload.resultsLimit
                        };
                    
                    const request = { 
                      jobId, 
                      jobTitle, 
                      tenantId, 
                      userId: uid, 
                      payload: jobPayload
                    };
                    
                    const res = await createInstagramJob(request);
                    
                    // Fecha o modal
                    setShowForm(false);
                    
                    toast.success(`Tarefa ${res.id} criada com sucesso!`);
                    
                    // Reset form
                    setPayload({ usernames: [""], directUrls: [""], resultsLimit: 200 });
                    setJobTitle("");
                    setResultsType("details");
                    
                    // Inicia o monitoramento (useEffect vai cuidar disso)
                    setMonitoringJobId(res.id);
                    console.log("Iniciando monitoramento da tarefa:", res.id);
                    
                    // Timeout de segurança (5 minutos)
                    setTimeout(() => {
                      if (monitoringJobId === res.id) {
                        setIsLoadingTask(false);
                        setMonitoringJobId(null);
                        console.log("Timeout atingido, loading desativado");
                        toast.info(`Tarefa ainda em processamento. Acompanhe na lista abaixo.`);
                      }
                    }, 300000);
                    
                  } catch (err: any) {
                    setIsLoadingTask(false); // Desativa loading em caso de erro
                    setJobError(String(err?.message ?? err));
                    toast.error(`Erro ao criar tarefa: ${String(err?.message ?? err)}`);
                  } finally { setSubmitting(false); }
                }}
              >{submitting ? "Processando..." : "Criar Tarefa"}</button>
            </div>
            
            <pre className="mt-2 max-h-32 overflow-auto rounded-md bg-zinc-50 p-3 text-xs border border-zinc-100 custom-scrollbar">{JSON.stringify(resultsType === "details" 
              ? { usernames: payload.usernames, resultsType: "details", resultsLimit: payload.resultsLimit }
              : { directUrls: payload.directUrls, resultsType: "comments", resultsLimit: payload.resultsLimit }, null, 2)}</pre>
            {submitResult && <div className="mt-4 rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-4 text-sm text-green-700 dark:text-green-400 font-medium">{submitResult}</div>}
          </div>
        </div>
      </div>
    )}
        </div>
      </div>
      </div>
      
      <JobResultsModal
        jobId={selectedJob?.id || ""}
        jobTitle={selectedJob?.title}
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
      />
      <AiAnalysisModal
        isOpen={!!viewAnalysisJob}
        onClose={() => setViewAnalysisJob(null)}
        content={analysisContent}
        jobTitle={viewAnalysisJob?.title}
        analysisType={viewAnalysisJob?.type === "COMMENTS" ? "COMMENTS_SENTIMENT" : "PROFILE_SWOT"}
      />
      
      {/* Loading Overlay */}
      <LoadingOverlay isOpen={isLoadingTask} message="Processando tarefa do Instagram..." />
    </div>
  );
}
