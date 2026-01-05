import { BaseService } from '../base.service';

export class RecruitmentService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    // ✅ Base API URL
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  addJob = async (jobData) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs`,
      'POST',
      this.headers,
      jobData
    );
  };

  // ✅ APPLY FOR JOB
  applyJob = async (jobData) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/apply`,
      'POST',
      this.headers,
      jobData
    );
  };

  // ✅ GET ALL JOBS (GET)
  getCandidates = async (jobId) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs/${jobId}/candidates`,
      'GET',
      this.headers
    );
  };

  getcndidate = async () => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs`,
      'GET',
      this.headers
    );
  };

  // ✅ GET ALL CANDIDATES BY JOB ID
  getCandidatesByJobId = async (jobId) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs`,
      'GET',
      this.headers
    );
  };

  screenCandidate = async (candidateId, actionType) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/candidates/${candidateId}/screen`,
      'PATCH',
      { 'Content-Type': 'application/json' },
      JSON.stringify({ action: actionType })
    );
  };

  interviewerAssign = async (candidateId, interviewerId) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/candidates/${candidateId}/assign`,
      'PATCH',
      { 'Content-Type': 'application/json' },
      JSON.stringify({ interviewerId })
    );
  };

  // ✅ DELETE JOB (OPTIONAL)
  deleteJob = async (jobId) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs/${jobId}`,
      'DELETE',
      this.headers
    );
  };

  // ✅ UPDATE JOB (OPTIONAL)
  updateJob = async (jobId, jobData) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs/${jobId}`,
      'PUT',
      this.headers,
      jobData
    );
  };
}
