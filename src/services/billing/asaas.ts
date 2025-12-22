"use server";

export type AsaasPaymentsResponse = {
  object: string;
  hasMore: boolean;
  totalCount: number;
  limit: number;
  offset: number;
  data: Array<{
    id: string;
    subscription: string | null;
    invoiceUrl: string | null;
    status: string;
    value: number;
    description?: string;
  }>;
};

export async function getPaymentsBySubscription(access_token: string, subscriptionId: string): Promise<AsaasPaymentsResponse> {
  const url = `https://api-sandbox.asaas.com/v3/payments?subscription=${encodeURIComponent(subscriptionId)}`;
  const res = await fetch(url, {
    method: "GET",
    headers: { accept: "application/json", access_token },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(txt || `HTTP ${res.status}`);
  }
  return (await res.json()) as AsaasPaymentsResponse;
}

