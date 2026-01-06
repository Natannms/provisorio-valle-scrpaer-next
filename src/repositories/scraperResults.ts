import { adminDb } from "@/lib/firebaseAdmin";

export interface IScraperResultsRepository {
  save(result: ScraperResultModel): Promise<void>;
  getByJobId(jobId: string): Promise<ScraperResultModel[]>;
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
  pricingInfo?: {
    computeUnits?: number;
    requestCost?: number;
    createdAt: number;
  };
};

export class FirestoreScraperResultsRepository implements IScraperResultsRepository {
  async save(result: ScraperResultModel): Promise<void> {
    await adminDb.collection("valle_scrapers_apify_results").add(result);
  }

  async getByJobId(jobId: string): Promise<ScraperResultModel[]> {
    const snapshot = await adminDb
      .collection("valle_scrapers_apify_results")
      .where("jobId", "==", jobId)
      .get();

    if (snapshot.empty) {
      return [];
    }

    return snapshot.docs.map((doc) => doc.data() as ScraperResultModel);
  }
}
