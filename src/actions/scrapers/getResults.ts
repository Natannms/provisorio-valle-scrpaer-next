"use server";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";

export async function getJobResults(jobId: string) {
  const repo = new FirestoreScraperResultsRepository();
  const results = await repo.getByJobId(jobId);
  // Return plain objects to Client Components
  return JSON.parse(JSON.stringify(results));
}
