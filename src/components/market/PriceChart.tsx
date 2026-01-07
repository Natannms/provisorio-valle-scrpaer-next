"use client";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type PriceChartProps = {
  data: { price: number; timestamp: number }[];
};

export default function PriceChart({ data }: PriceChartProps) {
  if (!data || data.length === 0) {
    return <div className="text-center text-zinc-400 py-8 text-xs">Sem histórico de preços disponível.</div>;
  }

  // Sort and Format data
  const chartData = data
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(d => ({
      date: new Date(d.timestamp).toLocaleDateString("pt-BR", { day: '2-digit', month: '2-digit' }),
      price: d.price,
      fullDate: new Date(d.timestamp).toLocaleString("pt-BR")
    }));

  return (
    <div className="w-full h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            tick={{ fontSize: 10, fill: "#6b7280" }} 
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            tick={{ fontSize: 10, fill: "#6b7280" }} 
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `R$ ${val}`}
            domain={['auto', 'auto']}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #e5e7eb", fontSize: "12px" }}
            labelFormatter={(label, payload) => payload[0]?.payload.fullDate}
            formatter={(value: number | undefined) => [`R$ ${(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`, "Preço"]}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#3b82f6" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorPrice)" 
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
