import { BaseService } from '../base.service';

/**
 * EmployeeDashboardApi - Modular API endpoints for Employee Dashboard
 * Consolidates all dashboard-related API calls
 */
export class EmployeeDashboardApi extends BaseService {
  constructor() {
    super();

    const token = localStorage.getItem('token')?.replace(/"/g, '');
    const user = JSON.parse(localStorage.getItem('user'));

    this.userId = user?.userId;
    this.headers = {
      Authorization: `Bearer ${token}`,
    };

    this.resourceUrl =
      import.meta.env.VITE_API_BASE_URL ||
      process.env.REACT_APP_API_BASE_URL ||
      '';
  }

  /**
   * Get attendance statistics (monthly summary + today status)
   * Returns: { monthSummary: {present, absent, leave}, today: {status, punchIn, workingHours} }
   */
  getAttendanceData = async () => {
    if (!this.userId) throw new Error('User ID not found');

    return this.callApi(
      `${this.resourceUrl}/attendance/stats/${this.userId}`,
      'GET',
      this.headers
    );
  };

  /**
   * Get leave balances by type
   * Returns: { balances: [{leaveType, remaining}, ...], totalRemaining: number }
   */
  getLeaveBalances = async () => {
    if (!this.userId) throw new Error('User ID not found');

    return this.callApi(
      `${this.resourceUrl}/leave-request/stats/${this.userId}`,
      'GET',
      this.headers
    );
  };

  /**
   * Get timesheet statistics for current month
   * Returns: { month: {submittedEntries, draftEntries, totalHours} }
   */
  getTimesheetStats = async () => {
    if (!this.userId) throw new Error('User ID not found');

    return this.callApi(
      `${this.resourceUrl}/timesheet/stats/${this.userId}`,
      'GET',
      this.headers
    );
  };

  /**
   * Punch In - Create new attendance record
   */
  punchIn = async () => {
    return this.callApi(
      `${this.resourceUrl}/attendance`,
      'POST',
      this.headers,
      {
        date: new Date().toISOString().split('T')[0],
        punchIn: new Date().toISOString(),
      }
    );
  };

  /**
   * Punch Out - Update attendance record with punchOut timestamp
   */
  punchOut = async (attendanceId) => {
    return this.callApi(
      `${this.resourceUrl}/attendance/${attendanceId}`,
      'PUT',
      this.headers,
      {
        punchOut: new Date().toISOString(),
      }
    );
  };
}
