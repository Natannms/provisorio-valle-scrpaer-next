"use client";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { X, Eye, Heart, Clock, Play, User, Link, CheckCircle, Image, Lock } from "@phosphor-icons/react";

type JobResultsModalProps = {
  jobId: string;
  jobTitle?: string;
  isOpen: boolean;
  onClose: () => void;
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

export default function JobResultsModal({ jobId, jobTitle, isOpen, onClose }: JobResultsModalProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resultDoc, setResultDoc] = useState<ResultDoc | null>(null);

  useEffect(() => {
    if (!isOpen || !jobId) return;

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
  }, [isOpen, jobId]);

  if (!isOpen) return null;

  const items = resultDoc?.result ?? [];
  const isYoutube = resultDoc?.type?.toUpperCase().includes("YOUTUBE");

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl rounded-2xl bg-white shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-zinc-50">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">
              {jobTitle || "Resultados do Job"}
            </h2>
            <p className="text-sm text-zinc-500">
              {items.length} {items.length === 1 ? "item" : "itens"} encontrado{items.length !== 1 ? "s" : ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-zinc-200 transition-colors"
          >
            <X size={20} className="text-zinc-600" />
          </button>
        </div>

        {/* Metadata */}
        {resultDoc && (
          <div className="px-6 py-3 bg-zinc-100 border-b border-zinc-200 flex flex-wrap gap-4 text-xs text-zinc-600">
            <span><strong>Status:</strong> {resultDoc.status || "—"}</span>
            <span><strong>Tipo:</strong> {resultDoc.type || "—"}</span>
            {resultDoc.runId && <span><strong>Run ID:</strong> {resultDoc.runId}</span>}
            {resultDoc.datasetId && <span><strong>Dataset:</strong> {resultDoc.datasetId}</span>}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-zinc-600">Carregando resultados...</span>
            </div>
          )}

          {error && (
            <div className="rounded-md border border-red-300 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && items.length === 0 && (
            <div className="text-center py-12 text-zinc-500">
              Nenhum resultado encontrado para este job.
            </div>
          )}

          {!loading && !error && items.length > 0 && isYoutube && (
            <div className="grid gap-4">
              {items.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex gap-4 p-4 rounded-xl border border-zinc-200 hover:border-zinc-300 hover:shadow-sm transition-all bg-white"
                >
                  {/* Thumbnail */}
                  {item.thumbnailUrl && (
                    <div className="flex-shrink-0 w-40 h-24 rounded-lg overflow-hidden bg-zinc-100">
                      <img
                        src={item.thumbnailUrl}
                        alt={item.title || "Thumbnail"}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-medium text-zinc-900 truncate">
                          {item.title || "Sem título"}
                        </h3>
                        {item.channelName && (
                          <p className="text-sm text-zinc-500 mt-0.5">{item.channelName}</p>
                        )}
                      </div>
                      {item.type && (
                        <span className={`flex-shrink-0 px-2 py-0.5 text-xs font-medium rounded-full ${
                          item.type === "shorts" ? "bg-pink-100 text-pink-700" :
                          item.type === "stream" ? "bg-red-100 text-red-700" :
                          "bg-blue-100 text-blue-700"
                        }`}>
                          {item.type}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 mt-2 text-sm text-zinc-600">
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
                        <span className="text-zinc-400">
                          {new Date(item.date).toLocaleDateString("pt-BR")}
                        </span>
                      )}
                    </div>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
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

          {/* Instagram layout */}
          {!loading && !error && items.length > 0 && !isYoutube && (
            <div className="grid gap-6">
              {items.map((item, idx) => {
                const profilePic = item.profilePicUrlHD || item.profilePicUrl;
                const hasStats = typeof item.postsCount === "number" || typeof item.followersCount === "number" || typeof item.followsCount === "number";
                const latestPosts = Array.isArray(item.latestPosts) ? item.latestPosts.slice(0, 6) : [];
                
                return (
                  <div
                    key={item.id || item.username || idx}
                    className="rounded-xl border border-zinc-200 overflow-hidden bg-white"
                  >
                    {/* Profile Header */}
                    <div className="p-6 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400">
                      <div className="flex items-center gap-4">
                        {profilePic ? (
                          <img
                            src={profilePic}
                            alt={item.username || "Profile"}
                            className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg"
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
                      <div className="grid grid-cols-3 divide-x divide-zinc-200 border-b border-zinc-200">
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900">{kFormat(item.postsCount)}</div>
                          <div className="text-xs text-zinc-500">posts</div>
                        </div>
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900">{kFormat(item.followersCount)}</div>
                          <div className="text-xs text-zinc-500">seguidores</div>
                        </div>
                        <div className="py-4 text-center">
                          <div className="text-xl font-bold text-zinc-900">{kFormat(item.followsCount)}</div>
                          <div className="text-xs text-zinc-500">seguindo</div>
                        </div>
                      </div>
                    )}

                    {/* Biography */}
                    <div className="p-4">
                      {item.biography && (
                        <p className="text-sm text-zinc-700 whitespace-pre-line mb-3">{item.biography}</p>
                      )}
                      
                      {item.externalUrl && (
                        <a
                          href={item.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
                        >
                          <Link size={14} />
                          {item.externalUrl.replace(/^https?:\/\//, "").slice(0, 40)}
                        </a>
                      )}
                    </div>

                    {/* Latest Posts Preview */}
                    {latestPosts.length > 0 && (
                      <div className="border-t border-zinc-200 p-4">
                        <div className="flex items-center gap-2 mb-3 text-sm font-medium text-zinc-700">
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
                              className="aspect-square rounded-lg overflow-hidden bg-zinc-100 hover:opacity-80 transition-opacity"
                            >
                              {post.displayUrl && (
                                <img
                                  src={post.displayUrl}
                                  alt={post.caption?.slice(0, 30) || "Post"}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Profile Link */}
                    <div className="p-4 border-t border-zinc-200 bg-zinc-50">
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

