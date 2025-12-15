import { BaseService } from "../base.service";

export class AttendenceService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem("token")?.replace(/"/g, "");

    // ✅ Authorization header only (Content-Type handled in callApi)
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    // ✅ Base URL (supports both Vite & CRA)
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // ✅ Get all attendance records
  getAttendance = async () => {
    return this.callApi(`${this.resourceUrl}/attendance`, "GET", this.headers);
  };

   getAttendanceall = async () => {
    return this.callApi(`${this.resourceUrl}/attendance/all`, "GET", this.headers);
  };

  // ✅ Add a new attendance record
  addAttendance = async (requestData) => {
    return this.callApi(
      `${this.resourceUrl}/attendance`,
      "POST",
      this.headers,
      requestData
    );
  };

  // ✅ Update specific attendance record by ID
  updateAttendance = async (id, statusData) => {
    return this.callApi(
      `${this.resourceUrl}/attendance/${id}`,
      "PUT",
      this.headers,
      statusData
    );
  };

    getAttendance = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/attendance`,
      "GET",
      this.headers
    );
  };


  // ✅ Optional: Get a single attendance record by ID
  getAttendanceById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/attendance/${id}`,
      "GET",
      this.headers
    );
  };

  // ✅ Optional: Delete attendance record
  deleteAttendance = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/attendance/${id}`,
      "DELETE",
      this.headers
    );
  };
}
