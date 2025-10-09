import { BaseService } from "../base.service";

export class DepartmentService extends BaseService {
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

  // Get all departments
  getDepartments = async () => {
    console.log("get depart call with heders",this.headers)
    return this.callApi(
      `${this.resourceUrl}/departments`,
      "GET",
 this.headers
 
    );
  };

  // Get department by id
  getDepartmentById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      "GET",
      this.headers
    );
  };

  // Add new department
  addDepartment = async (departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/departments`,
      "POST",
      { "Content-Type": "application/json" },
      departmentData
    );
  };

  // Update department by id
  updateDepartment = async (id, departmentData) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      "PUT",
      { "Content-Type": "application/json" },
      departmentData
    );
  };

  // Delete department by id
  deleteDepartment = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/departments/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {}
    );
  };
}