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
        // Take the main result doc (ignoring child results like comments)
        // If there are multiple docs with same jobId, we prioritize the one that IS NOT a comments result
        let targetDoc = snapshot.docs.find(d => {
          const t = d.data().type;
          return t !== "YOUTUBE_VIDEO_COMMENTS_RESULT";
        });

        // Fallback to first doc if specific filtering fails
        if (!targetDoc) {
          targetDoc = snapshot.docs[0];
        }

        const data = targetDoc.data();
        set({
          currentResult: { id: targetDoc.id, ...data } as ScraperResultItem,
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
