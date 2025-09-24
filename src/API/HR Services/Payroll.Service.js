import { BaseService } from "../base.service";

export class PayrollService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addPayroll = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/payroll`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getPayroll = async () => {
    return this.callApi(
      `${this.resourceUrl}/payroll`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updatePayroll = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/payroll/${id}`,
      "PUT", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deletePayroll = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/payroll/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
