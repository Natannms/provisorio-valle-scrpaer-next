export type LoginResponse = { access_token: string; refresh_token: string; user_id: string; tenant_id: string };
export type RegisterResponse = { id: string };

export interface IAuthService {
  register(tenantId: string, email: string, password: string): Promise<RegisterResponse>;
  login(email: string, password: string): Promise<LoginResponse>;
  refresh(refreshToken: string): Promise<{ access_token: string; refresh_token: string }>;
}
