import { adminDb } from "@/lib/firebaseAdmin";

export interface IScraperResultsRepository {
  save(result: ScraperResultModel): Promise<void>;
  getByJobId(jobId: string): Promise<ScraperResultModel | null>;
}

export type ScraperResultModel = {
  actorId: string;
  createdAt: number;
  datasetId: string;
  jobId: string;
  jobTitle: string;
  result: any;
  runId: string;
  status: string;
  type: string;
  userId: string;
};

export class FirestoreScraperResultsRepository implements IScraperResultsRepository {
  async save(result: ScraperResultModel): Promise<void> {
    await adminDb.collection("valle_scrapers_apify_results").add(result);
  }

  async getByJobId(jobId: string): Promise<ScraperResultModel | null> {
    const snapshot = await adminDb
      .collection("valle_scrapers_apify_results")
      .where("jobId", "==", jobId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      ...doc.data(),
    } as ScraperResultModel;
  }
}
