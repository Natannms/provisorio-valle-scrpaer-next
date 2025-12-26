import { adminDb } from "@/lib/firebaseAdmin";

export interface IMarketRepository {
  saveSearch(data: MarketSearchModel): Promise<void>;
  upsertProduct(data: MarketProductModel): Promise<void>;
  addHistory(productId: string, data: MarketHistoryModel): Promise<void>;
  getSearch(jobId: string): Promise<MarketSearchModel | null>;
  getProduct(productId: string): Promise<MarketProductModel | null>;
  getProductHistory(productId: string): Promise<MarketHistoryModel[]>;
}

export type MarketSearchModel = {
  id: string; // Job ID
  query: string;
  userId: string;
  createdAt: number;
  minPrice: number;
  avgPrice: number;
  spread: number;
};

export type MarketProductModel = {
  id: string; // productId or title hash
  title: string;
  source: string;
  imageUrl?: string;
  lastPrice: number;
  lowestPriceSeen: number;
  updatedAt: number;
  link?: string;
  isOutlier?: boolean;
};

export type MarketHistoryModel = {
  price: number;
  timestamp: number;
};

export class FirestoreMarketRepository implements IMarketRepository {
  async saveSearch(data: MarketSearchModel): Promise<void> {
    await adminDb.collection("scraper_market_searches").doc(data.id).set(data);
  }

  async upsertProduct(data: MarketProductModel): Promise<void> {
    await adminDb.collection("scraper_market_products").doc(data.id).set(data, { merge: true });
  }

  async addHistory(productId: string, data: MarketHistoryModel): Promise<void> {
    await adminDb
      .collection("scraper_market_products")
      .doc(productId)
      .collection("history")
      .add(data);
  }

  async getSearch(jobId: string): Promise<MarketSearchModel | null> {
    const doc = await adminDb.collection("scraper_market_searches").doc(jobId).get();
    if (!doc.exists) return null;
    return doc.data() as MarketSearchModel;
  }

  async getProduct(productId: string): Promise<MarketProductModel | null> {
    const doc = await adminDb.collection("scraper_market_products").doc(productId).get();
    if (!doc.exists) return null;
    return doc.data() as MarketProductModel;
  }

  async getProductHistory(productId: string): Promise<MarketHistoryModel[]> {
    const snap = await adminDb
      .collection("scraper_market_products")
      .doc(productId)
      .collection("history")
      .orderBy("timestamp", "asc")
      .get();
    
    return snap.docs.map(d => d.data() as MarketHistoryModel);
  }
}
