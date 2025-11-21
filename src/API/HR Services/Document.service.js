import { BaseService } from "../base.service";

export class DocumentmasterService extends BaseService {
  constructor() {
    super();
     const token = localStorage.getItem("token")?.replace(/"/g, "");;

  this.headers = {
  Authorization: `Bearer ${token}`,
};

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new plan
  addDocumentmaster = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/document-types`,
      "POST",
     this.headers,
      planData
    );
  };

  // Get all plans
  getDocumentmaster = async () => {
    return this.callApi(
      `${this.resourceUrl}/document-types`,
      "GET",
      this.headers
    );
  };



  // Update a plan by id
  updateDocumentmaster = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/document-types/${id}`,
      "PUT", 
        this.headers,
      planData
    );
  };

  deleteDesignations = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/document-types/${id}`, // 👈 check this route
      "DELETE",
      this.headers,
        );
  };
}
