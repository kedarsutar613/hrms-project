import { BaseService } from './base.service';

class DashboardAPI extends BaseService {
  constructor() {
    super();
    this.baseURL = import.meta.env.VITE_API_BASE_URL || '';
  }

  // Employee Dashboard APIs
  getEmployeeData() {
    return this.callApi(`${this.baseURL}/employees/dashboard`);
  }

  getAttendanceStats() {
    return this.callApi(`${this.baseURL}/attendance/analytics`);
  }

  getLeaveAnalytics() {
    return this.callApi(`${this.baseURL}/leave-request/analytics`);
  }

  getDepartmentAnalytics() {
    return this.callApi(`${this.baseURL}/departments/analytics`);
  }

  getPayrollData() {
    const date = new Date();
    const currentMonth = date.getMonth() + 1;
    const currentYear = date.getFullYear();
    return this.callApi(
      `${this.baseURL}/generate-payroll/analytics?month=${currentMonth}&year=${currentYear}`
    );
  }
}

export default new DashboardAPI();
