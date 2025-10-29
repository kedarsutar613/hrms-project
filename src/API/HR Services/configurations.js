import { BaseService } from "../base.service";

export class ConfigurationsService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem("token")?.replace(/"/g, "");;

this.headers = {
  Authorization: `Bearer ${token}`, // ✅ No Content-Type here
};

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";

    
  }

  // Get all departments
  getconfigurations = async () => {
    
    return this.callApi(
      `${this.resourceUrl}/configurations`,
      "GET",
 this.headers
 
    );
  };

  // Get department by id
  getDepartmentById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/configurations/${id}`,
      "GET",
      this.headers
    );
  };

  // Add new department
  addconfigurations = async (departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/configurations`,
      "POST",
      this.headers,
      departmentData
    );
  };

  // Update department by id
  updateDepartment = async (id, departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      "PUT",
      this.headers,
      departmentData
    );
  };

  // Delete department by id
  deleteDepartment = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      "DELETE",
     this.headers,
      {}
    );
  };
}