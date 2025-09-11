import { BaseService } from "./base.service";

export class ExpensesService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addexpenses = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/expenses`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getexpenses = async () => {
    return this.callApi(
      `${this.resourceUrl}/expenses`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateexpenses = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/expenses/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteexpenses = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/expenses/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
