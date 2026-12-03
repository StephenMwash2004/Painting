import type { User } from '../types/painting';
import { apiRequest } from './httpClient';
import { localAdapter } from './localAdapter';
import { API_ROUTES } from './routes';

export const usersApi = {
  listAll(): Promise<User[]> {
    return apiRequest<User[]>(
      API_ROUTES.users.list,
      { method: 'GET' },
      () => localAdapter.getUsers(),
    );
  },

  listPainters(): Promise<User[]> {
    return apiRequest<User[]>(
      API_ROUTES.users.painters,
      { method: 'GET' },
      () => localAdapter.getPainters(),
    );
  },
};
