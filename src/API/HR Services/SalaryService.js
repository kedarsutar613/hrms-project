import { BaseService } from "../base.service";
import axios from "axios";

export class SalaryService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem("token")?.replace(/"/g, "");;

    this.headers = {
        // "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    }
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add a new salary component
  addSalaryComponent = async (salaryData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-components`,
      "POST",
    this.headers,
      salaryData
    );
  };

  // Get all salary components
  getSalaryComponents = async () => {
    return this.callApi(
      `${this.resourceUrl}/salary-components`,
      "GET",
      this.headers
    );
  };

  // Update a salary component by ID
  updateSalaryComponent = async (id, salaryData) => {
    return this.callApi(
      `${this.resourceUrl}/salary-components/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      salaryData
    );
  };

     deleteSalaryComponent = async (id) => {
    if (!id) throw new Error("Salary component ID is required");

    const token = localStorage.getItem("token"); // if needed

    return axios.delete(`${this.resourceUrl}/salary-components/${id}`, {
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    });
  };
}
