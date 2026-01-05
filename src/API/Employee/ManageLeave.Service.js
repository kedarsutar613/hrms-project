import { BaseService } from '../base.service';

export class ManageLeaveService extends BaseService {
  constructor() {
    super();

    // ✅ Get token from localStorage
    const token = localStorage.getItem('token')?.replace(/"/g, '');

    // ✅ Set Authorization header
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    // ✅ Set base API URL
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // ✅ Get all team leave requests
  getTeamrequest = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/team-requests`,
      'GET',
      this.headers
    );
  };

  // ✅ Update Leave Status
  updateLeaveStatus = async (id, statusData) => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/${id}/status`,
      'PATCH',
      this.headers,
      statusData
    );
  };
}
