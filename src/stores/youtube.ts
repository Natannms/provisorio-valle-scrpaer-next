"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";

export type VideoItem = {
  id: string;
  title: string;
  url: string;
  thumbnailUrl?: string;
  viewCount?: number;
  likes?: number;
  date?: string;
  duration?: string;
};

type PricingSummary = { createdAt?: string; requestCost?: number };

type YoutubeState = {
  items: VideoItem[];
  pricing: PricingSummary[];
  loading: boolean;
  error: string | null;
  subscribeForUser: (userId: string) => () => void;
  clear: () => void;
};

export const useYoutube = create<YoutubeState>()(
  persist(
    (set) => ({
      items: [],
      pricing: [],
      loading: false,
      error: null,
      subscribeForUser: (userId: string) => {
        set({ loading: true, error: null });
        const q = query(
          collection(db, "valle_scrapers_apify_results"),
          where("type", "==", "YOUTUBE_CHANNEL"),
          where("userId", "==", userId)
        );
        const unsub = onSnapshot(
          q,
          (snap) => {
            const allItems: VideoItem[] = [];
            const pricing: PricingSummary[] = [];
            snap.forEach((doc) => {
              const d = doc.data() as any;
              const arr = Array.isArray(d.items) ? d.items : [];
              for (const it of arr) {
                const date = it.date instanceof Timestamp ? it.date.toDate().toISOString() : String(it.date ?? "");
                allItems.push({
                  id: String(it.id ?? doc.id),
                  title: String(it.title ?? ""),
                  url: String(it.url ?? ""),
                  thumbnailUrl: it.thumbnailUrl ? String(it.thumbnailUrl) : undefined,
                  viewCount: typeof it.viewCount === "number" ? it.viewCount : undefined,
                  likes: typeof it.likes === "number" ? it.likes : undefined,
                  date,
                  duration: it.duration ? String(it.duration) : undefined,
                });
              }
              const pi = d.pricingInfo || {};
              const piCreated = pi.createdAt instanceof Timestamp ? pi.createdAt.toDate().toISOString() : (pi.createdAt ? String(pi.createdAt) : undefined);
              const requestCost = typeof pi.requestCost === "number" ? pi.requestCost : undefined;
              pricing.push({ createdAt: piCreated, requestCost });
            });
            const sorted = allItems.sort((a, b) => new Date(b.date ?? 0).getTime() - new Date(a.date ?? 0).getTime());
            set({ items: sorted, pricing, loading: false, error: null });
            console.log("[yt][snapshot] items", sorted.length);
          },
          (err) => set({ error: String(err?.message ?? err), loading: false })
        );
        return unsub;
      },
      clear: () => set({ items: [], pricing: [], loading: false, error: null }),
    }),
    { name: "youtube", storage: createJSONStorage(() => localStorage) }
  )
);

