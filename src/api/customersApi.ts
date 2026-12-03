import type { CustomerProfile } from '../types/painting';
import { apiRequest } from './httpClient';
import { localAdapter } from './localAdapter';
import { API_ROUTES } from './routes';

export const customersApi = {
  listAll(): Promise<CustomerProfile[]> {
    return apiRequest<CustomerProfile[]>(
      API_ROUTES.customers.list,
      { method: 'GET' },
      () => localAdapter.getCustomers(),
    );
  },
};
