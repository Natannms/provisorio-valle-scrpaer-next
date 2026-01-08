"use client";
import { useEffect, useState, useMemo } from "react";
import Sidebar from "@/components/Sidebar";
import { MagnifyingGlass, DotsThree, TrendUp, Funnel, YoutubeLogo, GoogleLogo, InstagramLogo, ShoppingCart, Sun, Moon, User, Television, ChatCircle, X } from "@phosphor-icons/react";
// import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import { useJobs } from "@/stores/jobs";
import { useAuth } from "@/stores/auth";
import { useSubscription } from "@/stores/subscription";
import { useTheme } from "@/hooks/useTheme";
import { useScraperPricing } from "@/stores/scraperPricing";

type TopProduct = { name: string; sold: number; price: number; image: string; color: string };
type Order = { id: number; product: string; date: string; status: string; price: number; customer: string; color: string };
type Slice = { category: string; value: number; color: string };
type ScraperSpend = { id: string; label: string; icon: any; jobs: number; spent: number };
  type JobReq = { id: string; type: string; createdAt: string; status: string };

// Helper to format date safely
function formatDate(dateVal: any): string {
  if (!dateVal) return "—";
  const num = Number(dateVal);
  const date = !isNaN(num) ? new Date(num) : new Date(dateVal);
  return isNaN(date.getTime()) ? "—" : date.toLocaleString('pt-BR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

export default function Dashboard() {
  const topProducts: TopProduct[] = [
    { name: "Emerald Velvet", sold: 917, price: 355.9, image: "🛋️", color: "bg-teal-100" },
    { name: "Velvet Coral", sold: 804, price: 279.0, image: "🪑", color: "bg-red-100" },
    { name: "Rotterdam", sold: 738, price: 329.95, image: "🪑", color: "bg-gray-800" },
    { name: "Happy Yellow", sold: 684, price: 315.5, image: "🛋️", color: "bg-yellow-100" },
  ];

  const recentOrders: Order[] = [
    { id: 1, product: "Barhat blue", date: "May 5", status: "Received", price: 359.9, customer: "M-Starlight", color: "bg-blue-100" },
    { id: 2, product: "Soft Ginger", date: "May 4", status: "Received", price: 420.78, customer: "Serene W", color: "bg-amber-100" },
  ];

  const productsSold: Slice[] = [
    { category: "Stools", value: 25, color: "#FCD34D" },
    { category: "Sofas", value: 30, color: "#F97316" },
    { category: "Chairs", value: 20, color: "#EC4899" },
    { category: "Tables", value: 25, color: "#8B5CF6" },
  ];

  const totalValue = productsSold.reduce((sum, s) => sum + s.value, 0);

  const jobs = useJobs((s) => s.items);
  const subscribeJobs = useJobs((s) => s.subscribe);
  const loading = useJobs((s) => s.loading);
  const error = useJobs((s) => s.error);
  const userId = useAuth((s) => s.user_id);
  const subItem = useSubscription((s) => s.item);
  const subLoading = useSubscription((s) => s.loading);
  const subSubscribe = useSubscription((s) => s.subscribeForUser);
  const { theme, toggleTheme } = useTheme();
  const [showSubModal, setShowSubModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);
  
  // Scraper Pricing Store
  const pricingData = useScraperPricing((s) => s.data);
  const subscribePricing = useScraperPricing((s) => s.subscribeForUser);

  const [showFilters, setShowFilters] = useState(false);
  const [filterType, setFilterType] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const pageSize = 4;

  const filteredJobs = useMemo(() => {
    let out = jobs;
    if (filterType) out = out.filter((j) => j.type === filterType);
    if (filterStatus) out = out.filter((j) => j.status === filterStatus);
    if (startDate) {
      const sd = new Date(startDate);
      out = out.filter((j) => new Date(j.createdAt) >= sd);
    }
    if (endDate) {
      const ed = new Date(endDate);
      ed.setHours(23, 59, 59, 999);
      out = out.filter((j) => new Date(j.createdAt) <= ed);
    }
    return out;
  }, [jobs, filterType, filterStatus, startDate, endDate]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const pageItems = useMemo(() => filteredJobs.slice((page - 1) * pageSize, (page - 1) * pageSize + pageSize), [filteredJobs, page]);

  useEffect(() => {
    setPage(1);
  }, [filterType, filterStatus, startDate, endDate]);

  useEffect(() => {
    if (!userId) return;
    const unsub = subscribeJobs(userId);
    return () => unsub?.();
  }, [userId, subscribeJobs]);
  useEffect(() => {
    if (!userId) return;
    const unsub = subSubscribe(userId);
    return () => unsub?.();
  }, [userId, subSubscribe]);
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribePricing(userId);
    return () => unsub?.();
  }, [userId, subscribePricing]);

  // Map real pricing data to scraper spend format
  const scraperSpend: ScraperSpend[] = useMemo(() => {
    const getJobCount = (scraperKey: string) => {
      // Prioritize filtering by the 'scraper' field which is the category
      const count = jobs.filter(j => j.scraper === scraperKey).length;
      if (count > 0) return count;

      // Fallback to legacy type mapping if scraper field is missing
      if (scraperKey === 'YOUTUBE') return jobs.filter(j => j.type === 'CHANNEL' || j.type === 'YOUTUBE').length;
      if (scraperKey === 'INSTAGRAM') return jobs.filter(j => j.type === 'PROFILE' || j.type === 'COMMENTS' || j.type === 'INSTAGRAM').length;
      return jobs.filter(j => j.type === scraperKey).length;
    };

    const getSpent = (scraperKey: string) => {
      return pricingData.find(d => d.scraper === scraperKey)?.totalCost || 0;
    };

    const getPricingCount = (scraperKey: string) => {
      return pricingData.find(d => d.scraper === scraperKey)?.jobCount || 0;
    };

    return [
      {
        id: "yt",
        label: "YouTube",
        icon: YoutubeLogo,
        jobs: getJobCount('YOUTUBE') || getPricingCount('YOUTUBE'),
        spent: getSpent('YOUTUBE'),
      },
      {
        id: "ig",
        label: "Instagram",
        icon: InstagramLogo,
        jobs: getJobCount('INSTAGRAM') || getPricingCount('INSTAGRAM'),
        spent: getSpent('INSTAGRAM'),
      },
      {
        id: "gm",
        label: "Google Maps",
        icon: GoogleLogo,
        jobs: getJobCount('GOOGLE_MAPS') || getPricingCount('GOOGLE_MAPS'),
        spent: getSpent('GOOGLE_MAPS'),
      },
      {
        id: "gs",
        label: "Google Shopping",
        icon: ShoppingCart,
        jobs: getJobCount('GOOGLE_SHOPPING') || getPricingCount('GOOGLE_SHOPPING'),
        spent: getSpent('GOOGLE_SHOPPING'),
      },
    ];
  }, [pricingData, jobs]);
  useEffect(() => {
    if (!subItem) return;
    const active = String(subItem.status || "").toUpperCase() === "ACTIVE";
    setShowSubModal(!active);
  }, [subItem]);

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex items-center justify-end sticky top-0 z-10">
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
          {showSubModal && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
              <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-2xl border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">Conta com pendências</h3>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-1">Assinatura Necessária</p>
                  </div>
                  <button onClick={() => setShowSubModal(false)} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400">
                    <X size={20} weight="bold" />
                  </button>
                </div>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-6">
                  <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">Sua assinatura não está ativa. Ative para continuar usando os scrapers e ferramentas do sistema.</p>
                </div>
                {subError && (
                  <div className="mb-6 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300 font-medium">
                    {subError}
                  </div>
                )}
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => setShowSubModal(false)}
                    className="px-6 py-2.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-all"
                  >
                    Agora não
                  </button>
                  <button
                    disabled={subLoading || submitting}
                    onClick={async () => {
                      setSubmitting(true);
                      setSubError(null);
                      try {
                        const auth = (typeof window !== "undefined" && localStorage.getItem("auth")) ? JSON.parse(String(localStorage.getItem("auth"))) : { state: {} };
                        const at = auth.state?.access_token ?? "";
                        const subId = subItem?.subscription || subItem?.subscriptionId || "";
                        const { fetchInvoiceUrlForSubscription } = await import("@/actions/billing/asaas");
                        const url = await fetchInvoiceUrlForSubscription(at, String(subId));
                        if (!url) throw new Error("Nenhuma fatura disponível");
                        window.open(url, "_blank");
                      } catch (e: any) {
                        setSubError(String(e?.message ?? e));
                      } finally {
                        setSubmitting(false);
                      }
                    }}
                    className="px-8 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-all shadow-lg shadow-blue-500/20"
                  >
                    {submitting ? "Abrindo…" : "Ativar conta"}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Scraper Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {/* YouTube Card */}
            <div className="relative bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-5 text-white shadow-lg overflow-hidden">
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3">
                  <YoutubeLogo size={24} weight="fill" className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">YouTube</h3>
                <p className="text-xs text-white/90 mb-2">Tarefas: {scraperSpend[0].jobs}</p>
                <p className="text-xs text-white/90">Spent: ${scraperSpend[0].spent.toFixed(2)}</p>
              </div>
              {/* Decorative line chart */}
              <div className="absolute bottom-0 right-0 w-24 h-12 opacity-30">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  <polyline
                    points="0,40 20,35 40,25 60,30 80,15 100,20"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>

            {/* Instagram Card */}
            <div className="relative bg-gradient-to-br from-pink-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg overflow-hidden">
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3">
                  <InstagramLogo size={24} weight="fill" className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">Instagram</h3>
                <p className="text-xs text-white/90 mb-2">Tarefas: {scraperSpend[1].jobs}</p>
                <p className="text-xs text-white/90">Spent: ${scraperSpend[1].spent.toFixed(2)}</p>
              </div>
              {/* Decorative line chart */}
              <div className="absolute bottom-0 right-0 w-24 h-12 opacity-30">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  <polyline
                    points="0,35 20,30 40,20 60,25 80,10 100,15"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>

            {/* Google Maps Card */}
            <div className="relative bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-5 text-white shadow-lg overflow-hidden">
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3">
                  <GoogleLogo size={24} weight="fill" className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">Google Maps</h3>
                <p className="text-xs text-white/90 mb-2">Tarefas: {scraperSpend[2].jobs}</p>
                <p className="text-xs text-white/90">Spent: ${scraperSpend[2].spent.toFixed(2)}</p>
              </div>
              {/* Decorative line chart */}
              <div className="absolute bottom-0 right-0 w-24 h-12 opacity-30">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  <polyline
                    points="0,30 20,25 40,18 60,22 80,12 100,18"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>

            {/* Google Shopping Card */}
            <div className="relative bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-5 text-white shadow-lg overflow-hidden">
              <div className="relative z-10">
                <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3">
                  <ShoppingCart size={24} weight="fill" className="text-white" />
                </div>
                <h3 className="text-lg font-bold mb-1">Google Shopping</h3>
                <p className="text-xs text-white/90 mb-2">Tarefas: {scraperSpend[3].jobs}</p>
                <p className="text-xs text-white/90">Spent: ${scraperSpend[3].spent.toFixed(2)}</p>
              </div>
              {/* Decorative line chart */}
              <div className="absolute bottom-0 right-0 w-24 h-12 opacity-30">
                <svg viewBox="0 0 100 50" className="w-full h-full">
                  <polyline
                    points="0,25 20,28 40,15 60,20 80,8 100,12"
                    fill="none"
                    stroke="white"
                    strokeWidth="2"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Jobs Table - Full Width */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Tarefas</h2>
              </div>
              
              {showFilters && (
                <div className="mb-4 grid grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Created from</label>
                    <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-lg border-0 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Created to</label>
                    <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 w-full rounded-lg border-0 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Type</label>
                    <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="mt-1 w-full rounded-lg border-0 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 focus:ring-2 focus:ring-blue-500">
                      <option value="">Any</option>
                      <option value="YOUTUBE">YOUTUBE</option>
                      <option value="INSTAGRAM">INSTAGRAM</option>
                      <option value="GOOGLE_MAPS">GOOGLE_MAPS</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400">Status</label>
                    <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="mt-1 w-full rounded-lg border-0 bg-gray-50 dark:bg-gray-700 px-3 py-2 text-gray-900 dark:text-gray-100 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 focus:ring-2 focus:ring-blue-500">
                      <option value="">Any</option>
                      <option value="WAITING">WAITING</option>
                      <option value="QUEUED">QUEUED</option>
                      <option value="RUNNING">RUNNING</option>
                      <option value="FAILED">FAILED</option>
                      <option value="DONE">DONE</option>
                    </select>
                  </div>
                </div>
              )}
              
              {error && (
                <div className="mb-4 rounded-lg border-0 bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-700 dark:text-red-400 shadow-sm">
                  {error.includes("subscription_required") ? "Assinatura necessária." : error}
                </div>
              )}
              
              <div className="overflow-x-auto -mx-6 px-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Type</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Título</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Created at</th>
                      <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status ↓</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading && (
                      <tr>
                        <td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={4}>Carregando...</td>
                      </tr>
                    )}
                    {!loading && filteredJobs.length === 0 && (
                      <tr>
                        <td className="py-3 px-4 text-gray-600 dark:text-gray-400" colSpan={4}>Nenhuma tarefa encontrada.</td>
                      </tr>
                    )}
                    {!loading && pageItems.map((job) => {
                      const statusColors: Record<string, string> = {
                        FAILED: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
                        DONE: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
                        SUCCEEDED: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400",
                        RUNNING: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
                        PENDING: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400",
                        WAITING: "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                      };
                      const statusColor = statusColors[job.status] || "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300";
                      
                      return (
                        <tr key={job.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              {job.type === "PROFILE" && <User size={16} className="text-pink-600 dark:text-pink-400" />}
                              {job.type === "CHANNEL" && <Television size={16} className="text-red-600 dark:text-red-400" />}
                              {job.type === "COMMENTS" && <ChatCircle size={16} className="text-blue-600 dark:text-blue-400" />}
                              {job.type === "SEARCH" && <MagnifyingGlass size={16} className="text-gray-600 dark:text-gray-400" />}
                              {!["PROFILE", "CHANNEL", "COMMENTS", "SEARCH"].includes(job.type) && <MagnifyingGlass size={16} className="text-gray-600 dark:text-gray-400" />}
                              <span className="text-gray-900 dark:text-gray-100 font-medium">{job.type}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                            {(job as any).title || "—"}
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                            {formatDate(job.createdAt)}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full uppercase ${statusColor}`}>
                              {job.status}
                            </span>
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
                  <button 
                    onClick={() => setPage((p) => Math.max(1, p - 1))} 
                    disabled={page <= 1} 
                    className="px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Prev
                  </button>
                  <button 
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
                    disabled={page >= totalPages} 
                    className="px-4 py-2 rounded-lg bg-white dark:bg-gray-700 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
