import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { EmployeeDashboardApi } from '../../API/Employee/dashboard.api';

const apiClient = new EmployeeDashboardApi();

/**
 * Custom hook for Employee Dashboard data fetching and state management
 * Handles: attendance stats, leave balances, timesheet data, punch in/out operations
 */
export default function useEmployeeDashboard() {
  // ==================== STATE ====================
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ==================== QUERIES ====================
  const attendanceQuery = useQuery({
    queryKey: ['employeeDashboard', 'attendance'],
    queryFn: () => apiClient.getAttendanceData(),
    staleTime: 60000,
  });

  const leaveQuery = useQuery({
    queryKey: ['employeeDashboard', 'leave'],
    queryFn: () => apiClient.getLeaveBalances(),
    staleTime: 60000,
  });

  const timesheetQuery = useQuery({
    queryKey: ['employeeDashboard', 'timesheet'],
    queryFn: () => apiClient.getTimesheetStats(),
    staleTime: 60000,
  });

  // ==================== HANDLERS ====================
  const handlePunchIn = async () => {
    try {
      const res = await apiClient.punchIn();
      setAttendanceId(res?.data?._id);
      setIsPunchedIn(true);
      toast.success('✅ Punched In');
      setConfirmOpen(false);
    } catch (err) {
      toast.error('Failed to punch in');
      console.error(err);
    }
  };

  const handlePunchOut = async () => {
    try {
      await apiClient.punchOut(attendanceId);
      setIsPunchedIn(false);
      toast.success('✅ Punched Out');
      setConfirmOpen(false);
    } catch (err) {
      toast.error('Failed to punch out');
      console.error(err);
    }
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([
        attendanceQuery.refetch(),
        leaveQuery.refetch(),
        timesheetQuery.refetch(),
      ]);
      // toast.success('Data refreshed');
    } catch (err) {
      toast.error('Failed to refresh data');
      console.error(err);
    } finally {
      setIsRefreshing(false);
    }
  };

  // ==================== CONSOLIDATED DATA ====================
  const data = {
    attendance: attendanceQuery.data || {},
    leave: leaveQuery.data || {},
    timesheet: timesheetQuery.data || {},
  };

  // ==================== LOADING STATE ====================
  const isLoading =
    attendanceQuery.isLoading ||
    leaveQuery.isLoading ||
    timesheetQuery.isLoading;

  const error =
    attendanceQuery.error || leaveQuery.error || timesheetQuery.error;

  // ==================== RETURN ====================
  return {
    // Data
    data,
    isLoading,
    error,
    isRefreshing,

    // Individual query states (for granular loading control)
    queries: {
      attendance: attendanceQuery,
      leave: leaveQuery,
      timesheet: timesheetQuery,
    },

    // Refetch methods
    refetchAll: handleRefresh,

    // Handlers
    handlePunchIn,
    handlePunchOut,
    handleRefresh,

    // UI States
    isPunchedIn,
    setIsPunchedIn,
    attendanceId,
    setAttendanceId,
    confirmOpen,
    setConfirmOpen,
    actionType,
    setActionType,
  };
}
