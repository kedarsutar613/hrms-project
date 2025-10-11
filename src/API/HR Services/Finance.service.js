import { BaseService } from "../base.service";

export class ClaimsService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add a new claim
  addClaim = async (claimData) => {
    return this.callApi(
      `${this.resourceUrl}/claims`,
      "POST",
      { "Content-Type": "application/json" },
      claimData
    );
  };

  // Get all claims
  getClaims = async () => {
    return this.callApi(
      `${this.resourceUrl}/claims`,
      "GET",
      this.headers
    );
  };

  // Update a claim by ID
  updateClaim = async (id, claimData) => {
    return this.callApi(
      `${this.resourceUrl}/claims/${id}`,
      "PUT",
      { "Content-Type": "application/json" },
      claimData
    );
  };

  // Delete a claim by ID
  deleteClaim = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/claims/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {}
    );
  };
}
