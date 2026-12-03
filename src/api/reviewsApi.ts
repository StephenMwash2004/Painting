import type { CreateReviewDto, JobReview } from '../types/painting';
import { apiRequest } from './httpClient';
import { localAdapter } from './localAdapter';
import { API_ROUTES } from './routes';

export const reviewsApi = {
  create(dto: CreateReviewDto): Promise<JobReview> {
    return apiRequest<JobReview, CreateReviewDto>(
      API_ROUTES.reviews.create,
      { method: 'POST', body: dto },
      () => localAdapter.createReview(dto),
    );
  },
};
