import { BaseService } from '../base.service';

export class PaymentsService extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');

    this.headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  // ➤ Create Payment
  addPayment = async (paymentData) => {
    return this.callApi(
      `${this.resourceUrl}/payments`,
      'POST',
      this.headers,
      paymentData
    );
  };

  // ➤ Get All Payments
  getPayments = async (invoiceId) => {
    return this.callApi(
      `${this.resourceUrl}/invoices/${invoiceId}`,
      'GET',
      this.headers
    );
  };

  // ➤ Update Payment by ID
  updatePayment = async (id, paymentData) => {
    return this.callApi(
      `${this.resourceUrl}/payments/${id}`,
      'PUT',
      this.headers,
      paymentData
    );
  };

  // ➤ Delete Payment by ID
  deletePayment = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/payments/${id}`,
      'DELETE',
      this.headers,
      {}
    );
  };
}
