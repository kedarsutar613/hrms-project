import { BaseService } from '../base.service';

export class InterviewService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  getMyAssignments = async () => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/interviews/my-assignments`,
      'GET',
      this.headers
    );
  };

  getCandidates = async (jobId) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/jobs/${jobId}/candidates`,
      'GET',
      this.headers
    );
  };

  submitInterviewResult = async (candidateId, decision, feedback) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/candidates/${candidateId}/round`,
      'PATCH',
      { ...this.headers, 'Content-Type': 'application/json' },
      JSON.stringify({ decision, feedback })
    );
  };

  addInterviewLog = async (candidateId, logData) => {
    return this.callApi(
      `${this.resourceUrl}/recruitment/candidates/${candidateId}/add-log`,
      'POST',
      { ...this.headers, 'Content-Type': 'application/json' },
      JSON.stringify(logData)
    );
  };
}
