"use client";
import { useEffect, useState, useMemo } from "react";
import Sidebar from "@/components/Sidebar";
import { MagnifyingGlass, Envelope, DotsThree, TrendUp, Funnel, YoutubeLogo, GoogleLogo, InstagramLogo } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import { useJobs } from "@/stores/jobs";
import { useAuth } from "@/stores/auth";
import { useSubscription } from "@/stores/subscription";

type TopProduct = { name: string; sold: number; price: number; image: string; color: string };
type Order = { id: number; product: string; date: string; status: string; price: number; customer: string; color: string };
type Slice = { category: string; value: number; color: string };
type ScraperSpend = { id: string; label: string; icon: any; jobs: number; spent: number };
  type JobReq = { id: string; type: string; createdAt: string; status: string };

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

  const scraperSpend: ScraperSpend[] = [
    { id: "yt", label: "YouTube", icon: YoutubeLogo, jobs: 32, spent: 1250.75 },
    { id: "ig", label: "Instagram", icon: InstagramLogo, jobs: 18, spent: 740.2 },
    { id: "gm", label: "Google Maps", icon: GoogleLogo, jobs: 26, spent: 980.0 },
  ];

  const jobs = useJobs((s) => s.items);
  const subscribeJobs = useJobs((s) => s.subscribe);
  const loading = useJobs((s) => s.loading);
  const error = useJobs((s) => s.error);
  const userId = useAuth((s) => s.user_id);
  const subItem = useSubscription((s) => s.item);
  const subLoading = useSubscription((s) => s.loading);
  const subSubscribe = useSubscription((s) => s.subscribeForUser);
  const [showSubModal, setShowSubModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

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
    if (!subItem) return;
    const active = String(subItem.status || "").toUpperCase() === "ACTIVE";
    setShowSubModal(!active);
  }, [subItem]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 overflow-auto">
        <div className="bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-4 flex-1 max-w-2xl">
            <div className="relative flex-1">
              <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input type="text" placeholder="Search" className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            </div>
            <button className="p-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              <MagnifyingGlass size={20} />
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

        <div className="p-8">
          {showSubModal && (
            <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4">
              <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-lg">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Conta com pendências</h3>
                  <button onClick={() => setShowSubModal(false)} className="rounded-md border px-3 py-1 text-sm">Fechar</button>
                </div>
                <p className="mt-2 text-sm text-gray-700">Sua assinatura não está ativa. Ative para continuar usando os scrapers.</p>
                {subError && <div className="mt-2 rounded-md border border-red-300 bg-red-50 p-2 text-sm text-red-700">{subError}</div>}
                <div className="mt-4 flex items-center justify-end gap-2">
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
                    className="rounded-md border px-4 py-2 text-sm bg-blue-600 text-white disabled:opacity-50"
                  >{submitting ? "Abrindo…" : "Ativar conta"}</button>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-cols-3 gap-6">
            {scraperSpend.map((row) => (
              <div key={row.id} className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                  <row.icon size={24} className="text-gray-700" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{row.label}</p>
                  <div className="mt-1 flex items-center gap-4">
                    <span className="text-xs text-gray-600">Jobs: <span className="font-medium text-gray-900">{row.jobs}</span></span>
                    <span className="text-xs text-gray-600">Spent: <span className="font-medium text-gray-900">${row.spent.toFixed(2)}</span></span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="col-span-3 bg-white rounded-2xl p-6 shadow-sm mt-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Jobs</h2>
            <button onClick={() => setShowFilters((v) => !v)} className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <Funnel size={18} className="text-gray-600" />
              <span className="text-sm font-medium text-gray-700">Filter</span>
            </button>
          </div>
          {showFilters && (
            <div className="mb-4 grid grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600">Created from</label>
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-gray-900" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Created to</label>
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-gray-900" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Type</label>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-gray-900">
                  <option value="">Any</option>
                  <option value="YOUTUBE">YOUTUBE</option>
                  <option value="INSTAGRAM">INSTAGRAM</option>
                  <option value="GOOGLE_MAPS">GOOGLE_MAPS</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600">Status</label>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2 bg-white text-gray-900">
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
              <div className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">
                {error.includes("subscription_required") ? "Assinatura necessária." : error}
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Type</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Created at</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading && (
                    <tr>
                      <td className="py-3 px-4 text-gray-600" colSpan={3}>Carregando...</td>
                    </tr>
                  )}
                  {!loading && filteredJobs.length === 0 && (
                    <tr>
                      <td className="py-3 px-4 text-gray-600" colSpan={3}>Nenhum job encontrado.</td>
                    </tr>
                  )}
                  {!loading && pageItems.map((job) => (
                    <tr key={job.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4 text-gray-700">{job.type}</td>
                      <td className="py-3 px-4 text-gray-600">{new Date(job.createdAt).toLocaleString()}</td>
                      <td className="py-3 px-4"><span className="inline-flex px-3 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">{job.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-gray-600">Page {page} of {totalPages}</div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-md border text-sm disabled:opacity-50">Prev</button>
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-md border text-sm disabled:opacity-50">Next</button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
