"use server";
import { FetchHttpClient } from "@/services/http";
import { HttpAuthService } from "@/services/impl/httpAuthService";
import { HttpBillingService } from "@/services/impl/httpBillingService";
import { registerFlow, RegisterFlowInput } from "@/actions/flows/registerFlow";

export async function registerAndSubscribe(input: RegisterFlowInput) {
  const http = new FetchHttpClient();
  const auth = new HttpAuthService(http);
  const billing = new HttpBillingService(http);
  return registerFlow(auth, billing, input);
}

export async function loginAction(email: string, password: string) {
  const http = new FetchHttpClient();
  const auth = new HttpAuthService(http);
  return auth.login(email, password);
}
