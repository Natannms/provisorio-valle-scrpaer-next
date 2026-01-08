import { TrendUp, TrendDown, Minus } from "@phosphor-icons/react";

type MarketMetricsProps = {
  minPrice: number;
  avgPrice: number;
  spread: number;
  storeName?: string;
};

function formatCurrency(val: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
}

export default function MarketMetrics({ minPrice, avgPrice, spread, storeName }: MarketMetricsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500 dark:text-gray-400">Menor Preço</span>
          <TrendDown className="text-green-500 dark:text-green-400" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{formatCurrency(minPrice)}</div>
        {storeName && (
          <div className="text-xs text-zinc-500 dark:text-gray-400 mt-1 truncate">
            em <span className="font-medium text-zinc-700 dark:text-gray-300">{storeName}</span>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500 dark:text-gray-400">Preço Médio</span>
          <Minus className="text-blue-500 dark:text-blue-400" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{formatCurrency(avgPrice)}</div>
        <div className="text-xs text-zinc-500 dark:text-gray-400 mt-1">
          excluindo outliers
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500 dark:text-gray-400">Spread de Preço</span>
          <TrendUp className="text-orange-500 dark:text-orange-400" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900 dark:text-gray-100">{spread.toFixed(1)}%</div>
        <div className="text-xs text-zinc-500 dark:text-gray-400 mt-1">
          variação entre min/max
        </div>
      </div>
    </div>
  );
}
