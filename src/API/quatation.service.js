import { BaseService } from "./base.service";

// Make sure class name matches what you import
export class QuotationService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new quotation
  addQuotation = async (quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/quotations`,
      "POST",
      { "Content-Type": "application/json" },
      quotationData
    );
  };

  // Get all quotations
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

  // Delete a quotation by id
  deleteQuotation = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/quotations/${id}`, // ✅ Removed extra spaces
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
