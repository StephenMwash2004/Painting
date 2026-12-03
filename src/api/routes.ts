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
