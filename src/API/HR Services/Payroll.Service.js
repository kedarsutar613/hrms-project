import { BaseService } from '../base.service';

export class PayrollService extends BaseService {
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

  // Add new plan
  addPayroll = async (planData) => {
    return this.callApi(
      `${this.resourceUrl}/generate-payroll/generate`,
      'POST',
      {
        ...this.headers,
        'Content-Type': 'application/json',
      },
      planData
    );
  };

  // Get all plans
  getPayroll = async (month, year) => {
    const params = new URLSearchParams({ month, year });
    return this.callApi(
      `${this.resourceUrl}/payroll?${params.toString()}`,
      'GET',
      this.headers
    );
  };

  getreportPayroll = async (month, year) => {
    return this.callApi(
      `${this.resourceUrl}/generate-payroll/pf-text-file?month=${month}&year=${year}`,
      'GET',
      this.headers
    );
  };

  // Update a plan by id
  updatePayroll = async (id, planData) => {
    return this.callApi(
      `${this.resourceUrl}/payroll/${id}`,
      'PUT',
      { 'Content-Type': 'application/json' },
      planData
    );
  };

  // Delete a plan by id
  deletePayroll = async (id) => {
    return this.callApi(
      `${this.resourceUrl}/payroll/${id}`,
      'DELETE',
      { 'Content-Type': 'application/json' },
      {}
    );
  };

  // Get payroll status for all employees for a given month and year
  getPayrollStatus = async (month, year) => {
    const params = new URLSearchParams({ month, year });
    return this.callApi(
      `${this.resourceUrl}/payroll/status?${params.toString()}`,
      'GET',
      this.headers
    );
  };
}
