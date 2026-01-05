import { BaseService } from '../base.service';

export class DashboardService extends BaseService {
  constructor() {
    super();

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  getemp = async () => {
    return this.callApi(
      `${this.resourceUrl}/employees/dashboard`,
      'GET',
      this.headers
    );
  };

  geattendance = async () => {
    return this.callApi(
      `${this.resourceUrl}/attendance/analytics`,
      'GET',
      this.headers
    );
  };

  gealeave = async () => {
    return this.callApi(
      `${this.resourceUrl}/leave-request/analytics`,
      'GET',
      this.headers
    );
  };

  getdepartment = async () => {
    return this.callApi(
      `${this.resourceUrl}/departments/analytics`,
      'GET',
      this.headers
    );
  };

  getGeneratePayroll = async () => {
    const now = new Date();
    const month = now.getMonth() + 1; // 1–12
    const year = now.getFullYear();

    return this.callApi(
      `${this.resourceUrl}/generate-payroll/analytics?month=${month}&year=${year}`,
      'GET',
      this.headers
    );
  };
}
