"use server";
import { HttpYouTubeScraperService, type CreateJobResponse, type CreateChannelJobRequest } from "@/services/scrapers/youtube";

export async function createYouTubeChannelJob(at: string, request: CreateChannelJobRequest): Promise<CreateJobResponse> {
  const svc = new HttpYouTubeScraperService();
  return svc.createChannelJob(at, request);
}
