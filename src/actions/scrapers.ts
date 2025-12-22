"use server";
import { FetchHttpClient } from "@/services/http";
import { HttpScrapersService } from "@/services/impl/httpScrapersService";

export async function publishYoutubeJob(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.youtubeJob(accessToken, payload);
}

export async function publishInstagramJob(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.instagramJob(accessToken, payload);
}

export async function publishGoogleMapsJob(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.googleMapsJob(accessToken, payload);
}

export async function publishYoutubeChannel(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.youtubeChannel(accessToken, payload);
}

export async function publishYoutubeComments(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.youtubeComments(accessToken, payload);
}

export async function publishYoutubeShorts(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.youtubeShorts(accessToken, payload);
}

export async function publishYoutubeVideo(accessToken: string, payload: any) {
  const http = new FetchHttpClient();
  const svc = new HttpScrapersService(http);
  return svc.youtubeVideo(accessToken, payload);
}
