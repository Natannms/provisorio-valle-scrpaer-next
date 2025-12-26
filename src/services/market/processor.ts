import { IMarketRepository } from "@/repositories/market";
import crypto from "crypto";

export class MarketProcessorService {
  constructor(private marketRepo: IMarketRepository) {}

  async processShoppingResults(jobId: string, userId: string, query: string, items: any[]): Promise<any[]> {
    if (!items || items.length === 0) return [];

    // 1. Normalize and Clean Data
    const validItems = items.map((item) => {
      const price = this.normalizePrice(item.price);
      return { 
        ...item, 
        parsedPrice: price,
        // Ensure every item has a stable ID for later reference
        productId: item.productId || this.generateHash(item.title || item.link || Math.random().toString())
      };
    }).filter(i => i.parsedPrice > 0);

    if (validItems.length === 0) return [];

    // 2. Outlier Detection (1D Clustering)
    const { mainCluster, outliers } = this.identifyMainProductCluster(validItems);
    
    // Set for fast lookup of main cluster items
    const mainClusterIds = new Set(mainCluster.map(i => i.productId));

    // 3. Process Products
    const processedItems = [];
    
    for (const item of validItems) {
      const isOutlier = !mainClusterIds.has(item.productId);
      const productId = item.productId;
      
      const productData = {
        id: productId,
        title: item.title,
        source: item.source,
        imageUrl: item.imageUrl,
        lastPrice: item.parsedPrice,
        lowestPriceSeen: item.parsedPrice,
        updatedAt: Date.now(),
        link: item.link,
        isOutlier
      };

      // Check existing product to update lowestPriceSeen
      const existing = await this.marketRepo.getProduct(productId);
      if (existing) {
        productData.lowestPriceSeen = Math.min(existing.lowestPriceSeen, item.parsedPrice);
        
        // Add history only if price changed significantly
        if (Math.abs(existing.lastPrice - item.parsedPrice) > 0.01) {
             await this.marketRepo.addHistory(productId, { price: item.parsedPrice, timestamp: Date.now() });
        }
      } else {
         await this.marketRepo.addHistory(productId, { price: item.parsedPrice, timestamp: Date.now() });
      }

      await this.marketRepo.upsertProduct(productData);
      
      // Add flag to the item we will return
      processedItems.push({ ...item, isOutlier });
    }

    // 4. Calculate Stats (Only Main Cluster)
    if (mainCluster.length > 0) {
      const finalPrices = mainCluster.map(i => i.parsedPrice).sort((a, b) => a - b);
      const minPrice = finalPrices[0];
      const maxPrice = finalPrices[finalPrices.length - 1];
      const avgPrice = finalPrices.reduce((a, b) => a + b, 0) / finalPrices.length;
      const spread = maxPrice > 0 ? ((maxPrice - minPrice) / minPrice) * 100 : 0;

      await this.marketRepo.saveSearch({
        id: jobId,
        query,
        userId,
        createdAt: Date.now(),
        minPrice,
        avgPrice,
        spread
      });
    }

    return processedItems;
  }

  private identifyMainProductCluster(items: any[]): { mainCluster: any[], outliers: any[] } {
    if (items.length === 0) return { mainCluster: [], outliers: [] };
    
    // Sort items by price
    const sortedItems = [...items].sort((a, b) => a.parsedPrice - b.parsedPrice);
    
    // Clustering by Gaps
    const clusters: any[][] = [];
    let currentCluster: any[] = [sortedItems[0]];
    
    for (let i = 0; i < sortedItems.length - 1; i++) {
        const currentPrice = sortedItems[i].parsedPrice;
        const nextPrice = sortedItems[i+1].parsedPrice;
        
        const growth = nextPrice / currentPrice;
        
        // Threshold: 50% jump (1.5x)
        if (growth > 1.5) {
            clusters.push(currentCluster);
            currentCluster = [];
        }
        currentCluster.push(sortedItems[i+1]);
    }
    clusters.push(currentCluster);
    
    // Select Dominant Cluster
    // Rule: Generally the cluster with the highest average price that has at least 20% of items.
    // If no cluster meets 20%, we fallback to the largest cluster.
    
    const totalItems = items.length;
    const minItems = Math.ceil(totalItems * 0.2); // 20% threshold
    
    let bestCluster = clusters[0];
    let maxAvgPrice = -1;
    let foundQualified = false;
    
    // First pass: look for qualified clusters (>20% items)
    for (const cluster of clusters) {
        if (cluster.length >= minItems) {
            const avg = cluster.reduce((sum, item) => sum + item.parsedPrice, 0) / cluster.length;
            
            // We want the HIGHEST avg price among qualified clusters (assuming accessories are cheaper)
            // But sometimes the outlier is expensive (e.g. industrial fridge vs home fridge).
            // The prompt says: "Generally is the cluster with the highest average price that has at least X%".
            // Let's follow that.
            if (avg > maxAvgPrice) {
                maxAvgPrice = avg;
                bestCluster = cluster;
                foundQualified = true;
            }
        }
    }
    
    // Fallback: If no cluster has >20% (very fragmented), pick the one with most items.
    if (!foundQualified) {
        bestCluster = clusters.reduce((prev, current) => (prev.length > current.length) ? prev : current);
    }
    
    const bestClusterIds = new Set(bestCluster.map(i => i.productId));
    const outliers = items.filter(i => !bestClusterIds.has(i.productId));
    
    return {
        mainCluster: bestCluster,
        outliers
    };
  }

  private normalizePrice(priceStr: string): number {
    if (!priceStr) return 0;
    // Remove "R$", "agora", spaces, etc.
    // Example: "R$ 3.207,43 agora" -> "3207,43" -> 3207.43
    // Handle "R$ 1.234,56" -> remove dots, replace comma with dot
    try {
      const clean = priceStr.replace(/[^\d,]/g, "").replace(",", ".");
      return parseFloat(clean);
    } catch (e) {
      return 0;
    }
  }

  private calculateMedian(values: number[]): number {
    if (values.length === 0) return 0;
    const half = Math.floor(values.length / 2);
    if (values.length % 2) return values[half];
    return (values[half - 1] + values[half]) / 2.0;
  }

  private generateHash(str: string): string {
    return crypto.createHash("md5").update(str).digest("hex");
  }
}
