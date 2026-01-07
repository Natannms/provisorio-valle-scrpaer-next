"use client";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Sun, Moon, TrendUp, Wallet as WalletIcon, Briefcase, ChartLine } from "@phosphor-icons/react";
import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import { useAuth } from "@/stores/auth";
import { useTheme } from "@/hooks/useTheme";
import { useScraperPricing } from "@/stores/scraperPricing";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";

type JobTransaction = {
  id: string;
  scraper: string;
  jobTitle: string;
  date: number;
  cost: number;
  status: string;
};

export default function WalletPage() {
  const userId = useAuth((s) => s.user_id);
  const { theme, toggleTheme } = useTheme();
  const pricingData = useScraperPricing((s) => s.data);
  const subscribePricing = useScraperPricing((s) => s.subscribeForUser);
  
  const [transactions, setTransactions] = useState<JobTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Subscribe to pricing data
  useEffect(() => {
    if (!userId) return;
    const unsub = subscribePricing(userId);
    return () => unsub?.();
  }, [userId, subscribePricing]);

  // Subscribe to all job results for transaction history
  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    
    const q = query(
      collection(db, "valle_scrapers_apify_results"),
      where("userId", "==", userId)
    );
    
    const unsub = onSnapshot(
      q,
      (snap) => {
        const txs: JobTransaction[] = [];
        snap.forEach((doc) => {
          const d = doc.data();
          
          // Determine scraper type
          let scraperType = "";
          if (d.type === "YOUTUBE_CHANNEL") scraperType = "YouTube";
          else if (d.type === "INSTAGRAM_PROFILE") scraperType = "Instagram (Perfil)";
          else if (d.type === "INSTAGRAM_COMMENTS") scraperType = "Instagram (Comentários)";
          else if (d.type === "GOOGLE_MAPS_SEARCH") scraperType = "Google Maps";
          else if (d.type === "GOOGLE_SHOPPING_SEARCH") scraperType = "Google Shopping";
          
          if (!scraperType) return;
          
          const pricingInfo = d.pricingInfo || {};
          const cost = typeof pricingInfo.requestCost === "number" ? pricingInfo.requestCost : 0;
          
          txs.push({
            id: doc.id,
            scraper: scraperType,
            jobTitle: d.jobTitle || "—",
            date: d.createdAt || Date.now(),
            cost,
            status: d.status || "UNKNOWN",
          });
        });
        
        // Sort by date descending (most recent first)
        txs.sort((a, b) => b.date - a.date);
        
        setTransactions(txs);
        setLoading(false);
      },
      (error) => {
        console.error("Error loading transactions:", error);
        setLoading(false);
      }
    );
    
    return () => unsub();
  }, [userId]);

  // Calculate summary stats
  const totalSpent = useMemo(() => {
    return pricingData.reduce((sum, d) => sum + d.totalCost, 0);
  }, [pricingData]);

  const totalJobs = useMemo(() => {
    return pricingData.reduce((sum, d) => sum + d.jobCount, 0);
  }, [pricingData]);

  const avgCostPerJob = useMemo(() => {
    return totalJobs > 0 ? totalSpent / totalJobs : 0;
  }, [totalSpent, totalJobs]);

  const mostUsedScraper = useMemo(() => {
    if (pricingData.length === 0) return "—";
    const sorted = [...pricingData].sort((a, b) => b.jobCount - a.jobCount);
    return sorted[0]?.scraper || "—";
  }, [pricingData]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(transactions.length / pageSize));
  const pageItems = useMemo(
    () => transactions.slice((page - 1) * pageSize, page * pageSize),
    [transactions, page, pageSize]
  );

  const formatDate = (dateVal: number) => {
    if (!dateVal) return "—";
    const date = new Date(dateVal);
    return isNaN(date.getTime()) ? "—" : date.toLocaleString('pt-BR', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatCost = (cost: number) => {
    return cost.toFixed(4) + " CUs";
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)]">
        <Sidebar />
        <div>
          {/* Header */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-8 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Carteira</h1>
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

          {/* Main Content */}
          <div className="p-8">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Spent */}
              <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                    <WalletIcon size={24} className="text-blue-600 dark:text-blue-400" weight="fill" />
                  </div>
                  <TrendUp size={20} className="text-green-500" />
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Gasto</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalSpent.toFixed(4)} CUs</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Todos os scrapers</div>
              </div>

              {/* Total Jobs */}
              <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                    <Briefcase size={24} className="text-green-600 dark:text-green-400" weight="fill" />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total de Jobs</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalJobs}</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Jobs executados</div>
              </div>

              {/* Average Cost per Job */}
              <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                    <ChartLine size={24} className="text-purple-600 dark:text-purple-400" weight="fill" />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Custo Médio</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{avgCostPerJob.toFixed(4)} CUs</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Por job</div>
              </div>

              {/* Most Used Scraper */}
              <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                    <TrendUp size={24} className="text-amber-600 dark:text-amber-400" weight="fill" />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Mais Utilizado</div>
                <div className="text-xl font-bold text-gray-900 dark:text-gray-100">{mostUsedScraper}</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Scraper preferido</div>
              </div>
            </div>

            {/* Scraper Breakdown */}
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] mb-8">
              <div className="mb-4">
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Gastos por Scraper</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Visão geral do consumo</div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {pricingData.map((item) => (
                  <div key={item.scraper} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="text-sm font-medium text-gray-900 dark:text-gray-100 mb-2">{item.scraper}</div>
                    <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                      Jobs: <span className="font-semibold text-gray-900 dark:text-gray-100">{item.jobCount}</span>
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      Custo: <span className="font-semibold text-blue-600 dark:text-blue-400">{item.totalCost.toFixed(4)} CUs</span>
                    </div>
                  </div>
                ))}
                {pricingData.length === 0 && (
                  <div className="col-span-4 text-center py-8 text-gray-500 dark:text-gray-400">
                    Nenhum dado disponível ainda
                  </div>
                )}
              </div>
            </div>

            {/* Transaction History */}
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Histórico de Transações</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Todos os jobs executados</div>
                </div>
              </div>
              
              {loading && (
                <div className="py-8 text-center text-gray-600 dark:text-gray-400">Carregando...</div>
              )}
              
              {!loading && transactions.length === 0 && (
                <div className="py-8 text-center text-gray-600 dark:text-gray-400">Nenhuma transação encontrada</div>
              )}
              
              {!loading && transactions.length > 0 && (
                <>
                  <div className="overflow-x-auto -mx-6 px-6">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Scraper</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Job</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Data</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Custo</th>
                          <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageItems.map((tx) => (
                          <tr key={tx.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                            <td className="py-3 px-4 text-gray-900 dark:text-gray-100 font-medium">{tx.scraper}</td>
                            <td className="py-3 px-4 text-gray-700 dark:text-gray-300 truncate max-w-xs" title={tx.jobTitle}>
                              {tx.jobTitle}
                            </td>
                            <td className="py-3 px-4 text-gray-700 dark:text-gray-300">{formatDate(tx.date)}</td>
                            <td className="py-3 px-4 text-blue-600 dark:text-blue-400 font-semibold">{formatCost(tx.cost)}</td>
                            <td className="py-3 px-4">
                              <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                                tx.status === 'SUCCEEDED' 
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                                  : tx.status === 'FAILED' 
                                  ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400' 
                                  : 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                              }`}>
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  {/* Pagination */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Página {page} de {totalPages} ({transactions.length} transações)
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page <= 1}
                        className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
                      >
                        Anterior
                      </button>
                      <button
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages}
                        className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300"
                      >
                        Próxima
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


