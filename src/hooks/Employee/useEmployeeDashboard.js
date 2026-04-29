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
  const [fullDayShown, setFullDayShown] = useState(false);
  const [workingHours, setWorkingHours] = useState(0);
  const [confirmMessage, setConfirmMessage] = useState('');

  // ==================== LOCAL STORAGE ====================
  useEffect(() => {
    const savedTime = localStorage.getItem('clockInTime');
    const savedDate = localStorage.getItem('clockDate');
    const savedAttendanceId = localStorage.getItem('attendanceId');
    const today = new Date().toDateString();

    if (savedTime && savedDate === today) {
      setIsPunchedIn(true);
      if (savedAttendanceId) setAttendanceId(savedAttendanceId);
    } else {
      localStorage.removeItem('clockInTime');
      localStorage.removeItem('clockDate');
      localStorage.removeItem('attendanceId');
    }
  }, []);

  // ==================== WORKING HOURS ====================
  useEffect(() => {
    const interval = setInterval(() => {
      const clockInTime = localStorage.getItem('clockInTime');
      if (!clockInTime) return;

      const start = new Date(clockInTime);
      const now = new Date();
      const diff = (now - start) / (1000 * 60 * 60);

      setWorkingHours(diff);

      if (diff >= 8 && !fullDayShown) {
        toast.success('Full Day Completed');
        setFullDayShown(true);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [fullDayShown]);

  // ==================== QUERIES ====================
  const attendanceQuery = useQuery({
    queryKey: ['attendance'],
    queryFn: () => apiClient.getAttendanceData(),
  });

  const leaveQuery = useQuery({
    queryKey: ['leave'],
    queryFn: () => apiClient.getLeaveBalances(),
  });

  const timesheetQuery = useQuery({
    queryKey: ['timesheet'],
    queryFn: () => apiClient.getTimesheetStats(),
  });

  // ==================== SYNC ATTENDANCE ID ====================
  useEffect(() => {
    const id =
      attendanceQuery.data?.today?._id ||
      attendanceQuery.data?.data?.today?._id;

    if (id && !attendanceId) {
      setAttendanceId(id);
      localStorage.setItem('attendanceId', id);
    }
  }, [attendanceQuery.data]);

  // ==================== PUNCH IN ====================
  const handlePunchIn = async () => {
    try {
      console.log("PUNCH IN CLICKED");

      const res = await apiClient.punchIn();
      const id = res?.data?._id;

      if (!id) {
        toast.error('Invalid response from server');
        return;
      }

      localStorage.setItem('clockInTime', new Date().toISOString());
      localStorage.setItem('clockDate', new Date().toDateString());
      localStorage.setItem('attendanceId', id);

      setIsPunchedIn(true);
      setAttendanceId(id);
      setConfirmOpen(false);

      toast.success('Punched In');

      await handleRefresh();
      setTimeout(() => {
        handleRefresh();
      }, 1500); // Refetch again after 1.5 seconds

    } catch (err) {
      console.error(err);
      toast.error('Punch In failed');
    }
  };

  // ==================== PUNCH OUT ====================
  const handlePunchOut = async () => {
  try {
    console.log("PUNCH OUT CLICKED");

    const id = attendanceId || localStorage.getItem('attendanceId');

    if (!id) {
      toast.error("No attendance record found for punch-out!");
      setIsPunchedIn(false);
      setAttendanceId(null);
      setConfirmOpen(false);
      return;
    }

    console.log("ID:", id);

    // 🔥 ADD TIMEOUT SAFETY
    const res = await Promise.race([
      apiClient.punchOut(id),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("API TIMEOUT")), 5000)
      ),
    ]);

    console.log("API DONE", res);

    localStorage.removeItem('clockInTime');
    localStorage.removeItem('clockDate');
    localStorage.removeItem('attendanceId');

    setIsPunchedIn(false);
    setAttendanceId(null);
    setConfirmOpen(false);

    toast.success('Punched Out');

    await handleRefresh();
    setTimeout(() => {
      handleRefresh();
    }, 1500); // Refetch again after 1.5 seconds

  } catch (err) {
    console.error("ERROR:", err);
    toast.error("Punch Out failed or API stuck");
  }
};

  // ==================== OPEN DIALOG ====================
  const openConfirmDialog = () => {
    console.log("OPEN DIALOG");

    const type = isPunchedIn ? 'out' : 'in';

    setActionType(type);
    setConfirmMessage(
      type === 'out'
        ? 'Are you sure you want to punch out?'
        : 'Are you sure you want to punch in?'
    );
    setConfirmOpen(true);
  };

  // ==================== REFRESH ====================
  const handleRefresh = async () => {
    await Promise.all([
      attendanceQuery.refetch(),
      leaveQuery.refetch(),
      timesheetQuery.refetch(),
    ]);
  };

  return {
    data: {
      attendance: attendanceQuery.data,
      leave: leaveQuery.data,
      timesheet: timesheetQuery.data,
    },
    isLoading:
      attendanceQuery.isLoading ||
      leaveQuery.isLoading ||
      timesheetQuery.isLoading,

    openConfirmDialog,
    handlePunchIn,
    handlePunchOut,
    handleRefresh,

    isPunchedIn,
    confirmOpen,
    setConfirmOpen,
    actionType,
    confirmMessage,
    workingHours,
  };
}