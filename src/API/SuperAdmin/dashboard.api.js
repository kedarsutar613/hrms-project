import { BaseService } from '../base.service';

/**
 * AdminDashboardApi - Modular API endpoints for Admin Dashboard
 * Consolidates all admin dashboard analytics endpoints
 */
export class AdminDashboardApi extends BaseService {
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

  /**
   * Get invoice analytics and status breakdown
   * Returns: { summary: {totalInvoices}, statusBreakdown: [{_id, count}] }
   */
  getInvoiceAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/invoices/analytics`,
      'GET',
      this.headers
    );
  };

  /**
   * Get quotation analytics and status breakdown
   * Returns: { totalQuotations, statusStats: [{_id, count}] }
   */
  getQuotationAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/quotations/analytics`,
      'GET',
      this.headers
    );
  };

  /**
   * Get client/firm analytics
   * Returns: { totalClients, statusBreakdown: [{_id, count}] }
   */
  getClientAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/firmMaster/analytics`,
      'GET',
      this.headers
    );
  };

  /**
   * Get payment analytics and mode breakdown
   * Returns: { summary: {count}, modeBreakdown: [{_id, count}] }
   */
  getPaymentAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/payments/analytics`,
      'GET',
      this.headers
    );
  };

  /**
   * Get payroll analytics and category breakdown
   * Returns: { summary: {count}, categoryBreakdown: [{_id, count}] }
   */
  getPayrollAnalytics = async () => {
    return this.callApi(
      `${this.resourceUrl}/company-expenses/analytics`,
      'GET',
      this.headers
    );
  };
}
