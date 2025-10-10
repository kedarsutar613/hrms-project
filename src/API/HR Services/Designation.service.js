import { BaseService } from "../base.service";

export class DesignationService extends BaseService {
  constructor() {
    super();
     const token = localStorage.getItem("token")?.replace(/"/g, "");;

    this.headers = {
        // "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    }
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addDesignation = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/designations`,
      "POST",
     this.headers,
      planData
    );
  };

  // Get all plans
  getDesignations = async () => {
    return this.callApi(
      `${this.resourceUrl}/designations`,
      "GET",
      this.headers
    );
  };

   getDesignationsByDepartment = async (departmentId) => {
    return this.callApi(
      `${this.resourceUrl}/designations/department/${departmentId}`,
      "GET",
      this.headers
    );
  };

  // Update a plan by id
  updateDesignations = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/designations/${id}`,
      "PUT", 
        this.headers,
      planData
    );
  };

  // Delete a plan by id
  deleteDesignations = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/designations/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
