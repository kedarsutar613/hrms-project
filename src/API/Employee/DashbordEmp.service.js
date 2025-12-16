import { BaseService } from "../base.service";

export class DashbordEmpService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem("token")?.replace(/"/g, "");
    const user = JSON.parse(localStorage.getItem("user")); // ✅ get user

    this.userId = user?.userId; // ✅ dynamic userId

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  
  getAttendance = async () => {
    if (!this.userId) throw new Error("User ID not found");

    return this.callApi(
      `${this.resourceUrl}/attendance/stats/${this.userId}`,
      "GET",
      this.headers
    );
  };

   
  getTimesheet = async () => {
    if (!this.userId) throw new Error("User ID not found");

    return this.callApi(
      `${this.resourceUrl}/timesheet/stats/${this.userId}`,
      "GET",
      this.headers
    );
  };


  getLeave = async () => {
    if (!this.userId) throw new Error("User ID not found");

    return this.callApi(
      `${this.resourceUrl}/leave-request/stats/${this.userId}`,
      "GET",
      this.headers
    );
  };
}
