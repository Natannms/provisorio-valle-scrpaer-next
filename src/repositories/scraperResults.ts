import { adminDb } from "@/lib/firebaseAdmin";

export interface IScraperResultsRepository {
  save(result: ScraperResultModel): Promise<void>;
  getByJobId(jobId: string): Promise<ScraperResultModel[]>;
  updateCost(runId: string, usageTotalUsd: number): Promise<void>;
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
  usageTotalUsd?: number;
  costUpdatedAt?: number;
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

  async updateCost(runId: string, usageTotalUsd: number): Promise<void> {
    const snapshot = await adminDb
      .collection("valle_scrapers_apify_results")
      .where("runId", "==", runId)
      .limit(1)
      .get();

    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      await doc.ref.update({
        usageTotalUsd,
        costUpdatedAt: Date.now(),
      });
      console.log(`[Repository] Updated cost for run ${runId}: $${usageTotalUsd}`);
    } else {
      console.warn(`[Repository] Run ${runId} not found for cost update.`);
    }
  }
}
