import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { EmployeeDashboardApi } from '../../API/Employee/dashboard.api';

const apiClient = new EmployeeDashboardApi();

export default function useEmployeeDashboard() {
  const [isPunchedIn, setIsPunchedIn] = useState(false);
  const [attendanceId, setAttendanceId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fullDayShown, setFullDayShown] = useState(false);

  // ✅ NEW STATES
  const [workingHours, setWorkingHours] = useState(0);
  const [confirmMessage, setConfirmMessage] = useState('');

  // ==================== LOAD FROM LOCAL STORAGE ====================
  useEffect(() => {
    const savedTime = localStorage.getItem('clockInTime');
    const savedDate = localStorage.getItem('clockDate');

    const today = new Date().toDateString();

    if (savedTime && savedDate === today) {
      setIsPunchedIn(true);
    } else {
      localStorage.removeItem('clockInTime');
      localStorage.removeItem('clockDate');
    }
  }, []);

  // ==================== CALCULATE WORKING HOURS ====================
  useEffect(() => {
    const clockInTime = localStorage.getItem('clockInTime');
    if (!clockInTime) return;

    const start = new Date(clockInTime);
    const now = new Date();
    const diff = (now - start) / (1000 * 60 * 60);

    setWorkingHours(diff);
  }, []);

  // ==================== AUTO FULL DAY MESSAGE ====================
  useEffect(() => {
    const interval = setInterval(() => {
      const clockInTime = localStorage.getItem('clockInTime');
      if (!clockInTime) return;

      const start = new Date(clockInTime);
      const now = new Date();
      const diffHours = (now - start) / (1000 * 60 * 60);

      setWorkingHours(diffHours);

      if (diffHours >= 8 && !fullDayShown) {
        toast.success('Full Day Completed');
        setFullDayShown(true);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [fullDayShown]);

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

      const now = new Date().toISOString();
      localStorage.setItem('clockInTime', now);
      localStorage.setItem('clockDate', new Date().toDateString());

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
      const clockInTime = localStorage.getItem('clockInTime');

      if (!clockInTime) {
        toast.error('No punch-in record found');
        return;
      }

      const start = new Date(clockInTime);
      const now = new Date();
      const diffHours = (now - start) / (1000 * 60 * 60);

      if (diffHours < 4) {
        toast.error('You cannot punch out before 4 hours');
        return;
      }

      await apiClient.punchOut(attendanceId);

      if (diffHours >= 4 && diffHours < 8) {
        toast.warning('Half Day Completed');
      }

      if (diffHours >= 8) {
        toast.success('Full Day Completed');
      }

      localStorage.removeItem('clockInTime');
      localStorage.removeItem('clockDate');
      setIsPunchedIn(false);
      setConfirmOpen(false);

    } catch (err) {
      toast.error('Failed to punch out');
      console.error(err);
    }
  };

  // ✅ HANDLE OPEN DIALOG WITH MESSAGE
  const openConfirmDialog = () => {
    const clockInTime = localStorage.getItem('clockInTime');

    let message = 'Are you sure you want to proceed?';

    if (clockInTime) {
      const start = new Date(clockInTime);
      const now = new Date();
      const diffHours = (now - start) / (1000 * 60 * 60);

      if (diffHours < 4) {
        message = '❌ You cannot punch out before 4 hours';
      } else if (diffHours < 8) {
        message = '⚠️ This will be marked as Half Day';
      } else {
        message = '✅ Full Day Completed';
      }
    }

    setConfirmMessage(message);
    setActionType(isPunchedIn ? 'out' : 'in');
    setConfirmOpen(true);
  };

  const handleRefresh = async () => {
    try {
      setIsRefreshing(true);
      await Promise.all([
        attendanceQuery.refetch(),
        leaveQuery.refetch(),
        timesheetQuery.refetch(),
      ]);
    } catch (err) {
      toast.error('Failed to refresh data');
    } finally {
      setIsRefreshing(false);
    }
  };

  const data = {
    attendance: attendanceQuery.data || {},
    leave: leaveQuery.data || {},
    timesheet: timesheetQuery.data || {},
  };

  const isLoading =
    attendanceQuery.isLoading ||
    leaveQuery.isLoading ||
    timesheetQuery.isLoading;

  const error =
    attendanceQuery.error ||
    leaveQuery.error ||
    timesheetQuery.error;

  return {
    data,
    isLoading,
    error,
    isRefreshing,
    workingHours,
    confirmMessage,   // ✅ RETURNED
    openConfirmDialog, // ✅ USE THIS

    queries: {
      attendance: attendanceQuery,
      leave: leaveQuery,
      timesheet: timesheetQuery,
    },

    handlePunchIn,
    handlePunchOut,
    handleRefresh,

    isPunchedIn,
    attendanceId,
    confirmOpen,
    setConfirmOpen,
    actionType,
    setActionType,
  };
}