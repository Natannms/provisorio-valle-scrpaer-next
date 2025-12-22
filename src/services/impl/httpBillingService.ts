import { HttpClient } from "../http";
import { IBillingService, EnsureCustomerResponse, CreateSubscriptionResponse } from "../billing";

export class HttpBillingService implements IBillingService {
  constructor(private http: HttpClient) {}

  ensureCustomer(accessToken: string, name: string, email: string, cpfCnpj: string): Promise<EnsureCustomerResponse> {
    return this.http.request("POST", "/billing/customer", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { name, email, cpfCnpj },
    });
  }

  createSubscription(accessToken: string, value: number, cycle: string): Promise<CreateSubscriptionResponse> {
    return this.http.request("POST", "/billing/subscription", {
      headers: { Authorization: `Bearer ${accessToken}` },
      body: { value, cycle },
    });
  }
}
