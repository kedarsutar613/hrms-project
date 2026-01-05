import { BaseService } from '../base.service';

export class AdminDashboardService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // 📄 Invoice Analytics
  getInvoiceAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/invoices/analytics`,
      'GET',
      this.headers
    );
  };

  // 📊 Quotation Analytics
  getQuotationAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/quotations/analytics`,
      'GET',
      this.headers
    );
  };

  // 🏢 Firm Analytics
  getFirmAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster/analytics`,
      'GET',
      this.headers
    );
  };

  // 💳 Payment Analytics
  getPaymentAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/payments/analytics`,
      'GET',
      this.headers
    );
  };

  // 💰 Payroll / Company Expenses Analytics
  getPayrollAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/company-expenses/analytics`,
      'GET',
      this.headers
    );
  };
}
