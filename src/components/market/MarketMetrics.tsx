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
      <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500">Menor Preço</span>
          <TrendDown className="text-green-500" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900">{formatCurrency(minPrice)}</div>
        {storeName && (
          <div className="text-xs text-zinc-500 mt-1 truncate">
            em <span className="font-medium text-zinc-700">{storeName}</span>
          </div>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500">Preço Médio</span>
          <Minus className="text-blue-500" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900">{formatCurrency(avgPrice)}</div>
        <div className="text-xs text-zinc-500 mt-1">
          excluindo outliers
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-500">Spread de Preço</span>
          <TrendUp className="text-orange-500" size={20} />
        </div>
        <div className="text-2xl font-bold text-zinc-900">{spread.toFixed(1)}%</div>
        <div className="text-xs text-zinc-500 mt-1">
          variação entre min/max
        </div>
      </div>
    </div>
  );
}
