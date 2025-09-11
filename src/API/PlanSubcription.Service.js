import { BaseService } from "./base.service";

export class PlanService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addPlan = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/plans`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getPlans = async () => {
    return this.callApi(
      `${this.resourceUrl}/plans`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updatePlan = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/plans/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deletePlan = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/plans/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
