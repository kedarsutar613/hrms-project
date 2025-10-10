import { BaseService } from "../base.service";

export class AssetService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addAssets = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/assets`,
      "POST",
      this.headers,
      planData
    );
  };

  // Get all plans
  getAssets = async () => {
    return this.callApi(
      `${this.resourceUrl}/assets`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateAssets = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/assets/${id}`,
      "PATCH", 
      this.headers,
      planData
    );
  };

  // Delete a plan by id
  deleteAssets = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/assets/${id}`,
      "DELETE",
     this.headers,
      {} 
    );
  };
}
