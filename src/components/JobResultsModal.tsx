"use client";
import { X, Eye, Heart, Star, Phone, Globe, MapPin, Clock, Play, User, Link, CheckCircle, Image, Lock, ChartLineUp, Robot, ChatCircle, ArrowBendUpLeft, Cpu } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { getMarketSearch, getProductHistory } from "@/actions/market/analytics";
import MarketMetrics from "./market/MarketMetrics";
import dynamic from "next/dynamic";
import AiAnalysisModal from "./AiAnalysisModal";
import DeepSearchModal from "./DeepSearchModal";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

const PriceChart = dynamic(() => import("./market/PriceChart"), { ssr: false });

type JobResultsModalProps = {
  jobId?: string;
  jobTitle?: string;
  isOpen: boolean;
  onClose: () => void;
  // Optional: direct results injection (for Maps or others if preferred)
  results?: any[];
  jobType?: string;
  loading?: boolean;
  metadata?: any;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ResultItem = Record<string, any>;

type ResultDoc = {
  id: string;
  jobId: string;
  runId?: string;
  datasetId?: string;
  actorId?: string;
  status?: string;
  type?: string;
  result?: ResultItem[];
};

function kFormat(n?: number) {
  const v = typeof n === "number" ? n : 0;
  if (v >= 1000000) return (v / 1000000).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return String(v);
}

const getProxiedImageUrl = (url?: string) => {
  if (!url) return "";
  if (url.includes("ui-avatars.com") || url.includes("placehold.co")) return url;
  // Use images.weserv.nl as a proxy to bypass referer/cors/expiry issues
  return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&default=https://ui-avatars.com/api/?name=User`;
};

export default function JobResultsModal({ 
  jobId, 
  jobTitle, 
  isOpen, 
  onClose,
  results: propResults,
  jobType: propJobType,
  loading: propLoading,
  metadata
}: JobResultsModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resultDoc, setResultDoc] = useState<ResultDoc | null>(null);
  
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisContent, setAnalysisContent] = useState<string | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);

  // DeepSearch state
  const [isDeepSearchOpen, setIsDeepSearchOpen] = useState(false);
  const [deepSearchData, setDeepSearchData] = useState({ companyName: "", website: "", sector: "" });

  // Market/Shopping hooks - MUST be before early return
  const [marketMetrics, setMarketMetrics] = useState<any>(null);
  const [priceHistory, setPriceHistory] = useState<any[]>([]);
  const [loadingMarket, setLoadingMarket] = useState(false);
  const [showAllItems, setShowAllItems] = useState(false); // Toggle state

  const handleGenerateAnalysis = async () => {
    if (!jobId) return;
    setAnalyzing(true);
    try {
      // First check if exists
      const existing = await getInstagramAnalysis(jobId);
      if (existing.success && existing.analysis) {
        setAnalysisContent(existing.analysis.content);
        setShowAnalysisModal(true);
        setAnalyzing(false);
        return;
      }

      // If not, generate
      toast.info("Iniciando análise com IA (Isso pode levar alguns segundos)...");
      
      // Decide which generation action to call
      // We need to know if it's comments or profile.
      // We can check resultDoc.type or derived flags.
      const isComments = resultDoc?.type?.includes("INSTAGRAM_COMMENTS") || propJobType?.includes("COMMENTS");
      
      let res;
      if (isComments) {
        res = await generateInstagramCommentsAnalysis(jobId);
      } else {
        res = await generateInstagramAnalysis(jobId);
      }

      if (res.success) {
        toast.success("Análise concluída com sucesso!");
        // Fetch it
        const final = await getInstagramAnalysis(jobId);
        if (final.success && final.analysis) {
          setAnalysisContent(final.analysis.content);
          setShowAnalysisModal(true);
        }
      } else {
        toast.error(`Erro ao gerar análise: ${res.error}`);
      }
    } catch (err: any) {
      toast.error(`Erro: ${err.message}`);
    } finally {
      setAnalyzing(false);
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

    const q = query(
      collection(db, "valle_scrapers_apify_results"),
      where("jobId", "==", jobId)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        if (snap.empty) {
          setResultDoc(null);
          setLoading(false);
          return;
        }
        const doc = snap.docs[0];
        const data = doc.data() as any;
        setResultDoc({
          id: doc.id,
          jobId: data.jobId,
          runId: data.runId,
          datasetId: data.datasetId,
          actorId: data.actorId,
          status: data.status,
          type: data.type,
          result: Array.isArray(data.result) ? data.result : [],
        });
        setLoading(false);
      },
      (err) => {
        setError(String(err?.message ?? err));
        setLoading(false);
      }
    );

    return () => unsub();
  }, [isOpen, jobId, propResults, propLoading]);

  // Calculate derived values (needed for useEffect dependencies)
  const items = propResults || resultDoc?.result || [];
  const resultType = propJobType || resultDoc?.type;
  
  const isYoutube = resultType?.toUpperCase().includes("YOUTUBE");
  const isInstagram = resultType?.toUpperCase().includes("INSTAGRAM");
  const isInstagramProfile = resultType?.toUpperCase().includes("PROFILE") || resultType === "INSTAGRAM";
  const isInstagramComments = resultType?.toUpperCase().includes("COMMENTS");
  const isGoogleMaps = resultType?.toUpperCase().includes("GOOGLE_MAPS") || resultType?.toUpperCase().includes("MAPS");
  const isShopping = resultType?.toUpperCase().includes("GOOGLE_SHOPPING") || resultType?.toUpperCase().includes("SHOPPING");
  const isMaps = isGoogleMaps; // Alias for cleaner code below

  // Filter items based on toggle
  const displayedItems = isShopping 
    ? (showAllItems ? items : items.filter(i => !i.isOutlier))
    : items;

  // Market metrics useEffect - MUST be before early return
  useEffect(() => {
    if (isOpen && isShopping && metadata?.runId) {
      setLoadingMarket(true);
      getMarketSearch(metadata.runId)
        .then((data) => setMarketMetrics(data))
        .catch(console.error)
        .finally(() => setLoadingMarket(false));
    }
  }, [isOpen, isShopping, metadata?.runId]);

  // Auto-load history for the first product to populate the chart initially
  useEffect(() => {
    if (isOpen && isShopping && displayedItems.length > 0) {
      const firstProduct = displayedItems[0];
      if (firstProduct?.productId) {
        getProductHistory(firstProduct.productId).then(setPriceHistory).catch(console.error);
      }
    }
  }, [isOpen, isShopping, displayedItems]);

  if (!isOpen) return null;

  // Calculate dynamic metrics if showing all items (or if default metrics are missing)
  const currentMetrics = (() => {
    if (!showAllItems && marketMetrics) return marketMetrics;

    // On-the-fly calculation for the current view
    if (displayedItems.length > 0 && isShopping) {
       // Helper to parse if needed, but assuming parsedPrice might be there or we parse again
       const prices = displayedItems
         .map(i => i.parsedPrice || parseFloat(i.price?.replace(/[^\d,]/g, "").replace(",", ".") || "0"))
         .filter(p => p > 0)
         .sort((a, b) => a - b);
       
       if (prices.length > 0) {
         const min = prices[0];
         const max = prices[prices.length - 1];
         const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
         const spread = max > 0 ? ((max - min) / min) * 100 : 0;
         return { minPrice: min, avgPrice: avg, spread };
       }
    }
    return marketMetrics || { minPrice: 0, avgPrice: 0, spread: 0 };
  })();

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
      <div className="w-full max-w-7xl rounded-2xl bg-white dark:bg-gray-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col border border-gray-200 dark:border-gray-700">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
              {jobTitle || "Resultados da Tarefa"}
            </h2>
            <p className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-widest mt-0.5">
              {items.length} {items.length === 1 ? "item" : "itens"} encontrado{items.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!loading && !error && (isInstagramProfile || isInstagramComments) && jobId && (
              <button
                onClick={handleGenerateAnalysis}
                disabled={analyzing}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white hover:opacity-90 transition-all text-sm font-semibold shadow-sm disabled:opacity-50 ${
                  isInstagramComments ? "bg-gradient-to-r from-pink-600 to-rose-500" : "bg-gradient-to-r from-purple-600 to-blue-600"
                }`}
              >
                {analyzing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></div>
                    Analisando...
                  </>
                ) : (
                  <>
                    {isInstagramComments ? <ChatCircle size={18} /> : <Robot size={18} />}
                    {isInstagramComments ? "Análise de Sentimento" : "Análise Estratégica"}
                  </>
                )}
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-gray-500 dark:text-gray-400"
            >
              <X size={20} weight="bold" />
            </button>
          </div>
        </div>

        {/* Metadata */}
        {(resultDoc || propJobType) && (
          <div className="px-6 py-3 bg-white dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700 flex flex-wrap gap-6">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Status</span>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{resultDoc?.status || "—"}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Tipo</span>
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{resultType || "—"}</span>
            </div>
            {resultDoc?.runId && (
              <div className="flex flex-col gap-0.5">
                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Run ID</span>
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{resultDoc.runId}</span>
              </div>
            )}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto p-6 bg-gray-50/30 dark:bg-gray-900/30">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600 dark:text-gray-400">Carregando resultados...</span>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              Nenhum resultado encontrado para esta tarefa.
            </div>
          )}

          {!loading && !error && items.length > 0 && isYoutube && (
            <div className="grid gap-4">
              {items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex gap-4 p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:shadow-sm transition-all bg-white dark:bg-gray-800"
                >
                  {/* Thumbnail */}
                  {item.thumbnailUrl && (
                    <div className="flex-shrink-0 w-40 h-24 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                      <img
                        src={getProxiedImageUrl(item.thumbnailUrl)}
                        alt={item.title || "Thumbnail"}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
                          {item.title || "Sem título"}
                        </h3>
                        {item.channelName && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{item.channelName}</p>
                        )}
                      </div>
                      {item.type && (
                        <span className={`flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${
                          item.type === "shorts" ? "bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300" :
                          item.type === "stream" ? "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300" :
                          "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300"
                        }`}>
                          {item.type}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600 dark:text-gray-400">
                      {typeof item.viewCount === "number" && (
                        <span className="flex items-center gap-1">
                          <Eye size={14} />
                          {kFormat(item.viewCount)}
                        </span>
                      )}
                      {typeof item.likes === "number" && (
                        <span className="flex items-center gap-1">
                          <Heart size={14} />
                          {kFormat(item.likes)}
                        </span>
                      )}
                      {item.duration && (
                        <span className="flex items-center gap-1">
                          <Clock size={14} />
                          {item.duration}
                        </span>
                      )}
                      {item.date && (
                        <span className="text-gray-400 dark:text-gray-500">
                          {new Date(item.date).toLocaleDateString("pt-BR")}
                        </span>
                      )}
                    </div>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                      >
                        <Play size={14} />
                        Assistir
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Instagram Comments Layout */}
          {!loading && !error && items.length > 0 && isInstagramComments && (
            <div className="space-y-4">
              {/* Header com info do post */}
              {items[0]?.postUrl && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white">
                  <div className="flex items-center gap-2 text-sm">
                    <ChatCircle size={18} weight="fill" />
                    <span className="font-medium">{items.length} comentários</span>
                  </div>
                  <a
                    href={items[0].postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-xs text-white/80 hover:text-white hover:underline truncate block"
                  >
                    {items[0].postUrl}
                  </a>
                </div>
              )}

              {/* Lista de comentários */}
              <div className="space-y-3">
                {items.map((comment, idx) => {
                  const ownerPic = comment.ownerProfilePicUrl || comment.owner?.profile_pic_url;
                  const ownerName = comment.owner?.full_name || comment.ownerUsername;
                  const ownerUsername = comment.ownerUsername || comment.owner?.username;
                  const isVerified = comment.owner?.is_verified;
                  const isPrivate = comment.owner?.is_private;
                  const timestamp = comment.timestamp ? new Date(comment.timestamp).toLocaleString("pt-BR") : null;
                  
                  return (
                    <div
                      key={comment.id || idx}
                      className="p-4 rounded-xl border border-zinc-200 dark:border-gray-700 hover:border-zinc-300 dark:hover:border-gray-600 transition-all bg-white dark:bg-gray-800"
                    >
                      {/* Header do comentário */}
                      <div className="flex items-start gap-3">
                        {ownerPic ? (
                          <img
                            src={getProxiedImageUrl(ownerPic)}
                            alt={ownerUsername || "User"}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${ownerUsername || "User"}&background=random`;
                            }}
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center flex-shrink-0">
                            <User size={20} className="text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-zinc-900 dark:text-gray-100 text-sm">
                              {ownerName || ownerUsername || "Usuário"}
                            </span>
                            {isVerified && (
                              <CheckCircle size={14} weight="fill" className="text-blue-500 dark:text-blue-400" />
                            )}
                            {isPrivate && (
                              <Lock size={12} className="text-zinc-400 dark:text-gray-500" />
                            )}
                            {ownerUsername && ownerName && (
                              <span className="text-xs text-zinc-500 dark:text-gray-400">@{ownerUsername}</span>
                            )}
                          </div>
                          
                          {/* Texto do comentário */}
                          <p className="mt-1 text-sm text-zinc-700 dark:text-gray-300 whitespace-pre-wrap break-words">
                            {comment.text}
                          </p>

                          {/* Metadata */}
                          <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500 dark:text-gray-400">
                            {timestamp && (
                              <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {timestamp}
                              </span>
                            )}
                            {typeof comment.likesCount === "number" && (
                              <span className="flex items-center gap-1">
                                <Heart size={12} />
                                {kFormat(comment.likesCount)}
                              </span>
                            )}
                            {typeof comment.repliesCount === "number" && comment.repliesCount > 0 && (
                              <span className="flex items-center gap-1">
                                <ArrowBendUpLeft size={12} />
                                {comment.repliesCount} {comment.repliesCount === 1 ? "resposta" : "respostas"}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Link para o comentário */}
                      {comment.commentUrl && (
                        <a
                          href={comment.commentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                        >
                          <Link size={12} />
                          Ver comentário no Instagram
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Instagram Profile layout */}
          {!loading && !error && items.length > 0 && isInstagramProfile && (
            <div className="grid gap-6">
              {items.map((item, idx) => {
                const profilePic = item.profilePicUrlHD || item.profilePicUrl;
                const hasStats = typeof item.postsCount === "number" || typeof item.followersCount === "number" || typeof item.followsCount === "number";
                const latestPosts = Array.isArray(item.latestPosts) ? item.latestPosts.slice(0, 6) : [];
                
                return (
                  <div
                    key={item.id || item.username || idx}
                    className="rounded-xl border border-zinc-200 dark:border-gray-700 overflow-hidden bg-white dark:bg-gray-800"
                  >
                    {/* Profile Header */}
                    <div className="p-6 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400">
                      <div className="flex items-center gap-4">
                        {profilePic ? (
                          <img
                            src={getProxiedImageUrl(profilePic)}
                            alt={item.username || "Profile"}
                            referrerPolicy="no-referrer"
                            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${item.username || "User"}&background=random`;
                            }}
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur flex items-center justify-center border-4 border-white">
                            <User size={32} className="text-white" />
                          </div>
                        )}
                        <div className="text-white">
                          <div className="flex items-center gap-2">
                            <h3 className="text-xl font-bold">
                              {item.fullName || item.username || "—"}
                            </h3>
                            {item.verified && (
                              <CheckCircle size={18} weight="fill" className="text-white" />
                            )}
                            {item.private && (
                              <Lock size={16} className="text-white/80" />
                            )}
                          </div>
                          <p className="text-white/90 text-sm">@{item.username}</p>
                        </div>
                      </div>
                    </div>

                    {/* Stats */}
                    {hasStats && (
                      <div className="grid grid-cols-3 divide-x divide-zinc-200 dark:divide-gray-700 border-b border-zinc-200 dark:border-gray-700">
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900 dark:text-gray-100">{kFormat(item.postsCount)}</div>
                          <div className="text-xs text-zinc-500 dark:text-gray-400">posts</div>
                        </div>
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900 dark:text-gray-100">{kFormat(item.followersCount)}</div>
                          <div className="text-xs text-zinc-500 dark:text-gray-400">seguidores</div>
                        </div>
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900 dark:text-gray-100">{kFormat(item.followsCount)}</div>
                          <div className="text-xs text-zinc-500 dark:text-gray-400">seguindo</div>
                        </div>
                      </div>
                    )}

                    {/* Biography */}
                    <div className="p-4">
                      {item.biography && (
                        <p className="text-sm text-zinc-700 dark:text-gray-300 whitespace-pre-line mb-3">{item.biography}</p>
                      )}
                      
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <Link size={14} />
                          {item.externalUrl.replace(/^https?:\/\//, "").slice(0, 40)}
                        </a>
                      )}
                    </div>

                    {/* Latest Posts Preview */}
                    {latestPosts.length > 0 && (
                      <div className="border-t border-zinc-200 dark:border-gray-700 p-4">
                        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-zinc-700 dark:text-gray-300">
                          <Image size={16} />
                          Últimos posts
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {latestPosts.map((post: any, postIdx: number) => (
                            <a
                              key={post.id || postIdx}
                              href={post.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="aspect-square rounded-lg overflow-hidden bg-zinc-100 dark:bg-gray-700 hover:opacity-80 transition-opacity"
                            >
                              {post.displayUrl && (
                                <img
                                  src={getProxiedImageUrl(post.displayUrl)}
                                  alt={post.caption?.slice(0, 30) || "Post"}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = "https://placehold.co/400x400/1f2937/9ca3af?text=Instagram+Post";
                                  }}
                                />
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Profile Link */}
                    <div className="p-4 border-t border-zinc-200 dark:border-gray-700 bg-zinc-50 dark:bg-gray-900/50">
                      <a
                        href={item.url || `https://instagram.com/${item.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full py-2 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-center text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
                      >
                        Ver perfil no Instagram
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Google Maps Layout */}
          {!loading && !error && items.length > 0 && isGoogleMaps && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((item, idx) => (
                <div
                  key={item.url || idx}
                  className="p-4 rounded-xl border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500 hover:shadow-sm transition-all bg-white dark:bg-gray-800 flex flex-col h-full"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">
                      {item.title || "Sem nome"}
                    </h3>
                    {typeof item.totalScore === "number" && (
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <Star size={16} weight="fill" className="text-yellow-500" />
                        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.totalScore}</span>
                        {typeof item.reviewsCount === "number" && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">({item.reviewsCount})</span>
                        )}
                      </div>
                    )}
                  </div>

                  {item.categoryName && (
                    <span className="inline-block mt-2 px-2 py-0.5 text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full">
                      {item.categoryName}
                    </span>
                  )}

                  <div className="mt-3 space-y-1.5 text-sm text-gray-600 dark:text-gray-400 flex-grow">
                    {(item.street || item.city) && (
                      <div className="flex items-start gap-2">
                        <MapPin size={14} className="flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          {[item.street, item.city, item.state].filter(Boolean).join(", ")}
                        </span>
                      </div>
                    )}
                    {item.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} />
                        <a href={`tel:${item.phone}`} className="hover:text-blue-600 dark:hover:text-blue-400">
                          {item.phone}
                        </a>
                      </div>
                    )}
                    {item.website && (
                      <div className="flex items-center gap-2">
                        <Globe size={14} />
                        <a
                          href={item.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 hover:underline truncate max-w-[200px]"
                        >
                          {item.website.replace(/^https?:\/\//, "").slice(0, 30)}...
                        </a>
                      </div>
                    )}
                  </div>

                  {item.npsData && (
                    <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-1">
                          <Robot size={14} className="text-blue-600 dark:text-blue-400" />
                          Análise de NPS (IA)
                        </span>
                        <div className={`px-2 py-0.5 rounded text-xs font-bold ${
                          item.npsData.nps_score >= 50 ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300" :
                          item.npsData.nps_score >= 0 ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300" :
                          "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                        }`}>
                          NPS: {item.npsData.nps_score}
                        </div>
                      </div>
                      
                      <div className="flex gap-1 h-2 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-600 mb-3">
                        <div style={{ width: `${(item.npsData.promoters_count / (item.npsData.promoters_count + item.npsData.passives_count + item.npsData.detractors_count || 1)) * 100}%` }} className="bg-green-500" title="Promotores" />
                        <div style={{ width: `${(item.npsData.passives_count / (item.npsData.promoters_count + item.npsData.passives_count + item.npsData.detractors_count || 1)) * 100}%` }} className="bg-yellow-400" title="Neutros" />
                        <div style={{ width: `${(item.npsData.detractors_count / (item.npsData.promoters_count + item.npsData.passives_count + item.npsData.detractors_count || 1)) * 100}%` }} className="bg-red-500" title="Detratores" />
                      </div>

                      <div className="space-y-1">
                        {item.npsData.insights?.slice(0, 3).map((insight: string, i: number) => (
                          <div key={i} className="flex items-start gap-1.5 text-xs text-gray-600 dark:text-gray-300">
                            <div className="w-1 h-1 rounded-full bg-blue-400 mt-1.5 flex-shrink-0" />
                            <span>{insight}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.url && (
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => {
                          setDeepSearchData({
                            companyName: item.title || "",
                            website: item.website || "",
                            sector: item.categoryName || ""
                          });
                          setIsDeepSearchOpen(true);
                        }}
                        className="flex-1 py-2 px-4 bg-slate-900 hover:bg-slate-800 text-blue-400 border border-slate-700 hover:border-blue-500/50 text-center text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2"
                      >
                        <Cpu size={16} weight="fill" />
                        Sonar
                      </button>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                        title="Ver no Google Maps"
                      >
                        <Globe size={18} />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Market Intelligence Dashboard */}
          {!loading && !error && isShopping && (marketMetrics || items.length > 0) && (
            <div className="mb-8 space-y-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ChartLineUp size={24} className="text-blue-600 dark:text-blue-400" />
                  <h3 className="text-xl font-bold text-zinc-900 dark:text-gray-100">Análise de Mercado</h3>
                </div>
                
                <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800/80 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
                   <button 
                     onClick={() => setShowAllItems(false)}
                     className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wider ${!showAllItems ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                   >
                     Produto Principal
                   </button>
                   <button 
                     onClick={() => setShowAllItems(true)}
                     className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all uppercase tracking-wider ${showAllItems ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                   >
                     Ver Tudo
                   </button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                   <MarketMetrics 
                      minPrice={currentMetrics?.minPrice || 0}
                      avgPrice={currentMetrics?.avgPrice || 0}
                      spread={currentMetrics?.spread || 0}
                      storeName={!showAllItems ? "Cluster Principal" : "Todos os Itens"}
                   />
                </div>
                <div className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-zinc-200 dark:border-gray-700 shadow-sm h-[300px]">
                  <h4 className="text-sm font-medium text-zinc-500 dark:text-gray-400 mb-4">Histórico de Preços</h4>
                  <PriceChart data={priceHistory} />
                </div>
              </div>
            </div>
          )}

          {/* Google Shopping Layout */}
          {!loading && !error && displayedItems.length > 0 && isShopping && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {displayedItems.map((item, idx) => (
                <div
                  key={item.productId || idx}
                  onClick={() => {
                     if (item.productId) {
                        getProductHistory(item.productId).then(setPriceHistory).catch(console.error);
                     }
                  }}
                  className={`p-4 rounded-xl border hover:shadow-sm transition-all bg-white dark:bg-gray-800 flex flex-col cursor-pointer ring-offset-2 focus-within:ring-2 ${item.isOutlier ? 'border-orange-200 dark:border-orange-900/50 bg-orange-50/30 dark:bg-orange-900/10' : 'border-zinc-200 dark:border-gray-700 hover:border-zinc-300 dark:hover:border-gray-600'}`}
                >
                  <div className="relative aspect-square bg-zinc-100 dark:bg-gray-700 rounded-lg overflow-hidden mb-4">
                    {item.imageUrl ? (
                      <img
                        src={getProxiedImageUrl(item.imageUrl)}
                        alt={item.title || "Product"}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-300 dark:text-gray-600">
                        <Image size={48} />
                      </div>
                    )}
                    {item.sponsored && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-zinc-900/70 dark:bg-black/70 text-white text-[10px] uppercase font-bold rounded">
                        Sponsored
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-medium text-zinc-900 dark:text-gray-100 line-clamp-2 mb-2" title={item.title}>
                      {item.title || "Sem título"}
                    </h3>
                    
                    <div className="flex items-end gap-2 mb-1">
                      <span className="text-xl font-bold text-zinc-900 dark:text-gray-100">
                        {item.price}
                      </span>
                    </div>

                    <div className="text-sm text-zinc-500 dark:text-gray-400 mb-3 flex items-center gap-1">
                      <span>via</span>
                      <span className="font-medium text-zinc-700 dark:text-gray-300 truncate">{item.source}</span>
                    </div>

                    {typeof item.rating === "number" && (
                      <div className="flex items-center gap-1 mb-4">
                        <div className="flex text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              weight={i < Math.round(item.rating) ? "fill" : "regular"}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-zinc-500 dark:text-gray-400">
                          ({item.ratingCount || 0})
                        </span>
                      </div>
                    )}
                  </div>

                  {item.link && (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-auto block w-full py-2.5 px-4 bg-blue-600 text-white text-center text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Ver oferta
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Generic Layout (fallback) */}
          {!loading && !error && items.length > 0 && !isYoutube && !isInstagram && !isMaps && !isShopping && (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl border border-zinc-200 bg-white"
                >
                  <pre className="text-xs overflow-auto max-h-64 whitespace-pre-wrap">
                    {JSON.stringify(item, null, 2)}
                  </pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <AiAnalysisModal
        isOpen={showAnalysisModal}
        onClose={() => setShowAnalysisModal(false)}
        content={analysisContent || ""}
        jobTitle={jobTitle}
        analysisType={isInstagramComments ? "COMMENTS_SENTIMENT" : "PROFILE_SWOT"}
      />
      <DeepSearchModal
        isOpen={isDeepSearchOpen}
        onClose={() => setIsDeepSearchOpen(false)}
        initialData={deepSearchData}
      />
    </div>
  );
}
