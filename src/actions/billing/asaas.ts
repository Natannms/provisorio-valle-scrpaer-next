"use server";
import { getPaymentsBySubscription } from "@/services/billing/asaas";

export async function fetchInvoiceUrlForSubscription(access_token: string, subscriptionId: string): Promise<string | null> {
  const data = await getPaymentsBySubscription(access_token, subscriptionId);
  const first = data.data?.[0];
  return first?.invoiceUrl ?? null;
}

