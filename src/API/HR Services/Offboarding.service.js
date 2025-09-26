import { BaseService } from "../base.service";

export class OffboardingService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addOffboarding = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/offboarding`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getOffboarding = async () => {
    return this.callApi(
      `${this.resourceUrl}/offboarding`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateOffboarding = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/offboarding/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteOffboarding = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/offboarding/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
