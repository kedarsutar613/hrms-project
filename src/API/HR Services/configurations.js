import { BaseService } from "../base.service";

export class ConfigurationsService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem("token")?.replace(/"/g, "");

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Get all configurations
  getconfigurations = async () => {
    return this.callApi(
      `${this.resourceUrl}/configurations`,
      "GET",
      this.headers
    );
  };

    addconfigurations = async (departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/configurations`,
      "POST",
      this.headers,
      departmentData
    );
  };
}