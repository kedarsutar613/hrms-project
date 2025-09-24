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
      { "Content-Type": "application/json"},
      quotationData
    );
  };

  getInvoice = async () => {
    return this.callApi(`${this.resourceUrl}/invoices`, "GET", this.headers);
  };

 
  updateInvoice = async (id, quotationData) => {
    return this.callApi(
      `${this.resourceUrl}/invoices/${id}`,
      "PATCH",
      { "Content-Type": "application/json" },
      quotationData
    );
  };

  deleteInvoice = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/invoices/${id}`, 
      "DELETE",
      { "Content-Type": "application/json" },
      {} 
    );
  };
}
