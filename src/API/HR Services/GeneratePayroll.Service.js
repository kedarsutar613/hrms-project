import { BaseService } from "../base.service";
import axios from "axios";

export class GeneratePayrollService extends BaseService {
  constructor() {
    super();
    const token = localStorage.getItem("token")?.replace(/"/g, "");

    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      "";
  }

  // ------------------- Payroll APIs -------------------

  // Get all payroll records
  getAllPayrolls = async () => {
    try {
      const response = await this.callApi(
        `${this.resourceUrl}/generate-payroll/all`,
        "GET",
        this.headers
      );
      return Array.isArray(response?.data) ? response.data : [];
    } catch (err) {
      console.error("Error fetching payrolls:", err);
      return [];
    }
  };

  // Get payroll status for a given month and year
  getPayrollStatus = async (month, year) => {
    return this.callApi(
      `${this.resourceUrl}/generate-payroll/status?month=${month}&year=${year}`,
      "GET",
      this.headers
    );
  };

  // Generate and save payroll
  generateAndSavePayroll = async (payrollData) => {
    try {
      const response = await axios.post(
        `${this.resourceUrl}/generate-payroll/generate-and-save`,
        payrollData,
        { headers: this.headers }
      );
      return response.data;
    } catch (err) {
      console.error("Error generating payroll:", err);
      return null;
    }
  };

  // Update payroll by ID
  updatePayroll = async (payrollId, updateData) => {
    try {
      const response = await axios.put(
        `${this.resourceUrl}/generate-payroll/${payrollId}`,
        updateData,
        { headers: this.headers }
      );
      return response.data;
    } catch (err) {
      console.error("Error updating payroll:", err);
      return null;
    }
  };

  // Delete payroll by ID
  deletePayroll = async (payrollId) => {
    try {
      const response = await axios.delete(
        `${this.resourceUrl}/generate-payroll/${payrollId}`,
        { headers: this.headers }
      );
      return response.data;
    } catch (err) {
      console.error("Error deleting payroll:", err);
      return null;
    }
  };

  // Get advances by employee id
  getAdvancesByEmployeeId = async (employeeId) => {
    return this.callApi(
      `${this.resourceUrl}/advances/employee/${employeeId}`,
      "GET",
      this.headers
    );
  };

    getallsalaryslip = async (employeeId) => {
    return this.callApi(
      `${this.resourceUrl}/generate-payroll/all`,
      "GET",
      this.headers
    );
  };


  // Get attendance by employee id
  getAttendanceByEmployeeId = async (employeeId) => {
    return this.callApi(
      `${this.resourceUrl}/attendance/employee/${employeeId}`,
      "GET",
      this.headers
    );
  };
}