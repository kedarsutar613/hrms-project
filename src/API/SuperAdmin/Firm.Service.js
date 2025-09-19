import { BaseService } from "../base.service";

export class FirmMasterService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addFirm = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getFirm = async () => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateFirm = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteFirm = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
