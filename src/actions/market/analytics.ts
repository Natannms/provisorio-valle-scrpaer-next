"use server";
import { FirestoreMarketRepository } from "@/repositories/market";
import crypto from "crypto";

export async function getMarketSearch(jobId: string) {
  const repo = new FirestoreMarketRepository();
  return repo.getSearch(jobId);
}

export async function getProductHistory(title: string, productId?: string) {
  const repo = new FirestoreMarketRepository();
  // If productId is not provided (or empty), hash the title
  const id = productId || crypto.createHash("md5").update(title).digest("hex");
  
  // Try to get by ID first
  const history = await repo.getProductHistory(id);
  return history;
}
