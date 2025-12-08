import { BaseService } from "../base.service";

export class LeaveService extends BaseService {
  constructor() {
    super();

    // ✅ Get token from localStorage
    const token = localStorage.getItem("token")?.replace(/"/g, "");

    // ✅ Set Authorization header
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    // ✅ Set base API URL
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // ✅ Add Leave
  addLeave = async (leaveData) => {
    return this.callApi(
      `${this.resourceUrl}/leave-master`,
      "POST",
      this.headers,
      leaveData
    );
  };

  // ✅ Get All Leaves.     
  getLeaves = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-master`,
      "GET",
      this.headers
    );
  };


   getLeavesall = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/all`,
      "GET",
      this.headers
    );
  };
  getLeaveById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/leave-master/${id}`,
      "GET",
      this.headers
    );
  };

  // ✅ Update Leave
  updateLeave = async (id, leaveData) => {
    return this.callApi(
      `${this.resourceUrl}/leave-master/${id}`,
      "PUT",
      this.headers,
      leaveData
    );
  };

  // ✅ Delete Leave
  deleteLeave = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/leave-master/${id}`,
      "DELETE",
      this.headers
    );
  };
}
