import React, { useEffect, useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from '@mui/material';
import { PieChart, BarChart } from '@mui/x-charts';
import { AttendenceService } from '../../API/Employee/Attendance.service';
import { DashbordEmpService } from '../../API/Employee/DashbordEmp.service';
import { toast } from 'react-toastify';

const attendanceService = new AttendenceService();
const dashbordEmpService = new DashbordEmpService();

const num = (v) => v ?? 0;

export default function EmployeeDashboard() {
  const [attendanceData, setAttendanceData] = useState({});
  const [leaveData, setLeaveData] = useState({});
  const [timesheetData, setTimesheetData] = useState({});
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionType, setActionType] = useState('');
  const [attendanceId, setAttendanceId] = useState(null);
  const [isPunchedIn, setIsPunchedIn] = useState(false);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setAttendanceData(await dashbordEmpService.getAttendance());
      setLeaveData(await dashbordEmpService.getLeave());
      setTimesheetData(await dashbordEmpService.getTimesheet());
    } catch (err) {
      console.error(err);
    }
  };

  /* ------------------ PUNCH ------------------ */
  const handlePunchIn = async () => {
    const res = await attendanceService.addAttendance({
      date: new Date().toISOString().split('T')[0],
      punchIn: new Date().toISOString(),
    });
    setAttendanceId(res?.data?._id);
    setIsPunchedIn(true);
    toast.success('Punched In');
  };

  const handlePunchOut = async () => {
    await attendanceService.updateAttendance(attendanceId, {
      punchOut: new Date().toISOString(),
    });
    setIsPunchedIn(false);
    toast.success('Punched Out');
  };

  /* ------------------ GRAPH DATA ------------------ */
  const attendancePie = attendanceData?.monthSummary
    ? [
        {
          id: 0,
          value: num(attendanceData.monthSummary.present),
          label: 'Present',
        },
        {
          id: 1,
          value: num(attendanceData.monthSummary.absent),
          label: 'Absent',
        },
        {
          id: 2,
          value: num(attendanceData.monthSummary.leave),
          label: 'Leave',
        },
      ]
    : [];

  const leavePie =
    leaveData?.balances?.map((b, i) => ({
      id: i,
      value: b.remaining,
      label: b.leaveType,
    })) || [];

  const timesheetBarX = ['Submitted', 'Draft'];
  const timesheetBarY = [
    num(timesheetData?.month?.submittedEntries),
    num(timesheetData?.month?.draftEntries),
  ];

  return (
    <Box
      sx={{
        height: 'calc(100vh - 70px)', // ✅ header safe
        background: '#f5f6fa',
        px: 2,
        py: 1.5,
        overflow: 'hidden', // ✅ no scroll
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      {/* ================= TOP KPIs ================= */}
      <Grid container spacing={1.5}>
        <SummaryCard
          title="Present Days"
          value={attendanceData?.monthSummary?.present}
        />
        <SummaryCard title="Leave Balance" value={leaveData?.totalRemaining} />
        <SummaryCard
          title="Hours This Month"
          value={timesheetData?.month?.totalHours}
        />

        {/* Punch Button */}
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            sx={{
              ...card,
              height: 90,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Button
              onClick={() => {
                setActionType(isPunchedIn ? 'out' : 'in');
                setConfirmOpen(true);
              }}
              sx={{
                width: 80,
                height: 80,
                borderRadius: '50%',
                fontWeight: 700,
                color: '#fff',
                backgroundColor: isPunchedIn ? '#dc2626' : '#16a34a',
              }}
            >
              {isPunchedIn ? 'OUT' : 'IN'}
            </Button>
          </Paper>
        </Grid>
      </Grid>

      {/* ================= CHARTS ROW ================= */}
      <Grid container spacing={1.5} sx={{ flex: 1 }}>
        <DashboardCard title="Attendance Overview">
          <PieChart
            series={[{ data: attendancePie, innerRadius: 55 }]}
            height={170}
          />
        </DashboardCard>

        <DashboardCard title="Leave Balance">
          <PieChart
            series={[{ data: leavePie, innerRadius: 55 }]}
            height={170}
          />
        </DashboardCard>
      </Grid>

      {/* ================= TIMESHEET ================= */}
      <Grid container spacing={1.5} sx={{ flex: 1 }}>
        <DashboardCard title="Timesheet Summary">
          <BarChart
            xAxis={[{ scaleType: 'band', data: timesheetBarX }]}
            series={[{ data: timesheetBarY }]}
            height={170}
          />
        </DashboardCard>

        <DashboardCard title="Today Status">
          <Typography fontSize={13}>
            Status: {attendanceData?.today?.status}
          </Typography>
          <Typography fontSize={13}>
            Punch In:{' '}
            {attendanceData?.today?.punchIn
              ? new Date(attendanceData.today.punchIn).toLocaleTimeString()
              : '-'}
          </Typography>
          <Typography fontSize={13}>
            Working Hours:{' '}
            {attendanceData?.today?.workingHours?.toFixed(2) || 0} hrs
          </Typography>
        </DashboardCard>
      </Grid>

      {/* ================= CONFIRM ================= */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm</DialogTitle>
        <DialogContent>
          Are you sure you want to punch {actionType}?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => {
              setConfirmOpen(false);
              actionType === 'in' ? handlePunchIn() : handlePunchOut();
            }}
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

/* ================= COMPONENTS ================= */

const SummaryCard = ({ title, value }) => (
  <Grid item xs={12} sm={6} md={3}>
    <Paper
      sx={{
        p: 1.5,
        height: 90,
        borderRadius: 2,
        backgroundColor: '#fff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
      }}
    >
      <Typography fontSize={12} color="text.secondary" fontWeight={600}>
        {title}
      </Typography>
      <Typography fontSize={20} fontWeight={700}>
        {value ?? 0}
      </Typography>
    </Paper>
  </Grid>
);

const DashboardCard = ({ title, children }) => (
  <Grid item xs={12} md={6}>
    <Paper sx={card}>
      <Typography fontWeight={600} fontSize={14} mb={0.5}>
        {title}
      </Typography>
      <Divider sx={{ mb: 0.5 }} />
      {children}
    </Paper>
  </Grid>
);

/* ================= STYLES ================= */

const card = {
  p: 1.5,
  borderRadius: 2,
  height: '100%',
  backgroundColor: '#fff',
  boxShadow: '0 4px 14px rgba(0,0,0,0.06)',
};
