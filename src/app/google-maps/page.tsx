"use client";
import { formatDate } from "@/utils/dateFormatter";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, PlusCircle, Trash, Eye, Sun, Moon } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import JobResultsModal from "@/components/JobResultsModal";
import LoadingOverlay from "@/components/LoadingOverlay";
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
    // Lead Enrichment Options
    maximumLeadsEnrichmentRecords: 0,
    maxReviews: 10,
    scrapeContacts: false,
    scrapePlaceDetailPage: false,
    skipClosedPlaces: false,
    scrapeSocialMediaProfiles: {
      facebooks: false,
      instagrams: false,
      tiktoks: false,
      twitters: false,
      youtubes: false,
    },
  });
  
  const [jobTitle, setJobTitle] = useState("");
  const [jobError, setJobError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isLoadingTask, setIsLoadingTask] = useState(false);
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


  useEffect(() => { setPage(1); }, [mapsJobs.length]);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)]">
      <Sidebar />
      <div>
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Google Maps Scraper</h1>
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
            {/* <NotificationsBell /> */}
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
                <div className="text-sm text-gray-600 dark:text-gray-400">Histórico de tarefas do Google Maps.</div>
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
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={6}>Nenhuma tarefa encontrada.</td></tr>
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
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-800 p-8 shadow-2xl overflow-y-auto max-h-[90vh] border border-gray-200 dark:border-gray-700 custom-scrollbar">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nova Tarefa Google Maps</div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">Configure a busca de locais</div>
            </div>
            <button 
              onClick={() => setShowForm(false)} 
              className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors border border-gray-300 dark:border-gray-600"
            >
              Fechar
            </button>
          </div>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Título da Tarefa</label>
              <input
                value={jobTitle}
                onChange={(e) => { setJobTitle(e.target.value); if (jobError) setJobError(""); }}
                placeholder="Ex.: Restaurantes em BH"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Identificação interna para esta tarefa</p>
              {jobError && <p className="mt-2 text-xs text-red-600 dark:text-red-400 font-medium">{jobError}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Localização (Query)</label>
              <input
                value={payload.locationQuery}
                onChange={(e) => setPayload(p => ({ ...p, locationQuery: e.target.value }))}
                placeholder="Ex.: New York, USA"
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            
            <div>
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Termos de Busca</div>
              <div className="space-y-3">
                {payload.searchStringsArray.map((term, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <input
                      value={term}
                      onChange={(e) => setPayload((p) => {
                        const next = [...p.searchStringsArray];
                        next[idx] = e.target.value;
                        return { ...p, searchStringsArray: next };
                      })}
                      placeholder={`Termo ${idx + 1} (ex: restaurant)`}
                      className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                    <button
                      onClick={() => setPayload((p) => ({ ...p, searchStringsArray: p.searchStringsArray.filter((_, i) => i !== idx) }))}
                      className="rounded-lg p-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border border-red-200 dark:border-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={payload.searchStringsArray.length === 1}
                      title="Remover termo"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setPayload((p) => ({ ...p, searchStringsArray: [...p.searchStringsArray, ""] }))}
                className="mt-3 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 px-4 py-3 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-400 dark:hover:border-gray-500 transition-all w-full"
              >
                + Adicionar outro termo
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Max Results</label>
                  <input
                    type="number"
                    value={payload.maxCrawledPlacesPerSearch}
                    onChange={(e) => setPayload(p => ({ ...p, maxCrawledPlacesPerSearch: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
               </div>
               <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Language</label>
                  <input
                    value={payload.language}
                    onChange={(e) => setPayload(p => ({ ...p, language: e.target.value }))}
                    placeholder="en, pt-BR"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
               </div>
            </div>

            {/* Opções de Enriquecimento de Leads */}
            <div className="space-y-4">
              <div className="text-sm font-semibold text-gray-700 dark:text-gray-300">Opções de Enriquecimento de Leads</div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Leads para Enriquecer</label>
                  <input
                    type="number"
                    value={payload.maximumLeadsEnrichmentRecords}
                    onChange={(e) => setPayload(p => ({ ...p, maximumLeadsEnrichmentRecords: Number(e.target.value) }))}
                    placeholder="0 = desabilitado"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Max Reviews</label>
                  <input
                    type="number"
                    value={payload.maxReviews}
                    onChange={(e) => setPayload(p => ({ ...p, maxReviews: Number(e.target.value) }))}
                    placeholder="10"
                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={payload.scrapeContacts}
                    onChange={(e) => setPayload(p => ({ ...p, scrapeContacts: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                    Extrair Contatos (e-mail, telefone)
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={payload.scrapePlaceDetailPage}
                    onChange={(e) => setPayload(p => ({ ...p, scrapePlaceDetailPage: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                    Extrair Página de Detalhes Completa
                  </span>
                </label>

                <label className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={payload.skipClosedPlaces}
                    onChange={(e) => setPayload(p => ({ ...p, skipClosedPlaces: e.target.checked }))}
                    className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                  />
                  <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                    Pular Locais Fechados
                  </span>
                </label>
              </div>

              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Redes Sociais</div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={payload.scrapeSocialMediaProfiles.facebooks}
                      onChange={(e) => setPayload(p => ({ 
                        ...p, 
                        scrapeSocialMediaProfiles: { ...p.scrapeSocialMediaProfiles, facebooks: e.target.checked } 
                      }))}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                      Facebook
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={payload.scrapeSocialMediaProfiles.instagrams}
                      onChange={(e) => setPayload(p => ({ 
                        ...p, 
                        scrapeSocialMediaProfiles: { ...p.scrapeSocialMediaProfiles, instagrams: e.target.checked } 
                      }))}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                      Instagram
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={payload.scrapeSocialMediaProfiles.twitters}
                      onChange={(e) => setPayload(p => ({ 
                        ...p, 
                        scrapeSocialMediaProfiles: { ...p.scrapeSocialMediaProfiles, twitters: e.target.checked } 
                      }))}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                      Twitter/X
                    </span>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={payload.scrapeSocialMediaProfiles.youtubes}
                      onChange={(e) => setPayload(p => ({ 
                        ...p, 
                        scrapeSocialMediaProfiles: { ...p.scrapeSocialMediaProfiles, youtubes: e.target.checked } 
                      }))}
                      className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 bg-white dark:bg-gray-700"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
                      YouTube
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-sm text-gray-600 dark:text-gray-400">A ação será enviada para processamento.</div>
              <button
                disabled={submitting || !jobTitle || payload.searchStringsArray.some(u => !u.trim()) || !payload.locationQuery}
                className="rounded-lg px-6 py-3 text-sm font-semibold bg-blue-600 text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 active:bg-blue-800 transition-all shadow-lg hover:shadow-xl"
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
                          // Default values for fields not in UI
                          maxImages: 0,
                          scrapeDirectories: false,
                          scrapeImageAuthors: false,
                          scrapeTableReservationProvider: false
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
                    toast.error(`Erro ao criar tarefa: ${errMsg}`);
                  } finally { setSubmitting(false); }
                }}
              >{submitting ? "Processando..." : "Criar Tarefa"}</button>
            </div>
            
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3">Preview da Configuração:</div>
              <pre className="max-h-40 overflow-auto rounded-lg bg-gray-50 dark:bg-gray-900 p-4 text-xs text-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700 font-mono custom-scrollbar">{JSON.stringify(payload, null, 2)}</pre>
            </div>
            {submitResult && <div className="mt-4 rounded-lg border border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 p-4 text-sm text-green-700 dark:text-green-400 font-medium">{submitResult}</div>}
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
      
      {/* Loading Overlay */}
      <LoadingOverlay isOpen={isLoadingTask} message="Processando tarefa do Google Maps..." />
        </div>
      </div>
      </div>
    </div>
  );
}
