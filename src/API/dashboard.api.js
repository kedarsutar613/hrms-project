import { BaseService } from './base.service';

class DashboardAPI extends BaseService {
  constructor() {
    super();
  }
  // Employee Dashboard APIs
  getEmployeeData() {
    return this.callApi(`${this.resourceUrl}/employees/dashboard`);
  }

  getAttendanceStats() {
    return this.callApi(`${this.resourceUrl}/attendance/analytics`);
  }

  getLeaveAnalytics() {
    return this.callApi(`${this.resourceUrl}/leave-request/analytics`);
  }

  getDepartmentAnalytics() {
    return this.callApi(`${this.resourceUrl}/departments/analytics`);
  }

  getPayrollData() {
    const date = new Date();
    const currentMonth = date.getMonth() + 1;
    const currentYear = date.getFullYear();
    return this.callApi(
      `${this.resourceUrl}/generate-payroll/analytics?month=${currentMonth}&year=${currentYear}`
    );
  }
}

export default new DashboardAPI();
