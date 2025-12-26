"use server";
import { FirestoreJobsRepository } from "@/repositories/jobs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { FirestoreNotificationsRepository } from "@/repositories/notifications";
import { ApifyService } from "@/services/apify";
import { InstagramScraperService } from "@/services/scrapers/instagram";

export async function createInstagramJob(request: any) {
  // Injeção de Dependências
  const jobsRepo = new FirestoreJobsRepository();
  const resultsRepo = new FirestoreScraperResultsRepository();
  const notificationsRepo = new FirestoreNotificationsRepository();
  const apifyService = new ApifyService();

  const service = new InstagramScraperService(jobsRepo, resultsRepo, apifyService, notificationsRepo);

  return service.execute(request);
}
