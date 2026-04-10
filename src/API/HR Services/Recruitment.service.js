import { BaseService } from '../base.service';

export class RecruitmentService extends BaseService {
  constructor() {
    super();
    this.base = `${this.resourceUrl}/recruitment`;
  }

  // ── Jobs ──
  getJobs = (params) => this.callApi(`${this.base}/jobs`, 'GET', {}, undefined, params);
  getJobById = (jobId) => this.callApi(`${this.base}/jobs/${jobId}`, 'GET');
  createJob = (data) => this.callApi(`${this.base}/jobs`, 'POST', {}, data);
  updateJob = (jobId, data) => this.callApi(`${this.base}/jobs/${jobId}`, 'PUT', {}, data);
  deleteJob = (jobId) => this.callApi(`${this.base}/jobs/${jobId}`, 'DELETE');

  // ── Round-level interviewer assignment ──
  assignRoundInterviewers = (jobId, roundId, interviewerIds) =>
    this.callApi(`${this.base}/jobs/${jobId}/rounds/${roundId}/interviewers`, 'PATCH', {}, { interviewerIds });

  // ── Candidates ──
  getCandidates = (jobId, params) => this.callApi(`${this.base}/jobs/${jobId}/candidates`, 'GET', {}, undefined, params);
  getCandidateById = (candidateId) => this.callApi(`${this.base}/candidates/${candidateId}`, 'GET');
  updateCandidateStatus = (candidateId, status, rejectionReason) =>
    this.callApi(`${this.base}/candidates/${candidateId}/status`, 'PATCH', {}, { status, rejectionReason });
  assignInterviewers = (candidateId, interviewerIds) =>
    this.callApi(`${this.base}/candidates/${candidateId}/assign-interviewers`, 'PATCH', {}, { interviewerIds });
  submitFeedback = (candidateId, data) =>
    this.callApi(`${this.base}/candidates/${candidateId}/feedback`, 'PATCH', {}, data);
  scheduleInterview = (candidateId, data) =>
    this.callApi(`${this.base}/candidates/${candidateId}/schedule-interview`, 'POST', {}, data);

  // ── Selected candidates (across jobs) ──
  getSelectedCandidates = (params) => this.callApi(`${this.base}/selected-candidates`, 'GET', {}, undefined, params);

  // ── Analytics ──
  getAnalytics = () => this.callApi(`${this.base}/analytics`, 'GET');

  // ── Employee: my interviews ──
  getMyInterviews = () => this.callApi(`${this.base}/my-interviews`, 'GET');
  getMyAssignedJobs = () => this.callApi(`${this.base}/my-assigned-jobs`, 'GET');

  // ── Public (no auth) ──
  getPublicJobs = () => this.callApi(`${this.base}/careers`, 'GET');
  getPublicJob = (jobId) => this.callApi(`${this.base}/careers/${jobId}`, 'GET');
  applyForJob = (formData) => this.callApi(`${this.base}/apply`, 'POST', {}, formData);
}
