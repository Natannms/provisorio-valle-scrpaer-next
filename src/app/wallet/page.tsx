"use client";
import { formatDate } from "@/utils/dateFormatter";
import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import { Sun, Moon, TrendUp, Wallet as WalletIcon, Briefcase, ChartLine, YoutubeLogo, InstagramLogo, Globe, CaretLeft, CaretRight } from "@phosphor-icons/react";
// import NotificationsBell from "@/components/NotificationsBell";
import UserAvatar from "@/components/UserAvatar";
import { useAuth } from "@/stores/auth";
import { useTheme } from "@/hooks/useTheme";
import { useScraperPricing } from "@/stores/scraperPricing";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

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
  
  const [transactions, setTransactions] = useState<JobTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Filter States
  const [selectedScraper, setSelectedScraper] = useState<string>("all");
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "cost_desc" | "cost_asc">("newest");

  // Subscribe to all job results for transaction history and totals
  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    const q = query(collection(db, "valle_scrapers_apify_results"), where("userId", "==", userId));
    const unsub = onSnapshot(q, (snap) => {
        const txs: JobTransaction[] = [];
        snap.forEach((doc) => {
          const d = doc.data();
          let scraperType = "";
          if (d.type === "YOUTUBE_CHANNEL") scraperType = "YouTube";
          else if (d.type === "INSTAGRAM_PROFILE") scraperType = "Instagram (Perfil)";
          else if (d.type === "INSTAGRAM_COMMENTS") scraperType = "Instagram (Comentários)";
          else if (d.type === "GOOGLE_MAPS_SEARCH") scraperType = "Google Maps";
          else if (d.type === "GOOGLE_SHOPPING_SEARCH") scraperType = "Google Shopping";
          
          // If type is generic or missing, try to infer or show raw type
          if (!scraperType && d.type) scraperType = d.type;
          if (!scraperType) return;

          // Use usageTotalUsd if available, otherwise fallback to 0
          const cost = typeof d.usageTotalUsd === "number" ? d.usageTotalUsd : 0;
          
          txs.push({ id: doc.id, scraper: scraperType, jobTitle: d.jobTitle || "—", date: d.createdAt || Date.now(), cost, status: d.status || "UNKNOWN" });
        });
        // Initial sort by date descending
        txs.sort((a, b) => b.date - a.date);
        setTransactions(txs);
        setLoading(false);
      }, (error) => {
        console.error("Error loading transactions:", error);
        setLoading(false);
      }
    );
    return () => unsub();
  }, [userId]);

  // Derived Data: Available Scraper Types
  const availableScrapers = useMemo(() => {
    const types = new Set(transactions.map(t => t.scraper));
    return Array.from(types).sort();
  }, [transactions]);

  // Filter and Sort Transactions
  const filteredTransactions = useMemo(() => {
    let result = [...transactions];

    // Filter by Scraper Type
    if (selectedScraper !== "all") {
      result = result.filter(t => t.scraper === selectedScraper);
    }

    // Filter by Date Range
    if (dateRange.start) {
      const startDate = new Date(dateRange.start).getTime();
      result = result.filter(t => t.date >= startDate);
    }
    if (dateRange.end) {
      // Set end date to end of day
      const endDate = new Date(dateRange.end);
      endDate.setHours(23, 59, 59, 999);
      result = result.filter(t => t.date <= endDate.getTime());
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortOrder) {
        case "newest": return b.date - a.date;
        case "oldest": return a.date - b.date;
        case "cost_desc": return b.cost - a.cost;
        case "cost_asc": return a.cost - b.cost;
        default: return 0;
      }
    });

    return result;
  }, [transactions, selectedScraper, dateRange, sortOrder]);

  // Calculate totals
  const totalSpent = useMemo(() => transactions.reduce((sum, t) => sum + t.cost, 0), [transactions]);
  const totalJobs = transactions.length;
  const avgCostPerJob = useMemo(() => (totalJobs > 0 ? totalSpent / totalJobs : 0), [totalSpent, totalJobs]);

  // Calculate usage distribution by scraper type
  const usageDistribution = useMemo(() => {
    const distribution: Record<string, number> = {};
    transactions.forEach(t => {
      distribution[t.scraper] = (distribution[t.scraper] || 0) + 1;
    });
    
    return Object.entries(distribution)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#EC4899'];

  const getScraperColor = (scraperName: string) => {
    if (scraperName === "YouTube") return "#EF4444"; // Red
    if (scraperName.includes("Instagram")) return "#EC4899"; // Pink
    if (scraperName.includes("Google Maps")) return "#3B82F6"; // Blue
    if (scraperName.includes("Google Shopping")) return "#F59E0B"; // Amber/Orange
    return "#10B981"; // Green (Default/Fallback)
  };

  // Conditional Totals (Filtered)
  const filteredTotalSpent = useMemo(() => filteredTransactions.reduce((sum, t) => sum + t.cost, 0), [filteredTransactions]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const pageItems = useMemo(() => filteredTransactions.slice((page - 1) * pageSize, page * pageSize), [filteredTransactions, page, pageSize]);
  
  // Formatter for cost that strips trailing zeros for cleaner display
  const formatCost = (cost: number) => {
    // If exact zero or very close
    if (cost === 0) return "$0";
    
    // Format to 4 decimals first
    let formatted = cost.toFixed(4);
    
    // Remove trailing zeros if there are decimals
    // but keep at least 2 decimal places if it was like 0.50 -> 0.50 (standard currency) 
    // OR the user requirement: "$0.0500" -> "$0.05", "$0.0027" -> "$0.0027"
    
    // Regex to remove trailing zeros after decimal point
    formatted = formatted.replace(/(\.\d*?[1-9])0+$/, "$1"); // 0.0500 -> 0.05
    formatted = formatted.replace(/\.0+$/, ""); // 1.0000 -> 1
    
    return "$" + formatted;
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white dark:bg-gray-800 p-2 border border-gray-200 dark:border-gray-700 rounded shadow-lg">
          <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{payload[0].name}</p>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            {payload[0].value} tarefas ({((payload[0].value / totalJobs) * 100).toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 lg:ml-64 p-4 lg:p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Carteira</h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Gerencie seus créditos e visualize o histórico de uso</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 shadow-sm border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                  <WalletIcon size={24} className="text-blue-600 dark:text-blue-400" weight="fill" />
                </div>
                <TrendUp size={20} className="text-green-500" />
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Gasto</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCost(totalSpent)}</div>
              <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Todos os scrapers</div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                  <Briefcase size={24} className="text-green-600 dark:text-green-400" weight="fill" />
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total de Tarefas</div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalJobs}</div>
              <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Tarefas executadas</div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
                    <ChartLine size={24} className="text-purple-600 dark:text-purple-400" weight="fill" />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Custo Médio</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCost(avgCostPerJob)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Por tarefa</div>
              </div>
            </div>

            {/* Usage Distribution Donut Chart */}
            {/* <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] flex flex-col items-center justify-center relative">
               <div className="absolute top-4 left-4 text-xs font-medium text-gray-500 dark:text-gray-400">Distribuição</div>
               <div className="w-full h-[120px]">
                 <ResponsiveContainer width="100%" height="100%">
                   <PieChart>
                     <Pie
                       data={usageDistribution}
                       cx="50%"
                       cy="50%"
                       innerRadius={35}
                       outerRadius={50}
                       paddingAngle={5}
                       dataKey="value"
                     >
                       {usageDistribution.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={getScraperColor(entry.name)} stroke="none" />
                       ))}
                     </Pie>
                     <Tooltip content={<CustomTooltip />} />
                   </PieChart>
                 </ResponsiveContainer>
               </div>
            </div> */}

            {/* Conditional Cost Summary for Selected Scraper */}
            {selectedScraper !== "all" && (
              <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)] animate-in fade-in slide-in-from-bottom-2">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
                    <TrendUp size={24} className="text-amber-600 dark:text-amber-400" weight="fill" />
                  </div>
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Custo: {selectedScraper}</div>
                <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCost(filteredTotalSpent)}</div>
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">Filtro aplicado</div>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-[0_4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.3)]">
            <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">Histórico de Transações</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Todas as tarefas executadas</div>
              </div>
              
              {/* Filters */}
              <div className="flex flex-wrap gap-3 items-end">
                {/* Scraper Type Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Scraper</label>
                  <select 
                    value={selectedScraper}
                    onChange={(e) => setSelectedScraper(e.target.value)}
                    className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="all">Todos</option>
                    {availableScrapers.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Date Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Período</label>
                  <div className="flex gap-2">
                    <input 
                      type="date" 
                      value={dateRange.start}
                      onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                      className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <input 
                      type="date" 
                      value={dateRange.end}
                      onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                      className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                {/* Sort Filter */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Ordenar</label>
                  <select 
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as any)}
                    className="px-3 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="newest">Mais recentes</option>
                    <option value="oldest">Mais antigas</option>
                    <option value="cost_desc">Maior custo</option>
                    <option value="cost_asc">Menor custo</option>
                  </select>
                </div>
              </div>
            </div>

            {loading && <div className="py-8 text-center text-gray-600 dark:text-gray-400">Carregando...</div>}
            {!loading && filteredTransactions.length === 0 && <div className="py-8 text-center text-gray-600 dark:text-gray-400">Nenhuma transação encontrada para os filtros selecionados</div>}
            {!loading && filteredTransactions.length > 0 && (
              <>
                <div className="overflow-x-auto -mx-6 px-6">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-700">
                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Scraper</th>
                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tarefa</th>
                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Data</th>
                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Custo</th>
                    <th className="text-left py-4 px-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {pageItems.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            tx.scraper === "YouTube" ? "bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400" :
                            tx.scraper.includes("Instagram") ? "bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400" :
                            "bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                          }`}>
                            {tx.scraper === "YouTube" ? <YoutubeLogo weight="fill" /> : 
                             tx.scraper.includes("Instagram") ? <InstagramLogo weight="fill" /> : 
                             <Globe weight="fill" />}
                          </div>
                          <span className="font-medium text-gray-900 dark:text-gray-100">{tx.scraper}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-600 dark:text-gray-300">{tx.jobTitle}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(tx.date).toLocaleDateString()} <span className="text-xs text-gray-400">{new Date(tx.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatCost(tx.cost)}</span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          tx.status === "SUCCEEDED" ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" :
                          tx.status === "FAILED" ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400" :
                          "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        }`}>
                          {tx.status === "SUCCEEDED" ? "Sucesso" : tx.status === "FAILED" ? "Falha" : "Pendente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">Página {page} de {totalPages} ({transactions.length} transações)</div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300">Anterior</button>
                    <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="px-3 py-1 rounded-md border border-gray-300 dark:border-gray-600 text-sm disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-300">Próxima</button>
                  </div>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
