import { BaseService } from "../base.service";
import axios from "axios";

export class DocumentVerificationService extends BaseService {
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

  // Create document set (multipart/form-data)
  addDocuments = async (formData) => {
    return axios.post(`${this.resourceUrl}/documents`, formData, {
      headers: {
        ...this.headers,
        "Content-Type": "multipart/form-data",
      },
    });
  };

  // Get documents for an employee
  getDocumentsByEmployeeId = async (employeeId) => {
    return this.callApi(
      `${this.resourceUrl}/documents/${employeeId}`,
      "GET",
      this.headers
    );
  };

  // Update document set (multipart/form-data)
  updateDocuments = async (employeeId, formData) => {
    return axios.put(`${this.resourceUrl}/documents/${employeeId}`, formData, {
      headers: {
        ...this.headers,
        "Content-Type": "multipart/form-data",
      },
    });
  };

  // Delete documents for an employee
  deleteDocuments = async (employeeId) => {
    return this.callApi(
      `${this.resourceUrl}/documents/${employeeId}`,
      "DELETE",
      this.headers,
      {}
    );
  };
}

