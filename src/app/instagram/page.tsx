"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, Envelope, PlusCircle, Trash, Eye, Robot } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import JobResultsModal from "@/components/JobResultsModal";
import AiAnalysisModal from "@/components/AiAnalysisModal";
import { useAuth } from "@/stores/auth";
import { useJobs, JobItem } from "@/stores/jobs";
import { createInstagramJob } from "@/actions/scrapers/instagram";
import { checkInstagramAnalysis, getInstagramAnalysis } from "@/actions/ai/instagram";
import { toast } from "react-toastify";

// Helper to format date safely handling Firestore Timestamp or number/string
function formatDate(date: any): string {
  if (!date) return "";
  try {
    // If it's a Firestore Timestamp (has seconds)
    if (typeof date === "object" && "seconds" in date) {
      return new Date(date.seconds * 1000).toLocaleString();
    }
    // If it's a number or string
    return new Date(date).toLocaleString();
  } catch (e) {
    return "Invalid Date";
  }
}

export default function InstagramPage() {
  const userId = useAuth((s) => s.user_id);
  const instaJobs = useJobs((s) => s.items);
  const subscribeJobsByScraper = useJobs((s) => s.subscribeByScraper);
  const jobsLoading = useJobs((s) => s.loading);
  const jobsError = useJobs((s) => s.error);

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

    <div className="min-h-screen bg-zinc-50">
      <div className="grid grid-cols-1 md:grid-cols-[256px_minmax(0,1fr)]">
        <Sidebar />
        <div className="px-6 py-8">
          <div className="max-w-6xl mx-auto">
          <div className="bg-white border-b border-gray-200 px-6 py-4 mb-6 flex items-center justify-between rounded-2xl">
            <div className="flex items-center gap-4 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input type="text" placeholder="Search" className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
              </div>
              <button className="p-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                <MagnifyingGlass size={20} />
              </button>
              <button onClick={() => setShowForm(true)} className="p-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                <PlusCircle size={20} />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Envelope size={24} className="text-gray-600" /></button>
              <NotificationsBell />
              <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">MA</div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Michelle Arnold</p>
                  <p className="text-xs text-gray-500">Sales manager</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-zinc-900">Instagram Scraper</h1>
            <span className="rounded-md border px-2 py-1 text-xs text-zinc-700 bg-white">User: {userId || ""}</span>
          </div>

          <div className="mt-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search jobs..."
                  className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="p-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
                <MagnifyingGlass size={18} />
              </button>
              <button onClick={() => setShowForm(true)} className="p-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
                <PlusCircle size={18} />
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-zinc-900">Jobs Solicitados</div>
                <div className="text-sm text-zinc-600">Histórico de jobs do Instagram.</div>
              </div>
            </div>
            {jobsError && (
              <div className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{jobsError}</div>
            )}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-zinc-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Título</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Alvos</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Type</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Created at</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-zinc-500 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsLoading && (
                    <tr><td className="py-3 px-4" colSpan={6}>Carregando...</td></tr>
                  )}
                  {!jobsLoading && filteredJobs.length === 0 && (
                    <tr><td className="py-3 px-4" colSpan={6}>Nenhum job encontrado.</td></tr>
                  )}
                  {!jobsLoading && pageItems.map((j) => {
                    const usernames = j.payload?.usernames ? (j.payload.usernames as string[]).join(", ") : "";
                    const directUrls = j.payload?.directUrls ? (j.payload.directUrls as string[]).join(", ") : "";
                    const targets = usernames || directUrls;
                    const canViewResults = j.status === "SUCCEEDED";
                    return (
                      <tr key={j.id} className="border-b border-zinc-100">
                        <td className="py-3 px-4 text-zinc-900">{j.title ? String(j.title) : "—"}</td>
                        <td className="py-3 px-4 text-zinc-700 truncate max-w-xs" title={targets}>
                          {targets || "—"}
                        </td>
                        <td className="py-3 px-4 text-zinc-700">{j.type}</td>
                        <td className="py-3 px-4"><span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${j.status === 'SUCCEEDED' ? 'bg-green-50 text-green-700' : j.status === 'FAILED' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'}`}>{j.status}</span></td>
                        <td className="py-3 px-4 text-zinc-700">{j.createdAt ? new Date(j.createdAt).toLocaleString() : ""}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setSelectedJob({ id: j.id, title: j.title || "Resultados" })}
                              disabled={!canViewResults}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                                canViewResults
                                  ? "bg-blue-600 text-white hover:bg-blue-700"
                                  : "bg-zinc-100 text-zinc-400 cursor-not-allowed"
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
          </div>
        </div>
      </div>
    {showForm && (
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg overflow-y-auto max-h-[85vh]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-semibold text-zinc-900">Novo Job Instagram</div>
              <div className="text-sm text-zinc-600">
                {resultsType === "details" ? "Configure os perfis para extração" : "Configure os posts para extrair comentários"}
              </div>
            </div>
            <button onClick={() => setShowForm(false)} className="rounded-md border px-3 py-1 text-sm hover:bg-zinc-50">Fechar</button>
          </div>
          <div className="mt-6 space-y-6">
            {/* Seletor de Tipo */}
            <div>
              <label className="text-xs font-medium text-zinc-700 mb-2 block">Tipo de Extração</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setResultsType("details")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    resultsType === "details"
                      ? "border-purple-500 bg-purple-50"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      resultsType === "details" ? "border-purple-500" : "border-zinc-300"
                    }`}>
                      {resultsType === "details" && <div className="w-2 h-2 rounded-full bg-purple-500" />}
                    </div>
                    <span className="font-medium text-zinc-900">Perfis</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 ml-6">Extrai dados de perfis do Instagram</p>
                </button>
                <button
                  onClick={() => setResultsType("comments")}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    resultsType === "comments"
                      ? "border-pink-500 bg-pink-50"
                      : "border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                      resultsType === "comments" ? "border-pink-500" : "border-zinc-300"
                    }`}>
                      {resultsType === "comments" && <div className="w-2 h-2 rounded-full bg-pink-500" />}
                    </div>
                    <span className="font-medium text-zinc-900">Comentários</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500 ml-6">Extrai comentários de posts/reels</p>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-700">Título do Job</label>
              <input
                value={jobTitle}
                onChange={(e) => { setJobTitle(e.target.value); if (jobError) setJobError(""); }}
                placeholder={resultsType === "details" ? "Ex.: Coleta Influencers Fitness" : "Ex.: Comentários Reel Viral"}
                className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
              />
              <p className="mt-1 text-xs text-zinc-500">Identificação interna para este job</p>
              {jobError && <p className="mt-1 text-xs text-red-600">{jobError}</p>}
            </div>
            
            {/* Campos para Profile (details) */}
            {resultsType === "details" && (
              <div>
                <div className="text-xs font-medium text-zinc-700 mb-2">Usernames (Perfis)</div>
                <div className="space-y-2">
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
                        className="flex-1 rounded-md border px-3 py-2 bg-white text-zinc-900"
                      />
                      <button
                        onClick={() => setPayload((p) => ({ ...p, usernames: p.usernames.filter((_, i) => i !== idx) }))}
                        className="rounded-md border px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        disabled={payload.usernames.length === 1}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setPayload((p) => ({ ...p, usernames: [...p.usernames, ""] }))}
                  className="mt-2 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 w-full"
                >
                  + Adicionar outro perfil
                </button>
              </div>
            )}

            {/* Campos para Comments */}
            {resultsType === "comments" && (
              <div>
                <div className="text-xs font-medium text-zinc-700 mb-2">URLs dos Posts/Reels</div>
                <div className="space-y-2">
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
                        className="flex-1 rounded-md border px-3 py-2 bg-white text-zinc-900 text-sm"
                      />
                      <button
                        onClick={() => setPayload((p) => ({ ...p, directUrls: p.directUrls.filter((_, i) => i !== idx) }))}
                        className="rounded-md border px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        disabled={payload.directUrls.length === 1}
                      >
                        <Trash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setPayload((p) => ({ ...p, directUrls: [...p.directUrls, ""] }))}
                  className="mt-2 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 w-full"
                >
                  + Adicionar outro post/reel
                </button>
                <div className="mt-4">
                  <label className="text-xs font-medium text-zinc-700">Limite de Comentários</label>
                  <input
                    type="number"
                    value={payload.resultsLimit}
                    onChange={(e) => setPayload((p) => ({ ...p, resultsLimit: Number(e.target.value) || 200 }))}
                    placeholder="200"
                    className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
                    min={1}
                    max={1000}
                  />
                  <p className="mt-1 text-xs text-zinc-500">Quantidade máxima de comentários por post</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
              <div className="text-xs text-zinc-600">A ação será enviada para processamento.</div>
              <button
                disabled={submitting || !jobTitle || (resultsType === "details" ? payload.usernames.some(u => !u.trim()) : payload.directUrls.some(u => !u.trim()))}
                className="rounded-md border px-4 py-2 text-sm bg-blue-600 text-white disabled:opacity-50 hover:bg-blue-700 transition-colors"
                onClick={async () => {
                  if (!jobTitle) { setJobError("Título é obrigatório"); return; }
                  
                  if (resultsType === "details") {
                    const validUsernames = payload.usernames.filter(u => u.trim());
                    if (validUsernames.length === 0) { setJobError("Adicione pelo menos um username válido"); return; }
                  } else {
                    const validUrls = payload.directUrls.filter(u => u.trim());
                    if (validUrls.length === 0) { setJobError("Adicione pelo menos uma URL de post/reel"); return; }
                  }
                  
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
                    setSubmitResult(`Job ${res.id} criado com sucesso! Status: ${res.status}`);
                    
                    // Reset form
                    setShowForm(false);
                    setPayload({ usernames: [""], directUrls: [""], resultsLimit: 200 });
                    setJobTitle("");
                    setResultsType("details");
                  } catch (err: any) {
                    setJobError(String(err?.message ?? err));
                  } finally { setSubmitting(false); }
                }}
              >{submitting ? "Processando..." : "Criar Job"}</button>
            </div>
            
            <pre className="mt-2 max-h-32 overflow-auto rounded-md bg-zinc-50 p-3 text-xs border border-zinc-100">{JSON.stringify(resultsType === "details" 
              ? { usernames: payload.usernames, resultsType: "details", resultsLimit: payload.resultsLimit }
              : { directUrls: payload.directUrls, resultsType: "comments", resultsLimit: payload.resultsLimit }, null, 2)}</pre>
            {submitResult && <div className="mt-2 rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-700">{submitResult}</div>}
          </div>
        </div>
      </div>
    )}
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
    </div>
  );
}
