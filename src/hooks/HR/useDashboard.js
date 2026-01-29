import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'react-toastify';
import DashboardAPI from '../../API/dashboard.api';
import { AttendenceService } from '../../API/Employee/Attendance.service';

const attendanceService = new AttendenceService();

const DASHBOARD_QUERY_KEYS = {
  employees: ['dashboard', 'employees'],
  attendance: ['dashboard', 'attendance'],
  leave: ['dashboard', 'leave'],
  departments: ['dashboard', 'departments'],
  payroll: ['dashboard', 'payroll'],
};

export const useDashboard = (options = {}) => {
  const {
    staleTime = 60000, // 1 minute
    cacheTime = 300000, // 5 minutes
    retry = 1,
    enabled = true,
  } = options;

  // Local state for punch in/out functionality
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const queryOptions = {
    staleTime,
    gcTime: cacheTime,
    retry,
    enabled,
  };

  // Fetch employee data
  const employeeQuery = useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.employees,
    queryFn: () => DashboardAPI.getEmployeeData(),
    ...queryOptions,
  });

  // Fetch attendance stats
  const attendanceQuery = useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.attendance,
    queryFn: () => DashboardAPI.getAttendanceStats(),
    ...queryOptions,
  });

  // Fetch leave analytics
  const leaveQuery = useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.leave,
    queryFn: () => DashboardAPI.getLeaveAnalytics(),
    ...queryOptions,
  });

  // Fetch department analytics
  const departmentQuery = useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.departments,
    queryFn: () => DashboardAPI.getDepartmentAnalytics(),
    ...queryOptions,
  });

  // Fetch payroll data
  const payrollQuery = useQuery({
    queryKey: DASHBOARD_QUERY_KEYS.payroll,
    queryFn: () => DashboardAPI.getPayrollData(),
    ...queryOptions,
  });

  // Consolidated loading state
  const isLoading =
    employeeQuery.isLoading ||
    attendanceQuery.isLoading ||
    leaveQuery.isLoading ||
    departmentQuery.isLoading ||
    payrollQuery.isLoading;

  // Consolidated error state
  const error =
    employeeQuery.error ||
    attendanceQuery.error ||
    leaveQuery.error ||
    departmentQuery.error ||
    payrollQuery.error;

  // Consolidated data object
  const data = {
    employees: employeeQuery.data || {},
    attendance: attendanceQuery.data || {},
    leave: leaveQuery.data || {},
    departments: departmentQuery.data || {},
    payroll: payrollQuery.data || {},
  };

  // Individual query states for granular control
  const queries = {
    employee: employeeQuery,
    attendance: attendanceQuery,
    leave: leaveQuery,
    department: departmentQuery,
    payroll: payrollQuery,
  };

  // Refetch function to refresh all data
  const refetchAll = () => {
    employeeQuery.refetch();
    attendanceQuery.refetch();
    leaveQuery.refetch();
    departmentQuery.refetch();
    payrollQuery.refetch();
  };

  // Handle punch in
  const handlePunchIn = async () => {
    try {
      const res = await attendanceService.addAttendance({
        date: new Date().toISOString().split('T')[0],
        punchIn: new Date().toISOString(),
      });
      setAttendanceId(res?.data?._id);
      setIsPunchedIn(true);
      setConfirmOpen(false);
      toast.success('Successfully clocked in!');
    } catch (error) {
      toast.error('Failed to punch in');
      console.error(error);
    }
  };

  // Handle punch out
  const handlePunchOut = async () => {
    try {
      await attendanceService.updateAttendance(attendanceId, {
        punchOut: new Date().toISOString(),
      });
      setIsPunchedIn(false);
      setConfirmOpen(false);
      toast.success('Successfully clocked out!');
    } catch (error) {
      toast.error('Failed to punch out');
      console.error(error);
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        employeeQuery.refetch(),
        attendanceQuery.refetch(),
        leaveQuery.refetch(),
        departmentQuery.refetch(),
        payrollQuery.refetch(),
      ]);
      // toast.success('Dashboard refreshed');
    } catch (error) {
      toast.error('Failed to refresh dashboard');
    } finally {
      setIsRefreshing(false);
    }
  };

  return {
    // Data and loading states
    data,
    isLoading,
    error,
    queries,
    refetchAll,
    // Punch in/out handlers
    handlePunchIn,
    handlePunchOut,
    handleRefresh,
    // Punch state
    isPunchedIn,
    setIsPunchedIn,
    attendanceId,
    setAttendanceId,
    confirmOpen,
    setConfirmOpen,
    actionType,
    setActionType,
    isRefreshing,
  };
};

export default useDashboard;
