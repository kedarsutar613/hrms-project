import { BaseService } from "../base.service";

export class TimesheetService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem("token")?.replace(/"/g, "");
    this.headers = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // "Save" (Draft) APIs
  async createDraft(data) {
    return this.callApi(
      `${this.resourceUrl}/timesheet/draft`,
      "POST",
      this.headers,
      data
    );
  }

  async getDrafts() {
    return this.callApi(
      `${this.resourceUrl}/timesheet/draft`,
      "GET",
      this.headers
    );
  }
   async gettimesheetall() {
    return this.callApi(
      `${this.resourceUrl}/timesheet/all-submitted`,
      "GET",
      this.headers
    );
  }

  async updateDraft(id, data) {
    return this.callApi(
      `${this.resourceUrl}/timesheet/draft/${id}`,
      "PUT",
      this.headers,
      data
    );
  }

  async deleteDraft(id) {
    return this.callApi(
      `${this.resourceUrl}/timesheet/draft/${id}`,
      "DELETE",
      this.headers,
      {}
    );
  }

  // "Submit" (Finalize) APIs
  async submitTasks(data) {
    return this.callApi(
      `${this.resourceUrl}/timesheet/submit`,
      "POST",
      this.headers,
      data
    );
  }

  async getSubmittedTasks() {
    return this.callApi(
      `${this.resourceUrl}/timesheet/submitted`,
      "GET",
      this.headers
    );
  }
} 