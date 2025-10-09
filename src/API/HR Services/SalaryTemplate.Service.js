import { BaseService } from "../base.service";
import axios from "axios";

export class SalaryTemplateService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
      this.headers = { "Content-Type": "application/json" };
  }

  // Add a new salary template
  addSalaryTemplate = async (templateData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates`,
      "POST",
      { "Content-Type": "application/json" },
      templateData
    );
  };

  // Get all salary templates
  getSalaryTemplates = async () => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates`,
      "GET",
      this.headers
    );
  };

  // Update a salary template by ID
  updateSalaryTemplate = async (id, templateData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-templates/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      templateData
    );
  };

  // Delete a salary template by ID
  deleteSalaryTemplate = async (id) => {
    if (!id) throw new Error("Salary template ID is required");

    const token = localStorage.getItem("token"); // include if your API uses auth

    return axios.delete(`${this.resourceUrl}/salary-templates/${id}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  };
}
