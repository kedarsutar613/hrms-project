import { BaseService } from "../base.service";
import axios from "axios";

export class EmployeService extends BaseService {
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
 
  // Create employee (multipart/form-data)
  addEmploye = async (formData) => {
    return axios.post(`${this.resourceUrl}/employees`, formData, {
      headers: {
        ...this.headers,
        "Content-Type": "multipart/form-data",
      },
    });
  };


  // Get all plans
  getEmploye = async () => {
    return this.callApi(
      `${this.resourceUrl}/employees`,
      "GET",
      this.headers
    );
  };

  // Get employee by id
  getEmployeById = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "GET",
      this.headers
    );
  };

  getEmployeesByDesignation = async (designationId) => {
    return this.callApi(
      `${this.resourceUrl}/employees/designation/${designationId}`,
      "GET",
      this.headers
    );
  };

  getEmployeesByDesignation = async (designationId) => {
  return this.callApi(
    `${this.resourceUrl}/employees/designation/${designationId}`,
    "GET",
    this.headers
  );
};


  // Update employee (multipart/form-data). Backend expects nested objects, so send dot-notation for addresses only.
  updateEmploye = async (id, formData) => {
    return axios.put(`${this.resourceUrl}/employees/${id}`, formData, {
      headers: {
        ...this.headers,
        "Content-Type": "multipart/form-data",
      },
    });
  };

  // Delete employee by id
  deleteEmploye = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "DELETE",
      this.headers,
      {}
    );
  };

  // Backward-compat alias (if used elsewhere)
  deleteEmplye = async (id) => this.deleteEmploye(id);
}