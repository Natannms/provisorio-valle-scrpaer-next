import { HttpClient } from "../http";
import { IAuthService, RegisterResponse, LoginResponse } from "../auth";

export class HttpAuthService implements IAuthService {
  constructor(private http: HttpClient) {}

  register(tenantId: string, email: string, password: string): Promise<RegisterResponse> {
    return this.http.request("POST", "/auth/register", { body: { tenantId, email, password } });
  }

  login(email: string, password: string): Promise<LoginResponse> {
    return this.http.request("POST", "/auth/login", { body: { email, password } });
  }

  refresh(refreshToken: string): Promise<{ access_token: string; refresh_token: string }> {
    return this.http.request("POST", "/auth/refresh", { body: { refresh_token: refreshToken } });
  }
}
