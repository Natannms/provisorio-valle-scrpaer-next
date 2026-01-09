"use client";
import Sidebar from "@/components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, PlusCircle, Trash, Eye, Moon, Sun, X } from "@phosphor-icons/react";
// import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import { useAuth } from "@/stores/auth";
import { useJobs, JobItem } from "@/stores/jobs";
import { createGoogleShoppingJob } from "@/actions/scrapers/googleShopping";
import { getJobResults } from "@/actions/scrapers/getResults";
import { toast } from "react-toastify";
import dynamic from "next/dynamic";
import { useTheme } from "@/hooks/useTheme";
import LoadingOverlay from "@/components/ui/LoadingOverlay";

const JobResultsModal = dynamic(() => import("@/components/JobResultsModal"), { ssr: false });

// Constants
const RESULT_OPTIONS = ["10", "20", "30", "40", "50", "100"];
const COUNTRY_CODES = [
  "af", "al", "dz", "as", "ad", "ao", "ai", "aq", "ag", "ar", "am", "aw", "au", "at", "az", "bs", "bh", "bd", "bb", "by", "be", "bz", "bj", "bm", "bt", "bo", "ba", "bw", "bv", "br", "io", "bn", "bg", "bf", "bi", "kh", "cm", "ca", "cv", "ky", "cf", "td", "cl", "cn", "cx", "cc", "co", "km", "cg", "cd", "ck", "cr", "ci", "hr", "cu", "cy", "cz", "dk", "dj", "dm", "do", "ec", "eg", "sv", "gq", "er", "ee", "et", "fk", "fo", "fj", "fi", "fr", "gf", "pf", "tf", "ga", "gm", "ge", "de", "gh", "gi", "gr", "gl", "gd", "gp", "gu", "gt", "gn", "gw", "gy", "ht", "hm", "va", "hn", "hk", "hu", "is", "in", "id", "ir", "iq", "ie", "il", "it", "jm", "jp", "jo", "kz", "ke", "ki", "kp", "kr", "kw", "kg", "la", "lv", "lb", "ls", "lr", "ly", "li", "lt", "lu", "mo", "mk", "mg", "mw", "my", "mv", "ml", "mt", "mh", "mq", "mr", "mu", "yt", "mx", "fm", "md", "mc", "mn", "ms", "ma", "mz", "mm", "na", "nr", "np", "nl", "an", "nc", "nz", "ni", "ne", "ng", "nu", "nf", "mp", "no", "om", "pk", "pw", "ps", "pa", "pg", "py", "pe", "ph", "pn", "pl", "pt", "pr", "qa", "re", "ro", "ru", "rw", "sh", "kn", "lc", "pm", "vc", "ws", "sm", "st", "sa", "sn", "rs", "sc", "sl", "sg", "sk", "si", "sb", "so", "za", "gs", "es", "lk", "sd", "sr", "sj", "sz", "se", "ch", "sy", "tw", "tj", "tz", "th", "tl", "tg", "tk", "to", "tt", "tn", "tr", "tm", "tc", "tv", "ug", "ua", "ae", "gb", "us", "um", "uy", "uz", "vu", "ve", "vn", "vg", "vi", "wf", "eh", "ye", "zm", "zw"
];

// Helper to get country name
const getCountryName = (code: string) => {
  try {
    const regionNames = new Intl.DisplayNames(['pt-BR'], { type: 'region' });
    return regionNames.of(code.toUpperCase()) || code;
  } catch (e) {
    return code;
  }
};

// Helper to format date safely handling Firestore Timestamp or number/string
function formatDate(dateVal: any): string {
  if (!dateVal) return "—";
  const num = Number(dateVal);
  // If it's a number (timestamp), use it. If NaN, assume ISO string.
  const date = !isNaN(num) ? new Date(num) : new Date(dateVal);
  return isNaN(date.getTime()) ? "—" : date.toLocaleString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

export default function GoogleShoppingPage() {
  const userId = useAuth((s) => s.user_id);
  const jobs = useJobs((s) => s.items);
  const subscribeJobsByScraper = useJobs((s) => s.subscribeByScraper);
  const jobsLoading = useJobs((s) => s.loading);
  const jobsError = useJobs((s) => s.error);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeJobsByScraper(userId, "GOOGLE_SHOPPING");
    return () => { if (unsub) unsub(); };
  }, [userId, subscribeJobsByScraper]);

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  
  // Payload state for Google Shopping
  const [payload, setPayload] = useState({
    country: "br",
    date_range: "anytime",
    language: "pt-br",
    max_pages: 1,
    num: "10",
    query: "",
    sponsored: false,
  });
  
  const [jobTitle, setJobTitle] = useState("");
  const [jobError, setJobError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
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
    if (!q) return jobs;
    return jobs.filter((j: JobItem) => {
      const title = String(j.title || "").toLowerCase();
      const type = String(j.type || "").toLowerCase();
      const status = String(j.status || "").toLowerCase();
      return title.includes(q) || type.includes(q) || status.includes(q);
    });
  }, [jobs, query]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const pageItems = useMemo(() => filteredJobs.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize), [filteredJobs, page, pageSize]);

  useEffect(() => { setPage(1); }, [jobs.length]);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Google Shopping Scraper</h1>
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
                <Moon size={24} className="text-gray-600 dark:text-gray-400" />
              ) : (
                <Sun size={24} className="text-gray-600 dark:text-gray-400" />
              )}
            </button>
            <UserAvatar />
          </div>
        </div>

        <div className="p-8">
          <div>
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tarefas..."
                  className="w-full pl-9 pr-4 py-2.5 border-0 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
                />
              </div>
              <button className="p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors shadow-sm">
                <MagnifyingGlass size={18} />
              </button>
              <button onClick={() => setShowForm(true)} className="p-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors shadow-sm">
                <PlusCircle size={18} />
              </button>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Tarefas Solicitadas</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Histórico de tarefas de E-commerce.</div>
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
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Query</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Created at</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {jobsLoading && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={5}>Carregando...</td></tr>
                  )}
                  {!jobsLoading && filteredJobs.length === 0 && (
                    <tr><td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={5}>Nenhuma tarefa encontrada.</td></tr>
                  )}
                  {!jobsLoading && pageItems.map((j) => {
                    const canViewResults = j.status === "SUCCEEDED";
                    return (
                      <tr key={j.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{j.title ? String(j.title) : "—"}</td>
                        <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{j.payload?.query || "—"}</td>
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
              <div className="text-sm text-gray-600 dark:text-gray-400">Page {page} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-lg border-0 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">Prev</button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-lg border-0 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">Next</button>
              </div>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
            <div className="w-full max-w-2xl rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-2xl border border-gray-200 dark:border-gray-700 overflow-y-auto max-h-[85vh]">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <div className="text-xl font-bold text-gray-900 dark:text-gray-100">Nova Tarefa E-commerce</div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">Extração de dados do Google Shopping</div>
                </div>
                <button onClick={() => setShowForm(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400">
                  <X size={20} weight="bold" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">Título da Tarefa</label>
                  <input
                    value={jobTitle}
                    onChange={(e) => { setJobTitle(e.target.value); if (jobError) setJobError(""); }}
                    placeholder="Ex.: Monitoramento PS5"
                    className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                  />
                  <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Identificação interna para esta tarefa</p>
                  {jobError && <p className="mt-1 text-xs text-red-600 font-medium">{jobError}</p>}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">Termo de Busca (Produto)</label>
                  <input
                    value={payload.query}
                    onChange={(e) => setPayload(p => ({ ...p, query: e.target.value }))}
                    placeholder="Ex.: playstation 5"
                    className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all shadow-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">País</label>
                    <select
                      value={payload.country}
                      onChange={(e) => setPayload(p => ({ ...p, country: e.target.value }))}
                      className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                    >
                      {COUNTRY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {getCountryName(code)} ({code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">Idioma</label>
                    <select
                      value={payload.language}
                      onChange={(e) => setPayload(p => ({ ...p, language: e.target.value }))}
                      className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                    >
                      {COUNTRY_CODES.map((code) => (
                        <option key={code} value={code}>
                          {getCountryName(code)} ({code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">Resultados por Página</label>
                    <select
                      value={payload.num}
                      onChange={(e) => setPayload(p => ({ ...p, num: e.target.value }))}
                      className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                    >
                      {RESULT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">Máximo de Páginas</label>
                    <input
                      type="number"
                      value={payload.max_pages}
                      onChange={(e) => setPayload(p => ({ ...p, max_pages: Number(e.target.value) }))}
                      className="w-full rounded-xl ring-1 ring-inset ring-gray-300 dark:ring-gray-700 border-0 px-4 py-2.5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="inline-flex items-center gap-3 text-sm font-semibold text-gray-700 dark:text-gray-300 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={payload.sponsored}
                      onChange={(e) => setPayload(p => ({ ...p, sponsored: e.target.checked }))}
                      className="w-5 h-5 rounded-lg border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 transition-all"
                    />
                    <span>Incluir Resultados Patrocinados</span>
                  </label>
                </div>

                <div className="pt-6 border-t border-gray-100 dark:border-gray-700 mt-8">
                  <div className="flex items-center justify-end gap-3">
                    <button
                      onClick={() => setShowForm(false)}
                      className="px-6 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
                    >
                      Cancelar
                    </button>
                    <button
                      disabled={submitting || !jobTitle || !payload.query}
                      className="px-8 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
                      onClick={async () => {
                        if (!jobTitle) { setJobError("Título é obrigatório"); return; }
                        if (!payload.query) { setJobError("Query é obrigatória"); return; }
                        setSubmitting(true);
                        try {
                          const auth = (typeof window !== "undefined" && localStorage.getItem("auth")) ? JSON.parse(String(localStorage.getItem("auth"))) : { state: {} };
                          const tenantId = auth.state?.tenant_id ?? "";
                          const uid = auth.state?.user_id ?? "";
                          const rand = Math.random().toString(36).slice(2);
                          const jobId = `${Date.now().toString(36)}_${rand}`;
                          const request = { jobId, jobTitle, tenantId, userId: uid, payload: payload };
                          const { createGoogleShoppingJob } = await import("@/actions/scrapers/googleShopping");
                          const res = await createGoogleShoppingJob(request);
                          toast.success(`Tarefa ${res.id} criada com sucesso! Status: ${res.status}`);
                          setShowForm(false);
                          setPayload({
                              country: "br",
                              date_range: "anytime",
                              language: "pt-br",
                              max_pages: 1,
                              num: "10",
                              query: "",
                              sponsored: false,
                          });
                          setJobTitle("");
                        } catch (err: any) {
                          const errMsg = String(err?.message ?? err);
                          setJobError(errMsg);
                          toast.error(`Erro ao criar tarefa: ${errMsg}`);
                        } finally { setSubmitting(false); }
                      }}
                    >
                      {submitting ? "Processando..." : "Criar Tarefa"}
                    </button>
                  </div>
                </div>
                
                <pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-gray-100 dark:bg-gray-700 p-3 text-xs border-0 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 text-gray-900 dark:text-gray-100">{JSON.stringify(payload, null, 2)}</pre>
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
          jobType="GOOGLE_SHOPPING"
          results={jobResults.length > 0 && jobResults[0]?.result ? jobResults[0].result : jobResults}
          loading={loadingResults}
          metadata={{
            status: selectedJob?.status,
            type: "GOOGLE_SHOPPING_SEARCH",
            runId: jobResults[0]?.runId,
            datasetId: jobResults[0]?.datasetId,
          }}
        />
        <LoadingOverlay isOpen={submitting} />
      </div>
    </div>
  );
}
