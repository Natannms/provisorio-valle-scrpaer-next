import { adminDb } from "@/lib/firebaseAdmin";

export interface IAiAnalysisRepository {
  save(analysis: AiAnalysisModel): Promise<void>;
  getByJobId(jobId: string): Promise<AiAnalysisModel | null>;
  existsByJobId(jobId: string): Promise<boolean>;
}

export type AiAnalysisModel = {
  id: string;
  jobId: string;
  createdAt: number;
  content: string; // Markdown content from OpenAI or JSON string
  model: string;
  prompt: string;
  analysisType?: "PROFILE_SWOT" | "COMMENTS_SENTIMENT";
};

export class FirestoreAiAnalysisRepository implements IAiAnalysisRepository {
  async save(analysis: AiAnalysisModel): Promise<void> {
    const { id, ...data } = analysis;
    await adminDb.collection("valle_scrapers_ai_analise").doc(id).set(data);
  }

  async getByJobId(jobId: string): Promise<AiAnalysisModel | null> {
    const snapshot = await adminDb
      .collection("valle_scrapers_ai_analise")
      .where("jobId", "==", jobId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
    } as AiAnalysisModel;
  }

  async existsByJobId(jobId: string): Promise<boolean> {
    const snapshot = await adminDb
      .collection("valle_scrapers_ai_analise")
      .where("jobId", "==", jobId)
      .select("jobId") // Optimize to select only one field
      .limit(1)
      .get();

    return !snapshot.empty;
  }
}

