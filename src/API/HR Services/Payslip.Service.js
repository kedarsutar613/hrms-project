import { BaseService } from '../base.service';
import axios from 'axios';

export class PaySlipService extends BaseService {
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

  // Fetch all employees (or all payrolls)
  getAllPayrolls = async () => {
    try {
      const response = await this.callApi(
        `${this.resourceUrl}/generate-payroll/all`,
        'GET',
        this.headers
      );
      // Ensure it always returns an array
      return Array.isArray(response?.data) ? response.data : [];
    } catch (err) {
      console.error('Error fetching payrolls:', err);
      return [];
    }
  };

  // Fetch employees by designation
  getEmployeesByDesignation = async (designationId) => {
    if (!designationId) return [];
    try {
      const response = await this.callApi(
        `${this.resourceUrl}/employees/designation/${designationId}`,
        'GET',
        this.headers
      );
      return Array.isArray(response?.data) ? response.data : [];
    } catch (err) {
      console.error('Error fetching employees by designation:', err);
      return [];
    }
  };
}
