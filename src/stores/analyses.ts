import { create } from "zustand";
import { collection, doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface AnalysesState {
  hasAnalysis: boolean;
  loading: boolean;
  subscribeToAnalysis: (jobId: string) => () => void;
}

export const useAnalyses = create<AnalysesState>((set) => ({
  hasAnalysis: false,
  loading: false,

  subscribeToAnalysis: (jobId: string) => {
    set({ loading: true, hasAnalysis: false });
    
    // Escuta documento com ID = jobId na coleção valle_scrapers_youtuube_video_analyses
    const unsubscribe = onSnapshot(
      doc(db, "valle_scrapers_youtuube_video_analyses", jobId),
      (docSnap) => {
        set({ 
          hasAnalysis: docSnap.exists(), 
          loading: false 
        });
      },
      (error) => {
        console.error("Error fetching analysis status:", error);
        set({ loading: false });
      }
    );

    return unsubscribe;
  },
}));
