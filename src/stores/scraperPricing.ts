"use client";
import { create } from "zustand";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";

export type ScraperPricingItem = {
  id: string;
  userId: string;
  scraper: string;
  jobCount: number;
  totalCost: number;
  lastUpdated?: string;
};

type ScraperPricingState = {
  data: ScraperPricingItem[];
  loading: boolean;
  error: string | null;
  subscribeForUser: (userId: string) => () => void;
  clear: () => void;
};

export const useScraperPricing = create<ScraperPricingState>((set) => ({
  data: [],
  loading: false,
  error: null,
  subscribeForUser: (userId: string) => {
    set({ loading: true, error: null });
    const q = query(collection(db, "valle_scrapers_pricing"), where("userId", "==", userId));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => {
          const data = d.data() as any;
          const lastUpdated = data.lastUpdated instanceof Timestamp 
            ? data.lastUpdated.toDate().toISOString() 
            : String(data.lastUpdated ?? "");
          return {
            id: d.id,
            userId: String(data.userId ?? ""),
            scraper: String(data.scraper ?? ""),
            jobCount: Number(data.jobCount ?? 0),
            totalCost: Number(data.totalCost ?? 0),
            lastUpdated,
          } as ScraperPricingItem;
        });
        set({ data: items, loading: false, error: null });
      },
      (err) => set({ error: String(err?.message ?? err), loading: false })
    );
    return unsub;
  },
  clear: () => set({ data: [], loading: false, error: null }),
}));
