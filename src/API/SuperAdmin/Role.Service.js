import { BaseService } from "../base.service";

export class RoleService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addRole = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/userRoles`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getRole = async () => {
    return this.callApi(
      `${this.resourceUrl}/userRoles`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateRole = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/userRoles/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteRole = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/userRoles/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
