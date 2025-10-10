import { BaseService } from "../base.service";
import axios from "axios";

export class EmployeService extends BaseService {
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
  addEmploye = async (formData) => {
    return axios.post(`${this.resourceUrl}/employees`, formData, {
      headers: {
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
getEmployeByDesignation = async (designationId) => {
  if (!designationId) {
    return []; // return empty array if no designationId
  }

  return this.callApi(
    `${this.resourceUrl}/employees/designation/${designationId}`,
    "GET",
    this.headers
  );
};


  // Update a plan by id
  updateEmploye = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "PATCH", 
      { "Content-Type": "application/json" },
      planData
    );
  };

  // Delete a plan by id
  deleteEmplye = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/employees/${id}`,
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
