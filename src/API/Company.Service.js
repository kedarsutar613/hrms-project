import { BaseService } from "./base.service";

export class CompanyService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  addCompany = async (companyData) => {
    return this.callApi(
      `${this.resourceUrl}/companies`,
      "POST",
      { "Content-Type": "application/json" },
      companyData
    );
  };

   getCompanies = async () => {
    return this.callApi(
      `${this.resourceUrl}/companies`,
      "GET",
      this.headers
    );
  };

  // Delete company by ID
  deleteCompany = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/companies/${id}`,
      "DELETE",
      this.headers
    );
  };

  // Update company by ID (optional)
  updateCompany = async (id, companyData) => {
    return this.callApi(
      `${this.resourceUrl}/companies/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      companyData
    );
  };
}

