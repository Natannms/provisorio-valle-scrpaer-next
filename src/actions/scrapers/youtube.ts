"use server";
import { type CreateJobResponse, type CreateChannelJobRequest } from "@/services/scrapers/youtube";
import { FirestoreJobsRepository } from "@/repositories/jobs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { ApifyService } from "@/services/apify";
import { YouTubeChannelScraperService } from "@/services/scrapers/youtubeChannel";

export async function createYouTubeChannelJob(at: string, request: CreateChannelJobRequest): Promise<CreateJobResponse> {
  // 1. Instantiate Dependencies (DIP)
  const jobsRepo = new FirestoreJobsRepository();
  const resultsRepo = new FirestoreScraperResultsRepository();
  const apifyService = new ApifyService(); // Token from env

  // 2. Instantiate Domain Service with dependencies
  const service = new YouTubeChannelScraperService(jobsRepo, resultsRepo, apifyService);

  // 3. Execute
  return service.execute(request);
}
