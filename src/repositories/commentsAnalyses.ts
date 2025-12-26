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
    await adminDb.collection("valle_scrapers_youtuube_comments_analyses").doc(analysis.jobId).set(analysis);
  }

  async getByJobId(jobId: string): Promise<CommentAnalysisModel | null> {
    const doc = await adminDb.collection("valle_scrapers_youtuube_comments_analyses").doc(jobId).get();
    if (!doc.exists) {
      return null;
    }
    return doc.data() as CommentAnalysisModel;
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
