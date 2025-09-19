import { BaseService } from "../base.service";

// Make sure class name matches what you import
export class InvoiceService extends BaseService {
  constructor() {
    super();
    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // Add new quotation
  addInvoice = async (quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/invoices`,
      "POST",
      { "Content-Type": "application/json" },
      quotationData
    );
  };

  // Get all quotations
  getInvoice = async () => {
    return this.callApi(`${this.resourceUrl}/invoices`, "GET", this.headers);
  };

  // Update a quotation by id
  updateInvoice = async (id, quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/invoices/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      quotationData
    );
  };

  // Delete a quotation by id
  deleteInvoice = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/invoices/${id}`, // ✅ Removed extra spaces
      "DELETE",
      { "Content-Type": "application/json" },
      {} // send empty object to avoid JSON parse error
    );
  };
}
