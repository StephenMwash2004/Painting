import type {
  AdminJobDecisionDto,
  CreatePaintingJobDto,
  JobPhoto,
  PaintingJob,
  SiteAssessmentDto,
  UpdateJobProgressDto,
  UploadJobPhotoDto,
} from '../types/painting';
import { apiRequest } from './httpClient';
import { localAdapter } from './localAdapter';
import { API_ROUTES } from './routes';

export const paintingJobsApi = {
  list(): Promise<PaintingJob[]> {
    return apiRequest<PaintingJob[]>(
      API_ROUTES.paintingJobs.list,
      { method: 'GET' },
      () => localAdapter.getJobs(),
    );
  },

  getById(id: string): Promise<PaintingJob> {
    return apiRequest<PaintingJob>(
      API_ROUTES.paintingJobs.byId(id),
      { method: 'GET' },
      () => localAdapter.getJobById(id),
    );
  },

  create(dto: CreatePaintingJobDto): Promise<PaintingJob> {
    return apiRequest<PaintingJob, CreatePaintingJobDto>(
      API_ROUTES.paintingJobs.create,
      { method: 'POST', body: dto },
      () => localAdapter.createJob(dto),
    );
  },

  adminDecision(jobId: string, dto: AdminJobDecisionDto): Promise<PaintingJob> {
    return apiRequest<PaintingJob, AdminJobDecisionDto>(
      API_ROUTES.paintingJobs.adminDecision(jobId),
      { method: 'PATCH', body: dto },
      () => localAdapter.adminDecision(jobId, dto),
    );
  },

  submitSiteAssessment(jobId: string, dto: SiteAssessmentDto): Promise<PaintingJob> {
    return apiRequest<PaintingJob, SiteAssessmentDto>(
      API_ROUTES.paintingJobs.siteAssessment(jobId),
      { method: 'PATCH', body: dto },
      () => localAdapter.submitSiteAssessment(jobId, dto),
    );
  },

  updateProgress(jobId: string, dto: UpdateJobProgressDto): Promise<PaintingJob> {
    return apiRequest<PaintingJob, UpdateJobProgressDto>(
      API_ROUTES.paintingJobs.updateStatus(jobId),
      { method: 'PATCH', body: dto },
      () => localAdapter.updateJobProgress(jobId, dto),
    );
  },

  uploadPhoto(jobId: string, dto: UploadJobPhotoDto): Promise<JobPhoto> {
    return apiRequest<JobPhoto, UploadJobPhotoDto>(
      API_ROUTES.paintingJobs.uploadPhotos(jobId),
      { method: 'POST', body: dto },
      () => localAdapter.uploadPhoto(jobId, dto),
    );
  },

  verifyCompletion(jobId: string): Promise<PaintingJob> {
    return apiRequest<PaintingJob>(
      API_ROUTES.paintingJobs.verifyCompletion(jobId),
      { method: 'PATCH' },
      () => localAdapter.verifyCompletion(jobId),
    );
  },
};
