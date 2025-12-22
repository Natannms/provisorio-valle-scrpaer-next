export type EnsureCustomerResponse = { asaasCustomerId: string };
export type CreateSubscriptionResponse = { status: string; asaasSubscriptionId: string };

export interface IBillingService {
  ensureCustomer(accessToken: string, name: string, email: string, cpfCnpj: string): Promise<EnsureCustomerResponse>;
  createSubscription(accessToken: string, value: number, cycle: string): Promise<CreateSubscriptionResponse>;
}
