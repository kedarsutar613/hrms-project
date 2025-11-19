import { BaseService } from "../base.service";

export class LeaverequestService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem("token")?.replace(/"/g, "");

    // ✅ Only Authorization header (Content-Type handled in callApi)
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    // ✅ Base URL (handles both Vite and Create React App)
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // ✅ Get all my leave requests
  getMyLeaveRequests = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/my-requests`,
      "GET",
      this.headers
    );
  };

    getMyLeaveBamnce = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/balance`,
      "GET",
      this.headers
    );
  };

  // ✅ Add a new leave request
  addLeaveRequest = async (requestData) => {
    return this.callApi(
      `${this.resourceUrl}/leave-request`,
      "POST",
      this.headers,
      requestData
    );
  };

  // ✅ Update leave request status (approve/reject)
  updateLeaveStatus = async (id, statusData) => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/${id}/status`,
      "PUT",
      this.headers,
      statusData
    );
  };

  // ✅ Cancel a leave request
  cancelLeaveRequest = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/${id}/cancel`,
      "PATCH",
      this.headers,
      {}
    );
  };

  // (Optional) ✅ Get a single leave request by ID
  getLeaveRequestById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/${id}`,
      "GET",
      this.headers
    );
  };
}
