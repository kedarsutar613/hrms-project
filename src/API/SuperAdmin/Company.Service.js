import { BaseService } from "../base.service";
import axios from "axios";

export class CompanyService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }



    addCompany = async (companyData) => {
    // Axios will automatically set the Content-Type to multipart/form-data
    // when you pass a FormData object.
    return axios.post(`${this.resourceUrl}/companies`, companyData, {
      headers: this.getAuthHeaders(), // Use a helper to get auth headers if needed
    });
  };
   
getCompanies = async () => {
    return this.callApi(
      `${this.resourceUrl}/companies`,
      "GET",
      this.headers
    );
  };

  deleteCompany = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/companies/${id}`,
      "DELETE",
      this.headers
    );
  };


  updateCompany = async (id, companyData) => {
    return axios.put(`${this.resourceUrl}/companies/${id}`, companyData, {
      headers: this.getAuthHeaders(), // Use a helper to get auth headers if needed
    });
  };

  // Optional: Add a helper in BaseService to get auth headers without content-type
  getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  };
}