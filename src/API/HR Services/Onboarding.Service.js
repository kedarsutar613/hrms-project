import { BaseService } from "../base.service";

export class OnboardingService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addOnboarding = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/onboarding`,
      "POST",
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Get all plans
  getOnboarding = async () => {
    return this.callApi(
      `${this.resourceUrl}/onboarding`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateOnboarding = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/onboarding/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteOnboarding = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/onboarding/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
