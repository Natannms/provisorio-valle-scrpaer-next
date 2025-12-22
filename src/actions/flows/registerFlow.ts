import { IAuthService, LoginResponse } from "@/services/auth";
import { IBillingService } from "@/services/billing";

export type RegisterFlowInput = {
  tenantId: string;
  name: string;
  email: string;
  cpfCnpj: string;
  password: string;
  planValue: number;
};

export type RegisterFlowOutput = LoginResponse;

export async function registerFlow(
  auth: IAuthService,
  billing: IBillingService,
  input: RegisterFlowInput
): Promise<RegisterFlowOutput> {
  await auth.register(input.tenantId, input.email, input.password);
  const login = await auth.login(input.email, input.password);
  await billing.ensureCustomer(login.access_token, input.name, input.email, input.cpfCnpj);
  await billing.createSubscription(login.access_token, input.planValue, "MONTHLY");
  return login;
}
