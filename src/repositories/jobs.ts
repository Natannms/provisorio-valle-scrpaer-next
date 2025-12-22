import { adminDb } from "@/lib/firebaseAdmin";

export interface IJobsRepository {
  create(job: JobModel): Promise<void>;
  updateStatus(id: string, status: string, errorMessage?: string): Promise<void>;
}

export type JobModel = {
  id: string;
  createdAt: number;
  errorMessage: string;
  payload: any;
  scraper: string;
  status: string;
  tenantId: string;
  title: string;
  type: string;
  updatedAt: number;
  userId: string;
};

export class FirestoreJobsRepository implements IJobsRepository {
  async create(job: JobModel): Promise<void> {
    const { id, ...data } = job; // Firestore doc ID is separate
    await adminDb.collection("valle_scrapers_jobs").doc(id).set(data);
  }

  async updateStatus(id: string, status: string, errorMessage: string = ""): Promise<void> {
    await adminDb.collection("valle_scrapers_jobs").doc(id).update({
      status,
      errorMessage,
      updatedAt: Date.now(),
    });
  }
}
