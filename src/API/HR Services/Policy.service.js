import { BaseService } from "../base.service";

export class PoliciesService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addPolicies = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/policies`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getPolicies= async () => {
    return this.callApi(
      `${this.resourceUrl}/policies`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updatePolicies = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/policies/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deletePolicies = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/policies/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
