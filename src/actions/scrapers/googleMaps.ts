"use server";
import { FirestoreJobsRepository } from "@/repositories/jobs";
import { FirestoreScraperResultsRepository } from "@/repositories/scraperResults";
import { FirestoreNotificationsRepository } from "@/repositories/notifications";
import { ApifyService } from "@/services/apify";
import { GoogleMapsScraperService } from "@/services/scrapers/googleMaps";

export async function createGoogleMapsJob(request: any) {
  // Injeção de Dependências
  const jobsRepo = new FirestoreJobsRepository();
  const resultsRepo = new FirestoreScraperResultsRepository();
  const notificationsRepo = new FirestoreNotificationsRepository();
  const apifyService = new ApifyService();

  const service = new GoogleMapsScraperService(jobsRepo, resultsRepo, apifyService, notificationsRepo);

  return service.execute(request);
}
