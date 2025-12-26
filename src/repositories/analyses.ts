import { adminDb } from "@/lib/firebaseAdmin";

export interface AnalysisModel {
  jobId: string;
  report: string;
  createdAt: number;
  type: string;
}

export interface IAnalysesRepository {
  save(analysis: AnalysisModel): Promise<void>;
  getByJobId(jobId: string): Promise<AnalysisModel | null>;
}

export class FirestoreAnalysesRepository implements IAnalysesRepository {
  async save(analysis: AnalysisModel): Promise<void> {
    // Usamos o jobId como ID do documento para garantir unicidade e busca rápida
    await adminDb.collection("valle_scrapers_youtuube_video_analyses").doc(analysis.jobId).set(analysis);
  }

  async getByJobId(jobId: string): Promise<AnalysisModel | null> {
    const doc = await adminDb.collection("valle_scrapers_youtuube_video_analyses").doc(jobId).get();
    if (!doc.exists) {
      return null;
    }
    return doc.data() as AnalysisModel;
  }
}
