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
    return this.callApi(`${this.resourceUrl}/companies`, "POST", {
      // Do not set Content-Type here, let Axios handle it for FormData
    }, companyData);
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
    return this.callApi(
      `${this.resourceUrl}/companies/${id}`,
      "PUT",
      { "Content-Type": "application/json" },
      companyData
    );
  };
}
