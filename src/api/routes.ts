/**
 * Centralized NestJS REST API Route Registry
 * Mirrors the 8 NestJS backend modules:
 * Auth | Users | Customers | PaintingJobs | Quotations | PainterAssignment | Payments | Reviews
 */

export const API_BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '/api';

export const API_ROUTES = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    profile: '/auth/profile',
    logout: '/auth/logout',
  },
  users: {
    list: '/users',
    painters: '/users/painters',
    byId: (id: string) => `/users/${id}`,
    updateAvailability: (id: string) => `/users/${id}/availability`,
  },
  customers: {
    list: '/customers',
    me: '/customers/me',
    byId: (id: string) => `/customers/${id}`,
  },
  paintingJobs: {
    list: '/painting-jobs',
    create: '/painting-jobs',
    byId: (id: string) => `/painting-jobs/${id}`,
    adminDecision: (id: string) => `/painting-jobs/${id}/review-decision`,
    siteAssessment: (id: string) => `/painting-jobs/${id}/site-assessment`,
    updateStatus: (id: string) => `/painting-jobs/${id}/status`,
    uploadPhotos: (id: string) => `/painting-jobs/${id}/photos`,
    verifyCompletion: (id: string) => `/painting-jobs/${id}/verify`,
  },
  quotations: {
    list: '/quotations',
    create: '/quotations',
    byJob: (jobId: string) => `/quotations/job/${jobId}`,
    accept: (id: string) => `/quotations/${id}/accept`,
    reject: (id: string) => `/quotations/${id}/reject`,
  },
  painterAssignment: {
    list: '/painter-assignments',
    assign: '/painter-assignments',
    byJob: (jobId: string) => `/painter-assignments/job/${jobId}`,
    myAssignments: '/painter-assignments/my',
  },
  payments: {
    list: '/payments',
    create: '/payments',
    byJob: (jobId: string) => `/payments/job/${jobId}`,
  },
  reviews: {
    list: '/reviews',
    create: '/reviews',
    byJob: (jobId: string) => `/reviews/job/${jobId}`,
  },
} as const;

export interface EndpointDoc {
  module: string;
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  roles: string;
}

export const NESTJS_ENDPOINT_CATALOG: EndpointDoc[] = [
  { module: 'Auth', method: 'POST', path: '/api/auth/register', description: 'Register customer account with name, phone, email, and location', roles: 'Public' },
  { module: 'Auth', method: 'POST', path: '/api/auth/login', description: 'Authenticate user and issue JWT bearer token', roles: 'Public' },
  { module: 'Auth', method: 'GET', path: '/api/auth/profile', description: 'Fetch authenticated user profile', roles: 'Customer · Admin · Painter' },
  { module: 'Users', method: 'GET', path: '/api/users/painters', description: 'List available painters and current workload', roles: 'Admin' },
  { module: 'Customers', method: 'GET', path: '/api/customers', description: 'List registered customer accounts', roles: 'Admin' },
  { module: 'PaintingJobs', method: 'POST', path: '/api/painting-jobs', description: 'Submit new painting service request with optional photos', roles: 'Customer' },
  { module: 'PaintingJobs', method: 'GET', path: '/api/painting-jobs', description: 'List painting jobs scoped to role or status filter', roles: 'Customer · Admin · Painter' },
  { module: 'PaintingJobs', method: 'PATCH', path: '/api/painting-jobs/:id/review-decision', description: 'Admin accepts or declines incoming painting request', roles: 'Admin' },
  { module: 'PaintingJobs', method: 'PATCH', path: '/api/painting-jobs/:id/site-assessment', description: 'Record wall dimensions, surface condition, and material needs', roles: 'Admin · Painter' },
  { module: 'Quotations', method: 'POST', path: '/api/quotations', description: 'Generate itemized material and labour quotation in Ksh', roles: 'Admin' },
  { module: 'Quotations', method: 'PATCH', path: '/api/quotations/:id/accept', description: 'Customer accepts quotation; job becomes ACTIVE', roles: 'Customer' },
  { module: 'Quotations', method: 'PATCH', path: '/api/quotations/:id/reject', description: 'Customer rejects quotation; job becomes CANCELLED', roles: 'Customer' },
  { module: 'PainterAssignment', method: 'POST', path: '/api/painter-assignments', description: 'Assign one or more painters and send job notification', roles: 'Admin' },
  { module: 'PaintingJobs', method: 'PATCH', path: '/api/painting-jobs/:id/status', description: 'Painter updates status, completion %, and target date', roles: 'Painter' },
  { module: 'PaintingJobs', method: 'POST', path: '/api/painting-jobs/:id/photos', description: 'Upload Before, Progress, or After painting photos', roles: 'Painter · Customer' },
  { module: 'Payments', method: 'POST', path: '/api/payments', description: 'Record deposit or final balance payment and method', roles: 'Customer · Admin' },
  { module: 'PaintingJobs', method: 'PATCH', path: '/api/painting-jobs/:id/verify', description: 'Admin verifies completed painting work before closure', roles: 'Admin' },
  { module: 'Reviews', method: 'POST', path: '/api/reviews', description: 'Customer confirms completion and submits star rating + review', roles: 'Customer' },
];
