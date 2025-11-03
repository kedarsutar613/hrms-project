import { BaseService } from "../base.service";

export class ClaimsService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem("token")?.replace(/"/g, "");

    this.headers = {
      Authorization: `Bearer ${token}`,
    };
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
      this.headers,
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

    getMyClaims = async () => {
    return this.callApi(
      `${this.resourceUrl}/claims/my-claims`,
      "GET",
      this.headers
    );
  };

  // Update a claim by ID
  updateClaim = async (id, claimData) => {
    return this.callApi(
      `${this.resourceUrl}/claims/${id}`,
      "PUT",
      this.headers,
      claimData
    );
  };

updateClaimstatus = async (id, claimData) => {
  return this.callApi(
    `${this.resourceUrl}/claims/${id}/status`, 
    "PATCH",                                   
    this.headers,
    claimData
  );
};


  // Delete a claim by ID
  deleteClaim = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/claims/${id}`,
      "DELETE",
this.headers,
      {}
    );
  };
}
