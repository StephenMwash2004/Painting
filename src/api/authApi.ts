import type { AuthResponse, LoginDto, RegisterDto, User, UserRole } from '../types/painting';
import { apiRequest } from './httpClient';
import { localAdapter } from './localAdapter';
import { API_ROUTES } from './routes';

export const authApi = {
  register(dto: RegisterDto): Promise<AuthResponse> {
    return apiRequest<AuthResponse, RegisterDto>(
      API_ROUTES.auth.register,
      { method: 'POST', body: dto },
      () => localAdapter.register(dto),
    );
  },

  login(dto: LoginDto, expectedRole?: UserRole): Promise<AuthResponse> {
    return apiRequest<AuthResponse, LoginDto & { portalRole?: UserRole }>(
      API_ROUTES.auth.login,
      { method: 'POST', body: { ...dto, portalRole: expectedRole } },
      () => localAdapter.login(dto, expectedRole),
    );
  },

  getProfile(): Promise<User | null> {
    return apiRequest<User | null>(
      API_ROUTES.auth.profile,
      { method: 'GET' },
      () => localAdapter.getProfile(),
    );
  },

  logout(): Promise<void> {
    return apiRequest<void>(
      API_ROUTES.auth.logout,
      { method: 'POST' },
      () => localAdapter.logout(),
    );
  },

  loginPortalDemo(userId: string, expectedRole: UserRole): Promise<AuthResponse> {
    return apiRequest<AuthResponse>(
      API_ROUTES.auth.login,
      { method: 'POST', body: { userId, portalRole: expectedRole } },
      () => localAdapter.loginByDemoId(userId, expectedRole),
    );
  },
};
