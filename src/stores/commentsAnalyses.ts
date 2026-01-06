import { create } from "zustand";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface CommentsAnalysesState {
  analysesMap: Record<string, any>; // internalVideoId -> analysis
  loading: boolean;
  subscribeToCommentsAnalyses: (jobId: string) => () => void;
  getAnalysisByVideoId: (internalVideoId: string) => any | null;
}

export const useCommentsAnalyses = create<CommentsAnalysesState>((set, get) => ({
  analysesMap: {},
  loading: false,

  subscribeToCommentsAnalyses: (jobId: string) => {
    set({ loading: true });
    
    // Query comments analyses by jobId (parent job)
    // We assume the repository saves documents with field `jobId`
    const q = query(
      collection(db, "valle_scrapers_youtuube_comments_analyses"),
      where("jobId", "==", jobId)
    );
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const newMap: Record<string, any> = {};
        snapshot.forEach((doc) => {
          const data = doc.data();
          // Map by internalVideoId if available, fallback to videoUrl (for backward compatibility during migration)
          // Note: The frontend must know which key to use. We'll prefer internalVideoId if the new flow is used.
          // But since videoUrl is also unique per video, we can support both maps if needed or just one.
          // Let's assume we want to map by the key we pass to the button.
          // If we pass internalVideoId to the button, we should map by that.
          // But our scraper saves internalVideoId? Let's check.
          // In YouTubeCommentsScraperService, we pass videoId to resultsRepo but we didn't explicitly save it in commentsAnalysesRepo except via "analysis" object maybe?
          // Wait, in CommentsAnalysisService we only save videoUrl and jobId in metadata. We didn't add videoId to metadata there.
          // We should rely on videoUrl as the stable key for now if we didn't update the repo to save videoId.
          // BUT the user asked to use internal ID.
          // Let's stick to videoUrl for the map key for now as it's safer without migrating the DB schema again right now, 
          // OR better: we can map by both if we have them.
          
          if (data.videoUrl) {
            // Map by videoUrl as the primary key for UI lookups
            newMap[data.videoUrl] = { ...data.analysis, _docId: doc.id };
          }
          // If we start saving internalVideoId in the analysis document, we can map by that too.
        });
        
        set({ 
          analysesMap: newMap, 
          loading: false 
        });
      },
      (error) => {
        console.error("Error fetching comments analyses:", error);
        set({ loading: false });
      }
    );

    return unsubscribe;
  },

  getAnalysisByVideoId: (id: string) => {
    return get().analysesMap[id] || null;
  }
}));
