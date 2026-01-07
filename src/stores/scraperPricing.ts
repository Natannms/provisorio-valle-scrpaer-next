"use client";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, Timestamp } from "firebase/firestore";

export type ScraperPricingData = {
  scraper: string;
  jobCount: number;
  totalCost: number;
};

type ScraperPricingState = {
  data: ScraperPricingData[];
  loading: boolean;
  error: string | null;
  subscribeForUser: (userId: string) => () => void;
  clear: () => void;
};

export const useScraperPricing = create<ScraperPricingState>()(
  persist(
    (set) => ({
      data: [],
      loading: false,
      error: null,
      subscribeForUser: (userId: string) => {
        set({ loading: true, error: null });
        
        // Subscribe to all scraper results for this user
        const q = query(
          collection(db, "valle_scrapers_apify_results"),
          where("userId", "==", userId)
        );
        
        const unsub = onSnapshot(
          q,
          (snap) => {
            // Aggregate data by scraper type
            const aggregated = new Map<string, { jobCount: number; totalCost: number }>();
            
            snap.forEach((doc) => {
              const d = doc.data() as any;
              
              // Determine scraper type from result type
              let scraperType = "";
              if (d.type === "YOUTUBE_CHANNEL") scraperType = "YOUTUBE";
              else if (d.type === "INSTAGRAM_PROFILE" || d.type === "INSTAGRAM_COMMENTS") scraperType = "INSTAGRAM";
              else if (d.type === "GOOGLE_MAPS_SEARCH") scraperType = "GOOGLE_MAPS";
              else if (d.type === "GOOGLE_SHOPPING_SEARCH") scraperType = "GOOGLE_SHOPPING";
              
              if (!scraperType) return;
              
              // Get or initialize aggregation for this scraper
              const current = aggregated.get(scraperType) || { jobCount: 0, totalCost: 0 };
              
              // Increment job count
              current.jobCount += 1;
              
              // Add cost if available
              const pricingInfo = d.pricingInfo || {};
              const requestCost = typeof pricingInfo.requestCost === "number" ? pricingInfo.requestCost : 0;
              current.totalCost += requestCost;
              
              aggregated.set(scraperType, current);
            });
            
            // Convert map to array
            const data: ScraperPricingData[] = Array.from(aggregated.entries()).map(([scraper, stats]) => ({
              scraper,
              jobCount: stats.jobCount,
              totalCost: stats.totalCost,
            }));
            
            set({ data, loading: false, error: null });
          },
          (error) => {
            console.error("Error subscribing to scraper pricing:", error);
            set({ loading: false, error: error.message });
          }
        );
        
        return unsub;
      },
      clear: () => set({ data: [], loading: false, error: null }),
    }),
    {
      name: "scraper-pricing",
      storage: createJSONStorage(() => localStorage),
    }
  )
);


