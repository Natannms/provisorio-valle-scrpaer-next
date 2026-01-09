"use client";
import { X, Eye, Heart, Clock, Play, ChartBar, ArrowSquareOut } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

type YoutubeResultsModalProps = {
  jobId?: string;
  jobTitle?: string;
  isOpen: boolean;
  onClose: () => void;
  results?: any[];
  loading?: boolean;
};

// Helper function to format numbers (k, M)
function kFormat(n?: number) {
  const v = typeof n === "number" ? n : 0;
  if (v >= 1000000) return (v / 1000000).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return String(v);
}

const getProxiedImageUrl = (url?: string) => {
  if (!url) return "";
  if (url.includes("ui-avatars.com") || url.includes("placehold.co")) return url;
  return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&default=https://placehold.co/400x400/1f2937/9ca3af?text=Video`;
};

export default function YoutubeResultsModal({
  jobId,
  jobTitle,
  isOpen,
  onClose,
  results: propResults,
  loading: propLoading
}: YoutubeResultsModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fetchedResults, setFetchedResults] = useState<any[]>([]);
  const router = useRouter();

  const navigateToDetails = () => {
    if (jobId) {
        onClose();
        router.push(`/youtube/${jobId}`);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    // If results are passed via props, use them and skip fetch
    if (propResults) {
      setLoading(!!propLoading);
      return;
    }

    if (!jobId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    // Fetch results from Firestore for this specific job
    const q = query(
      collection(db, "valle_scrapers_apify_results"),
      where("jobId", "==", jobId)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setFetchedResults([]);
          setLoading(false);
          return;
        }
        // Assuming one result document per job for now, or merging them
        const data = snap.docs[0].data();
        const items = Array.isArray(data.result) ? data.result : [];
        setFetchedResults(items);
        setLoading(false);
      },
      (err) => {
        setError(String(err?.message ?? err));
        setLoading(false);
      }
    );

    return () => unsub();
  }, [isOpen, jobId, propResults, propLoading]);

  if (!isOpen) return null;

  const items = propResults || fetchedResults || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
      <div className="w-full max-w-5xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-gray-700 bg-zinc-50 dark:bg-gray-800/50">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-gray-100">
                {jobTitle || "Resultados do YouTube"}
              </h2>
              <p className="text-[10px] font-semibold text-zinc-500 dark:text-gray-400 uppercase tracking-widest mt-0.5">
                {items.length} {items.length === 1 ? "vídeo" : "vídeos"} encontrado{items.length !== 1 ? "s" : ""}
              </p>
            </div>
            {jobId && (
              <button
                onClick={navigateToDetails}
                className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors border border-purple-200 dark:border-purple-800/30"
                title="Ir para página de análise completa"
              >
                <ChartBar size={16} />
                Painel Completo
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-gray-700 transition-colors text-zinc-600 dark:text-gray-400"
          >
            <X size={20} weight="bold" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50/30 dark:bg-gray-900/30">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
              <span className="ml-3 text-zinc-600">Carregando vídeos...</span>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
              Nenhum vídeo encontrado para este canal.
            </div>
          )}

          {/* Video Table List (Detailed View) */}
          {!loading && !error && items.length > 0 && (
            <div className="border rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-zinc-200">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Vídeo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Estatísticas</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-zinc-500 uppercase tracking-wider">Data</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-zinc-500 uppercase tracking-wider">Ação</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-zinc-200">
                  {items.map((item: any, idx: number) => (
                    <tr key={item.id || idx} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="shrink-0 w-24 aspect-video rounded-md overflow-hidden bg-zinc-100 relative group">
                            {item.thumbnailUrl ? (
                              <img 
                                src={getProxiedImageUrl(item.thumbnailUrl)} 
                                alt={item.title} 
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover" 
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-400"><Play size={20} /></div>
                            )}
                            {item.duration && (
                              <div className="absolute bottom-1 right-1 px-1 py-0.5 bg-black/80 text-white text-[10px] font-medium rounded">
                                {item.duration}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <div className="font-medium text-zinc-900 line-clamp-2" title={item.title}>{item.title || "Sem título"}</div>
                            <div className="text-xs text-zinc-500 mt-0.5">{item.channelName}</div>
                            {item.type && (
                              <span className={`mt-1 inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                item.type === 'shorts' ? 'bg-pink-100 text-pink-700' :
                                item.type === 'stream' ? 'bg-red-100 text-red-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {item.type.toUpperCase()}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1 text-sm text-zinc-600">
                          <span className="flex items-center gap-1.5" title={`${item.viewCount} views`}>
                            <Eye size={16} className="text-zinc-400" />
                            {typeof item.viewCount === "number" ? kFormat(item.viewCount) : "—"}
                          </span>
                          <span className="flex items-center gap-1.5" title={`${item.likes} likes`}>
                            <Heart size={16} className="text-zinc-400" />
                            {typeof item.likes === "number" ? kFormat(item.likes) : "—"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-600 whitespace-nowrap">
                        {item.date ? new Date(item.date).toLocaleDateString("pt-BR") : "—"}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                        {item.url && (
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 text-xs font-medium rounded-lg hover:bg-red-100 transition-colors"
                            title="Assistir no YouTube"
                          >
                            <Play size={12} weight="fill" />
                            Assistir
                          </a>
                        )}
                        {jobId && (
                            <button
                                onClick={navigateToDetails}
                                className="inline-flex items-center gap-1 px-3 py-1.5 bg-zinc-100 text-zinc-700 text-xs font-medium rounded-lg hover:bg-zinc-200 transition-colors border border-zinc-200"
                                title="Ver análise detalhada deste job"
                            >
                                <ArrowSquareOut size={14} />
                                Ver Análise
                            </button>
                        )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-zinc-200 bg-zinc-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
