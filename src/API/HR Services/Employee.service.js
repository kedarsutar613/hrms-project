import { BaseService } from "../base.service";

export class EmployeService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addEmploye = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/employees`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getEmploye = async () => {
    return this.callApi(
      `${this.resourceUrl}/employees`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateEmploye = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteEmplye = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
