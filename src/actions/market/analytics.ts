"use server";
import { FirestoreMarketRepository } from "@/repositories/market";
import crypto from "crypto";

export async function getMarketSearch(jobId: string) {
  const repo = new FirestoreMarketRepository();
  return repo.getSearch(jobId);
}

export async function getProductHistory(productId: string) {
  const repo = new FirestoreMarketRepository();
  // productId is already the unique identifier (either original ID or hash of title)
  const history = await repo.getProductHistory(productId);
  return history;
}
