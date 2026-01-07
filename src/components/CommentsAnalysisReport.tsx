import React from 'react';
import { ChartPieSlice, ThumbsUp, ThumbsDown, Minus, Lightbulb, ChatText, Warning } from "@phosphor-icons/react";

interface CommentsAnalysisReportProps {
  data: any;
}

export function CommentsAnalysisReport({ data }: CommentsAnalysisReportProps) {
  if (!data || data.status === "NO_COMMENTS") {
    return (
      <div className="p-8 text-center text-gray-500">
        <ChatText size={48} className="mx-auto mb-4 text-gray-300" />
        <p className="text-lg font-medium">Não há comentários suficientes para análise.</p>
        <p className="text-sm mt-2">Incentive seu público a comentar para gerar insights.</p>
      </div>
    );
  }

  const { npsLike, sentiment, themes, topInsights, recommendations } = data;

  return (
    <div className="bg-gray-50 min-h-[600px] p-8 space-y-8">
      
      {/* 1. Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">NPS Score</h3>
          <div className="flex items-baseline gap-2">
            <span className={`text-4xl font-bold ${npsLike?.score >= 50 ? 'text-green-600' : npsLike?.score >= 0 ? 'text-yellow-600' : 'text-red-600'}`}>
              {npsLike?.score || 0}
            </span>
            <span className="text-xs text-gray-400">/ 100</span>
          </div>
          <p className="text-xs text-gray-400 mt-2 capitalize">Confidence: {npsLike?.confidence || "N/A"}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-1 flex items-center gap-1"><ThumbsUp size={14}/> Promoters</h3>
          <span className="text-2xl font-semibold text-green-600">{npsLike?.promotersPct || 0}%</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-1 flex items-center gap-1"><Minus size={14}/> Passives</h3>
          <span className="text-2xl font-semibold text-gray-600">{npsLike?.passivesPct || 0}%</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-sm font-medium text-gray-500 uppercase mb-1 flex items-center gap-1"><ThumbsDown size={14}/> Detractors</h3>
          <span className="text-2xl font-semibold text-red-600">{npsLike?.detractorsPct || 0}%</span>
        </div>
      </div>

      {/* 2. Themes & Insights Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Themes */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <ChartPieSlice size={20} className="text-purple-600" />
              Principais Temas
            </h3>
          </div>
          <div className="p-6 space-y-4">
            {(themes || []).length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhum tema relevante identificado.</p>
            ) : (
                themes.map((t: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                      t.sentiment === 'positive' ? 'bg-green-500' : t.sentiment === 'negative' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{t.theme}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{(t.weight * 100).toFixed(0)}%</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5">{t.summary}</p>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Top Insights */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Lightbulb size={20} className="text-yellow-600" />
              Top Insights
            </h3>
          </div>
          <div className="p-6 space-y-6">
            {(topInsights || []).length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhum insight gerado.</p>
            ) : (
                topInsights.map((insight: any, idx: number) => (
                  <div key={idx} className="border-l-2 border-yellow-400 pl-4">
                    <h4 className="font-medium text-gray-900">{insight.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{insight.action}</p>
                    {insight.evidence?.examples?.length > 0 && (
                      <p className="text-xs text-gray-400 mt-2 italic">"{insight.evidence.examples[0]}"</p>
                    )}
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Recommendations */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h3 className="font-semibold text-gray-800">Recomendações Práticas</h3>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {(recommendations || []).length === 0 ? (
                <p className="text-sm text-gray-400 italic">Nenhuma recomendação disponível.</p>
            ) : (
                recommendations.map((rec: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-4 p-4 rounded-lg bg-purple-50/50 border border-purple-100">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-200 text-purple-700 flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{rec.action}</h4>
                      <p className="text-sm text-gray-600 mt-1">{rec.why}</p>
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
