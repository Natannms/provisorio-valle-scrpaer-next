"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, PlusCircle, Trash, Eye, Sun, Moon } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import JobResultsModal from "@/components/JobResultsModal";
import { useAuth } from "@/stores/auth";
import { useJobs, JobItem } from "@/stores/jobs";
import { createGoogleMapsJob } from "@/actions/scrapers/googleMaps";
import { getJobResults } from "@/actions/scrapers/getResults";
import { toast } from "react-toastify";
import { useTheme } from "@/hooks/useTheme";

export default function GoogleMapsPage() {
  const userId = useAuth((s) => s.user_id);
  const mapsJobs = useJobs((s) => s.items);
  const subscribeJobsByScraper = useJobs((s) => s.subscribeByScraper);
  const jobsLoading = useJobs((s) => s.loading);
  const jobsError = useJobs((s) => s.error);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeJobsByScraper(userId, "GOOGLE_MAPS");
    return () => { if (unsub) unsub(); };
  }, [userId, subscribeJobsByScraper]);

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  // Payload state for Google Maps
  const [payload, setPayload] = useState({
    searchStringsArray: [""],
    locationQuery: "",
    maxCrawledPlacesPerSearch: 50,
    language: "en",
    includeWebResults: false,
    scrapeReviewsPersonalData: true,
  });
  
  const [jobTitle, setJobTitle] = useState("");
  const [jobError, setJobError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<string | null>(null);

  // Results Modal State
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [jobResults, setJobResults] = useState<any[]>([]);
  const [loadingResults, setLoadingResults] = useState(false);

  const handleOpenJob = async (job: JobItem) => {
    setSelectedJob(job);
    setJobResults([]);
    setLoadingResults(true);
    try {
      const results = await getJobResults(job.id);
      setJobResults(results || []);
    } catch (error) {
      console.error("Failed to fetch results:", error);
      toast.error("Erro ao carregar resultados.");
    } finally {
      setLoadingResults(false);
    }
  };

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return mapsJobs;
    return mapsJobs.filter((j: JobItem) => {
      const title = String(j.title || "").toLowerCase();
      const type = String(j.type || "").toLowerCase();
      const status = String(j.status || "").toLowerCase();
      return title.includes(q) || type.includes(q) || status.includes(q);
    });
  }, [mapsJobs, query]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const pageItems = useMemo(() => filteredJobs.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize), [filteredJobs, page, pageSize]);

  const formatDate = (dateVal: string | number) => {
    if (!dateVal) return "—";
    const num = Number(dateVal);
    // If it's a number (timestamp), use it. If NaN, assume ISO string.
    const date = !isNaN(num) ? new Date(num) : new Date(dateVal);
    return isNaN(date.getTime()) ? "Invalid Date" : date.toLocaleString();
  };

  useEffect(() => { setPage(1); }, [mapsJobs.length]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)]">
      <Sidebar />
      <div>
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full pl-10 pr-4 py-2.5 border-0 bg-gray-100 dark:bg-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm text-gray-900 dark:text-gray-100" 
              />
            </div>
            <button className="p-2.5 bg-[#3b82f6] text-white rounded-lg hover:bg-blue-600 transition-colors">
              <MagnifyingGlass size={20} />
            </button>
            <button onClick={() => setShowForm(true)} className="p-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
              <PlusCircle size={20} />
            </button>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={toggleTheme}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title={theme === "light" ? "Modo escuro" : "Modo claro"}
            >
              {theme === "light" ? (
                <Moon size={24} className="text-gray-600" />
              ) : (
                <Sun size={24} className="text-gray-600" />
              )}
            </button>
            <NotificationsBell />
            <UserAvatar />
          </div>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Google Maps Scraper</h1>
            <span className="rounded-md border px-2 py-1 text-xs text-gray-700 bg-white">User: {userId || ""}</span>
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

          <div className="mt-6 rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Jobs Solicitados</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Histórico de jobs do Google Maps.</div>
              </div>
            </div>
            {jobsError && (
              <div className="mt-4 rounded-lg border-0 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400 shadow-sm">{jobsError}</div>
            )}
            <div className="mt-4 overflow-x-auto -mx-6 px-6">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Título</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Termos</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Localização</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Created at</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsLoading && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={6}>Carregando...</td></tr>
                  )}
                  {!jobsLoading && filteredJobs.length === 0 && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={6}>Nenhum job encontrado.</td></tr>
                  )}
                  {!jobsLoading && pageItems.map((j) => {
                    const terms = j.payload?.searchStringsArray ? (j.payload.searchStringsArray as string[]).join(", ") : "";
                    const location = j.payload?.locationQuery ? String(j.payload.locationQuery) : "—";
                    const canViewResults = j.status === "SUCCEEDED";
                    return (
                      <tr key={j.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{j.title ? String(j.title) : "—"}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300 truncate max-w-xs" title={terms}>
                          {terms || "—"}
                        </td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{location}</td>
                        <td className="py-3 px-4"><span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${j.status === 'SUCCEEDED' ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : j.status === 'FAILED' ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'}`}>{j.status}</span></td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{formatDate(j.createdAt)}</td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleOpenJob(j)}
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
      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-lg overflow-y-auto max-h-[85vh]">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xl font-semibold text-zinc-900">Novo Job Google Maps</div>
              <div className="text-sm text-zinc-600">Configure a busca de locais</div>
            </div>
            <button onClick={() => setShowForm(false)} className="rounded-md border px-3 py-1 text-sm hover:bg-zinc-50">Fechar</button>
          </div>
          <div className="mt-6 space-y-6">
            <div>
              <label className="text-xs font-medium text-zinc-700">Título do Job</label>
              <input
                value={jobTitle}
                onChange={(e) => { setJobTitle(e.target.value); if (jobError) setJobError(""); }}
                placeholder="Ex.: Restaurantes em BH"
                className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
              />
              <p className="mt-1 text-xs text-zinc-500">Identificação interna para este job</p>
              {jobError && <p className="mt-1 text-xs text-red-600">{jobError}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-700">Localização (Query)</label>
              <input
                value={payload.locationQuery}
                onChange={(e) => setPayload(p => ({ ...p, locationQuery: e.target.value }))}
                placeholder="Ex.: New York, USA"
                className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
              />
            </div>
            
            <div>
              <div className="text-xs font-medium text-zinc-700 mb-2">Termos de Busca</div>
              <div className="space-y-2">
                {payload.searchStringsArray.map((term, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      value={term}
                      onChange={(e) => setPayload((p) => {
                        const next = [...p.searchStringsArray];
                        next[idx] = e.target.value;
                        return { ...p, searchStringsArray: next };
                      })}
                      placeholder={`Termo ${idx + 1} (ex: restaurant)`}
                      className="flex-1 rounded-md border px-3 py-2 bg-white text-zinc-900"
                    />
                    <button
                      onClick={() => setPayload((p) => ({ ...p, searchStringsArray: p.searchStringsArray.filter((_, i) => i !== idx) }))}
                      className="rounded-md border px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      disabled={payload.searchStringsArray.length === 1}
                    >
                      <Trash size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setPayload((p) => ({ ...p, searchStringsArray: [...p.searchStringsArray, ""] }))}
                className="mt-2 rounded-md border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-50 w-full"
              >
                + Adicionar outro termo
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="text-xs font-medium text-zinc-700">Max Results</label>
                  <input
                    type="number"
                    value={payload.maxCrawledPlacesPerSearch}
                    onChange={(e) => setPayload(p => ({ ...p, maxCrawledPlacesPerSearch: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
                  />
               </div>
               <div>
                  <label className="text-xs font-medium text-zinc-700">Language</label>
                  <input
                    value={payload.language}
                    onChange={(e) => setPayload(p => ({ ...p, language: e.target.value }))}
                    placeholder="en, pt-BR"
                    className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-zinc-900"
                  />
               </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
              <div className="text-xs text-zinc-600">A ação será enviada para processamento.</div>
              <button
                disabled={submitting || !jobTitle || payload.searchStringsArray.some(u => !u.trim()) || !payload.locationQuery}
                className="rounded-md border px-4 py-2 text-sm bg-blue-600 text-white disabled:opacity-50 hover:bg-blue-700 transition-colors"
                onClick={async () => {
                  if (!jobTitle) { setJobError("Título é obrigatório"); return; }
                  const validTerms = payload.searchStringsArray.filter(u => u.trim());
                  if (validTerms.length === 0) { setJobError("Adicione pelo menos um termo válido"); return; }
                  if (!payload.locationQuery) { setJobError("Localização é obrigatória"); return; }
                  
                  setSubmitting(true);
                  setSubmitResult(null);
                  
                  try {
                    const auth = (typeof window !== "undefined" && localStorage.getItem("auth")) ? JSON.parse(String(localStorage.getItem("auth"))) : { state: {} };
                    const tenantId = auth.state?.tenant_id ?? "";
                    const uid = auth.state?.user_id ?? "";
                    const rand = Math.random().toString(36).slice(2);
                    const jobId = `${Date.now().toString(36)}_${rand}`;
                    
                    const request = { 
                      jobId, 
                      jobTitle, 
                      tenantId, 
                      userId: uid, 
                      payload: { 
                          ...payload, 
                          searchStringsArray: validTerms,
                          // Default values from requirements
                          maxImages: 0,
                          maxReviews: 10, // Required for NPS Analysis
                          maximumLeadsEnrichmentRecords: 0,
                          scrapeContacts: false,
                          scrapeDirectories: false,
                          scrapeImageAuthors: false,
                          scrapePlaceDetailPage: false,
                          scrapeSocialMediaProfiles: { 
                              facebooks: false, 
                              instagrams: false, 
                              tiktoks: false, 
                              twitters: false, 
                              youtubes: false 
                          },
                          scrapeTableReservationProvider: false,
                          skipClosedPlaces: false
                      } 
                    };
                    
                    const res = await createGoogleMapsJob(request);
                    // setSubmitResult(`Job ${res.id} criado com sucesso! Status: ${res.status}`);
                    
                    toast.success(`Job ${res.id} criado com sucesso! Status: ${res.status}`);
                    setShowForm(false);
                    setPayload(p => ({
                        ...p,
                        searchStringsArray: [""],
                        locationQuery: ""
                    }));
                    setJobTitle("");
                  } catch (err: any) {
                    const errMsg = String(err?.message ?? err);
                    setJobError(errMsg);
                    toast.error(`Erro ao criar job: ${errMsg}`);
                  } finally { setSubmitting(false); }
                }}
              >{submitting ? "Processando..." : "Criar Job"}</button>
            </div>
            
            <pre className="mt-2 max-h-32 overflow-auto rounded-md bg-zinc-50 p-3 text-xs border border-zinc-100">{JSON.stringify(payload, null, 2)}</pre>
            {submitResult && <div className="mt-2 rounded-md border border-green-300 bg-green-50 p-3 text-sm text-green-700">{submitResult}</div>}
          </div>
        </div>
      </div>
    )}
      <JobResultsModal
        isOpen={!!selectedJob}
        onClose={() => {
          setSelectedJob(null);
          setJobResults([]);
        }}
        jobTitle={selectedJob?.title || "Resultados"}
        jobType="GOOGLE_MAPS"
        results={jobResults.length > 0 && jobResults[0]?.result ? jobResults[0].result : jobResults}
        loading={loadingResults}
        metadata={{
          status: selectedJob?.status,
          type: "GOOGLE_MAPS_SEARCH",
          runId: jobResults[0]?.runId,
          datasetId: jobResults[0]?.datasetId,
        }}
      />
        </div>
      </div>
      </div>
    </div>
  );
}
