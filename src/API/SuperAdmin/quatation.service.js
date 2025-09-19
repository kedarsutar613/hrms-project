import { BaseService } from "../base.service";


export class QuotationService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

 
  addQuotation = async (quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/quotations`,
      "POST",
      { "Content-Type": "application/json" },
      quotationData
    );
  };


  getQuotations = async () => {
    return this.callApi(`${this.resourceUrl}/quotations`, "GET", this.headers);
  };

  // Update a quotation by id
  updateQuotation = async (id, quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/quotations/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      quotationData
    );
  };


  deleteQuotation = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/quotations/${id}`, 
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
