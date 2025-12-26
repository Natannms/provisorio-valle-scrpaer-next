import { create } from "zustand";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface ScraperResultItem {
  id: string; // Firestore Doc ID
  jobId: string;
  result: any[]; // Array of videos/items from Apify
  status: string;
  createdAt: number;
  // ... other fields
}

interface ScraperResultsState {
  currentResult: ScraperResultItem | null;
  loading: boolean;
  error: string | null;
  subscribeToResult: (jobId: string) => () => void;
}

export const useScraperResults = create<ScraperResultsState>((set) => ({
  currentResult: null,
  loading: false,
  error: null,

  subscribeToResult: (jobId: string) => {
    set({ loading: true, error: null });
    
    // Query collections where jobId == jobId
    // Assuming 1:1 relation between Job and Result Doc for this use case
    const q = query(
      collection(db, "valle_scrapers_apify_results"),
      where("jobId", "==", jobId)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          set({ currentResult: null, loading: false });
          return;
        }
        // Take the first match
        const doc = snapshot.docs[0];
        const data = doc.data();
        set({
          currentResult: { id: doc.id, ...data } as ScraperResultItem,
          loading: false,
        });
      },
      (error) => {
        console.error("Error fetching scraper result:", error);
        set({ error: error.message, loading: false });
      }
    );

    return unsubscribe;
  },
}));
