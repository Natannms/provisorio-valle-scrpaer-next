"use server";
import { FirestoreJobsRepository } from "@/repositories/jobs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { FirestoreNotificationsRepository } from "@/repositories/notifications";
import { ApifyService } from "@/services/apify";
import { GoogleShoppingScraperService } from "@/services/scrapers/googleShopping";

export async function createGoogleShoppingJob(request: any) {
  // Injeção de Dependências
  const jobsRepo = new FirestoreJobsRepository();
  const resultsRepo = new FirestoreScraperResultsRepository();
  const notificationsRepo = new FirestoreNotificationsRepository();
  const apifyService = new ApifyService();

  const service = new GoogleShoppingScraperService(jobsRepo, resultsRepo, apifyService, notificationsRepo);

  return service.execute(request);
}
