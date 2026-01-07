import { adminDb } from "@/lib/firebaseAdmin";

export interface CommentAnalysisModel {
  jobId: string;
  videoUrl?: string; // Added for reverse lookup
  analysis: any; // JSON estruturado
  status: "OK" | "NO_COMMENTS" | "INSUFFICIENT_DATA" | "FAILED";
  createdAt: number;
  model: string;
  error?: string;
}

export interface ICommentsAnalysesRepository {
  save(analysis: CommentAnalysisModel): Promise<void>;
  getByJobId(jobId: string): Promise<CommentAnalysisModel | null>;
  getByVideoUrl(videoUrl: string): Promise<CommentAnalysisModel | null>;
}

export class FirestoreCommentsAnalysesRepository implements ICommentsAnalysesRepository {
  async save(analysis: CommentAnalysisModel): Promise<void> {
    // Generate a consistent ID based on jobId and videoUrl hash to allow multiple videos per job
    // Simple hash replacement to avoid special chars in doc ID
    const urlHash = Buffer.from(analysis.videoUrl || "unknown").toString('base64').replace(/\//g, '_').replace(/\+/g, '-');
    const docId = `${analysis.jobId}_${urlHash}`;
    
    await adminDb.collection("valle_scrapers_youtuube_comments_analyses").doc(docId).set(analysis);
  }

  async getByJobId(jobId: string): Promise<CommentAnalysisModel | null> {
    // This might return only one doc if we query by ID, but we want all analyses for a job?
    // Actually, getByJobId usually implies getting *the* analysis for a job.
    // If we changed to multiple analyses per job, this method signature is a bit ambiguous.
    // However, for backward compatibility or specific single-video jobs, we might check just the ID.
    // BUT since we changed the save strategy to composite ID, we should query by field.
    
    const snapshot = await adminDb.collection("valle_scrapers_youtuube_comments_analyses")
        .where("jobId", "==", jobId)
        .limit(1)
        .get();

    if (snapshot.empty) return null;
    return snapshot.docs[0].data() as CommentAnalysisModel;
  }

  async getByVideoUrl(videoUrl: string): Promise<CommentAnalysisModel | null> {
    const snapshot = await adminDb.collection("valle_scrapers_youtuube_comments_analyses")
      .where("videoUrl", "==", videoUrl)
      .limit(1)
      .get();
      
    if (snapshot.empty) {
      return null;
    }
    
    return snapshot.docs[0].data() as CommentAnalysisModel;
  }
}
